'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { ProjectInsert } from '@/types/database'

export async function createProject(formData: FormData) {
  const supabase = await createClient()

  // 認証チェック
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: '認証が必要です' }
  }

  // フォームデータの取得
  const name = formData.get('name') as string
  const description = formData.get('description') as string
  const membersJson = formData.get('members') as string

  // バリデーション
  if (!name || name.trim() === '') {
    return { error: 'プロジェクト名は必須です' }
  }

  let members = []
  try {
    members = JSON.parse(membersJson || '[]')
  } catch {
    return { error: 'メンバーデータの形式が正しくありません' }
  }

  if (members.length === 0) {
    return { error: '少なくとも1人のメンバーを追加してください' }
  }

  // プロジェクト作成
  const projectData: ProjectInsert = {
    user_id: user.id,
    name: name.trim(),
    description: description?.trim() || null,
    members: members,
  }

  const { data, error } = await supabase
    .from('hn_sp_projects')
    .insert(projectData as never)
    .select()
    .single()

  if (error) {
    return { error: 'プロジェクトの作成に失敗しました: ' + error.message }
  }

  // Type assertion for data
  const project = data as unknown as { id: string }

  // キャッシュを再検証
  revalidatePath('/')
  revalidatePath(`/projects/${project.id}`)

  // プロジェクト詳細ページへリダイレクト
  redirect(`/projects/${project.id}`)
}
