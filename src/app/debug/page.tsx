import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'

export default async function DebugPage() {
  const supabase = await createClient()

  const results = {
    env: {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL || 'NOT SET',
      keyExists: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    },
    auth: { success: false, error: null as string | null, user: null as User | null },
    projects: { success: false, error: null as string | null, data: null as Record<string, unknown>[] | null },
    expenses: { success: false, error: null as string | null, data: null as Record<string, unknown>[] | null },
  }

  // Test 1: Auth
  try {
    const { data, error } = await supabase.auth.getUser()
    if (error) throw error
    results.auth.success = true
    results.auth.user = data.user
  } catch (err) {
    results.auth.error = (err as Error).message
  }

  // Test 2: Projects table
  try {
    const { data, error } = await supabase
      .from('hn_sp_projects')
      .select('*')
      .limit(5)

    if (error) throw error
    results.projects.success = true
    results.projects.data = data
  } catch (err) {
    results.projects.error = (err as Error).message
  }

  // Test 3: Expenses table
  try {
    const { data, error } = await supabase
      .from('hn_sp_expenses')
      .select('*')
      .limit(5)

    if (error) throw error
    results.expenses.success = true
    results.expenses.data = data
  } catch (err) {
    results.expenses.error = (err as Error).message
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">🔍 デバッグ情報</h1>

        {/* Environment */}
        <section className="mb-8 bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-400">環境変数</h2>
          <div className="space-y-2 font-mono text-sm">
            <div>
              <span className="text-gray-400">NEXT_PUBLIC_SUPABASE_URL:</span>{' '}
              <span className="text-green-400">{results.env.url}</span>
            </div>
            <div>
              <span className="text-gray-400">NEXT_PUBLIC_SUPABASE_ANON_KEY:</span>{' '}
              {results.env.keyExists ? (
                <span className="text-green-400">✓ SET</span>
              ) : (
                <span className="text-red-400">✗ NOT SET</span>
              )}
            </div>
          </div>
        </section>

        {/* Auth */}
        <section className="mb-8 bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-400">認証テスト</h2>
          {results.auth.success ? (
            <div>
              <div className="text-green-400 font-semibold mb-2">✓ 成功</div>
              {results.auth.user ? (
                <pre className="bg-gray-900 p-4 rounded overflow-x-auto text-xs">
                  {JSON.stringify(results.auth.user, null, 2)}
                </pre>
              ) : (
                <div className="text-yellow-400">未ログイン</div>
              )}
            </div>
          ) : (
            <div>
              <div className="text-red-400 font-semibold mb-2">✗ 失敗</div>
              <div className="bg-red-900 bg-opacity-30 border border-red-500 rounded p-4">
                <div className="font-semibold mb-2">エラーメッセージ:</div>
                <code className="text-sm">{results.auth.error}</code>
              </div>
            </div>
          )}
        </section>

        {/* Projects */}
        <section className="mb-8 bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-400">
            hn_sp_projects テーブル
          </h2>
          {results.projects.success ? (
            <div>
              <div className="text-green-400 font-semibold mb-2">
                ✓ 接続成功 ({results.projects.data?.length || 0}件)
              </div>
              {results.projects.data && results.projects.data.length > 0 ? (
                <pre className="bg-gray-900 p-4 rounded overflow-x-auto text-xs">
                  {JSON.stringify(results.projects.data, null, 2)}
                </pre>
              ) : (
                <div className="text-gray-400">データなし（テーブルは存在します）</div>
              )}
            </div>
          ) : (
            <div>
              <div className="text-red-400 font-semibold mb-2">✗ 失敗</div>
              <div className="bg-red-900 bg-opacity-30 border border-red-500 rounded p-4">
                <div className="font-semibold mb-2">エラーメッセージ:</div>
                <code className="text-sm">{results.projects.error}</code>

                {results.projects.error?.includes('does not exist') && (
                  <div className="mt-4 p-3 bg-yellow-900 bg-opacity-30 border border-yellow-500 rounded">
                    <div className="font-semibold text-yellow-400">💡 解決方法:</div>
                    <div className="text-sm mt-1">
                      テーブルが作成されていません。
                      <code className="bg-gray-900 px-2 py-1 rounded mx-1">
                        docs/DATABASE_SETUP.md
                      </code>
                      のSQLを実行してください。
                    </div>
                  </div>
                )}

                {results.projects.error?.includes('row-level security') && (
                  <div className="mt-4 p-3 bg-yellow-900 bg-opacity-30 border border-yellow-500 rounded">
                    <div className="font-semibold text-yellow-400">💡 解決方法:</div>
                    <div className="text-sm mt-1">
                      RLSポリシーが原因です。開発時は以下のSQLで無効化できます:
                      <pre className="bg-gray-900 p-2 rounded mt-2 text-xs">
                        ALTER TABLE hn_sp_projects DISABLE ROW LEVEL SECURITY;
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Expenses */}
        <section className="mb-8 bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-400">
            hn_sp_expenses テーブル
          </h2>
          {results.expenses.success ? (
            <div>
              <div className="text-green-400 font-semibold mb-2">
                ✓ 接続成功 ({results.expenses.data?.length || 0}件)
              </div>
              {results.expenses.data && results.expenses.data.length > 0 ? (
                <pre className="bg-gray-900 p-4 rounded overflow-x-auto text-xs">
                  {JSON.stringify(results.expenses.data, null, 2)}
                </pre>
              ) : (
                <div className="text-gray-400">データなし（テーブルは存在します）</div>
              )}
            </div>
          ) : (
            <div>
              <div className="text-red-400 font-semibold mb-2">✗ 失敗</div>
              <div className="bg-red-900 bg-opacity-30 border border-red-500 rounded p-4">
                <div className="font-semibold mb-2">エラーメッセージ:</div>
                <code className="text-sm">{results.expenses.error}</code>

                {results.expenses.error?.includes('does not exist') && (
                  <div className="mt-4 p-3 bg-yellow-900 bg-opacity-30 border border-yellow-500 rounded">
                    <div className="font-semibold text-yellow-400">💡 解決方法:</div>
                    <div className="text-sm mt-1">
                      テーブルが作成されていません。
                      <code className="bg-gray-900 px-2 py-1 rounded mx-1">
                        docs/DATABASE_SETUP.md
                      </code>
                      のSQLを実行してください。
                    </div>
                  </div>
                )}

                {results.expenses.error?.includes('row-level security') && (
                  <div className="mt-4 p-3 bg-yellow-900 bg-opacity-30 border border-yellow-500 rounded">
                    <div className="font-semibold text-yellow-400">💡 解決方法:</div>
                    <div className="text-sm mt-1">
                      RLSポリシーが原因です。開発時は以下のSQLで無効化できます:
                      <pre className="bg-gray-900 p-2 rounded mt-2 text-xs">
                        ALTER TABLE hn_sp_expenses DISABLE ROW LEVEL SECURITY;
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Summary */}
        <section className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-400">総合判定</h2>
          {results.projects.success && results.expenses.success ? (
            <div className="text-green-400 text-lg">
              🎉 すべてのテスト成功！データベースは正常に動作しています。
            </div>
          ) : (
            <div>
              <div className="text-yellow-400 text-lg mb-4">
                ⚠️ 一部のテストが失敗しています
              </div>
              <div className="text-sm space-y-2">
                <div>詳細は上記のエラーメッセージを確認してください。</div>
                <div>
                  トラブルシューティングガイド:{' '}
                  <code className="bg-gray-900 px-2 py-1 rounded">
                    docs/TROUBLESHOOTING.md
                  </code>
                </div>
              </div>
            </div>
          )}
        </section>

        <div className="mt-8 flex gap-4">
          <Link
            href="/test"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-medium"
          >
            テストページへ
          </Link>
          <Link
            href="/auth/login"
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded font-medium"
          >
            ログイン
          </Link>
        </div>
      </div>
    </div>
  )
}
