'use client'

import { useEffect, useState } from 'react'
import { formatCurrency } from '@/lib/utils'
import type { Expense, Order } from '@/lib/types'

interface TreasuryBoxProps {
  expenses: (Expense & { profiles?: { full_name: string; email: string } | null })[]
  orders: (Order & { profiles?: { full_name: string; email: string } | null })[]
}

export default function TreasuryBox({ expenses, orders }: TreasuryBoxProps) {
  const [treasury, setTreasury] = useState({
    totalCollections: 0,
    totalExpenses: 0,
    netTreasury: 0,
  })

  useEffect(() => {
    // Calculate collections from orders (positive)
    const collections = orders.reduce((sum, ord) => {
      return sum + (Number(ord.total_cost) || 0)
    }, 0)

    // Calculate expenses (negative)
    const expensesTotal = expenses.reduce((sum, exp) => {
      return sum + (Number(exp.amount) || 0)
    }, 0)

    // Net treasury = Collections - Expenses
    const netTreasury = collections - expensesTotal

    setTreasury({
      totalCollections: collections,
      totalExpenses: expensesTotal,
      netTreasury,
    })
  }, [expenses, orders])

  return (
    <div style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '24px',
      marginBottom: '24px',
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
    }}>
      <div style={{
        width: '64px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: treasury.netTreasury >= 0 ? 'rgba(74, 222, 128, 0.1)' : 'rgba(239, 68, 68, 0.1)',
        borderRadius: '12px',
        flexShrink: 0,
      }}>
        <svg 
          width="40" 
          height="40" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke={treasury.netTreasury >= 0 ? '#4ade80' : '#ef4444'} 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        >
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <path d="M8 10h8"></path>
          <path d="M8 14h8"></path>
          <path d="M12 6v4"></path>
        </svg>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '8px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Club Treasury
        </div>
        <div style={{
          fontSize: '32px',
          fontWeight: 700,
          color: treasury.netTreasury >= 0 ? '#4ade80' : '#ef4444',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          marginBottom: '4px',
        }}>
          {formatCurrency(treasury.netTreasury)}
        </div>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-tertiary)',
          display: 'flex',
          gap: '16px',
        }}>
          <span>Collections: <strong style={{ color: '#4ade80' }}>{formatCurrency(treasury.totalCollections)}</strong></span>
          <span>Expenses: <strong style={{ color: '#ef4444' }}>-{formatCurrency(treasury.totalExpenses)}</strong></span>
        </div>
      </div>
    </div>
  )
}
