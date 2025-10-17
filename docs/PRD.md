# PRD: シンプル割り勘アプリケーション

## プロジェクト概要

Next.jsを使用したシンプルな割り勘計算アプリケーション。複数のプロジェクトを管理し、各プロジェクト内でユーザー間の支出を記録・精算できる学習目的のWebアプリケーションです。

## 目的

学習を重視したテストプロジェクトとして、モダンなWebアプリケーション開発のベストプラクティスを習得しながら、実用的な割り勘計算機能を提供します。

---

## 主要機能

### 1. プロジェクト管理
- **プロジェクト登録**: 旅行、飲み会、共同生活費など、割り勘が必要なイベント単位でプロジェクトを作成
- **プロジェクト一覧**: 登録済みのプロジェクトを表示・選択
- **プロジェクト詳細**: 各プロジェクトの支出やメンバー情報を確認

### 2. ユーザー管理
- **メンバー登録**: プロジェクトごとに参加メンバーを登録
- **メンバー一覧**: プロジェクト内のメンバーを表示

### 3. 支出管理
- **支出登録**: 誰がいくら支払ったかを記録
  - 支払者
  - 金額
  - 説明（任意）
  - 日付
- **支出一覧**: プロジェクト内のすべての支出を表示

### 4. 精算計算
- **自動計算**: 各メンバーの支出合計と精算額を自動計算
- **精算結果表示**: 誰が誰にいくら支払うべきかを明確に表示
  - 各メンバーの支払総額
  - 各メンバーの負担額（合計 ÷ 人数）
  - 各メンバーの最終授受額（支払総額 - 負担額）

---

## テクノロジースタック

### フロントエンド
- **Next.js 14+** (App Router)
  - React Server Components
  - Server Actions
  - TypeScript
- **Tailwind CSS**
  - ユーティリティファーストなスタイリング
  - レスポンシブデザイン
- **Motion** (Framer Motion)
  - スムーズなアニメーション
  - UIの視覚的フィードバック

### バックエンド
- **Supabase**
  - PostgreSQLデータベース
  - リアルタイム機能
  - 認証（将来的に拡張可能）
  - RESTful API（自動生成）

### デプロイ
- **Vercel**
  - 自動デプロイメント
  - プレビュー環境
  - パフォーマンス最適化

---

## データベース設計

### テーブル構造

#### 1. projects（プロジェクト）
```sql
id: UUID (Primary Key)
name: TEXT (プロジェクト名)
description: TEXT (説明)
created_at: TIMESTAMP
```

#### 2. members（メンバー）
```sql
id: UUID (Primary Key)
project_id: UUID (Foreign Key → projects)
name: TEXT (メンバー名)
created_at: TIMESTAMP
```

#### 3. expenses（支出）
```sql
id: UUID (Primary Key)
project_id: UUID (Foreign Key → projects)
member_id: UUID (Foreign Key → members)
amount: NUMERIC (金額)
description: TEXT (説明)
date: DATE (日付)
created_at: TIMESTAMP
```

---

## ステップ・バイ・ステップ実装ガイド

### Phase 1: 環境セットアップ ⚙️

