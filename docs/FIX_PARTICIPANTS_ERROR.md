# 「participants」カラムエラーの修正手順

## エラー内容

```
支出の登録に失敗しました: Could not find the 'participants' column of 'hn_sp_expenses' in the schema cache
```

このエラーは、データベースに`participants`カラムが存在しないことを示しています。

---

## 修正手順

### Step 1: Supabase SQL Editorを開く

1. [Supabase Dashboard](https://app.supabase.com/) にアクセス
2. プロジェクトを選択
3. 左サイドバーから **SQL Editor** をクリック

### Step 2: 以下のSQLを実行

以下のSQLをコピーして、SQL Editorに貼り付けて **RUN** をクリック:

```sql
-- participantsカラムを追加
ALTER TABLE hn_sp_expenses
ADD COLUMN IF NOT EXISTS participants TEXT[] DEFAULT NULL;

-- 確認: カラムが追加されたかチェック
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'hn_sp_expenses'
ORDER BY ordinal_position;
```

### Step 3: 実行結果の確認

実行後、以下のような結果が表示されればOKです:

```
column_name     | data_type           | is_nullable
----------------|---------------------|------------
id              | uuid                | NO
project_id      | uuid                | NO
member_id       | text                | NO
member_name     | text                | NO
amount          | numeric             | NO
description     | text                | YES
date            | date                | NO
participants    | ARRAY               | YES  ← これが表示されればOK
created_at      | timestamp with time zone | YES
```

### Step 4: アプリケーションで再度テスト

1. ブラウザでアプリケーションをリロード（F5）
2. プロジェクト詳細ページに移動
3. 「支出を追加」をクリック
4. 支出を登録してみる

---

## トラブルシューティング

### エラー: "permission denied for table hn_sp_expenses"

**原因**: データベースの権限が不足している

**解決策**:
Supabase Dashboardで実行している場合、通常は権限の問題は発生しません。
念のため、以下を確認してください:

1. Supabase Dashboardに正しくログインしているか
2. 正しいプロジェクトを選択しているか

### エラー: それでも「participants」カラムが見つからない

**原因**: Supabaseのスキーマキャッシュが更新されていない可能性

**解決策1**: テーブルを一旦削除して再作成（データが失われます！）

**⚠️ 警告: 以下を実行すると既存の支出データが全て削除されます！**

```sql
-- バックアップを取る（念のため）
CREATE TABLE hn_sp_expenses_backup AS SELECT * FROM hn_sp_expenses;

-- テーブルを削除
DROP TABLE hn_sp_expenses;

-- テーブルを再作成
CREATE TABLE hn_sp_expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES hn_sp_projects(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL,
  member_name TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  participants TEXT[] DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックスを再作成
CREATE INDEX idx_hn_sp_expenses_project_id ON hn_sp_expenses(project_id);
CREATE INDEX idx_hn_sp_expenses_date ON hn_sp_expenses(date DESC);

-- RLSを有効化（開発時は無効でもOK）
ALTER TABLE hn_sp_expenses ENABLE ROW LEVEL SECURITY;

-- RLSポリシーを再作成（必要に応じて）
CREATE POLICY "Users can view expenses from their projects"
  ON hn_sp_expenses
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM hn_sp_projects
      WHERE hn_sp_projects.id = hn_sp_expenses.project_id
      AND hn_sp_projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create expenses in their projects"
  ON hn_sp_expenses
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM hn_sp_projects
      WHERE hn_sp_projects.id = hn_sp_expenses.project_id
      AND hn_sp_projects.user_id = auth.uid()
    )
  );

-- データを復元（必要に応じて）
-- INSERT INTO hn_sp_expenses SELECT * FROM hn_sp_expenses_backup;
```

**解決策2**: より安全な方法（データを保持）

```sql
-- 新しいテーブルを作成
CREATE TABLE hn_sp_expenses_new (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES hn_sp_projects(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL,
  member_name TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  participants TEXT[] DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 既存データをコピー
INSERT INTO hn_sp_expenses_new (id, project_id, member_id, member_name, amount, description, date, created_at)
SELECT id, project_id, member_id, member_name, amount, description, date, created_at
FROM hn_sp_expenses;

-- 古いテーブルを削除
DROP TABLE hn_sp_expenses CASCADE;

-- テーブル名を変更
ALTER TABLE hn_sp_expenses_new RENAME TO hn_sp_expenses;

-- インデックスを作成
CREATE INDEX idx_hn_sp_expenses_project_id ON hn_sp_expenses(project_id);
CREATE INDEX idx_hn_sp_expenses_date ON hn_sp_expenses(date DESC);
```

---

## 確認コマンド

カラムが正しく追加されたか確認:

```sql
-- 方法1: information_schemaで確認
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'hn_sp_expenses'
AND column_name = 'participants';

-- 方法2: テーブル定義を直接確認
\d hn_sp_expenses;

-- 方法3: サンプルクエリを実行
SELECT id, member_name, amount, participants
FROM hn_sp_expenses
LIMIT 1;
```

---

## 完了後の動作確認

1. アプリケーションをリロード
2. プロジェクト詳細ページで「支出を追加」
3. 以下をテスト:
   - ☑ 全員参加: 正常に登録できる
   - ☐ 全員参加（特定メンバー選択）: 正常に登録できる
4. 支出一覧に「参加者」列が表示される
5. 精算結果が正しく計算される

---

## まだエラーが出る場合

以下の情報を確認してください:

1. **Supabase SQL Editorでの実行結果**
   - エラーメッセージの全文
   - 実行したSQL

2. **ブラウザの開発者ツール（F12）のコンソール**
   - JavaScriptエラーの有無

3. **データベースの状態**
```sql
SELECT * FROM information_schema.columns
WHERE table_name = 'hn_sp_expenses';
```

これらの情報があれば、より詳細なサポートが可能です。
