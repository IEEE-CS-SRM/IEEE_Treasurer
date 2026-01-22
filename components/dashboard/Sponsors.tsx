'use client'

import { useState, useEffect } from 'react'
import { formatCurrency } from '@/lib/utils'
import type { Expense } from '@/lib/types'

interface SponsorsProps {
  expenses: Expense[]
}

export default function Sponsors({ expenses }: SponsorsProps) {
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
  // Calculate total reimbursed by GradeX (check both expenses and collections)
  let totalReimbursed = 0

  // Process expenses (ensure expenses is an array)
  if (!expenses || !Array.isArray(expenses)) {
    return null
  }

  expenses.forEach((exp) => {
    const transactionType = (exp as any).transaction_type || 'expense'
    const paidBy = (exp.paid_by || '').toLowerCase().trim()
    const description = (exp.description || '').toLowerCase().trim()
    
    // Comprehensive matching for GradeX variations
    // Combine both fields for more flexible matching
    const combinedText = `${paidBy} ${description}`.toLowerCase()
    
    // Check for: "gradex", "grade x", "reimbursed by gradex", "reimbursed by grade x", etc.
    // Also handle "ReImbursed" (with capital I) - when lowercased it becomes "reimbursed"
    // Match if description contains "reimbursed" AND "gradex" (in any order)
    const hasReimbursed = combinedText.includes('reimbursed')
    const hasGradeX = combinedText.includes('gradex') || combinedText.includes('grade x')
    
    const matches = 
      hasGradeX || // Any mention of gradex
      (hasReimbursed && hasGradeX) || // Both reimbursed and gradex
      paidBy === 'gradex' ||
      paidBy === 'grade x' ||
      paidBy.includes('gradex') ||
      paidBy.includes('grade x')
    
    if (matches) {
      const amount = Number(exp.amount) || 0
      totalReimbursed += amount
      // Debug logging
      console.log('GradeX match found:', {
        description: exp.description,
        paid_by: exp.paid_by,
        transaction_type: transactionType,
        amount,
        totalReimbursed,
        combinedText
      })
    } else {
      // Debug: log entries that have "reimbursed" but don't match
      if (hasReimbursed) {
        console.log('Has "reimbursed" but no GradeX match:', {
          description: exp.description,
          paid_by: exp.paid_by,
          combinedText
        })
      }
    }
  })

  // Always show the section, even if total is 0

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
        Sponsors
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
              }}>Sponsor</th>
              <th style={{
                textAlign: 'right',
                padding: isMobile ? '8px 12px' : '12px 16px',
                fontSize: isMobile ? '10px' : '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
              }}>Total Amount Reimbursed</th>
            </tr>
          </thead>
          <tbody>
            <tr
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
                <span style={{ whiteSpace: 'nowrap' }}>GradeX</span>
              </td>
              <td style={{
                padding: isMobile ? '6px 10px' : '12px 16px',
                textAlign: 'right',
                color: '#4ade80',
                fontSize: isMobile ? '10px' : '14px',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                <span style={{ whiteSpace: 'nowrap' }}>+{formatCurrency(totalReimbursed)}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