#### Step 1.1: Supabaseプロジェクト作成
1. [Supabase](https://supabase.com/)にアクセスしてアカウント作成
2. 新しいプロジェクトを作成
3. Project URLとAPI Keyを取得

#### Step 1.2: データベーステーブル作成
1. Supabase Dashboard → SQL Editorで以下のSQLを実行:

```sql
-- Projects table
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Members table
CREATE TABLE members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses table
CREATE TABLE expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX idx_members_project ON members(project_id);
CREATE INDEX idx_expenses_project ON expenses(project_id);
CREATE INDEX idx_expenses_member ON expenses(member_id);
```

#### Step 1.3: 環境変数設定
1. `.env.local`ファイルを作成:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

#### Step 1.4: 必要なパッケージインストール
```bash
npm install @supabase/supabase-js
npm install framer-motion
```

---

### Phase 2: 基本構造構築 🏗️

#### Step 2.1: Supabaseクライアント設定
**ファイル**: `lib/supabase.ts`
- Supabaseクライアントの初期化
- 型定義の作成

#### Step 2.2: データベース型定義
**ファイル**: `types/database.ts`
- ProjectType
- MemberType
- ExpenseType

#### Step 2.3: レイアウトとナビゲーション
**ファイル**: `app/layout.tsx`
- 基本レイアウト構造
- Tailwind CSSの適用
- フォント設定

---

### Phase 3: プロジェクト機能実装 📁

#### Step 3.1: プロジェクト一覧ページ
**ファイル**: `app/page.tsx`
- プロジェクト一覧の表示
- 新規プロジェクト作成ボタン
- プロジェクトカードコンポーネント

#### Step 3.2: プロジェクト作成機能
**ファイル**: `components/CreateProjectForm.tsx`
- フォームコンポーネント
- Server Actionを使ったデータ送信
- バリデーション

**ファイル**: `app/actions/project.ts`
- createProject Server Action
- エラーハンドリング

#### Step 3.3: プロジェクト詳細ページ
**ファイル**: `app/projects/[id]/page.tsx`
- プロジェクト情報表示
- メンバー一覧
- 支出一覧
- 精算結果

---

### Phase 4: メンバー機能実装 👥

#### Step 4.1: メンバー追加機能
**ファイル**: `components/AddMemberForm.tsx`
- メンバー追加フォーム
- プロジェクトIDとの紐付け

**ファイル**: `app/actions/member.ts`
- addMember Server Action

#### Step 4.2: メンバー一覧表示
**ファイル**: `components/MemberList.tsx`
- メンバーカード表示
- 削除機能（オプション）

---

### Phase 5: 支出機能実装 💰

#### Step 5.1: 支出登録機能
**ファイル**: `components/AddExpenseForm.tsx`
- 支出フォーム
  - 支払者選択（メンバーから選択）
  - 金額入力
  - 説明入力
  - 日付選択

**ファイル**: `app/actions/expense.ts`
- addExpense Server Action

#### Step 5.2: 支出一覧表示
**ファイル**: `components/ExpenseList.tsx`
- 支出カード表示
- 日付でソート
- 削除機能（オプション）

---

### Phase 6: 精算計算機能実装 🧮

#### Step 6.1: 精算ロジック実装
**ファイル**: `lib/calculations.ts`
- 合計金額計算
- 一人当たり負担額計算
- 各メンバーの授受額計算

#### Step 6.2: 精算結果表示
**ファイル**: `components/SettlementSummary.tsx`
- 各メンバーの支払総額
- 各メンバーの負担額
- 各メンバーの最終授受額（プラス/マイナス）
- 誰が誰にいくら支払うかの提案

**計算ロジック例**:
```
メンバーA: 支払総額 10,000円
メンバーB: 支払総額 5,000円
メンバーC: 支払総額 0円
合計: 15,000円

一人当たり負担: 15,000円 ÷ 3人 = 5,000円

最終授受額:
- メンバーA: 10,000円 - 5,000円 = +5,000円（受け取る）
- メンバーB: 5,000円 - 5,000円 = 0円（清算済み）
- メンバーC: 0円 - 5,000円 = -5,000円（支払う）

精算方法:
メンバーC → メンバーA: 5,000円
```

---

### Phase 7: UI/UX改善 ✨

#### Step 7.1: Framer Motionアニメーション
- ページ遷移アニメーション
- カードのホバーエフェクト
- フォーム送信時のローディング

#### Step 7.2: レスポンシブデザイン
- モバイル対応
- タブレット対応
- デスクトップ最適化

#### Step 7.3: エラーハンドリング
**ファイル**: `components/ErrorBoundary.tsx`
- エラー表示
- フォールバックUI

#### Step 7.4: ローディング状態
**ファイル**: `app/loading.tsx`
- スケルトンローダー
- サスペンス境界

---

### Phase 8: デプロイ 🚀

#### Step 8.1: Vercelへのデプロイ
1. GitHubリポジトリにプッシュ
2. Vercelアカウント作成
3. プロジェクトをインポート
4. 環境変数を設定
5. デプロイ実行

#### Step 8.2: 本番環境確認
- 機能テスト
- パフォーマンスチェック
- モバイル動作確認

---

## ディレクトリ構造

```
my-app/
├── app/
│   ├── page.tsx                    # トップページ（プロジェクト一覧）
│   ├── layout.tsx                  # ルートレイアウト
│   ├── loading.tsx                 # ローディングUI
│   ├── projects/
│   │   └── [id]/
│   │       └── page.tsx            # プロジェクト詳細ページ
│   └── actions/
│       ├── project.ts              # プロジェクト関連Server Actions
│       ├── member.ts               # メンバー関連Server Actions
│       └── expense.ts              # 支出関連Server Actions
├── components/
│   ├── CreateProjectForm.tsx       # プロジェクト作成フォーム
│   ├── AddMemberForm.tsx           # メンバー追加フォーム
│   ├── AddExpenseForm.tsx          # 支出追加フォーム
│   ├── MemberList.tsx              # メンバー一覧
│   ├── ExpenseList.tsx             # 支出一覧
│   ├── SettlementSummary.tsx       # 精算結果
│   └── ErrorBoundary.tsx           # エラーハンドリング
├── lib/
│   ├── supabase.ts                 # Supabaseクライアント
│   └── calculations.ts             # 精算計算ロジック
├── types/
│   └── database.ts                 # 型定義
├── docs/
│   └── PRD.md                      # このドキュメント
├── .env.local                      # 環境変数
└── package.json
```

---

## 重要な学習ポイント

### 1. Next.js App Router
- Server ComponentsとClient Componentsの使い分け
- Server Actionsによるデータ変更
- Dynamic Routingの実装

### 2. Supabase連携
- データベース設計とリレーション
- RESTful APIの利用
- リアルタイムデータの扱い

### 3. TypeScript
- 型安全なコード
- インターフェースと型定義
- ジェネリクス

### 4. Tailwind CSS
- ユーティリティクラスの活用
- レスポンシブデザイン
- カスタムスタイリング

### 5. 状態管理
- React Hooksの活用
- フォーム状態管理
- サーバー状態の同期

---

## 今後の拡張可能性

### 機能拡張
- ユーザー認証（Supabase Auth）
- プロジェクトの編集・削除
- 支出のカテゴリ分類
- グラフによる可視化
- PDF/CSVエクスポート
- 複数通貨対応

### 技術的改善
- ユニットテスト（Jest, React Testing Library）
- E2Eテスト（Playwright）
- パフォーマンス最適化
- PWA対応
- ダークモード

---

## まとめ

このPRDに従って実装することで、以下を習得できます:

1. **モダンなNext.js開発**: App RouterとServer Actionsの実践
2. **データベース設計**: リレーショナルデータベースの基礎
3. **フルスタック開発**: フロントエンドからバックエンドまで
4. **UIライブラリの活用**: Tailwind CSSとFramer Motion
5. **デプロイメント**: Vercelへの本番デプロイ

シンプルな構造を保ちながら、実用的なアプリケーションを作成できる設計となっています。
