'use client'

import { useState, useEffect } from 'react'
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
  const [isMobile, setIsMobile] = useState(false)

  // Check mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Calculate totals by user (expenses and collections separately, then show net)
  const userTotals = new Map<string, { expenses: number; collections: number }>()

  // Process expenses (ensure expenses is an array)
  if (!expenses || !Array.isArray(expenses)) {
    return null
  }

  expenses.forEach((exp) => {
    const transactionType = (exp as any).transaction_type || 'expense'
    const rawName = exp.paid_by || 'Unknown'
    const userName = normalizeUserName(rawName)
    const amount = Number(exp.amount) || 0
    
    if (!userTotals.has(userName)) {
      userTotals.set(userName, { expenses: 0, collections: 0 })
    }
    
    const totals = userTotals.get(userName)!
    
    if (transactionType === 'collection') {
      totals.collections += amount
    } else {
      totals.expenses += amount
    }
  })

  // Convert to array, calculate net (expenses - collections), filter out Unknown entries, and sort by net (descending)
  const sortedTotals = Array.from(userTotals.entries())
    .map(([name, totals]) => ({
      name,
      expenses: totals.expenses,
      collections: totals.collections,
      net: totals.expenses - totals.collections, // Net = expenses - collections
    }))
    .filter((item) => item.name.toLowerCase() !== 'unknown')
    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net)) // Sort by absolute net value

  if (sortedTotals.length === 0) {
    return null
  }

  return (
    <div style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: isMobile ? '16px' : '24px',
      marginBottom: isMobile ? '16px' : '24px',
    }}>
      <h3 style={{
        fontSize: isMobile ? '12px' : '18px',
        fontWeight: 600,
        color: 'var(--text-primary)',
        marginBottom: isMobile ? '12px' : '20px',
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
        whiteSpace: 'nowrap',
      }}>
        Totals by User
      </h3>
      <div style={{ 
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
        msOverflowStyle: 'none',
        scrollbarWidth: 'none',
      }} className="scrollbar-hide">
        <table style={{ width: '100%', minWidth: isMobile ? '300px' : 'auto' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{
                textAlign: 'left',
                padding: isMobile ? '8px 12px' : '12px 16px',
                fontSize: isMobile ? '10px' : '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
              }}>Name</th>
              <th style={{
                textAlign: 'right',
                padding: isMobile ? '8px 12px' : '12px 16px',
                fontSize: isMobile ? '10px' : '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
              }}>Net Amount</th>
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
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  color: 'var(--text-primary)',
                  fontSize: isMobile ? '10px' : '14px',
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  <span style={{ 
                    color: userTotal.name.toLowerCase().includes('harsh') ? '#7E5C09' : 'inherit',
                    whiteSpace: 'nowrap',
                  }}>
                    {userTotal.name}
                  </span>
                </td>
                <td style={{
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  textAlign: 'right',
                  color: '#ff6b6b',
                  fontSize: isMobile ? '10px' : '14px',
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {userTotal.net !== 0 ? (
                    <span style={{ whiteSpace: 'nowrap' }}>
                      -{formatCurrency(Math.abs(userTotal.net))}
                    </span>
                  ) : (
                    <span style={{ whiteSpace: 'nowrap' }}>-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
