'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import type { Project, Expense } from '@/types/database'

export default function FullTestPage() {
  const supabase = createClient()

  // State
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<Project[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])

  // Test states
  const [testResults, setTestResults] = useState({
    auth: { success: false, message: '' },
    read: { success: false, message: '' },
    create: { success: false, message: '' },
  })

  // Login form
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

  // Load data (READ test)
  const loadData = useCallback(async () => {
    try {
      // Load projects
      const { data: projectData, error: projectError } = await supabase
        .from('hn_sp_projects')
        .select('*')
        .order('created_at', { ascending: false })

      if (projectError) throw projectError

      setProjects(projectData || [])

      // Load expenses
      const { data: expenseData, error: expenseError } = await supabase
        .from('hn_sp_expenses')
        .select('*')
        .order('date', { ascending: false })
        .limit(20)

      if (expenseError) throw expenseError

      setExpenses(expenseData || [])

      setTestResults(prev => ({
        ...prev,
        read: {
          success: true,
          message: `✅ データ読み取り成功: プロジェクト ${projectData?.length || 0}件、支出 ${expenseData?.length || 0}件`
        }
      }))
    } catch (error) {
      const err = error as Error
      setTestResults(prev => ({
        ...prev,
        read: { success: false, message: `❌ 読み取りエラー: ${err.message}` }
      }))
    }
  }, [supabase])

  // Load user on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)
        setTestResults(prev => ({
          ...prev,
          auth: {
            success: !!user,
            message: user ? `✅ ログイン中: ${user.email}` : '⚠️ 未ログイン'
          }
        }))

        if (user) {
          await loadData()
        }
      } catch (error) {
        const err = error as Error
        setTestResults(prev => ({
          ...prev,
          auth: { success: false, message: `❌ エラー: ${err.message}` }
        }))
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [supabase, loadData])

  // Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      if (data.user) {
        setUser(data.user)
        setTestResults(prev => ({
          ...prev,
          auth: { success: true, message: `✅ ログイン成功: ${data.user.email}` }
        }))
        await loadData()
      }
    } catch (error) {
      const err = error as Error
      setLoginError(err.message)
      setTestResults(prev => ({
        ...prev,
        auth: { success: false, message: `❌ ログイン失敗: ${err.message}` }
      }))
    } finally {
      setLoading(false)
    }
  }

  // Logout
  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProjects([])
    setExpenses([])
    setTestResults({
      auth: { success: false, message: '⚠️ ログアウトしました' },
      read: { success: false, message: '' },
      create: { success: false, message: '' },
    })
  }

  // Create test project (CREATE test)
  const handleCreateTestProject = async () => {
    if (!user) return

    setLoading(true)
    try {
      const testProject = {
        user_id: user.id,
        name: `テストプロジェクト ${new Date().toLocaleString('ja-JP')}`,
        description: '自動生成されたテストデータ',
        members: [
          { id: 'test-member-1', name: 'テストユーザーA' },
          { id: 'test-member-2', name: 'テストユーザーB' },
        ],
      }

      const { data: newProject, error: projectError } = await supabase
        .from('hn_sp_projects')
        .insert(testProject as never)
        .select()
        .single()

      if (projectError) throw projectError

      // Create test expense
      const testExpense = {
        project_id: (newProject as Project).id,
        member_id: 'test-member-1',
        member_name: 'テストユーザーA',
        amount: 5000,
        description: 'テスト支出',
        date: new Date().toISOString().split('T')[0],
      }

      const { error: expenseError } = await supabase
        .from('hn_sp_expenses')
        .insert(testExpense as never)

      if (expenseError) throw expenseError

      setTestResults(prev => ({
        ...prev,
        create: {
          success: true,
          message: `✅ データ作成成功: プロジェクト「${(newProject as Project).name}」と支出を作成しました`
        }
      }))

      // Reload data
      await loadData()
    } catch (error) {
      const err = error as Error
      setTestResults(prev => ({
        ...prev,
        create: { success: false, message: `❌ 作成エラー: ${err.message}` }
      }))
    } finally {
      setLoading(false)
    }
  }

  // Calculate project statistics
  const getProjectStats = (project: Project) => {
    const projectExpenses = expenses.filter(e => e.project_id === project.id)
    const total = projectExpenses.reduce((sum, e) => sum + Number(e.amount), 0)
    const count = projectExpenses.length
    return { total, count }
  }

  if (loading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">読み込み中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          📋 完全機能テスト
        </h1>

        {/* Test Results Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className={`p-4 rounded-lg ${testResults.auth.success ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
            <h3 className="font-semibold mb-2">1. 認証テスト</h3>
            <p className="text-sm">{testResults.auth.message}</p>
          </div>
          <div className={`p-4 rounded-lg ${testResults.read.success ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
            <h3 className="font-semibold mb-2">2. データ読み取り</h3>
            <p className="text-sm">{testResults.read.message || '未実行'}</p>
          </div>
          <div className={`p-4 rounded-lg ${testResults.create.success ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
            <h3 className="font-semibold mb-2">3. データ作成</h3>
            <p className="text-sm">{testResults.create.message || '未実行'}</p>
          </div>
        </div>

        {/* Login Form */}
        {!user && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">ログイン</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  メールアドレス
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  パスワード
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              {loginError && (
                <div className="text-red-600 text-sm">{loginError}</div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
              >
                {loading ? 'ログイン中...' : 'ログイン'}
              </button>
            </form>
            <div className="mt-4 text-sm text-center">
              <Link href="/auth/signup" className="text-blue-600 hover:underline">
                新規登録はこちら
              </Link>
            </div>
          </div>
        )}

        {/* User Info & Actions */}
        {user && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold mb-2">ユーザー情報</h2>
                <p className="text-sm text-gray-600">ID: {user.id}</p>
                <p className="text-sm text-gray-600">Email: {user.email}</p>
                <p className="text-sm text-gray-600">
                  登録日: {new Date(user.created_at).toLocaleString('ja-JP')}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
              >
                ログアウト
              </button>
            </div>

            <div className="flex gap-4">
              <button
                onClick={loadData}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
              >
                データ再読み込み
              </button>
              <button
                onClick={handleCreateTestProject}
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400"
              >
                テストデータ作成
              </button>
            </div>
          </div>
        )}

        {/* Projects List */}
        {user && projects.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">
              プロジェクト一覧 ({projects.length}件)
            </h2>
            <div className="space-y-4">
              {projects.map((project) => {
                const stats = getProjectStats(project)
                const members = project.members as Array<{ id: string; name: string }>
                return (
                  <div
                    key={project.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-lg">{project.name}</h3>
                        {project.description && (
                          <p className="text-sm text-gray-600">{project.description}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-blue-600">
                          ¥{stats.total.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {stats.count}件の支出
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="font-medium">メンバー:</span>
                      <span>{members.map(m => m.name).join(', ')}</span>
                      <span className="text-gray-400">({members.length}名)</span>
                    </div>
                    <div className="text-xs text-gray-400 mt-2">
                      作成日: {new Date(project.created_at).toLocaleString('ja-JP')}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Expenses List */}
        {user && expenses.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">
              最近の支出 ({expenses.length}件)
            </h2>
            <div className="overflow-x-auto">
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
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      金額
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {expenses.map((expense) => (
                    <tr key={expense.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {new Date(expense.date).toLocaleDateString('ja-JP')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {expense.member_name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {expense.description || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">
                        ¥{Number(expense.amount).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* No Data Message */}
        {user && projects.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
            <p className="text-yellow-800 mb-4">
              データがありません。サンプルデータを作成してください。
            </p>
            <div className="space-y-2 text-sm text-gray-700">
              <p>1. 「テストデータ作成」ボタンでテストプロジェクトを作成</p>
              <p>2. または <code className="bg-gray-900 text-white px-2 py-1 rounded">docs/SAMPLE_DATA.sql</code> を使用</p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-4 mt-8">
          <Link
            href="/test"
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
          >
            シンプルテストへ
          </Link>
          <Link
            href="/debug"
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
          >
            デバッグページへ
          </Link>
        </div>
      </div>
    </div>
  )
}
