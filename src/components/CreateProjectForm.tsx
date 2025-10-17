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
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Project Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          プロジェクト名 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="例: 沖縄旅行 2025"
          disabled={loading}
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          説明（任意）
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="例: 3月の沖縄旅行の精算"
          disabled={loading}
        />
      </div>

      {/* Members */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          メンバー <span className="text-red-500">*</span>
        </label>

        {/* Member Input */}
        <div className="flex gap-2 mb-3">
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
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="メンバー名を入力"
            disabled={loading}
          />
          <button
            type="button"
            onClick={handleAddMember}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors disabled:bg-gray-400"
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
                className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-md"
              >
                <span className="text-sm text-gray-900">{member.name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveMember(member.id)}
                  className="text-red-600 hover:text-red-800 text-sm"
                  disabled={loading}
                >
                  削除
                </button>
              </div>
            ))}
          </div>
        )}

        {members.length === 0 && (
          <p className="text-sm text-gray-500">メンバーを追加してください</p>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 font-medium"
        >
          {loading ? '作成中...' : 'プロジェクトを作成'}
        </button>
        <Link
          href="/"
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
        >
          キャンセル
        </Link>
      </div>
    </form>
  )
}
