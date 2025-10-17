# Supabase接続テストガイド

## 概要

このガイドでは、Supabaseとの接続と認証機能が正しく動作しているかをテストする方法を説明します。

---

## セットアップ手順

### 1. 環境変数の設定

`.env.local`ファイルを開き、実際のSupabaseプロジェクトの値を設定してください。

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

#### 値の取得方法

1. [Supabase Dashboard](https://app.supabase.com/)にログイン
2. プロジェクトを選択
3. 左サイドバーから **Settings** → **API** を選択
4. 以下をコピー:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. 開発サーバーの起動

環境変数を設定したら、開発サーバーを起動（または再起動）します。

```bash
npm run dev
```

サーバーが起動したら、ブラウザで以下にアクセスしてください:

```
http://localhost:3000/test
```

---

## テストページの内容

テストページ（`/test`）では、以下の項目を自動的にチェックします:

### ✅ 1. 認証状態

- **目的**: Supabase Authが正常に動作しているか確認
- **確認内容**:
  - ログインしている場合: ユーザーID、メール、登録日を表示
  - ログインしていない場合: 未ログイン状態を表示
  - エラーがある場合: エラーメッセージを表示

### ✅ 2. データベース接続

- **目的**: データベースに接続できるか確認
- **確認内容**:
  - `hn_sp_projects`テーブルのレコード数
  - `hn_sp_expenses`テーブルのレコード数
  - 接続エラーがある場合: エラーメッセージを表示

### ✅ 3. テーブル構造確認

- **目的**: 必要なテーブルが作成されているか確認
- **確認内容**:
  - `hn_sp_projects`
  - `hn_sp_expenses`

### ✅ 4. 環境変数

- **目的**: 環境変数が正しく設定されているか確認
- **確認内容**:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 総合判定

すべてのテストが成功すると、以下のメッセージが表示されます:

```
🎉 すべてのテスト成功！
Supabaseとの接続が正常に確立されています。
```

---

## 認証機能のテスト

### 新規登録のテスト

1. テストページから **新規登録** ボタンをクリック
2. メールアドレスとパスワード（6文字以上）を入力
3. **登録** ボタンをクリック
4. 確認メールが届くのを待つ

**重要**: Supabaseのメール確認が有効な場合、メール内のリンクをクリックして確認を完了する必要があります。

#### メール確認を無効にする（開発時のみ）

開発時にメール確認をスキップしたい場合:

1. Supabase Dashboard → **Authentication** → **Settings**
2. **Email Auth** セクション
3. **Enable email confirmations** を **OFF** に設定

### ログインのテスト

1. テストページから **ログイン** ボタンをクリック
2. 登録したメールアドレスとパスワードを入力
3. **ログイン** ボタンをクリック
4. 成功すると自動的に `/test` ページにリダイレクトされ、ユーザー情報が表示される

### ログアウトのテスト

1. ログイン状態で `/test` ページにアクセス
2. **ログアウト** ボタンをクリック
3. ログアウトされ、未ログイン状態になる

---

## トラブルシューティング

### ❌ 環境変数が「未設定」と表示される

**原因**: `.env.local`が正しく設定されていない、または開発サーバーが再起動されていない

**解決策**:
1. `.env.local`ファイルの内容を確認
2. 開発サーバーを再起動（`Ctrl+C` → `npm run dev`）

### ❌ データベース接続が「失敗」と表示される

**原因1**: テーブルが作成されていない

**解決策**:
1. `docs/DATABASE_SETUP.md`の手順に従ってテーブルを作成
2. Supabase Dashboard → **SQL Editor** でSQLを実行

**原因2**: Row Level Security (RLS)が有効で、ログインしていない

**解決策**:
- ログインしてから再度テスト
- または開発時のみRLSを無効化（非推奨）

### ❌ ログインできない

**原因1**: メール確認が完了していない

**解決策**:
- 受信したメール内のリンクをクリック
- または開発時はメール確認を無効化

**原因2**: パスワードが6文字未満

**解決策**:
- 6文字以上のパスワードで再登録

### ❌ 「relation "hn_sp_projects" does not exist」エラー

**原因**: テーブルが作成されていない

**解決策**:
1. Supabase Dashboard → **SQL Editor**
2. `docs/DATABASE_SETUP.md`のSQLを実行

---

## 実装されているファイル

### 認証関連

- `src/app/auth/login/page.tsx` - ログインページ
- `src/app/auth/signup/page.tsx` - 新規登録ページ
- `src/app/auth/callback/route.ts` - メール確認後のコールバック
- `src/app/auth/signout/route.ts` - ログアウト処理

### Supabaseクライアント

- `lib/supabase/client.ts` - クライアント側のSupabaseクライアント
- `lib/supabase/server.ts` - サーバー側のSupabaseクライアント
- `lib/supabase/middleware.ts` - ミドルウェア用のSupabaseクライアント

### その他

- `middleware.ts` - セッション更新ミドルウェア
- `types/database.ts` - データベース型定義
- `src/app/test/page.tsx` - テストページ

---

## 次のステップ

すべてのテストが成功したら、以下に進むことができます:

1. ✅ プロジェクト機能の実装
2. ✅ メンバー機能の実装
3. ✅ 支出機能の実装
4. ✅ 精算計算機能の実装

詳細は `docs/PRD.md` を参照してください。

---

## 参考リンク

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Next.js App Router with Supabase](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
