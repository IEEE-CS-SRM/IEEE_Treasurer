'use client'

import { useState, useEffect } from 'react'
import { formatCurrency } from '@/lib/utils'
import type { Order } from '@/lib/types'

interface LanyardOrder extends Order {
  paid_by_name?: string | null
  paid_by_email?: string | null
  registration_number?: string | null
  transaction_id?: string | null
  payment_proof_url?: string | null
  domain?: string | null
  year_of_study?: string | null
  payment_status?: 'PAID' | 'PENDING' | 'VERIFIED' | null
  is_core_team?: boolean | null
}

export default function LanyardsManager() {
  const [orders, setOrders] = useState<LanyardOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingOrder, setEditingOrder] = useState<LanyardOrder | null>(null)
  const [searchEmail, setSearchEmail] = useState('')
  const [searchRegistration, setSearchRegistration] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('')
  const [formData, setFormData] = useState({
    item_name: 'IEEE Lanyard',
    quantity: '1',
    vendor_name: 'IEEE CS SRM',
    cost_per_unit: '30',
    expected_delivery_date: '',
    paid_by_name: '',
    paid_by_email: '',
    registration_number: '',
    transaction_id: '',
    payment_proof_url: '',
    domain: '',
    year_of_study: '',
    payment_status: 'PENDING' as 'PAID' | 'PENDING' | 'VERIFIED',
  })

  // Fetch orders from API
  useEffect(() => {
    fetchOrders()
    const interval = setInterval(fetchOrders, 3000)
    return () => clearInterval(interval)
  }, [searchEmail, searchRegistration, filterStatus])

  async function fetchOrders() {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchEmail) params.append('email', searchEmail)
      if (searchRegistration) params.append('registration', searchRegistration)
      if (filterStatus) params.append('status', filterStatus)

      const response = await fetch(`/api/lanyards?${params.toString()}`)
      const result = await response.json()

      if (result.error) {
        console.error('Error fetching orders:', result.error)
      } else {
        setOrders(result.data || [])
      }
    } catch (err: any) {
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const url = editingOrder ? `/api/lanyards` : `/api/lanyards`
      const method = editingOrder ? 'PUT' : 'POST'
      const body = editingOrder
        ? { id: editingOrder.id, ...formData }
        : formData

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const result = await response.json()

      if (result.error) {
        alert('Error: ' + result.error)
      } else {
        setShowForm(false)
        setEditingOrder(null)
        resetForm()
        fetchOrders()
      }
    } catch (err) {
      alert('Error saving order')
    }
  }

  async function handleStatusUpdate(orderId: string, newStatus: 'PAID' | 'PENDING' | 'VERIFIED') {
    try {
      const response = await fetch('/api/lanyards', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, payment_status: newStatus }),
      })

      const result = await response.json()

      if (result.error) {
        alert('Error: ' + result.error)
      } else {
        fetchOrders()
      }
    } catch (err) {
      alert('Error updating status')
    }
  }

  async function handleExportCSV() {
    try {
      const response = await fetch('/api/lanyards/export')
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `lanyard-payments-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      alert('Error exporting CSV')
    }
  }

  function resetForm() {
    setFormData({
      item_name: 'IEEE Lanyard',
      quantity: '1',
      vendor_name: 'IEEE CS SRM',
      cost_per_unit: '30',
      expected_delivery_date: '',
      paid_by_name: '',
      paid_by_email: '',
      registration_number: '',
      transaction_id: '',
      payment_proof_url: '',
      domain: '',
      year_of_study: '',
      payment_status: 'PENDING',
    })
  }

  function startEdit(order: LanyardOrder) {
    setEditingOrder(order)
    setFormData({
      item_name: order.item_name,
      quantity: String(order.quantity),
      vendor_name: order.vendor_name,
      cost_per_unit: String(order.cost_per_unit),
      expected_delivery_date: order.expected_delivery_date || '',
      paid_by_name: order.paid_by_name || '',
      paid_by_email: order.paid_by_email || '',
      registration_number: order.registration_number || '',
      transaction_id: order.transaction_id || '',
      payment_proof_url: order.payment_proof_url || '',
      domain: order.domain || '',
      year_of_study: order.year_of_study || '',
      payment_status: (order.payment_status as any) || 'PENDING',
    })
    setShowForm(true)
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'VERIFIED': return '#4ade80'
      case 'PAID': return '#60a5fa'
      case 'PENDING': return '#fbbf24'
      default: return '#94a3b8'
    }
  }

  if (loading && orders.length === 0) {
    return (
      <div style={{ color: 'var(--text-primary)', textAlign: 'center', padding: '40px' }}>
        <p>Loading orders...</p>
      </div>
    )
  }

  return (
    <div style={{ color: 'var(--text-primary)' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 600,
            marginBottom: '8px',
            color: 'var(--text-primary)',
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
          }}>
            Lanyards & Merchandise
          </h1>
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '14px',
          }}>
            Treasurer Management Panel - {orders.length} orders
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={handleExportCSV}
            style={{
              padding: '12px 24px',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}
          >
            📥 Export CSV
          </button>
          <button
            onClick={() => {
              resetForm()
              setEditingOrder(null)
              setShowForm(!showForm)
            }}
            style={{
              padding: '12px 24px',
              background: 'var(--text-primary)',
              color: 'var(--bg-primary)',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}
          >
            {showForm ? 'Cancel' : '+ New Payment'}
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '20px',
        marginBottom: '24px',
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
        }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '12px',
              marginBottom: '8px',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Search Email
            </label>
            <input
              type="text"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              placeholder="Filter by email..."
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '14px',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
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
              Search Registration
            </label>
            <input
              type="text"
              value={searchRegistration}
              onChange={(e) => setSearchRegistration(e.target.value)}
              placeholder="Filter by reg no..."
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '14px',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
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
              Filter Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '14px',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="VERIFIED">Verified</option>
            </select>
          </div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '24px',
          marginBottom: '24px',
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: 600,
            marginBottom: '20px',
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
          }}>
            {editingOrder ? 'Edit Payment' : 'Add New Payment'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px',
              marginBottom: '16px',
            }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  marginBottom: '8px',
                  color: 'var(--text-secondary)',
                }}>
                  Paid By (Name) *
                </label>
                <input
                  type="text"
                  value={formData.paid_by_name}
                  onChange={(e) => setFormData({ ...formData, paid_by_name: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  marginBottom: '8px',
                  color: 'var(--text-secondary)',
                }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.paid_by_email}
                  onChange={(e) => setFormData({ ...formData, paid_by_email: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  marginBottom: '8px',
                  color: 'var(--text-secondary)',
                }}>
                  Registration Number
                </label>
                <input
                  type="text"
                  value={formData.registration_number}
                  onChange={(e) => setFormData({ ...formData, registration_number: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  marginBottom: '8px',
                  color: 'var(--text-secondary)',
                }}>
                  Payment Status
                </label>
                <select
                  value={formData.payment_status}
                  onChange={(e) => setFormData({ ...formData, payment_status: e.target.value as any })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}
                >
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                  <option value="VERIFIED">Verified</option>
                </select>
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  marginBottom: '8px',
                  color: 'var(--text-secondary)',
                }}>
                  Transaction ID
                </label>
                <input
                  type="text"
                  value={formData.transaction_id}
                  onChange={(e) => setFormData({ ...formData, transaction_id: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  marginBottom: '8px',
                  color: 'var(--text-secondary)',
                }}>
                  Payment Proof URL
                </label>
                <input
                  type="url"
                  value={formData.payment_proof_url}
                  onChange={(e) => setFormData({ ...formData, payment_proof_url: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}
                />
              </div>
            </div>
            <button
              type="submit"
              style={{
                padding: '12px 24px',
                background: 'var(--text-primary)',
                color: 'var(--bg-primary)',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
            >
              {editingOrder ? 'Update Payment' : 'Add Payment'}
            </button>
          </form>
        </div>
      )}

      {/* Orders Table */}
      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '24px',
      }}>
        <h2 style={{
          fontSize: '18px',
          fontWeight: 600,
          marginBottom: '20px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Payment Records ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px' }}>
            No payments found. Add your first payment above.
          </p>
        ) : (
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
                    textAlign: 'center',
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
                  }}>Email</th>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}>Reg No</th>
                  <th style={{
                    textAlign: 'right',
                    padding: '12px 16px',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}>Amount</th>
                  <th style={{
                    textAlign: 'center',
                    padding: '12px 16px',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}>Status</th>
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
                {orders.map((order) => (
                  <tr
                    key={order.id}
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
                      {order.paid_by_name || '-'}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center',
                    }}>
                      {order.is_core_team ? (
                        <span style={{
                          display: 'inline-block',
                          padding: '4px 8px',
                          background: '#4ade8020',
                          color: '#4ade80',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 600,
                          border: '1px solid #4ade8040',
                        }}>
                          Core
                        </span>
                      ) : (
                        <span style={{
                          display: 'inline-block',
                          padding: '4px 8px',
                          background: 'var(--bg-secondary)',
                          color: 'var(--text-secondary)',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 500,
                        }}>
                          Member
                        </span>
                      )}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-secondary)',
                      fontSize: '14px',
                    }}>
                      {order.paid_by_email || '-'}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-secondary)',
                      fontSize: '13px',
                      fontFamily: 'monospace',
                    }}>
                      {order.registration_number || '-'}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'right',
                      color: 'var(--text-primary)',
                      fontSize: '14px',
                      fontWeight: 600,
                    }}>
                      {formatCurrency(Number(order.total_cost))}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center',
                    }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '6px 12px',
                        background: getStatusColor(order.payment_status || 'PENDING') + '20',
                        color: getStatusColor(order.payment_status || 'PENDING'),
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        border: `1px solid ${getStatusColor(order.payment_status || 'PENDING')}40`,
                      }}>
                        {order.payment_status || 'PENDING'}
                      </span>
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center',
                    }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        {(order.payment_status !== 'VERIFIED') && (
                          <button
                            onClick={() => handleStatusUpdate(order.id!, 'VERIFIED')}
                            style={{
                              padding: '6px 12px',
                              background: '#4ade80',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                            title="Mark as Verified"
                          >
                            ✓
                          </button>
                        )}
                        <button
                          onClick={() => startEdit(order)}
                          style={{
                            padding: '6px 12px',
                            background: 'var(--bg-secondary)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '4px',
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                          title="Edit"
                        >
                          ✎
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
