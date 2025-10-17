'use client'

import { useState } from 'react'
import { addExpense } from '@/app/actions/expense'
import type { Member } from '@/types/database'

interface AddExpenseFormProps {
  projectId: string
  members: Member[]
}

export function AddExpenseForm({ projectId, members }: AddExpenseFormProps) {
  const [memberId, setMemberId] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([])
  const [allParticipants, setAllParticipants] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const handleToggleParticipant = (participantId: string) => {
    if (selectedParticipants.includes(participantId)) {
      setSelectedParticipants(selectedParticipants.filter(id => id !== participantId))
    } else {
      setSelectedParticipants([...selectedParticipants, participantId])
    }
  }

  const handleAllParticipantsChange = (checked: boolean) => {
    setAllParticipants(checked)
    if (checked) {
      setSelectedParticipants([])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!memberId) {
      setError('支払者を選択してください')
      return
    }

    const amountNum = parseFloat(amount)
    if (!amountNum || amountNum <= 0) {
      setError('金額は1円以上を入力してください')
      return
    }

    if (!allParticipants && selectedParticipants.length === 0) {
      setError('参加者を少なくとも1人選択してください')
      return
    }

    const member = members.find(m => m.id === memberId)
    if (!member) {
      setError('メンバーが見つかりません')
      return
    }

    setLoading(true)

    const participantsToSave = allParticipants ? null : selectedParticipants

    const result = await addExpense(
      projectId,
      memberId,
      member.name,
      amountNum,
      description,
      date,
      participantsToSave
    )

    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      // フォームをリセット
      setMemberId('')
      setAmount('')
      setDescription('')
      setDate(new Date().toISOString().split('T')[0])
      setSelectedParticipants([])
      setAllParticipants(true)
      setShowForm(false)
      setLoading(false)
    }
  }

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
      >
        <svg
          className="w-5 h-5 mr-2"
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
        支出を追加
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">支出を追加</h3>

      <div className="space-y-4">
        {/* Member Select */}
        <div>
          <label htmlFor="memberId" className="block text-sm font-medium text-gray-700 mb-1">
            支払者 <span className="text-red-500">*</span>
          </label>
          <select
            id="memberId"
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          >
            <option value="">選択してください</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>

        {/* Amount */}
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
            金額 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2 text-gray-500">¥</span>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
              min="1"
              step="1"
              disabled={loading}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            説明（任意）
          </label>
          <input
            type="text"
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例: ホテル宿泊費"
            disabled={loading}
          />
        </div>

        {/* Date */}
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
            日付 <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
        </div>

        {/* Participants */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            参加者 <span className="text-red-500">*</span>
          </label>

          {/* All Participants Checkbox */}
          <div className="mb-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={allParticipants}
                onChange={(e) => handleAllParticipantsChange(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                disabled={loading}
              />
              <span className="ml-2 text-sm text-gray-900">全員参加</span>
            </label>
            <p className="ml-6 text-xs text-gray-500">
              チェックを外すと、特定のメンバーだけを選択できます
            </p>
          </div>

          {/* Individual Participants */}
          {!allParticipants && (
            <div className="border border-gray-200 rounded-md p-3 bg-gray-50">
              <p className="text-xs text-gray-600 mb-2">参加したメンバーを選択:</p>
              <div className="space-y-2">
                {members.map((member) => (
                  <label key={member.id} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedParticipants.includes(member.id)}
                      onChange={() => handleToggleParticipant(member.id)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      disabled={loading}
                    />
                    <span className="ml-2 text-sm text-gray-900">{member.name}</span>
                  </label>
                ))}
              </div>
              {selectedParticipants.length > 0 && (
                <p className="mt-2 text-xs text-blue-600">
                  {selectedParticipants.length}人が選択されています
                </p>
              )}
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md text-sm">
            {error}
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400"
          >
            {loading ? '追加中...' : '追加'}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowForm(false)
              setError('')
            }}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
          >
            キャンセル
          </button>
        </div>
      </div>
    </form>
  )
}
