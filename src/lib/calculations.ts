import type { Member } from '@/types/database'

export interface MemberBalance {
  memberId: string
  memberName: string
  totalPaid: number
  shouldPay: number
  balance: number
}

export interface Transfer {
  from: string
  to: string
  amount: number
}

export interface SettlementResult {
  totalAmount: number
  perPersonAmount: number
  memberBalances: MemberBalance[]
  transfers: Transfer[]
}

export interface ExpenseWithParticipants {
  id: string
  project_id: string
  member_id: string
  member_name: string
  amount: number
  description: string | null
  date: string
  participants: string[] | null
  created_at: string
}

/**
 * 精算結果を計算（参加者対応版）
 */
export function calculateSettlement(
  members: Member[],
  expenses: ExpenseWithParticipants[]
): SettlementResult {
  // 合計金額を計算
  const totalAmount = expenses.reduce((sum, e) => sum + Number(e.amount), 0)

  // 各メンバーの支払総額を計算
  const memberPaid: Record<string, number> = {}
  members.forEach(member => {
    memberPaid[member.id] = 0
  })

  expenses.forEach(expense => {
    if (memberPaid[expense.member_id] !== undefined) {
      memberPaid[expense.member_id] += Number(expense.amount)
    }
  })

  // 各メンバーの負担額を計算
  const memberShouldPay: Record<string, number> = {}
  members.forEach(member => {
    memberShouldPay[member.id] = 0
  })

  expenses.forEach(expense => {
    const amount = Number(expense.amount)

    // participantsがnullまたは未定義の場合は全員参加
    const participants = expense.participants || members.map(m => m.id)

    // 参加者数で割る
    const perParticipant = participants.length > 0 ? amount / participants.length : 0

    // 各参加者の負担額を加算
    participants.forEach(participantId => {
      if (memberShouldPay[participantId] !== undefined) {
        memberShouldPay[participantId] += perParticipant
      }
    })
  })

  // 一人当たりの平均負担額（参考値）
  const totalShouldPay = Object.values(memberShouldPay).reduce((sum, val) => sum + val, 0)
  const perPersonAmount = members.length > 0 ? totalShouldPay / members.length : 0

  // 各メンバーの収支を計算
  const memberBalances: MemberBalance[] = members.map(member => {
    const totalPaid = memberPaid[member.id] || 0
    const shouldPay = memberShouldPay[member.id] || 0
    const balance = totalPaid - shouldPay

    return {
      memberId: member.id,
      memberName: member.name,
      totalPaid,
      shouldPay,
      balance,
    }
  })

  // 送金計算
  const transfers = calculateTransfers(memberBalances)

  return {
    totalAmount,
    perPersonAmount,
    memberBalances,
    transfers,
  }
}

/**
 * 誰が誰にいくら支払うかを計算
 */
function calculateTransfers(balances: MemberBalance[]): Transfer[] {
  const transfers: Transfer[] = []

  // 支払うべき人（balance < 0）と受け取るべき人（balance > 0）に分ける
  const debtors = balances
    .filter(b => b.balance < -0.01) // 1円未満は無視
    .map(b => ({ ...b, remaining: -b.balance }))
    .sort((a, b) => b.remaining - a.remaining)

  const creditors = balances
    .filter(b => b.balance > 0.01) // 1円未満は無視
    .map(b => ({ ...b, remaining: b.balance }))
    .sort((a, b) => b.remaining - a.remaining)

  // 貪欲法で送金を計算
  let i = 0
  let j = 0

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i]
    const creditor = creditors[j]

    const amount = Math.min(debtor.remaining, creditor.remaining)

    if (amount > 0.01) {
      // 1円未満は無視
      transfers.push({
        from: debtor.memberName,
        to: creditor.memberName,
        amount: Math.round(amount),
      })
    }

    debtor.remaining -= amount
    creditor.remaining -= amount

    if (debtor.remaining < 0.01) i++
    if (creditor.remaining < 0.01) j++
  }

  return transfers
}

/**
 * 金額をフォーマット
 */
export function formatCurrency(amount: number): string {
  return `¥${Math.round(amount).toLocaleString()}`
}
