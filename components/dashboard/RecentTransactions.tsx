'use client'

import { useState, useEffect } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Expense, UserRole } from '@/lib/types'
import AddExpenseForm from './AddExpenseForm'
import AddCollectionForm from './AddCollectionForm'
import { isHarshAgarwal } from '@/lib/auth-client'
import { getBillUrl } from '@/lib/bills'

const ExpenseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23"></line>
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
  </svg>
)

const CollectionIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
    <line x1="3" y1="6" x2="21" y2="6"></line>
    <path d="M16 10a4 4 0 0 1-8 0"></path>
  </svg>
)

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    <line x1="10" y1="11" x2="10" y2="17"></line>
    <line x1="14" y1="11" x2="14" y2="17"></line>
  </svg>
)

const BillIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
)

interface RecentTransactionsProps {
  expenses: Expense[]
  userRole?: UserRole
  onRefresh?: () => void
}

type SortColumn = 'description' | 'amount' | 'date' | 'status' | 'user' | 'createdAt'
type SortDirection = 'asc' | 'desc'

const SortArrowIcon = ({ direction }: { direction: 'asc' | 'desc' | null }) => {
  if (!direction) return null
  return (
    <span style={{ marginLeft: '4px', display: 'inline-flex', alignItems: 'center' }}>
      {direction === 'asc' ? (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
      ) : (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      )}
    </span>
  )
}

