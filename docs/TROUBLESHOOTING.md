# トラブルシューティングガイド

## 現在の問題: 認証とデータベース接続の失敗

### 症状
- テストページで認証状態が失敗
- データベース接続が失敗
- ログイン/新規登録時に500 Internal Server Error

---

## 解決手順

### Step 1: Supabase Auth設定の確認

1. [Supabase Dashboard](https://app.supabase.com/) → プロジェクト選択
2. **Authentication** → **Providers** → **Email**
3. 以下の設定を確認・変更:

#### 開発環境での推奨設定

```
✅ Enable Email provider: ON
✅ Confirm email: OFF （開発時は無効化を推奨）
✅ Secure email change: OFF （開発時は無効化を推奨）
```

**重要**: メール確認を無効にすると、すぐにログインできるようになります。

#### Site URL設定

**Authentication** → **URL Configuration**で以下を設定:

```
Site URL: http://localhost:3000
Redirect URLs:
  - http://localhost:3000/auth/callback
  - http://localhost:3000/**
```

---

### Step 2: Row Level Security (RLS) の一時的な無効化

データベース接続エラーの原因がRLSポリシーの可能性があります。

#### Supabase SQL Editorで実行

```sql
-- 開発時のみ: RLSを一時的に無効化
ALTER TABLE hn_sp_projects DISABLE ROW LEVEL SECURITY;
ALTER TABLE hn_sp_expenses DISABLE ROW LEVEL SECURITY;
```

**注意**: これは開発環境でのデバッグ用です。本番環境では必ずRLSを有効にしてください。

#### 動作確認後、RLSを再度有効化

```sql
-- RLSを再度有効化（本番環境では必須）
ALTER TABLE hn_sp_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE hn_sp_expenses ENABLE ROW LEVEL SECURITY;
```

---

### Step 3: テーブルの存在確認

Supabase Dashboard → **Table Editor** で以下のテーブルが存在するか確認:

- ✅ `hn_sp_projects`
- ✅ `hn_sp_expenses`

存在しない場合は `docs/DATABASE_SETUP.md` を参照してテーブルを作成してください。

---

### Step 4: 環境変数の再確認

`.env.local`ファイルを確認:

```env
NEXT_PUBLIC_SUPABASE_URL=https://wbwwepvohkidqupkzzjf.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

値が正しいか確認:
1. Supabase Dashboard → **Settings** → **API**
2. **Project URL** と **anon/public key** を比較

---

### Step 5: 開発サーバーの再起動

設定変更後は必ず開発サーバーを再起動:

```bash
# Ctrl+C でサーバーを停止
npm run dev
```

---

### Step 6: ブラウザキャッシュのクリア

1. ブラウザの開発者ツールを開く（F12）
2. **Application** → **Storage** → **Clear site data**
3. ページをリロード

---

## エラー別の対処法

### エラー: "relation 'hn_sp_projects' does not exist"

**原因**: テーブルが作成されていない

**解決策**:
1. `docs/DATABASE_SETUP.md` のSQLを実行
2. テーブルが正しく作成されたか確認

### エラー: "new row violates row-level security policy"

**原因**: RLSポリシーでアクセスがブロックされている

**解決策**:
1. Step 2 の手順でRLSを一時的に無効化
2. ログイン後、RLSを再度有効化

### エラー: "Invalid login credentials"

**原因**: メールアドレスまたはパスワードが間違っている、またはメール確認が未完了

**解決策**:
1. Step 1 でメール確認を無効化
2. 新しいアカウントで再度登録

### エラー: "Email not confirmed"

**原因**: メール確認が有効で、確認メールのリンクをクリックしていない

**解決策**:
1. メールを確認してリンクをクリック
2. または Step 1 でメール確認を無効化

---

## デバッグ用SQLクエリ

### プロジェクトの確認

```sql
-- すべてのプロジェクトを表示
SELECT * FROM hn_sp_projects;

-- プロジェクト数を確認
SELECT COUNT(*) FROM hn_sp_projects;
```

### 支出の確認

```sql
-- すべての支出を表示
SELECT * FROM hn_sp_expenses;

-- 支出数を確認
SELECT COUNT(*) FROM hn_sp_expenses;
```

### RLSポリシーの確認

```sql
-- RLSの状態を確認
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('hn_sp_projects', 'hn_sp_expenses');
```

### 認証ユーザーの確認

Supabase Dashboard → **Authentication** → **Users** で登録済みユーザーを確認

---

## 推奨される開発フロー

1. ✅ メール確認を無効化
2. ✅ RLSを一時的に無効化
3. ✅ 新規登録 → ログイン
4. ✅ テストページで接続確認
5. ✅ アプリ開発
6. ✅ 完成後、RLSを再度有効化
7. ✅ 本番環境ではメール確認を有効化

---

## まだ問題が解決しない場合

開発サーバーのコンソールログを確認してください。エラーの詳細情報が表示されます。

具体的なエラーメッセージをお知らせいただければ、さらに詳しくサポートいたします。
