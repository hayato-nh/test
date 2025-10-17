import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { AddMemberForm } from '@/components/AddMemberForm'
import { AddExpenseForm } from '@/components/AddExpenseForm'
import { SettlementSummary } from '@/components/SettlementSummary'
import type { Member, Project } from '@/types/database'
import type { ExpenseWithParticipants } from '@/lib/calculations'

export default async function ProjectDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()

  // 認証チェック
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // プロジェクトを取得
  const { data: project, error: projectError } = await supabase
    .from('hn_sp_projects')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (projectError || !project) {
    notFound()
  }

  // Type assertions
  const typedProject = project as unknown as Project

  // 支出を取得
  const { data: expenses } = await supabase
    .from('hn_sp_expenses')
    .select('*')
    .eq('project_id', params.id)
    .order('date', { ascending: false })

  const typedExpenses = (expenses || []) as unknown as ExpenseWithParticipants[]
  const members = (typedProject.members as unknown as Member[]) || []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4 mb-2">
            <Link href="/" className="text-gray-600 hover:text-gray-900">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{typedProject.name}</h1>
              {typedProject.description && (
                <p className="text-sm text-gray-600 mt-1">{typedProject.description}</p>
              )}
            </div>
          </div>
          <div className="text-xs text-gray-500">
            作成日: {new Date(typedProject.created_at).toLocaleDateString('ja-JP')}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Members & Expenses */}
          <div className="lg:col-span-2 space-y-8">
            {/* Members Section */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  メンバー ({members.length}名)
                </h2>
                <AddMemberForm projectId={typedProject.id} />
              </div>

              {members.length === 0 ? (
                <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
                  <p className="text-gray-600">メンバーがいません</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="bg-white rounded-lg border border-gray-200 p-3 text-center"
                    >
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-blue-600 font-semibold">
                          {member.name.charAt(0)}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {member.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Expenses Section */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  支出一覧 ({typedExpenses.length}件)
                </h2>
              </div>

              <div className="space-y-4">
                <AddExpenseForm projectId={typedProject.id} members={members} />

                {typedExpenses.length === 0 ? (
                  <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
                    <p className="text-gray-600">支出がまだ登録されていません</p>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            日付
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            支払者
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            説明
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            参加者
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            金額
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {typedExpenses.map((expense) => {
                          const participantNames = expense.participants
                            ? expense.participants
                                .map(pId => members.find(m => m.id === pId)?.name)
                                .filter(Boolean)
                                .join(', ')
                            : '全員'

                          return (
                            <tr key={expense.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                                {new Date(expense.date).toLocaleDateString('ja-JP')}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {expense.member_name}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {expense.description || '-'}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                <span className={expense.participants ? 'text-orange-600' : 'text-gray-500'}>
                                  {participantNames}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">
                                ¥{Number(expense.amount).toLocaleString()}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Column - Settlement */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">精算結果</h2>
              <SettlementSummary members={members} expenses={typedExpenses} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
