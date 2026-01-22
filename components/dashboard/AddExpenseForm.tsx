'use client'

import { useState, useEffect } from 'react'
import type { ExpenseCategory, PaymentMode, Expense, ExpenseStatus } from '@/lib/types'

interface AddExpenseFormProps {
  expense?: Expense | null
  onSuccess: () => void
  onCancel: () => void
}

export default function AddExpenseForm({ expense, onSuccess, onCancel }: AddExpenseFormProps) {
  const [loading, setLoading] = useState(false)
  const isEditing = !!expense
  const [formData, setFormData] = useState({
    category: (expense?.category || 'misc') as ExpenseCategory,
    amount: expense?.amount?.toString() || '',
    date: expense?.date || new Date().toISOString().split('T')[0],
    payment_mode: (expense?.payment_mode || 'upi') as PaymentMode,
    description: expense?.description || '',
    paid_by: expense?.paid_by || '',
    status: expense?.status || 'pending',
  })

  useEffect(() => {
    if (expense) {
      setFormData({
        category: expense.category as ExpenseCategory,
        amount: expense.amount?.toString() || '',
        date: expense.date || new Date().toISOString().split('T')[0],
        payment_mode: expense.payment_mode as PaymentMode,
        description: expense.description || '',
        paid_by: expense.paid_by || '',
        status: expense.status || 'pending',
      })
    }
  }, [expense])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = isEditing ? `/api/expenses/${expense.id}` : '/api/expenses'
      const method = isEditing ? 'PUT' : 'POST'
      
      // Build request body - only include fields that should be sent
      const requestBody: any = {
        amount: parseFloat(formData.amount),
        date: formData.date,
        description: formData.description || null,
        paid_by: formData.paid_by || null,
        category: 'misc', // Default category
        payment_mode: 'upi', // Default payment mode
      }

      // Preserve transaction_type when editing (important for collections!)
      if (isEditing && expense) {
        const transactionType = (expense as any).transaction_type
        if (transactionType) {
          requestBody.transaction_type = transactionType
        }
        if (formData.status) {
          requestBody.status = formData.status
        }
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || `Failed to ${isEditing ? 'update' : 'add'} expense`)
      }

      onSuccess()
    } catch (err: any) {
      alert(err.message || `Error ${isEditing ? 'updating' : 'adding'} expense`)
    } finally {
      setLoading(false)
    }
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
        marginBottom: '20px',
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
      }}>
        {isEditing ? 'Edit Expense' : 'Add Expense'}
      </h3>
      <form onSubmit={handleSubmit}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px',
          marginBottom: '16px',
        }} className="form-grid-responsive">
          <div>
            <label style={{
              display: 'block',
              fontSize: '12px',
              marginBottom: '8px',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Amount (₹) *
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
              placeholder="0.00"
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
                MozAppearance: 'textfield',
                WebkitAppearance: 'none',
                appearance: 'none',
              }}
              onWheel={(e) => (e.target as HTMLElement).blur()}
            />
          </div>
          <div>
            <label style={{
              display: 'block',
              fontSize: '12px',
              marginBottom: '8px',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Date *
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
            />
          </div>
          {isEditing && (
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                marginBottom: '8px',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as ExpenseStatus })}
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  color: 'var(--text-primary)',
                  fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                }}
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          )}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{
              display: 'block',
              fontSize: '12px',
              marginBottom: '8px',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Description
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What was this expense for?"
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
            />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{
              display: 'block',
              fontSize: '12px',
              marginBottom: '8px',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Paid By
            </label>
            <input
              type="text"
              value={formData.paid_by}
              onChange={(e) => setFormData({ ...formData, paid_by: e.target.value })}
              placeholder="Name of person who paid"
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: '10px 20px',
              background: 'transparent',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: 'var(--text-primary)',
              color: 'var(--bg-primary)',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}
          >
            {loading ? (isEditing ? 'Updating...' : 'Adding...') : (isEditing ? 'Update Expense' : 'Add Expense')}
          </button>
        </div>
      </form>
    </div>
  )
}
