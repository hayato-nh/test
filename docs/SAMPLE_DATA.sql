-- ============================================
-- サンプルデータ作成スクリプト
-- ============================================
-- このスクリプトを実行する前に、実際のユーザーIDを取得してください
-- 取得方法: SELECT auth.uid(); （ログイン後に実行）

-- ============================================
-- Step 1: 現在のユーザーIDを確認
-- ============================================
-- ログイン後にこのクエリを実行して、user_idを取得してください
SELECT auth.uid() AS my_user_id;

-- ============================================
-- Step 2: サンプルプロジェクトを作成
-- ============================================
-- 注意: 'YOUR_USER_ID_HERE' を実際のユーザーIDに置き換えてください

-- プロジェクト1: 沖縄旅行
INSERT INTO hn_sp_projects (user_id, name, description, members)
VALUES (
  'YOUR_USER_ID_HERE',
  '沖縄旅行 2025',
  '3月の沖縄旅行の精算',
  '[
    {"id": "member-001", "name": "田中太郎"},
    {"id": "member-002", "name": "佐藤花子"},
    {"id": "member-003", "name": "鈴木一郎"}
  ]'::jsonb
) RETURNING id, name;

-- プロジェクト2: 忘年会
INSERT INTO hn_sp_projects (user_id, name, description, members)
VALUES (
  'YOUR_USER_ID_HERE',
  '会社忘年会 2024',
  '部署の忘年会費用',
  '[
    {"id": "member-004", "name": "山田次郎"},
    {"id": "member-005", "name": "伊藤美咲"},
    {"id": "member-006", "name": "渡辺健太"},
    {"id": "member-007", "name": "小林舞"}
  ]'::jsonb
) RETURNING id, name;

-- プロジェクト3: シェアハウス
INSERT INTO hn_sp_projects (user_id, name, description, members)
VALUES (
  'YOUR_USER_ID_HERE',
  'シェアハウス共同費 11月',
  '光熱費と日用品代',
  '[
    {"id": "member-008", "name": "中村拓也"},
    {"id": "member-009", "name": "高橋さくら"}
  ]'::jsonb
) RETURNING id, name;

-- プロジェクト4: BBQパーティー
INSERT INTO hn_sp_projects (user_id, name, description, members)
VALUES (
  'YOUR_USER_ID_HERE',
  '夏BBQパーティー',
  '仲間とのBBQ費用',
  '[
    {"id": "member-010", "name": "加藤勇気"},
    {"id": "member-011", "name": "松本彩"},
    {"id": "member-012", "name": "木村翔太"},
    {"id": "member-013", "name": "吉田愛美"},
    {"id": "member-014", "name": "清水大輔"}
  ]'::jsonb
) RETURNING id, name;

-- プロジェクト5: 温泉旅行
INSERT INTO hn_sp_projects (user_id, name, description, members)
VALUES (
  'YOUR_USER_ID_HERE',
  '箱根温泉旅行',
  '友人との温泉旅行',
  '[
    {"id": "member-015", "name": "斎藤直樹"},
    {"id": "member-016", "name": "岡田結衣"}
  ]'::jsonb
) RETURNING id, name;

-- ============================================
-- Step 3: 作成されたプロジェクトIDを確認
-- ============================================
-- このクエリで作成されたプロジェクトのIDを確認してください
SELECT id, name, created_at
FROM hn_sp_projects
WHERE user_id = 'YOUR_USER_ID_HERE'
ORDER BY created_at DESC
LIMIT 5;

-- ============================================
-- Step 4: サンプル支出を作成
-- ============================================
-- 注意: 'PROJECT_ID_1', 'PROJECT_ID_2' などを実際のプロジェクトIDに置き換えてください

