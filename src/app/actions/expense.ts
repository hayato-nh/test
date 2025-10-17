'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { ExpenseInsert } from '@/types/database'

export async function addExpense(
  projectId: string,
  memberId: string,
  memberName: string,
  amount: number,
  description: string,
  date: string,
  participants: string[] | null
) {
  const supabase = await createClient()

  // 認証チェック
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: '認証が必要です' }
  }

  // バリデーション
  if (!memberId || !memberName) {
    return { error: '支払者を選択してください' }
  }

  if (!amount || amount <= 0) {
    return { error: '金額は1円以上を入力してください' }
  }

  if (!date) {
    return { error: '日付を選択してください' }
  }

  // プロジェクトの所有者確認
  const { data: project, error: projectError } = await supabase
    .from('hn_sp_projects')
    .select('id')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single()

  if (projectError || !project) {
    return { error: 'プロジェクトが見つかりません' }
  }

  // 支出を作成
  const expenseData: ExpenseInsert = {
    project_id: projectId,
    member_id: memberId,
    member_name: memberName,
    amount: amount,
    description: description?.trim() || null,
    date: date,
    participants: participants,
  }

  const { error: insertError } = await supabase
    .from('hn_sp_expenses')
    .insert(expenseData as never)

  if (insertError) {
    return { error: '支出の登録に失敗しました: ' + insertError.message }
  }

  // キャッシュを再検証
  revalidatePath(`/projects/${projectId}`)

  return { success: true }
}
