import { calculateSettlement, formatCurrency, type ExpenseWithParticipants } from '@/lib/calculations'
import type { Member } from '@/types/database'

interface SettlementSummaryProps {
  members: Member[]
  expenses: ExpenseWithParticipants[]
}

export function SettlementSummary({ members, expenses }: SettlementSummaryProps) {
  const settlement = calculateSettlement(members, expenses)

  if (members.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
        <p className="text-yellow-800">メンバーを追加してください</p>
      </div>
    )
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
        <p className="text-yellow-800">支出を追加してください</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">合計金額</p>
            <p className="text-3xl font-bold text-gray-900">
              {formatCurrency(settlement.totalAmount)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">一人当たり</p>
            <p className="text-3xl font-bold text-blue-600">
              {formatCurrency(settlement.perPersonAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* Member Balances */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">各メンバーの収支</h3>
        <div className="space-y-3">
          {settlement.memberBalances.map((balance) => (
            <div
              key={balance.memberId}
              className="bg-white rounded-lg p-4 border border-gray-200"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{balance.memberName}</h4>
                <span
                  className={`text-lg font-bold ${
                    balance.balance > 0
                      ? 'text-green-600'
                      : balance.balance < 0
                      ? 'text-red-600'
                      : 'text-gray-600'
                  }`}
                >
                  {balance.balance > 0 && '+'}
                  {formatCurrency(balance.balance)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">支払総額</p>
                  <p className="font-medium text-gray-900">
                    {formatCurrency(balance.totalPaid)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">負担額</p>
                  <p className="font-medium text-gray-900">
                    {formatCurrency(balance.shouldPay)}
                  </p>
                </div>
              </div>

              {/* Status */}
              <div className="mt-3 pt-3 border-t border-gray-200">
                {balance.balance > 0.01 ? (
                  <p className="text-sm text-green-700">
                    👍 {formatCurrency(balance.balance)}受け取る権利があります
                  </p>
                ) : balance.balance < -0.01 ? (
                  <p className="text-sm text-red-700">
                    💸 {formatCurrency(-balance.balance)}支払う必要があります
                  </p>
                ) : (
                  <p className="text-sm text-gray-600">✅ 精算済み</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transfers */}
      {settlement.transfers.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">精算方法</h3>
          <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
            {settlement.transfers.map((transfer, index) => (
              <div key={index} className="p-4">
                <div className="flex items-center">
                  <span className="font-medium text-gray-900">{transfer.from}</span>
                  <svg
                    className="w-5 h-5 mx-3 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                  <span className="font-medium text-gray-900">{transfer.to}</span>
                  <span className="ml-auto text-lg font-bold text-blue-600">
                    {formatCurrency(transfer.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 text-sm text-gray-600 text-center">
            💡 上記の送金を行うことで、全員の精算が完了します
          </p>
        </div>
      )}
    </div>
  )
}