-- プロジェクト1（沖縄旅行）の支出
INSERT INTO hn_sp_expenses (project_id, member_id, member_name, amount, description, date)
VALUES
  ('PROJECT_ID_1', 'member-001', '田中太郎', 45000, 'ホテル宿泊費（3泊）', '2025-03-10'),
  ('PROJECT_ID_1', 'member-002', '佐藤花子', 18000, 'レンタカー代', '2025-03-10'),
  ('PROJECT_ID_1', 'member-001', '田中太郎', 12000, '夕食代（居酒屋）', '2025-03-11'),
  ('PROJECT_ID_1', 'member-003', '鈴木一郎', 8500, '昼食代（ステーキ）', '2025-03-11'),
  ('PROJECT_ID_1', 'member-002', '佐藤花子', 6000, 'お土産代', '2025-03-12');

-- プロジェクト2（忘年会）の支出
INSERT INTO hn_sp_expenses (project_id, member_id, member_name, amount, description, date)
VALUES
  ('PROJECT_ID_2', 'member-004', '山田次郎', 32000, '居酒屋代（1次会）', '2024-12-20'),
  ('PROJECT_ID_2', 'member-005', '伊藤美咲', 16000, 'カラオケ代（2次会）', '2024-12-20'),
  ('PROJECT_ID_2', 'member-006', '渡辺健太', 4000, 'タクシー代', '2024-12-20');

-- プロジェクト3（シェアハウス）の支出
INSERT INTO hn_sp_expenses (project_id, member_id, member_name, amount, description, date)
VALUES
  ('PROJECT_ID_3', 'member-008', '中村拓也', 15000, '電気・ガス・水道代', '2024-11-01'),
  ('PROJECT_ID_3', 'member-009', '高橋さくら', 8000, '日用品・食材', '2024-11-05'),
  ('PROJECT_ID_3', 'member-008', '中村拓也', 3000, 'トイレットペーパー等', '2024-11-15');

-- プロジェクト4（BBQ）の支出
INSERT INTO hn_sp_expenses (project_id, member_id, member_name, amount, description, date)
VALUES
  ('PROJECT_ID_4', 'member-010', '加藤勇気', 25000, '肉・野菜・飲み物', '2024-08-15'),
  ('PROJECT_ID_4', 'member-011', '松本彩', 8000, '調味料・紙皿等', '2024-08-15'),
  ('PROJECT_ID_4', 'member-012', '木村翔太', 12000, '炭・BBQグリルレンタル', '2024-08-15');

-- プロジェクト5（温泉）の支出
INSERT INTO hn_sp_expenses (project_id, member_id, member_name, amount, description, date)
VALUES
  ('PROJECT_ID_5', 'member-015', '斎藤直樹', 28000, '温泉宿泊費', '2024-10-05'),
  ('PROJECT_ID_5', 'member-016', '岡田結衣', 12000, '往復交通費（電車）', '2024-10-05'),
  ('PROJECT_ID_5', 'member-015', '斎藤直樹', 6000, '夕食追加料理', '2024-10-05');

-- ============================================
-- Step 5: データの確認
-- ============================================

-- プロジェクト一覧
SELECT
  id,
  name,
  description,
  jsonb_array_length(members) as member_count,
  created_at
FROM hn_sp_projects
WHERE user_id = 'YOUR_USER_ID_HERE'
ORDER BY created_at DESC;

-- 各プロジェクトの支出合計
SELECT
  p.name as project_name,
  COUNT(e.id) as expense_count,
  SUM(e.amount) as total_amount
FROM hn_sp_projects p
LEFT JOIN hn_sp_expenses e ON p.id = e.project_id
WHERE p.user_id = 'YOUR_USER_ID_HERE'
GROUP BY p.id, p.name
ORDER BY p.created_at DESC;

-- 全支出の詳細
SELECT
  p.name as project_name,
  e.member_name,
  e.amount,
  e.description,
  e.date
FROM hn_sp_expenses e
JOIN hn_sp_projects p ON e.project_id = p.id
WHERE p.user_id = 'YOUR_USER_ID_HERE'
ORDER BY e.date DESC, p.name;
