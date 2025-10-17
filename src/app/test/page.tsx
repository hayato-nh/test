import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function TestPage() {
  const supabase = await createClient()

  // 認証状態を確認
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  // データベース接続テスト
  let dbConnectionStatus = '未テスト'
  let dbError: string | null = null
  let projectCount = 0
  let expenseCount = 0

  try {
    // プロジェクト数を取得
    const { count: pCount, error: pError } = await supabase
      .from('hn_sp_projects')
      .select('*', { count: 'exact', head: true })

    if (pError) throw pError
    projectCount = pCount || 0

    // 支出数を取得
    const { count: eCount, error: eError } = await supabase
      .from('hn_sp_expenses')
      .select('*', { count: 'exact', head: true })

    if (eError) throw eError
    expenseCount = eCount || 0

    dbConnectionStatus = '成功'
  } catch (err) {
    const error = err as Error
    dbConnectionStatus = '失敗'
    dbError = error.message
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Supabase接続テスト
          </h1>

          {/* 認証状態 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              1. 認証状態
            </h2>
            <div className="bg-gray-50 rounded-lg p-4">
              {authError ? (
                <div className="text-red-600">
                  <p className="font-medium">❌ エラー</p>
                  <p className="text-sm mt-1">{authError.message}</p>
                </div>
              ) : user ? (
                <div className="text-green-600">
                  <p className="font-medium">✅ ログイン中</p>
                  <div className="mt-2 text-sm text-gray-700">
                    <p><strong>ユーザーID:</strong> {user.id}</p>
                    <p><strong>メール:</strong> {user.email}</p>
                    <p><strong>登録日:</strong> {new Date(user.created_at).toLocaleString('ja-JP')}</p>
                  </div>
                </div>
              ) : (
                <div className="text-yellow-600">
                  <p className="font-medium">⚠️ 未ログイン</p>
                  <p className="text-sm mt-1">認証機能は正常に動作していますが、ログインしていません</p>
                </div>
              )}
            </div>
          </div>

          {/* データベース接続 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              2. データベース接続
            </h2>
            <div className="bg-gray-50 rounded-lg p-4">
              {dbConnectionStatus === '成功' ? (
                <div className="text-green-600">
                  <p className="font-medium">✅ 接続成功</p>
                  <div className="mt-2 text-sm text-gray-700">
                    <p><strong>hn_sp_projects:</strong> {projectCount}件</p>
                    <p><strong>hn_sp_expenses:</strong> {expenseCount}件</p>
                  </div>
                </div>
              ) : (
                <div className="text-red-600">
                  <p className="font-medium">❌ 接続失敗</p>
                  {dbError && <p className="text-sm mt-1">{dbError}</p>}
                </div>
              )}
            </div>
          </div>

          {/* テーブル確認 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              3. テーブル構造確認
            </h2>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-2 text-sm text-gray-700">
                <p>✓ hn_sp_projects テーブル</p>
                <p>✓ hn_sp_expenses テーブル</p>
                <p className="text-xs text-gray-500 mt-2">
                  ※ テーブルが正しく作成されているかは「2. データベース接続」で確認できます
                </p>
              </div>
            </div>
          </div>

          {/* 環境変数確認 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              4. 環境変数
            </h2>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-2 text-sm text-gray-700">
                <p>
                  <strong>NEXT_PUBLIC_SUPABASE_URL:</strong>{' '}
                  {process.env.NEXT_PUBLIC_SUPABASE_URL ? (
                    <span className="text-green-600">✅ 設定済み</span>
                  ) : (
                    <span className="text-red-600">❌ 未設定</span>
                  )}
                </p>
                <p>
                  <strong>NEXT_PUBLIC_SUPABASE_ANON_KEY:</strong>{' '}
                  {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? (
                    <span className="text-green-600">✅ 設定済み</span>
                  ) : (
                    <span className="text-red-600">❌ 未設定</span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* 総合判定 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              総合判定
            </h2>
            <div className="bg-gray-50 rounded-lg p-4">
              {!authError && dbConnectionStatus === '成功' &&
               process.env.NEXT_PUBLIC_SUPABASE_URL &&
               process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? (
                <div className="text-green-600">
                  <p className="text-lg font-bold">🎉 すべてのテスト成功！</p>
                  <p className="text-sm mt-2 text-gray-700">
                    Supabaseとの接続が正常に確立されています。
                    {user ? 'ログインも完了しています。' : 'ログインすればアプリの開発を開始できます。'}
                  </p>
                </div>
              ) : (
                <div className="text-yellow-600">
                  <p className="text-lg font-bold">⚠️ 一部のテストが失敗しています</p>
                  <p className="text-sm mt-2 text-gray-700">
                    上記の各セクションを確認して、問題を解決してください。
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* アクションボタン */}
          <div className="flex flex-wrap gap-4">
            {!user && (
              <>
                <Link
                  href="/auth/login"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  ログイン
                </Link>
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  新規登録
                </Link>
              </>
            )}
            {user && (
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  ログアウト
                </button>
              </form>
            )}
            <Link
              href="/"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              ホームへ
            </Link>
          </div>
        </div>

        {/* 次のステップ */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            📝 次のステップ
          </h3>
          <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
            <li>環境変数（.env.local）を実際の値に設定</li>
            <li>開発サーバーを再起動（npm run dev）</li>
            <li>新規登録またはログインでテスト</li>
            <li>すべてのテストが成功したら、アプリの実装を開始</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
