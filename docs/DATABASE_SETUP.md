# データベースセットアップガイド

## 概要

このドキュメントでは、割り勘アプリケーションに必要なSupabaseデータベースのテーブル作成手順を説明します。

## テーブル設計の最適化

3つのテーブルから **2つのテーブル** に最適化しました:

1. **hn_sp_projects** - プロジェクトとメンバー情報
2. **hn_sp_expenses** - 支出情報

### 設計の考え方

メンバー情報をプロジェクトテーブル内にJSON配列として格納することで、テーブル数を削減し、シンプルな構造を実現します。

---

## テーブル構造詳細

### 1. hn_sp_projects（プロジェクト）

プロジェクトの基本情報とメンバーリストを管理します。

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | UUID | PRIMARY KEY | プロジェクトID |
| user_id | UUID | NOT NULL | 作成者のユーザーID（Supabase Auth） |
| name | TEXT | NOT NULL | プロジェクト名 |
| description | TEXT | NULL | プロジェクトの説明 |
| members | JSONB | NOT NULL, DEFAULT '[]' | メンバーリスト（JSON配列） |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | 作成日時 |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | 更新日時 |

**membersカラムの構造例**:
```json
[
  {
    "id": "member-uuid-1",
    "name": "田中太郎"
  },
  {
    "id": "member-uuid-2",
    "name": "佐藤花子"
  },
  {
    "id": "member-uuid-3",
    "name": "鈴木一郎"
  }
]
```

### 2. hn_sp_expenses（支出）

各プロジェクトの支出記録を管理します。

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | UUID | PRIMARY KEY | 支出ID |
| project_id | UUID | NOT NULL, FOREIGN KEY | プロジェクトID |
| member_id | TEXT | NOT NULL | 支払者のメンバーID |
| member_name | TEXT | NOT NULL | 支払者の名前（キャッシュ） |
| amount | NUMERIC(10,2) | NOT NULL | 支払金額 |
| description | TEXT | NULL | 支出の説明 |
| date | DATE | NOT NULL, DEFAULT CURRENT_DATE | 支出日 |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | 作成日時 |

---

## Supabase SQLエディタでの実行手順

### ステップ1: Supabaseダッシュボードにアクセス

