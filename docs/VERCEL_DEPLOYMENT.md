# Vercelデプロイメントガイド

## 概要

このガイドでは、割り勘アプリをVercelにデプロイする手順を説明します。

---

## 前提条件

- ✅ Supabaseプロジェクトが作成済み
- ✅ データベーステーブルが作成済み
- ✅ ローカル環境でアプリが正常に動作している
- ✅ GitHubアカウントを持っている

---

## デプロイ手順

### Phase 1: GitHubリポジトリの準備

#### Step 1: GitHubで新規リポジトリを作成

1. [GitHub](https://github.com/) にアクセス
2. 右上の「+」→「New repository」をクリック
3. リポジトリ情報を入力:
   - **Repository name**: `warikan-app`（任意）
   - **Description**: 「シンプル割り勘アプリ」
   - **Public** または **Private**: お好みで選択
   - ✅ **Add .gitignore**: なし（既に存在するため）
   - ✅ **Add a README**: なし（既に存在するため）
4. 「Create repository」をクリック

#### Step 2: ローカルリポジトリをGitHubにプッシュ

**ターミナル/コマンドプロンプトで以下を実行:**

```bash
# プロジェクトディレクトリに移動
cd C:\Users\00467816\Downloads\AI_dev\20251014\my-app

# Gitリポジトリを初期化（まだの場合）
git init

# 全ファイルをステージング
git add .

# 最初のコミット
git commit -m "Initial commit: 割り勘アプリ完成版"

# GitHubリポジトリをリモートとして追加（URLは実際のものに置き換え）
git remote add origin https://github.com/YOUR_USERNAME/warikan-app.git

# メインブランチにプッシュ
git branch -M main
git push -u origin main
```

**注意**:
- `YOUR_USERNAME` を実際のGitHubユーザー名に置き換えてください
- リポジトリURLはGitHubのリポジトリページに表示されています

---

### Phase 2: Vercelへのデプロイ

#### Step 1: Vercelアカウントの作成

1. [Vercel](https://vercel.com/) にアクセス
2. 「Sign Up」をクリック
3. **GitHubでサインアップ**（推奨）を選択
4. GitHubアカウントでログイン

#### Step 2: 新規プロジェクトのインポート

1. Vercelダッシュボードで「Add New...」→「Project」をクリック
2. 「Import Git Repository」セクションで作成したリポジトリを選択
   - もし表示されない場合:
     - 「Adjust GitHub App Permissions」をクリック
     - リポジトリへのアクセスを許可
3. 「Import」をクリック

#### Step 3: プロジェクト設定

**Configure Project** 画面で以下を設定:

##### Framework Preset
- 自動的に「Next.js」が選択される（変更不要）

##### Root Directory
- そのまま（変更不要）

##### Build and Output Settings
- そのまま（デフォルトでOK）
  - **Build Command**: `npm run build`
  - **Output Directory**: `.next`
  - **Install Command**: `npm install`

##### Environment Variables（重要！）

「Environment Variables」セクションで以下を追加:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://wbwwepvohkidqupkzzjf.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`（実際の値） |

**取得方法**:
- ローカルの `.env.local` ファイルから値をコピー
- または Supabase Dashboard → Settings → API

**入力方法**:
1. 「Add」ボタンをクリック
2. Key に `NEXT_PUBLIC_SUPABASE_URL` を入力
3. Value に Supabase URLを貼り付け
4. 「Add」ボタンをクリック
5. 同様に `NEXT_PUBLIC_SUPABASE_ANON_KEY` も追加

#### Step 4: デプロイ実行

1. 「Deploy」ボタンをクリック
2. ビルドプロセスが開始されます（2-3分程度）
3. ✅ 「Congratulations!」と表示されたら成功

---

### Phase 3: Supabaseの設定更新

#### Step 1: デプロイされたURLを確認

Vercelのダッシュボードで以下のようなURLが表示されます:
```
https://warikan-app-xxxxx.vercel.app
```

#### Step 2: Supabaseに本番URLを登録

1. [Supabase Dashboard](https://app.supabase.com/) にアクセス
2. プロジェクトを選択
3. **Authentication** → **URL Configuration** を開く
4. 以下を追加:

**Site URL**:
```
https://warikan-app-xxxxx.vercel.app
```

**Redirect URLs**:
```
https://warikan-app-xxxxx.vercel.app/**
https://warikan-app-xxxxx.vercel.app/auth/callback
```

5. 「Save」をクリック

---

### Phase 4: 動作確認

#### Step 1: 本番環境にアクセス

1. Vercelのデプロイ完了画面で「Visit」をクリック
2. または、`https://warikan-app-xxxxx.vercel.app` にアクセス

#### Step 2: 機能テスト

- [ ] ログインページにリダイレクトされる
- [ ] 新規登録できる
- [ ] ログインできる
- [ ] プロジェクト一覧が表示される
- [ ] 新規プロジェクトを作成できる
- [ ] 支出を登録できる
- [ ] 精算結果が表示される

---

## トラブルシューティング

### エラー: "Build failed"

**原因**: TypeScriptエラーやビルドエラー

**解決策**:
1. ローカルで `npm run build` を実行してエラーを確認
2. エラーを修正してコミット・プッシュ
3. Vercelが自動的に再デプロイ

### エラー: "Invalid login credentials"

**原因**: Supabaseの設定が不足

**解決策**:
- Supabase Dashboard → Authentication → URL Configuration
- Site URLとRedirect URLsを正しく設定

### エラー: 環境変数が反映されない

**原因**: 環境変数の設定ミス

**解決策**:
1. Vercel Dashboard → プロジェクト → Settings → Environment Variables
2. 変数を確認・修正
3. Deployments タブから「Redeploy」

### エラー: ログイン後にリダイレクトされない

**原因**: Supabase Redirect URLsの設定不足

**解決策**:
```
Supabase Dashboard → Authentication → URL Configuration

Redirect URLs に追加:
https://your-app.vercel.app/**
https://your-app.vercel.app/auth/callback
```

---

## 更新のデプロイ

コードを変更した場合、以下の手順で自動的にデプロイされます:

```bash
# 変更をコミット
git add .
git commit -m "機能追加: XXX"

# GitHubにプッシュ
git push origin main
```

Vercelが自動的に検知して、新しいバージョンをデプロイします（約2-3分）。

---

## カスタムドメインの設定（オプション）

独自ドメインを使用したい場合:

1. Vercel Dashboard → プロジェクト → Settings → Domains
2. 「Add」をクリック
3. ドメイン名を入力（例: `warikan.example.com`）
4. DNSの設定を行う（Vercelの指示に従う）

---

## パフォーマンス最適化

### 推奨設定

Vercelのプロジェクト設定で以下を有効化:

1. **Automatically optimize images**: ON
2. **Enable Edge Functions**: ON
3. **Enable Analytics**: ON（オプション）

---

## セキュリティチェックリスト

デプロイ前に確認:

- [ ] `.env.local` がGitに含まれていない（.gitignoreで除外済み）
- [ ] Supabase API Keyは `anon/public` キーを使用（service_role keyではない）
- [ ] Supabase RLSポリシーが有効
- [ ] 環境変数がVercelで正しく設定されている

---

## 本番環境での注意事項

### データベース

- 本番環境は開発環境と同じSupabaseプロジェクトを使用
- RLSポリシーを必ず有効にする
- 定期的にバックアップを取得

### メール認証

- Supabaseのメール設定を確認
- 本番環境ではメール確認を有効化することを推奨

### モニタリング

- Vercel Analytics でパフォーマンスを監視
- Supabaseのログでエラーを確認

---

## Vercel CLI（オプション）

コマンドラインからデプロイしたい場合:

```bash
# Vercel CLIをインストール
npm install -g vercel

# プロジェクトディレクトリでログイン
vercel login

# デプロイ
vercel

# 本番環境にデプロイ
vercel --prod
```

---

## まとめ

デプロイが完了すると、以下が利用可能になります:

✅ 本番環境URL: `https://your-app.vercel.app`
✅ 自動デプロイ: GitHubにプッシュすると自動的に更新
✅ SSL/HTTPS: 自動的に有効
✅ グローバルCDN: 世界中から高速アクセス

---

## 次のステップ

- [ ] チームメンバーを招待（Settings → Team）
- [ ] カスタムドメインを設定
- [ ] Analytics を有効化
- [ ] エラー追跡ツール（Sentry等）の統合

おめでとうございます！アプリが公開されました🎉

---

## サポート

問題が発生した場合:
- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
