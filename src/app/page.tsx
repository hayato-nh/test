import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import type { Project, Expense } from '@/types/database'

export default async function HomePage() {
  const supabase = await createClient()

  // 認証チェック
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // プロジェクト一覧を取得
  const { data: projects } = await supabase
    .from('hn_sp_projects')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  // すべての支出を取得（統計用）
  const { data: expenses } = await supabase
    .from('hn_sp_expenses')
    .select('*')

  // Type assertions
  const typedProjects = (projects || []) as unknown as Project[]
  const typedExpenses = (expenses || []) as unknown as Expense[]

  // プロジェクトごとの統計を計算
  const projectStats = typedProjects.map((project: Project) => {
    const projectExpenses = typedExpenses.filter(
      (e: Expense) => e.project_id === project.id
    )
    const total = projectExpenses.reduce((sum, e) => sum + Number(e.amount), 0)
    const count = projectExpenses.length
    const members = project.members as Array<{ id: string; name: string }>

    return {
      ...project,
      memberCount: members.length,
      expenseCount: count,
      totalAmount: total,
    }
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">割り勘アプリ</h1>
              <p className="text-sm text-gray-600 mt-1">
                {user.email}
              </p>
            </div>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                ログアウト
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Action Bar */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              プロジェクト一覧
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {projectStats.length}件のプロジェクト
            </p>
          </div>
          <Link
            href="/projects/new"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            新規プロジェクト
          </Link>
        </div>

        {/* Project Grid */}
        {projectStats.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="max-w-md mx-auto">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">
                プロジェクトがありません
              </h3>
              <p className="mt-2 text-sm text-gray-600">
                最初のプロジェクトを作成して、割り勘の精算を始めましょう。
              </p>
              <div className="mt-6">
                <Link
                  href="/projects/new"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  プロジェクトを作成
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projectStats.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="block bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-200"
              >
                <div className="p-6">
                  {/* Project Name & Description */}
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {project.name}
                    </h3>
                    {project.description && (
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {project.description}
                      </p>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="space-y-3">
                    {/* Total Amount */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">合計金額</span>
                      <span className="text-lg font-bold text-blue-600">
                        ¥{project.totalAmount.toLocaleString()}
                      </span>
                    </div>

                    {/* Members & Expenses */}
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center text-gray-600">
                        <svg
                          className="w-4 h-4 mr-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                          />
                        </svg>
                        {project.memberCount}名
                      </div>
                      <div className="flex items-center text-gray-600">
                        <svg
                          className="w-4 h-4 mr-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                          />
                        </svg>
                        {project.expenseCount}件
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                  <div className="text-xs text-gray-500">
                    作成日: {new Date(project.created_at).toLocaleDateString('ja-JP')}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Quick Links */}
        <div className="mt-12 border-t border-gray-200 pt-8">
          <h3 className="text-sm font-medium text-gray-700 mb-4">クイックリンク</h3>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/test-full"
              className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
            >
              完全機能テスト
            </Link>
            <Link
              href="/debug"
              className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
            >
              デバッグページ
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
