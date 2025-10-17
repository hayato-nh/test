'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Project } from '@/types/database'

export async function addMember(projectId: string, memberName: string) {
  const supabase = await createClient()

  // 認証チェック
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: '認証が必要です' }
  }

  // バリデーション
  if (!memberName || memberName.trim() === '') {
    return { error: 'メンバー名は必須です' }
  }

  // プロジェクトを取得
  const { data: project, error: projectError } = await supabase
    .from('hn_sp_projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single()

  if (projectError || !project) {
    return { error: 'プロジェクトが見つかりません' }
  }

  // 既存のメンバーを取得
  const typedProject = project as unknown as Project
  const members = (typedProject.members as Array<{ id: string; name: string }>) || []

  // 重複チェック
  if (members.some(m => m.name === memberName.trim())) {
    return { error: '同じ名前のメンバーが既に存在します' }
  }

  // 新しいメンバーを追加
  const newMember = {
    id: `member-${Date.now()}`,
    name: memberName.trim(),
  }

  const updatedMembers = [...members, newMember]

  // プロジェクトを更新
  const { error: updateError } = await supabase
    .from('hn_sp_projects')
    .update({ members: updatedMembers } as never)
    .eq('id', projectId)

  if (updateError) {
    return { error: 'メンバーの追加に失敗しました: ' + updateError.message }
  }

  // キャッシュを再検証
  revalidatePath(`/projects/${projectId}`)

  return { success: true }
}
