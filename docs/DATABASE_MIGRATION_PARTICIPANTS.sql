-- ============================================
-- データベース移行: 参加者機能の追加
-- ============================================
-- 支出テーブルに「参加者」カラムを追加して、
-- 特定のメンバーだけが参加した支出に対応します

-- ============================================
-- Step 1: 新しいカラムを追加
-- ============================================

-- participants カラムを追加（参加者のIDリスト）
ALTER TABLE hn_sp_expenses
ADD COLUMN IF NOT EXISTS participants TEXT[] DEFAULT NULL;

-- ============================================
-- Step 2: 既存データの移行
-- ============================================
-- 既存の支出は全員参加として扱うため、NULLのまま
-- （NULLの場合は全員参加とみなすロジックをアプリ側で実装）

-- 確認: 既存データをチェック
SELECT
  id,
  member_name,
  amount,
  participants
FROM hn_sp_expenses
LIMIT 10;

-- ============================================
-- Step 3: テストデータの追加（オプション）
-- ============================================
-- 一部のメンバーだけが参加した支出の例

-- 例: 沖縄旅行でmember-001とmember-002だけがレンタカーを使用
-- UPDATE hn_sp_expenses
-- SET participants = ARRAY['member-001', 'member-002']
-- WHERE description = 'レンタカー代';

-- ============================================
-- 完了確認
-- ============================================
-- テーブル構造を確認
\d hn_sp_expenses;

-- カラムが追加されたことを確認
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'hn_sp_expenses'
ORDER BY ordinal_position;
