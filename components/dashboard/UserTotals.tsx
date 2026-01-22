'use client'

import { formatCurrency } from '@/lib/utils'
import type { Expense } from '@/lib/types'

interface UserTotalsProps {
  expenses: Expense[]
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

export default function UserTotals({ expenses }: UserTotalsProps) {
  // Calculate totals by user (expenses only - exclude collections!)
  const userTotals = new Map<string, { expenses: number }>()

  // Process expenses (ensure expenses is an array)
  if (!expenses || !Array.isArray(expenses)) {
    return null
  }

  expenses.forEach((exp) => {
    const transactionType = (exp as any).transaction_type || 'expense'
    
    // Only count expenses (not collections) in user totals
    if (transactionType === 'collection') {
      return
    }
    
    const rawName = exp.paid_by || 'Unknown'
    const userName = normalizeUserName(rawName)
    const amount = Number(exp.amount) || 0
    
    if (!userTotals.has(userName)) {
      userTotals.set(userName, { expenses: 0 })
    }
    
    const totals = userTotals.get(userName)!
    totals.expenses += amount
  })

  // Convert to array, filter out Unknown entries, and sort by expenses (descending)
  const sortedTotals = Array.from(userTotals.entries())
    .map(([name, totals]) => ({
      name,
      expenses: totals.expenses,
    }))
    .filter((item) => item.name.toLowerCase() !== 'unknown')
    .sort((a, b) => b.expenses - a.expenses)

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
                  whiteSpace: 'nowrap',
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
