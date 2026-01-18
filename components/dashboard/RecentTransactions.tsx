'use client'

import { useState } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Expense, Order, UserRole } from '@/lib/types'
import AddExpenseForm from './AddExpenseForm'
import AddCollectionForm from './AddCollectionForm'

const ExpenseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23"></line>
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
  </svg>
)

const OrderIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
    <line x1="3" y1="6" x2="21" y2="6"></line>
    <path d="M16 10a4 4 0 0 1-8 0"></path>
  </svg>
)

interface RecentTransactionsProps {
  expenses: (Expense & { profiles?: { full_name: string; email: string } | null })[]
  orders: (Order & { profiles?: { full_name: string; email: string } | null })[]
  userRole?: UserRole
  onRefresh?: () => void
}

export default function RecentTransactions({ expenses, orders, userRole, onRefresh }: RecentTransactionsProps) {
  const [showAddExpense, setShowAddExpense] = useState(false)
  const [showAddCollection, setShowAddCollection] = useState(false)

  // Combine and sort transactions by date
  const transactions = [
    ...expenses.map(exp => ({
      id: exp.id,
      type: 'expense' as const,
      description: exp.description || 'N/A',
      amount: -Number(exp.amount),
      date: exp.date,
      status: exp.status,
      user: exp.profiles?.full_name || 'Unknown',
      createdAt: exp.created_at,
    })),
    ...orders.map(ord => ({
      id: ord.id,
      type: 'order' as const,
      description: `${ord.item_name} (${ord.quantity}x)`,
      amount: Number(ord.total_cost),
      date: ord.expected_delivery_date || ord.created_at.split('T')[0],
      status: ord.status,
      user: ord.profiles?.full_name || 'Unknown',
      createdAt: ord.created_at,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)

  const getStatusStyle = (status: string) => {
    const lowerStatus = status.toLowerCase()
    switch (lowerStatus) {
      case 'approved':
      case 'delivered':
        return {
          color: '#4ade80',
          background: 'rgba(74, 222, 128, 0.1)',
          border: '1px solid rgba(74, 222, 128, 0.3)',
        }
      case 'pending':
        return {
          color: '#fbbf24',
          background: 'rgba(251, 191, 36, 0.1)',
          border: '1px solid rgba(251, 191, 36, 0.3)',
        }
      case 'rejected':
        return {
          color: '#ef4444',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
        }
      case 'ordered':
        return {
          color: '#60a5fa',
          background: 'rgba(96, 165, 250, 0.1)',
          border: '1px solid rgba(96, 165, 250, 0.3)',
        }
      default:
        return {
          color: 'var(--text-secondary)',
          background: 'rgba(245, 245, 245, 0.05)',
          border: '1px solid var(--border-color)',
        }
    }
  }

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Recent Transactions
        </h3>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => {
              setShowAddExpense(!showAddExpense)
              setShowAddCollection(false)
            }}
            style={{
              padding: '8px 16px',
              background: showAddExpense ? 'var(--text-primary)' : 'transparent',
              color: showAddExpense ? 'var(--bg-primary)' : 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}
          >
            {showAddExpense ? 'Cancel' : '+ Add Expense'}
          </button>
          <button
            onClick={() => {
              setShowAddCollection(!showAddCollection)
              setShowAddExpense(false)
            }}
            style={{
              padding: '8px 16px',
              background: showAddCollection ? 'var(--text-primary)' : 'transparent',
              color: showAddCollection ? 'var(--bg-primary)' : 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}
          >
            {showAddCollection ? 'Cancel' : '+ Add Collection'}
          </button>
        </div>
      </div>

      {showAddExpense && (
        <AddExpenseForm
          onSuccess={() => {
            setShowAddExpense(false)
            onRefresh?.()
          }}
          onCancel={() => setShowAddExpense(false)}
        />
      )}

      {showAddCollection && (
        <AddCollectionForm
          onSuccess={() => {
            setShowAddCollection(false)
            onRefresh?.()
          }}
          onCancel={() => setShowAddCollection(false)}
        />
      )}

      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '24px',
      }}>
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
              }}>Type</th>
              <th style={{
                textAlign: 'left',
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Description</th>
              <th style={{
                textAlign: 'left',
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Amount</th>
              <th style={{
                textAlign: 'left',
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Date</th>
              <th style={{
                textAlign: 'left',
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Status</th>
              <th style={{
                textAlign: 'left',
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>User</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((txn) => (
              <tr
                key={txn.id}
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
                <td style={{ padding: '12px 16px' }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    background: 'var(--bg-secondary)',
                    color: 'var(--text-secondary)',
                  }}>
                    {txn.type === 'expense' ? <ExpenseIcon /> : <OrderIcon />}
                  </div>
                </td>
                <td style={{ padding: '12px 16px', color: 'var(--text-primary)' }}>
                  {txn.description}
                </td>
                <td style={{
                  padding: '12px 16px',
                  fontWeight: 500,
                  color: txn.amount < 0 ? '#ff6b6b' : '#4ade80',
                }}>
                  {txn.amount < 0 ? '-' : '+'}{formatCurrency(Math.abs(txn.amount))}
                </td>
                <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>
                  {formatDate(txn.date)}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{
                    fontSize: '12px',
                    textTransform: 'capitalize',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    display: 'inline-block',
                    ...getStatusStyle(txn.status),
                  }}>
                    {txn.status}
                  </span>
                </td>
                <td style={{
                  padding: '12px 16px',
                  color: 'var(--text-secondary)',
                  fontSize: '14px',
                }}>
                  {txn.user}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  )
}
