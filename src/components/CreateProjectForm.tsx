'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createProject } from '@/app/actions/project'
import type { Member } from '@/types/database'

export function CreateProjectForm() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [members, setMembers] = useState<Member[]>([])
  const [memberName, setMemberName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAddMember = () => {
    if (!memberName.trim()) {
      setError('メンバー名を入力してください')
      return
    }

    if (members.some(m => m.name === memberName.trim())) {
      setError('同じ名前のメンバーが既に存在します')
      return
    }

    const newMember: Member = {
      id: `member-${Date.now()}`,
      name: memberName.trim(),
    }

    setMembers([...members, newMember])
    setMemberName('')
    setError('')
  }

  const handleRemoveMember = (memberId: string) => {
    setMembers(members.filter(m => m.id !== memberId))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('プロジェクト名を入力してください')
      return
    }

    if (members.length === 0) {
      setError('少なくとも1人のメンバーを追加してください')
      return
    }

    setLoading(true)

    const formData = new FormData()
    formData.append('name', name)
    formData.append('description', description)
    formData.append('members', JSON.stringify(members))

    const result = await createProject(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Project Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-white mb-2">
          プロジェクト名 <span className="text-pink-400">*</span>
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          placeholder="例: 沖縄旅行 2025"
          disabled={loading}
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-white mb-2">
          説明（任意）
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
          placeholder="例: 3月の沖縄旅行の精算"
          disabled={loading}
        />
      </div>

      {/* Members */}
      <div>
        <label className="block text-sm font-medium text-white mb-3">
          メンバー <span className="text-pink-400">*</span>
        </label>

        {/* Member Input */}
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddMember()
              }
            }}
            className="flex-1 px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
            placeholder="メンバー名を入力"
            disabled={loading}
          />
          <button
            type="button"
            onClick={handleAddMember}
            className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-purple-600 text-white rounded-xl hover:from-cyan-500 hover:to-purple-500 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
            disabled={loading}
          >
            追加
          </button>
        </div>

        {/* Member List */}
        {members.length > 0 && (
          <div className="space-y-2">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between bg-white/5 border border-white/20 px-4 py-3 rounded-xl hover:bg-white/10 transition-all"
              >
                <span className="text-sm text-white font-medium">{member.name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveMember(member.id)}
                  className="text-pink-400 hover:text-pink-300 text-sm font-medium transition-colors"
                  disabled={loading}
                >
                  削除
                </button>
              </div>
            ))}
          </div>
        )}

        {members.length === 0 && (
          <p className="text-sm text-gray-400">メンバーを追加してください</p>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-pink-500/10 border border-pink-500/30 text-pink-300 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <div className="flex gap-4 pt-6">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 text-white py-3.5 px-6 rounded-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold neon-glow"
        >
          {loading ? '作成中...' : 'プロジェクトを作成'}
        </button>
        <Link
          href="/"
          className="px-6 py-3.5 text-white bg-white/5 border border-white/20 rounded-xl hover:bg-white/10 transition-all font-medium"
        >
          キャンセル
        </Link>
      </div>
    </form>
  )
}
