'use client'

import { formatCurrency } from '@/lib/utils'
import type { Expense, Order } from '@/lib/types'

interface UserTotalsProps {
  expenses: (Expense & { profiles?: { full_name: string; email: string } | null })[]
  orders: (Order & { profiles?: { full_name: string; email: string } | null })[]
}

// Normalize user names (combine variations)
function normalizeUserName(name: string): string {
  if (!name) return 'Unknown'
  const lower = name.toLowerCase().trim()
  
  // Map "Treasurer" and variations of "Harsh" to "Harsh Agarwal"
  if (lower === 'treasurer' || lower === 'demo treasurer') {
    return 'Harsh Agarwal'
  }
  if (lower === 'harsh' || lower.startsWith('harsh ')) {
    return 'Harsh Agarwal'
  }
  
  return name.trim()
}

export default function UserTotals({ expenses, orders }: UserTotalsProps) {
  // Calculate totals by user
  const userTotals = new Map<string, { expenses: number; orders: number; total: number }>()

  // Process expenses
  expenses.forEach((exp) => {
    const rawName = exp.profiles?.full_name || (exp as any).paid_by || 'Unknown'
    const userName = normalizeUserName(rawName)
    const amount = Number(exp.amount) || 0
    
    if (!userTotals.has(userName)) {
      userTotals.set(userName, { expenses: 0, orders: 0, total: 0 })
    }
    
    const totals = userTotals.get(userName)!
    totals.expenses += amount
    totals.total -= amount // Expenses are negative
  })

  // Process orders
  orders.forEach((ord) => {
    const userName = ord.profiles?.full_name || 'Unknown'
    const amount = Number(ord.total_cost) || 0
    
    if (!userTotals.has(userName)) {
      userTotals.set(userName, { expenses: 0, orders: 0, total: 0 })
    }
    
    const totals = userTotals.get(userName)!
    totals.orders += amount
    totals.total += amount // Orders are positive
  })

  // Convert to array, filter out Unknown entries, and sort by total (descending)
  const sortedTotals = Array.from(userTotals.entries())
    .map(([name, totals]) => ({
      name,
      ...totals,
    }))
    .filter((item) => item.name.toLowerCase() !== 'unknown')
    .sort((a, b) => Math.abs(b.total) - Math.abs(a.total))

  if (sortedTotals.length === 0) {
    return null
  }

  return (
    <div style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '24px',
      marginBottom: '24px',
    }}>
      <h3 style={{
        fontSize: '18px',
        fontWeight: 600,
        color: 'var(--text-primary)',
        marginBottom: '20px',
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
      }}>
        Totals by User
      </h3>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{
                textAlign: 'left',
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Name</th>
              <th style={{
                textAlign: 'right',
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Expenses</th>
            </tr>
          </thead>
          <tbody>
            {sortedTotals.map((userTotal) => (
              <tr
                key={userTotal.name}
                style={{
                  borderBottom: '1px solid var(--border-color)',
                  transition: 'background 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-secondary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                <td style={{
                  padding: '12px 16px',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  fontWeight: 500,
                }}>
                  {userTotal.name}
                </td>
                <td style={{
                  padding: '12px 16px',
                  textAlign: 'right',
                  color: '#ff6b6b',
                  fontSize: '14px',
                  fontWeight: 500,
                }}>
                  {userTotal.expenses > 0 ? `-${formatCurrency(userTotal.expenses)}` : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