export default function RecentTransactions({ expenses, userRole, onRefresh }: RecentTransactionsProps) {
  const [showAddExpense, setShowAddExpense] = useState(false)
  const [showAddCollection, setShowAddCollection] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [sortColumn, setSortColumn] = useState<SortColumn>('date')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [canEdit, setCanEdit] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // Check if user is Harsh Agarwal (only one who can edit/delete)
  useEffect(() => {
    const checkEditAccess = async () => {
      const isHarsh = await isHarshAgarwal()
      setCanEdit(isHarsh)
    }
    checkEditAccess()
  }, [])

  // Check mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // All transactions are expenses (simplified!)
  // Ensure expenses is an array
  if (!expenses || !Array.isArray(expenses)) {
    expenses = []
  }

  const allTransactions = expenses.map(exp => {
    const transactionType = (exp as any).transaction_type || 'expense'
    const absAmount = Number(exp.amount) || 0
    return {
      id: exp.id,
      type: transactionType as 'expense' | 'collection',
      description: exp.description || 'N/A',
      amount: transactionType === 'collection' ? absAmount : -absAmount,
      date: exp.date,
      status: exp.status,
      user: exp.paid_by || 'Unknown',
      createdAt: exp.created_at,
      expenseData: exp, // Store full expense data for editing
      billUrl: exp.bill_url || (transactionType === 'expense' ? getBillUrl(absAmount) : null), // Only show bills for expenses
    }
  })

  // Sort transactions based on sort column and direction
  const transactions = [...allTransactions].sort((a, b) => {
    let aValue: any
    let bValue: any

    switch (sortColumn) {
      case 'description':
        aValue = a.description?.toLowerCase() || ''
        bValue = b.description?.toLowerCase() || ''
        break
      case 'amount':
        aValue = Math.abs(a.amount)
        bValue = Math.abs(b.amount)
        break
      case 'date':
        aValue = new Date(a.date).getTime()
        bValue = new Date(b.date).getTime()
        break
      case 'status':
        aValue = a.status?.toLowerCase() || ''
        bValue = b.status?.toLowerCase() || ''
        break
      case 'user':
        aValue = a.user?.toLowerCase() || ''
        bValue = b.user?.toLowerCase() || ''
        break
      case 'createdAt':
      default:
        aValue = new Date(a.createdAt).getTime()
        bValue = new Date(b.createdAt).getTime()
        break
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  const handleDelete = async (expenseId: string) => {
    if (!confirm('Are you sure you want to delete this expense? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/expenses/${expenseId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete expense')
      }

      // Refresh the data after deletion
      onRefresh?.()
    } catch (err: any) {
      alert(err.message || 'Error deleting expense')
    }
  }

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
          fontSize: isMobile ? '12px' : '14px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          whiteSpace: 'nowrap',
        }}>
          All Transactions
        </h3>
        {canEdit && (
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => {
              setShowAddExpense(!showAddExpense)
              setShowAddCollection(false)
            }}
            style={{
              padding: isMobile ? '6px 12px' : '7px 14px',
              background: showAddExpense ? 'var(--text-primary)' : 'transparent',
              color: showAddExpense ? 'var(--bg-primary)' : 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              fontSize: isMobile ? '11px' : '12px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              whiteSpace: 'nowrap',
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
              padding: isMobile ? '6px 12px' : '7px 14px',
              background: showAddCollection ? 'var(--text-primary)' : 'transparent',
              color: showAddCollection ? 'var(--bg-primary)' : 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              fontSize: isMobile ? '11px' : '12px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              whiteSpace: 'nowrap',
            }}
          >
            {showAddCollection ? 'Cancel' : '+ Add Collection'}
          </button>
        </div>
        )}
      </div>

      {showAddExpense && !editingExpense && (
        <AddExpenseForm
          onSuccess={() => {
            setShowAddExpense(false)
            onRefresh?.()
          }}
          onCancel={() => setShowAddExpense(false)}
        />
      )}

      {showAddCollection && !editingExpense && (
        <AddCollectionForm
          onSuccess={() => {
            setShowAddCollection(false)
            onRefresh?.()
          }}
          onCancel={() => setShowAddCollection(false)}
        />
      )}

      {editingExpense && (
        <AddExpenseForm
          expense={editingExpense}
          onSuccess={() => {
            setEditingExpense(null)
            onRefresh?.()
          }}
          onCancel={() => setEditingExpense(null)}
        />
      )}


        <div style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: isMobile ? '12px' : '24px',
        }}>
        <div style={{ 
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
        }} className="table-responsive scrollbar-hide">
        <table style={{ width: '100%' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{
                textAlign: 'left',
                padding: isMobile ? '6px 10px' : '12px 16px',
                fontSize: isMobile ? '9px' : '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                width: isMobile ? '50px' : '80px',
                minWidth: isMobile ? '50px' : '80px',
                maxWidth: isMobile ? '50px' : '80px',
                whiteSpace: 'nowrap',
                verticalAlign: 'middle',
              }}>Type</th>
              <th 
                onClick={() => handleSort('description')}
                style={{
                  textAlign: 'left',
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  fontSize: isMobile ? '9px' : '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  userSelect: 'none',
                  width: isMobile ? '150px' : '300px',
                  minWidth: isMobile ? '150px' : '300px',
                  maxWidth: isMobile ? '150px' : '300px',
                  whiteSpace: 'nowrap',
                  verticalAlign: 'middle',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text-primary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-secondary)'
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Description
                  <SortArrowIcon direction={sortColumn === 'description' ? sortDirection : null} />
                </span>
              </th>
              <th 
                onClick={() => handleSort('amount')}
                style={{
                  textAlign: 'left',
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  fontSize: isMobile ? '9px' : '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  userSelect: 'none',
                  width: isMobile ? '90px' : (canEdit ? 'auto' : 'calc((100% - 480px) / 4)'),
                  minWidth: isMobile ? '90px' : (canEdit ? 'auto' : '100px'),
                  whiteSpace: 'nowrap',
                  verticalAlign: 'middle',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text-primary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-secondary)'
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Amount
                  <SortArrowIcon direction={sortColumn === 'amount' ? sortDirection : null} />
                </span>
              </th>
              <th 
                onClick={() => handleSort('date')}
                style={{
                  textAlign: 'left',
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  fontSize: isMobile ? '9px' : '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  userSelect: 'none',
                  width: isMobile ? '90px' : (canEdit ? 'auto' : 'calc((100% - 480px) / 4)'),
                  minWidth: isMobile ? '90px' : (canEdit ? 'auto' : '100px'),
                  whiteSpace: 'nowrap',
                  verticalAlign: 'middle',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text-primary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-secondary)'
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Date
                  <SortArrowIcon direction={sortColumn === 'date' ? sortDirection : null} />
                </span>
              </th>
              <th 
                onClick={() => handleSort('user')}
                style={{
                  textAlign: 'left',
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  fontSize: isMobile ? '9px' : '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  userSelect: 'none',
                  width: isMobile ? '80px' : (canEdit ? 'auto' : 'calc((100% - 480px) / 4)'),
                  minWidth: isMobile ? '80px' : (canEdit ? 'auto' : '100px'),
                  whiteSpace: 'nowrap',
                  verticalAlign: 'middle',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text-primary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-secondary)'
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  User
                  <SortArrowIcon direction={sortColumn === 'user' ? sortDirection : null} />
                </span>
              </th>
              <th style={{
                textAlign: 'center',
                padding: isMobile ? '6px 10px' : '12px 16px',
                fontSize: isMobile ? '9px' : '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                width: isMobile ? '60px' : '100px',
                minWidth: isMobile ? '60px' : '100px',
                maxWidth: isMobile ? '60px' : '100px',
                whiteSpace: 'nowrap',
                verticalAlign: 'middle',
              }}>Bill</th>
              {canEdit && (
                <th style={{
                  textAlign: 'center',
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  fontSize: isMobile ? '9px' : '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  whiteSpace: 'nowrap',
                  verticalAlign: 'middle',
                }}>Actions</th>
              )}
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
                <td style={{ 
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  width: isMobile ? '50px' : '80px',
                  minWidth: isMobile ? '50px' : '80px',
                  maxWidth: isMobile ? '50px' : '80px',
                  verticalAlign: 'middle',
                }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    background: txn.type === 'collection' ? 'rgba(74, 222, 128, 0.1)' : 'var(--bg-secondary)',
                    color: txn.type === 'collection' ? '#4ade80' : 'var(--text-secondary)',
                  }}>
                    {txn.type === 'collection' ? <CollectionIcon /> : <ExpenseIcon />}
                  </div>
                </td>
                <td style={{ 
                  padding: isMobile ? '6px 10px' : '12px 16px', 
                  color: 'var(--text-primary)',
                  width: isMobile ? '150px' : '300px',
                  minWidth: isMobile ? '150px' : '300px',
                  maxWidth: isMobile ? '150px' : '300px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontSize: isMobile ? '10px' : '14px',
                  verticalAlign: 'middle',
                }}>
                  <span style={{ whiteSpace: 'nowrap' }}>{txn.description}</span>
                </td>
                <td style={{
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  fontWeight: 500,
                  color: txn.type === 'collection' ? '#4ade80' : '#ff6b6b',
                  whiteSpace: 'nowrap',
                  width: isMobile ? '90px' : (canEdit ? 'auto' : 'calc((100% - 480px) / 4)'),
                  minWidth: isMobile ? '90px' : (canEdit ? 'auto' : '100px'),
                  fontSize: isMobile ? '10px' : '14px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  verticalAlign: 'middle',
                }}>
                  <span style={{ whiteSpace: 'nowrap' }}>{txn.type === 'collection' ? '+' : '-'}{formatCurrency(Math.abs(txn.amount))}</span>
                </td>
                <td style={{ 
                  padding: isMobile ? '6px 10px' : '12px 16px', 
                  color: 'var(--text-secondary)',
                  width: isMobile ? '90px' : (canEdit ? 'auto' : 'calc((100% - 480px) / 4)'),
                  minWidth: isMobile ? '90px' : (canEdit ? 'auto' : '100px'),
                  fontSize: isMobile ? '10px' : '14px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  verticalAlign: 'middle',
                }}>
                  <span style={{ whiteSpace: 'nowrap' }}>{formatDate(txn.date)}</span>
                </td>
                <td style={{
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  color: 'var(--text-secondary)',
                  fontSize: isMobile ? '10px' : '14px',
                  width: isMobile ? '80px' : (canEdit ? 'auto' : 'calc((100% - 480px) / 4)'),
                  minWidth: isMobile ? '80px' : (canEdit ? 'auto' : '100px'),
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  verticalAlign: 'middle',
                }}>
                  <span style={{ 
                    color: txn.user && txn.user.toLowerCase().includes('harsh') ? '#7E5C09' : 'inherit',
                    whiteSpace: 'nowrap',
                  }}>
                    {txn.user}
                  </span>
                </td>
                <td style={{
                  padding: isMobile ? '6px 10px' : '12px 16px',
                  textAlign: 'center',
                  width: isMobile ? '60px' : '100px',
                  minWidth: isMobile ? '60px' : '100px',
                  maxWidth: isMobile ? '60px' : '100px',
                  verticalAlign: 'middle',
                }}>
                  {txn.billUrl && (
                    <a
                      href={txn.billUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        padding: '4px 8px',
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '4px',
                        color: 'var(--text-primary)',
                        fontSize: '11px',
                        textDecoration: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--text-primary)'
                        e.currentTarget.style.color = 'var(--bg-primary)'
                        e.currentTarget.style.borderColor = 'var(--text-primary)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'var(--bg-secondary)'
                        e.currentTarget.style.color = 'var(--text-primary)'
                        e.currentTarget.style.borderColor = 'var(--border-color)'
                      }}
                      title="View Bill"
                    >
                      <BillIcon />
                      <span style={{ whiteSpace: 'nowrap', fontSize: isMobile ? '9px' : '11px' }}>Bill</span>
                    </a>
                  )}
                </td>
                {canEdit && (
                  <td style={{ 
                    padding: isMobile ? '6px 10px' : '12px 16px', 
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    verticalAlign: 'middle',
                  }}>
                    {txn.expenseData && (
                      <div style={{ display: 'inline-flex', gap: isMobile ? '4px' : '8px', alignItems: 'center', flexWrap: 'nowrap' }}>
                        <button
                          onClick={() => {
                            setEditingExpense(txn.expenseData as Expense)
                            setShowAddExpense(false)
                            setShowAddCollection(false)
                          }}
                          style={{
                            padding: isMobile ? '4px 8px' : '6px 12px',
                            background: 'transparent',
                            border: '1px solid var(--border-color)',
                            borderRadius: '6px',
                            color: 'var(--text-secondary)',
                            fontSize: isMobile ? '10px' : '12px',
                            cursor: 'pointer',
                            fontFamily: "'Space Grotesk', system-ui, sans-serif",
                            whiteSpace: 'nowrap',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = 'var(--border-hover)'
                            e.currentTarget.style.color = 'var(--text-primary)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'var(--border-color)'
                            e.currentTarget.style.color = 'var(--text-secondary)'
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(txn.id)}
                          style={{
                            padding: isMobile ? '4px 8px' : '6px 12px',
                            background: 'transparent',
                            border: '1px solid #ef4444',
                            borderRadius: '6px',
                            color: '#ef4444',
                            fontSize: isMobile ? '10px' : '12px',
                            cursor: 'pointer',
                            fontFamily: "'Space Grotesk', system-ui, sans-serif",
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: isMobile ? '2px' : '4px',
                            whiteSpace: 'nowrap',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'
                            e.currentTarget.style.borderColor = '#dc2626'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent'
                            e.currentTarget.style.borderColor = '#ef4444'
                          }}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  )
}
