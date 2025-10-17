'use client'

import { useState } from 'react'
import { addMember } from '@/app/actions/member'

interface AddMemberFormProps {
  projectId: string
}

export function AddMemberForm({ projectId }: AddMemberFormProps) {
  const [memberName, setMemberName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!memberName.trim()) {
      setError('メンバー名を入力してください')
      return
    }

    setLoading(true)

    const result = await addMember(projectId, memberName)

    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      setMemberName('')
      setShowForm(false)
      setLoading(false)
    }
  }

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="inline-flex items-center px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
      >
        <svg
          className="w-4 h-4 mr-1"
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
        メンバー追加
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
      <div className="space-y-3">
        <div>
          <label htmlFor="memberName" className="block text-sm font-medium text-gray-700 mb-1">
            メンバー名
          </label>
          <input
            type="text"
            id="memberName"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="名前を入力"
            disabled={loading}
            autoFocus
          />
        </div>

        {error && (
          <div className="text-sm text-red-600">{error}</div>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400"
          >
            {loading ? '追加中...' : '追加'}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowForm(false)
              setMemberName('')
              setError('')
            }}
            className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300 transition-colors"
          >
            キャンセル
          </button>
        </div>
      </div>
    </form>
  )
}
