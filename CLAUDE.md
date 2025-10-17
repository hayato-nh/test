# CLAUDE.md - プロジェクトコンテキスト

## プロジェクト概要

**プロジェクト名**: シンプル割り勘アプリケーション

**目的**: Next.jsとSupabaseを使った学習向けの割り勘計算Webアプリケーション

**タイプ**: フルスタックWebアプリケーション（学習プロジェクト）

---

## 主要機能

1. **プロジェクト管理**: 旅行や飲み会など、割り勘が必要なイベントをプロジェクト単位で管理
2. **メンバー管理**: プロジェクトごとに参加メンバーを登録
3. **支出記録**: 誰がいくら支払ったかを記録
4. **自動精算計算**: 各メンバーの最終的な授受額を自動計算・表示

---

## 技術スタック

### フロントエンド
- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion**

### バックエンド
- **Supabase**
  - PostgreSQL Database
  - Email Authentication
  - Row Level Security (RLS)

### デプロイ
- **Vercel**

---

## データベース設計

### テーブル命名規則
**必須プレフィックス**: `hn_sp_`

例: `hn_sp_projects`, `hn_sp_expenses`

### テーブル構造（2テーブル）

#### 1. hn_sp_projects
- プロジェクトの基本情報とメンバーリスト
- メンバー情報はJSONB型で格納（テーブル数削減のため）

```sql
- id: UUID (PK)
- user_id: UUID (FK to auth.users)
- name: TEXT
- description: TEXT
- members: JSONB (メンバー配列)
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
```

**members構造**:
```json
[
  {"id": "member-uuid-1", "name": "田中太郎"},
  {"id": "member-uuid-2", "name": "佐藤花子"}
]
```

#### 2. hn_sp_expenses
- 支出記録

```sql
- id: UUID (PK)
- project_id: UUID (FK to hn_sp_projects)
- member_id: TEXT
- member_name: TEXT
- amount: NUMERIC(10,2)
- description: TEXT
- date: DATE
- created_at: TIMESTAMPTZ
```

### セキュリティ
- Row Level Security (RLS) 有効
- ユーザーは自分のプロジェクトとその関連データのみアクセス可能

---

## プロジェクト構造

```
my-app/
├── app/                       # Next.js App Router
│   ├── page.tsx              # トップページ（プロジェクト一覧）
│   ├── layout.tsx            # ルートレイアウト
│   ├── projects/
│   │   └── [id]/page.tsx     # プロジェクト詳細
│   └── actions/              # Server Actions
│       ├── project.ts
│       ├── member.ts
│       └── expense.ts
├── components/               # Reactコンポーネント
│   ├── CreateProjectForm.tsx
│   ├── AddMemberForm.tsx
│   ├── AddExpenseForm.tsx
│   ├── MemberList.tsx
│   ├── ExpenseList.tsx
│   └── SettlementSummary.tsx
├── lib/
│   ├── supabase.ts          # Supabaseクライアント
│   └── calculations.ts      # 精算計算ロジック
├── types/
│   └── database.ts          # 型定義
└── docs/                    # ドキュメント
    ├── PRD.md               # 製品要件定義
    └── DATABASE_SETUP.md    # DB セットアップガイド
```

---

## 開発ステータス

### ✅ 完了
- [x] プロジェクト企画
- [x] PRD作成
- [x] データベース設計
- [x] データベースセットアップガイド作成
- [x] Supabaseプロジェクト作成
- [x] Email認証設定

### 🔄 進行中
- [ ] データベーステーブル作成（Supabase SQL Editor）

### 📋 未着手
- [ ] 環境変数設定（.env.local）
- [ ] Supabaseクライアント実装
- [ ] 型定義作成
- [ ] 認証UI実装
- [ ] プロジェクト機能実装
- [ ] メンバー機能実装
- [ ] 支出機能実装
- [ ] 精算計算機能実装
- [ ] UI/UXの調整
- [ ] Vercelデプロイ

---

## 重要な設計判断

### なぜテーブルを2つにしたか？

**理由**:
1. **学習重視**: シンプルな構造で理解しやすい
2. **パフォーマンス**: JOINが少なく、クエリが高速
3. **柔軟性**: JSONB型でメンバー情報を柔軟に管理
4. **スケール**: 小規模アプリケーションには十分

**トレードオフ**:
- メンバー情報の正規化は犠牲になるが、このアプリの規模では問題なし
- メンバー単体での複雑なクエリは難しいが、要件上不要

---

## 精算計算ロジック

### 基本的な計算式

```
合計金額 = すべての支出の合計
一人当たり負担額 = 合計金額 ÷ メンバー数

各メンバーの授受額 = そのメンバーの支払総額 - 一人当たり負担額

プラスの場合: 受け取る権利がある
マイナスの場合: 支払う義務がある
```

### 例

```
メンバーA: 支払総額 10,000円
メンバーB: 支払総額 5,000円
メンバーC: 支払総額 0円
合計: 15,000円

一人当たり: 5,000円

授受額:
- A: +5,000円（受け取る）
- B: ±0円（清算済み）
- C: -5,000円（支払う）

→ CはAに5,000円支払う
```

---

## 環境変数

### 必要な環境変数（.env.local）

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 取得方法
1. Supabase Dashboard
2. Settings → API
3. Project URLとanon/public keyをコピー

---

## 次のステップ

1. **データベーステーブルの作成**
   - `docs/DATABASE_SETUP.md`のSQLをSupabaseで実行
   - テーブルが正しく作成されたか確認

2. **環境変数の設定**
   - `.env.local`ファイルを作成
   - SupabaseのURLとAPIキーを設定

3. **Supabaseクライアントの実装**
   - `lib/supabase.ts`を作成
   - 型安全なクライアントを実装

4. **認証機能の実装**
   - ログイン/サインアップページ
   - 認証状態の管理

---

## 学習ポイント

このプロジェクトを通じて以下を学習できます:

1. **Next.js App Router**: Server Components、Server Actions
2. **TypeScript**: 型安全な開発
3. **Supabase**: BaaS（Backend as a Service）の活用
4. **データベース設計**: リレーショナルデータベースとJSON型の使い分け
5. **認証**: Supabase Authの実装
6. **セキュリティ**: Row Level Security (RLS)
7. **UI/UX**: Tailwind CSSとFramer Motion
8. **デプロイ**: Vercelへのデプロイメント

---

## 参考ドキュメント

- **PRD**: `docs/PRD.md` - 製品要件定義書
- **DB Setup**: `docs/DATABASE_SETUP.md` - データベースセットアップガイド
- **Next.js**: https://nextjs.org/docs
- **Supabase**: https://supabase.com/docs
- **Tailwind CSS**: https://tailwindcss.com/docs

---

## 注意事項

### セキュリティ
- `.env.local`はGit管理しない（.gitignoreに含まれている）
- 本番環境では環境変数をVercelで設定
- RLSポリシーは必ず有効にする

### コーディング規約
- TypeScriptの型定義を必ず使用
- Server Componentsを優先、必要な場合のみClient Components
- Tailwind CSSのユーティリティクラスを活用
- コンポーネントは単一責任の原則に従う

### 命名規約
- テーブル: `hn_sp_[テーブル名]`
- コンポーネント: PascalCase（例: `CreateProjectForm.tsx`）
- 関数/変数: camelCase（例: `calculateTotal`）
- 型: PascalCase + Type接尾辞（例: `ProjectType`）

---

**最終更新**: 2025-10-14
