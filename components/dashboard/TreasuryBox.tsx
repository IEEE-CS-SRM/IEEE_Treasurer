'use client'

import { useEffect, useState } from 'react'
import { formatCurrency } from '@/lib/utils'
import type { Expense } from '@/lib/types'

interface TreasuryBoxProps {
  expenses: Expense[]
}

export default function TreasuryBox({ expenses }: TreasuryBoxProps) {
  const [treasury, setTreasury] = useState({
    totalExpenses: 0,
    totalCollections: 0,
    netTreasury: 0,
  })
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

  useEffect(() => {
    // Calculate expenses and collections
    // Ensure expenses is an array
    if (!expenses || !Array.isArray(expenses)) {
      setTreasury({
        totalExpenses: 0,
        totalCollections: 0,
        netTreasury: 0,
      })
      return
    }

    let expensesTotal = 0
    let collectionsTotal = 0

    expenses.forEach(exp => {
      const transactionType = (exp as any).transaction_type || 'expense'
      const amount = Number(exp.amount) || 0

      if (transactionType === 'collection') {
        collectionsTotal += amount
      } else {
        expensesTotal += amount
      }
    })

    // Net treasury = Collections - Expenses (collections are positive, expenses subtract)
    const netTreasury = collectionsTotal - expensesTotal

    setTreasury({
      totalExpenses: expensesTotal,
      totalCollections: collectionsTotal,
      netTreasury,
    })
  }, [expenses])

  return (
    <div style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: isMobile ? '16px' : '24px',
      marginBottom: isMobile ? '16px' : '24px',
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: isMobile ? 'flex-start' : 'center',
      gap: isMobile ? '16px' : '20px',
    }}>
        <div style={{
          width: isMobile ? '56px' : '64px',
          height: isMobile ? '56px' : '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: treasury.netTreasury >= 0 ? 'rgba(74, 222, 128, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          borderRadius: '12px',
          flexShrink: 0,
        }}>
          <svg 
            width={isMobile ? "32" : "40"} 
            height={isMobile ? "32" : "40"} 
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
      <div style={{ flex: 1, width: '100%' }}>
        <div style={{
          fontSize: isMobile ? '10px' : '12px',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: isMobile ? '6px' : '8px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          whiteSpace: 'nowrap',
        }}>
          Club Treasury
        </div>
        <div style={{
          fontSize: isMobile ? '16px' : '32px',
          fontWeight: 700,
          color: treasury.netTreasury >= 0 ? '#4ade80' : '#ef4444',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          marginBottom: isMobile ? '8px' : '4px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          <span style={{ whiteSpace: 'nowrap' }}>{formatCurrency(treasury.netTreasury)}</span>
        </div>
        <div style={{
          fontSize: isMobile ? '9px' : '12px',
          color: 'var(--text-tertiary)',
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: isMobile ? '4px' : '16px',
          flexWrap: 'nowrap',
        }}>
          <span style={{ whiteSpace: 'nowrap', fontSize: isMobile ? '9px' : '12px' }}>Expenses: <strong style={{ color: '#ef4444', whiteSpace: 'nowrap' }}>-{formatCurrency(treasury.totalExpenses)}</strong></span>
          <span style={{ whiteSpace: 'nowrap', fontSize: isMobile ? '9px' : '12px' }}>Collections: <strong style={{ color: '#4ade80', whiteSpace: 'nowrap' }}>+{formatCurrency(treasury.totalCollections)}</strong></span>
        </div>
      </div>
    </div>
  )
}
