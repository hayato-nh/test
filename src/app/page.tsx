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
    <div className="min-h-screen">
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl float-animation"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl float-animation" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 right-1/3 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl float-animation" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Header */}
      <header className="glass-strong sticky top-0 z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold gradient-text neon-text">割り勘アプリ</h1>
              <p className="text-sm text-gray-400 mt-1">
                {user.email}
              </p>
            </div>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="px-6 py-2.5 text-sm text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10 hover:border-white/20 hover:shadow-lg hover:shadow-purple-500/20"
              >
                ログアウト
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Action Bar */}
        <div className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">
              プロジェクト一覧
            </h2>
            <p className="text-sm text-gray-400">
              <span className="text-cyan-400 font-semibold text-lg">{projectStats.length}</span>
              <span className="ml-1">件のプロジェクト</span>
            </p>
          </div>
          <Link
            href="/projects/new"
            className="group relative inline-flex items-center px-8 py-3.5 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 text-white font-semibold rounded-2xl transition-all hover:scale-105 hover:shadow-2xl neon-glow overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <svg
              className="w-5 h-5 mr-2 relative z-10"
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
            <span className="relative z-10">新規プロジェクト</span>
          </Link>
        </div>

        {/* Project Grid */}
        {projectStats.length === 0 ? (
          <div className="glass rounded-3xl p-16 text-center border border-white/20">
            <div className="max-w-md mx-auto">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-2xl opacity-30 pulse-glow"></div>
                <svg
                  className="relative mx-auto h-20 w-20 text-cyan-400"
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
              </div>
              <h3 className="mt-6 text-2xl font-bold text-white">
                プロジェクトがありません
              </h3>
              <p className="mt-3 text-base text-gray-300">
                最初のプロジェクトを作成して、割り勘の精算を始めましょう。
              </p>
              <div className="mt-8">
                <Link
                  href="/projects/new"
                  className="inline-flex items-center px-8 py-3.5 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 text-white font-semibold rounded-2xl hover:scale-105 transition-all neon-glow"
                >
                  プロジェクトを作成
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projectStats.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="group relative block glass rounded-2xl overflow-hidden border border-white/20 hover:border-white/40 transition-all hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20"
              >
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-pink-600/10 to-cyan-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                <div className="relative p-6">
                  {/* Project Name & Description */}
                  <div className="mb-6">
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:gradient-text transition-all">
                      {project.name}
                    </h3>
                    {project.description && (
                      <p className="text-sm text-gray-400 line-clamp-2">
                        {project.description}
                      </p>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="space-y-4">
                    {/* Total Amount */}
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                      <span className="text-sm text-gray-400">合計金額</span>
                      <span className="text-2xl font-bold gradient-text">
                        ¥{project.totalAmount.toLocaleString()}
                      </span>
                    </div>

                    {/* Members & Expenses */}
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
                        <svg
                          className="w-5 h-5 text-purple-400"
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
                        <span className="text-white font-semibold">{project.memberCount}名</span>
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
                        <svg
                          className="w-5 h-5 text-cyan-400"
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
                        <span className="text-white font-semibold">{project.expenseCount}件</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="relative bg-white/5 px-6 py-3 border-t border-white/10">
                  <div className="text-xs text-gray-500">
                    作成日: {new Date(project.created_at).toLocaleDateString('ja-JP')}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Quick Links */}
        <div className="mt-16 pt-8 border-t border-white/10">
          <h3 className="text-sm font-medium text-gray-400 mb-4">クイックリンク</h3>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/test-full"
              className="text-sm text-cyan-400 hover:text-cyan-300 hover:underline transition-colors"
            >
              完全機能テスト
            </Link>
            <Link
              href="/debug"
              className="text-sm text-purple-400 hover:text-purple-300 hover:underline transition-colors"
            >
              デバッグページ
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