1. [Supabase Dashboard](https://app.supabase.com/)にログイン
2. 作成したプロジェクトを選択
3. 左サイドバーから **SQL Editor** をクリック

### ステップ2: テーブル作成SQLを実行

以下のSQLをコピーして、SQL Editorに貼り付け、**RUN**ボタンをクリックしてください。

```sql
-- ============================================
-- 割り勘アプリケーション データベーステーブル
-- ============================================

-- 1. プロジェクトテーブル
CREATE TABLE hn_sp_projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  members JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 支出テーブル
CREATE TABLE hn_sp_expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES hn_sp_projects(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL,
  member_name TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- インデックス作成（パフォーマンス最適化）
-- ============================================

-- プロジェクトをユーザーIDで検索
CREATE INDEX idx_hn_sp_projects_user_id ON hn_sp_projects(user_id);

-- 支出をプロジェクトIDで検索
CREATE INDEX idx_hn_sp_expenses_project_id ON hn_sp_expenses(project_id);

-- 支出を日付でソート
CREATE INDEX idx_hn_sp_expenses_date ON hn_sp_expenses(date DESC);

-- ============================================
-- Row Level Security (RLS) ポリシー設定
-- ============================================

-- RLSを有効化
ALTER TABLE hn_sp_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE hn_sp_expenses ENABLE ROW LEVEL SECURITY;

-- プロジェクトのポリシー
-- ユーザーは自分のプロジェクトのみ閲覧可能
CREATE POLICY "Users can view their own projects"
  ON hn_sp_projects
  FOR SELECT
  USING (auth.uid() = user_id);

-- ユーザーは自分のプロジェクトのみ作成可能
CREATE POLICY "Users can create their own projects"
  ON hn_sp_projects
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ユーザーは自分のプロジェクトのみ更新可能
CREATE POLICY "Users can update their own projects"
  ON hn_sp_projects
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ユーザーは自分のプロジェクトのみ削除可能
CREATE POLICY "Users can delete their own projects"
  ON hn_sp_projects
  FOR DELETE
  USING (auth.uid() = user_id);

-- 支出のポリシー
-- ユーザーは自分のプロジェクトの支出のみ閲覧可能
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

-- ユーザーは自分のプロジェクトに支出を追加可能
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

-- ユーザーは自分のプロジェクトの支出を更新可能
CREATE POLICY "Users can update expenses in their projects"
  ON hn_sp_expenses
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM hn_sp_projects
      WHERE hn_sp_projects.id = hn_sp_expenses.project_id
      AND hn_sp_projects.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM hn_sp_projects
      WHERE hn_sp_projects.id = hn_sp_expenses.project_id
      AND hn_sp_projects.user_id = auth.uid()
    )
  );

-- ユーザーは自分のプロジェクトの支出を削除可能
CREATE POLICY "Users can delete expenses from their projects"
  ON hn_sp_expenses
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM hn_sp_projects
      WHERE hn_sp_projects.id = hn_sp_expenses.project_id
      AND hn_sp_projects.user_id = auth.uid()
    )
  );

-- ============================================
-- 自動更新トリガー（updated_atの自動更新）
-- ============================================

-- 関数定義
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- トリガー設定
CREATE TRIGGER update_hn_sp_projects_updated_at
  BEFORE UPDATE ON hn_sp_projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### ステップ3: 実行結果の確認

実行後、以下のメッセージが表示されれば成功です:
```
Success. No rows returned
```

### ステップ4: テーブルの確認

1. 左サイドバーから **Table Editor** をクリック
2. 以下のテーブルが表示されていることを確認:
   - `hn_sp_projects`
   - `hn_sp_expenses`

---

## データベース設計のポイント

### ✅ メリット

1. **シンプルな構造**: テーブル数を2つに抑え、理解しやすい
2. **パフォーマンス**: インデックスによる高速検索
3. **セキュリティ**: RLSポリシーによるデータ保護
4. **柔軟性**: JSONB型でメンバー情報を柔軟に管理
5. **整合性**: 外部キー制約によるデータの整合性保証

### 📊 データの流れ

```
ユーザー認証（Supabase Auth）
    ↓
プロジェクト作成（hn_sp_projects）
    ↓
メンバー登録（members JSONB）
    ↓
支出登録（hn_sp_expenses）
    ↓
精算計算（アプリケーション側で実行）
```

---

## テストデータの挿入（オプション）

テーブル作成後、動作確認用のテストデータを挿入できます。

**注意**: `user_id`は実際のSupabase AuthのユーザーIDに置き換えてください。

```sql
-- 自分のユーザーIDを確認
SELECT auth.uid();

-- テストプロジェクトを作成（user_idを実際のIDに置き換える）
INSERT INTO hn_sp_projects (user_id, name, description, members)
VALUES (
  'YOUR_USER_ID_HERE',
  '沖縄旅行',
  '2025年3月の沖縄旅行',
  '[
    {"id": "member-1", "name": "田中太郎"},
    {"id": "member-2", "name": "佐藤花子"},
    {"id": "member-3", "name": "鈴木一郎"}
  ]'::jsonb
);

-- 作成したプロジェクトのIDを確認
SELECT id, name FROM hn_sp_projects;

-- テスト支出を追加（project_idを実際のIDに置き換える）
INSERT INTO hn_sp_expenses (project_id, member_id, member_name, amount, description, date)
VALUES
  ('PROJECT_ID_HERE', 'member-1', '田中太郎', 15000, 'ホテル代', '2025-03-10'),
  ('PROJECT_ID_HERE', 'member-2', '佐藤花子', 8000, 'レンタカー', '2025-03-11'),
  ('PROJECT_ID_HERE', 'member-1', '田中太郎', 5000, '夕食代', '2025-03-11');
```

---

## トラブルシューティング

### エラー: `relation "auth.users" does not exist`

**原因**: Supabase Authが有効になっていない

**解決策**:
1. Dashboard → Authentication → Settings
2. Email認証が有効になっているか確認

### エラー: `permission denied`

**原因**: RLSポリシーが有効で、認証されていない

**解決策**:
- アプリケーション側で認証を実装
- テスト時はRLSを一時的に無効化（本番環境では非推奨）

```sql
-- RLSを一時的に無効化（開発時のみ）
ALTER TABLE hn_sp_projects DISABLE ROW LEVEL SECURITY;
ALTER TABLE hn_sp_expenses DISABLE ROW LEVEL SECURITY;
```

### テーブルを削除してやり直す場合

```sql
-- テーブルを削除（カスケード削除）
DROP TABLE IF EXISTS hn_sp_expenses CASCADE;
DROP TABLE IF EXISTS hn_sp_projects CASCADE;

-- 関数も削除
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
```

---

## 次のステップ

データベースのセットアップが完了したら:

1. ✅ 環境変数の設定（`.env.local`）
2. ✅ Supabaseクライアントの実装（`lib/supabase.ts`）
3. ✅ 型定義の作成（`types/database.ts`）
4. ✅ 認証機能の実装
5. ✅ プロジェクト機能の実装

詳細は `docs/PRD.md` を参照してください。

---

## 参考リンク

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL JSONB型](https://www.postgresql.org/docs/current/datatype-json.html)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
