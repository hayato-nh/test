# 実装計画

## 現在の状況

✅ **完了済み**:
- データベース構築（hn_sp_projects, hn_sp_expenses）
- 認証機能（ログイン・新規登録・ログアウト）
- Supabase接続とCRUD操作テスト
- サンプルデータ

---

## 次に実装する機能

### Phase 1: 基本画面とナビゲーション 🏗️

#### 1.1 ホームページ（プロジェクト一覧）
**ファイル**: `src/app/page.tsx`

**機能**:
- ログイン中のユーザーのプロジェクト一覧を表示
- 各プロジェクトカードに以下を表示:
  - プロジェクト名
  - メンバー数
  - 支出合計金額
  - 支出件数
- 「新規プロジェクト作成」ボタン
- 未ログイン時はログインページへリダイレクト

**実装時間**: 30分

---

#### 1.2 プロジェクト作成フォーム
**ファイル**: `src/components/CreateProjectForm.tsx`

**機能**:
- プロジェクト名入力
- 説明入力（任意）
- メンバー追加機能
  - 名前入力フィールド
  - 「追加」ボタン
  - メンバーリスト表示
  - 削除ボタン
- 「作成」ボタン

**Server Action**: `src/app/actions/project.ts`
- createProject関数
- バリデーション
- エラーハンドリング

**実装時間**: 45分

---

### Phase 2: プロジェクト詳細画面 📊

#### 2.1 プロジェクト詳細ページ
**ファイル**: `src/app/projects/[id]/page.tsx`

**機能**:
- プロジェクト情報表示
- メンバー一覧表示
- 支出一覧表示
- 精算結果表示
- 「メンバー追加」ボタン
- 「支出追加」ボタン

**実装時間**: 1時間

---

#### 2.2 メンバー追加フォーム
**ファイル**: `src/components/AddMemberForm.tsx`

**機能**:
- メンバー名入力
- プロジェクトのメンバーリストに追加
- モーダルまたはインラインフォーム

**Server Action**: `src/app/actions/member.ts`
- addMember関数（プロジェクトのmembers JSONBを更新）

**実装時間**: 30分

---

#### 2.3 支出追加フォーム
**ファイル**: `src/components/AddExpenseForm.tsx`

**機能**:
- 支払者選択（プロジェクトのメンバーから）
- 金額入力
- 説明入力（任意）
- 日付選択（デフォルト: 今日）
- 「登録」ボタン

**Server Action**: `src/app/actions/expense.ts`
- addExpense関数

**実装時間**: 45分

---

### Phase 3: 精算計算機能 🧮

#### 3.1 精算計算ロジック
**ファイル**: `src/lib/calculations.ts`

**関数**:
```typescript
// 精算結果の計算
export function calculateSettlement(
  members: Member[],
  expenses: Expense[]
): SettlementResult

// 誰が誰にいくら支払うかを計算
export function calculateTransfers(
  balances: Record<string, number>
): Transfer[]
```

**実装時間**: 1時間

---

#### 3.2 精算結果表示コンポーネント
**ファイル**: `src/components/SettlementSummary.tsx`

**表示内容**:
- 合計金額
- 一人当たり負担額
- 各メンバーの支払総額と授受額
- 精算方法の提案（「AさんがBさんに¥X支払う」）

**実装時間**: 45分

---

### Phase 4: UI/UX改善 ✨

#### 4.1 レイアウトとナビゲーション
**ファイル**: `src/app/layout.tsx`

**機能**:
- ヘッダー（アプリ名、ユーザー情報、ログアウトボタン）
- ナビゲーションメニュー
- レスポンシブデザイン

**実装時間**: 30分

---

#### 4.2 ローディング状態
**ファイル**:
- `src/app/loading.tsx`
- `src/app/projects/[id]/loading.tsx`

**機能**:
- スケルトンローダー
- スピナー

**実装時間**: 20分

---

#### 4.3 エラー処理
**ファイル**:
- `src/app/error.tsx`
- `src/app/projects/[id]/error.tsx`

**機能**:
- エラーメッセージ表示
- リトライボタン

**実装時間**: 20分

---

### Phase 5: 追加機能（オプション） 🚀

#### 5.1 プロジェクト編集・削除
- プロジェクト名・説明の編集
- プロジェクトの削除
- 確認ダイアログ

**実装時間**: 45分

---

#### 5.2 支出編集・削除
- 支出の編集
- 支出の削除
- 確認ダイアログ

**実装時間**: 30分

---

#### 5.3 メンバー削除
- メンバーの削除
- 関連支出の処理

**実装時間**: 30分

---

## 実装の順序（推奨）

### ステップ1: 最小限の動作アプリ（MVP）
**目標**: プロジェクト作成→支出登録→精算結果表示

1. ✅ ホームページ（プロジェクト一覧） - 30分
2. ✅ プロジェクト作成フォーム - 45分
3. ✅ プロジェクト詳細ページ（骨組み） - 1時間
4. ✅ 支出追加フォーム - 45分
5. ✅ 精算計算ロジック - 1時間
6. ✅ 精算結果表示 - 45分

**合計**: 約5時間

---

### ステップ2: 完全機能
**目標**: メンバー管理を含む完全版

7. ✅ メンバー追加フォーム - 30分
8. ✅ レイアウト改善 - 30分
9. ✅ ローディング・エラー処理 - 40分

**合計**: 約1時間40分

---

### ステップ3: 拡張機能（オプション）
**目標**: 編集・削除機能

10. ✅ プロジェクト編集・削除 - 45分
11. ✅ 支出編集・削除 - 30分
12. ✅ メンバー削除 - 30分

**合計**: 約1時間45分

---

## 技術的なポイント

### Server Actionsの使用
```typescript
'use server'

export async function createProject(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: '認証が必要です' }
  }

  // プロジェクト作成処理
}
```

### クライアントコンポーネントでの状態管理
```typescript
'use client'

export function CreateProjectForm() {
  const [members, setMembers] = useState<Member[]>([])

  // フォーム処理
}
```

### 動的ルートでのデータ取得
```typescript
export default async function ProjectPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const { data: project } = await supabase
    .from('hn_sp_projects')
    .select('*')
    .eq('id', params.id)
    .single()

  // レンダリング
}
```

---

## 開発のヒント

### 1. 段階的に実装
- まず基本機能を動かす
- 次にUI/UXを改善
- 最後に追加機能

### 2. テストしながら進める
- 各機能実装後、動作確認
- サンプルデータで検証

### 3. シンプルに保つ
- 学習目的なので、複雑にしすぎない
- 必要最小限の機能から始める

### 4. Supabaseのリアルタイム機能（将来）
```typescript
// 将来的に追加可能
supabase
  .channel('projects')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'hn_sp_projects'
  }, payload => {
    // データ更新時の処理
  })
  .subscribe()
```

---

## 次のアクション

**すぐに始められること**:

1. **ホームページの実装**から開始
   - 既存の`src/app/page.tsx`を編集
   - `/test-full`ページのコードを参考にする

2. 実装が完了したら、動作確認
   - サンプルデータで動作テスト
   - 新規データ作成テスト

準備ができたら「ホームページを実装してください」とお伝えください！
一緒にステップバイステップで実装していきましょう。
