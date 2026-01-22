'use client'

import { useState, useEffect } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Expense, UserRole } from '@/lib/types'
import AddExpenseForm from './AddExpenseForm'
import AddCollectionForm from './AddCollectionForm'
import { isHarshAgarwal } from '@/lib/auth-client'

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

  // Check if user is Harsh Agarwal (only one who can edit/delete)
  useEffect(() => {
    const checkEditAccess = async () => {
      const isHarsh = await isHarshAgarwal()
      setCanEdit(isHarsh)
    }
    checkEditAccess()
  }, [])

  // All transactions are expenses (simplified!)
  // Ensure expenses is an array
  if (!expenses || !Array.isArray(expenses)) {
    expenses = []
  }

  const allTransactions = expenses.map(exp => {
    const transactionType = (exp as any).transaction_type || 'expense'
    return {
      id: exp.id,
      type: transactionType as 'expense' | 'collection',
      description: exp.description || 'N/A',
      amount: transactionType === 'collection' ? Number(exp.amount) : -Number(exp.amount),
      date: exp.date,
      status: exp.status,
      user: exp.paid_by || 'Unknown',
      createdAt: exp.created_at,
      expenseData: exp, // Store full expense data for editing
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
          fontSize: '18px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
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
          padding: '24px',
        }}>
        <div style={{ overflowX: 'auto' }} className="table-responsive">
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
                width: '80px',
                minWidth: '80px',
                maxWidth: '80px',
              }}>Type</th>
              <th 
                onClick={() => handleSort('description')}
                style={{
                  textAlign: 'left',
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  userSelect: 'none',
                  width: '300px',
                  minWidth: '300px',
                  maxWidth: '300px',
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
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  userSelect: 'none',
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
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  userSelect: 'none',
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
                onClick={() => handleSort('status')}
                style={{
                  textAlign: 'left',
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text-primary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-secondary)'
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Status
                  <SortArrowIcon direction={sortColumn === 'status' ? sortDirection : null} />
                </span>
              </th>
              <th 
                onClick={() => handleSort('user')}
                style={{
                  textAlign: 'left',
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  userSelect: 'none',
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
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Actions</th>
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
                  padding: '12px 16px',
                  width: '80px',
                  minWidth: '80px',
                  maxWidth: '80px',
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
                  padding: '12px 16px', 
                  color: 'var(--text-primary)',
                  width: '300px',
                  minWidth: '300px',
                  maxWidth: '300px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {txn.description}
                </td>
                <td style={{
                  padding: '12px 16px',
                  fontWeight: 500,
                  color: txn.type === 'collection' ? '#4ade80' : '#ff6b6b',
                  whiteSpace: 'nowrap',
                }}>
                  {txn.type === 'collection' ? '+' : '-'}{formatCurrency(Math.abs(txn.amount))}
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
                {canEdit && (
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    {txn.expenseData && (
                      <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                        <button
                          onClick={() => {
                            setEditingExpense(txn.expenseData as Expense)
                            setShowAddExpense(false)
                            setShowAddCollection(false)
                          }}
                          style={{
                            padding: '6px 12px',
                            background: 'transparent',
                            border: '1px solid var(--border-color)',
                            borderRadius: '6px',
                            color: 'var(--text-secondary)',
                            fontSize: '12px',
                            cursor: 'pointer',
                            fontFamily: "'Space Grotesk', system-ui, sans-serif",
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
                            padding: '6px 12px',
                            background: 'transparent',
                            border: '1px solid #ef4444',
                            borderRadius: '6px',
                            color: '#ef4444',
                            fontSize: '12px',
                            cursor: 'pointer',
                            fontFamily: "'Space Grotesk', system-ui, sans-serif",
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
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
