'use client'

import { useState } from 'react'
import { formatCurrency } from '@/lib/utils'

interface LanyardOrder {
  id: string
  item_name: string
  quantity: number
  vendor_name: string
  cost_per_unit: number
  total_cost: number
  expected_delivery_date: string
  status: 'requested' | 'approved' | 'ordered' | 'delivered'
  created_at: string
  created_by: string
}

export default function LanyardsManager() {
  const [orders, setOrders] = useState<LanyardOrder[]>([
    {
      id: '1',
      item_name: 'IEEE Lanyards',
      quantity: 100,
      vendor_name: 'ABC Merchandise',
      cost_per_unit: 50,
      total_cost: 5000,
      expected_delivery_date: '2024-02-15',
      status: 'ordered',
      created_at: '2024-01-10T10:00:00Z',
      created_by: 'Harsh Agarwal',
    },
    {
      id: '2',
      item_name: 'Event Badges',
      quantity: 200,
      vendor_name: 'Print Solutions',
      cost_per_unit: 25,
      total_cost: 5000,
      expected_delivery_date: '2024-02-20',
      status: 'approved',
      created_at: '2024-01-25T11:00:00Z',
      created_by: 'Harsh Agarwal',
    },
  ])

  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    item_name: '',
    quantity: '',
    vendor_name: '',
    cost_per_unit: '',
    expected_delivery_date: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const quantity = parseInt(formData.quantity)
    const costPerUnit = parseFloat(formData.cost_per_unit)
    const totalCost = quantity * costPerUnit

    const newOrder: LanyardOrder = {
      id: Date.now().toString(),
      item_name: formData.item_name,
      quantity,
      vendor_name: formData.vendor_name,
      cost_per_unit: costPerUnit,
      total_cost: totalCost,
      expected_delivery_date: formData.expected_delivery_date,
      status: 'requested',
      created_at: new Date().toISOString(),
      created_by: 'Harsh Agarwal',
    }

    setOrders([newOrder, ...orders])
    setFormData({
      item_name: '',
      quantity: '',
      vendor_name: '',
      cost_per_unit: '',
      expected_delivery_date: '',
    })
    setShowForm(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return '#4ade80'
      case 'ordered': return '#60a5fa'
      case 'approved': return '#fbbf24'
      case 'requested': return '#f87171'
      default: return '#94a3b8'
    }
  }

  return (
    <div style={{ color: 'var(--text-primary)' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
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
            Manage lanyard orders and merchandise procurement
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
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
            transition: 'all 0.2s ease',
          }}
        >
          {showForm ? 'Cancel' : '+ New Order'}
        </button>
      </div>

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
            Create New Order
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
                  Item Name
                </label>
                <input
                  type="text"
                  value={formData.item_name}
                  onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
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
                  placeholder="e.g., IEEE Lanyards"
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  marginBottom: '8px',
                  color: 'var(--text-secondary)',
                }}>
                  Vendor Name
                </label>
                <input
                  type="text"
                  value={formData.vendor_name}
                  onChange={(e) => setFormData({ ...formData, vendor_name: e.target.value })}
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
                  placeholder="e.g., ABC Merchandise"
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  marginBottom: '8px',
                  color: 'var(--text-secondary)',
                }}>
                  Quantity
                </label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                  min="1"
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
                  placeholder="100"
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  marginBottom: '8px',
                  color: 'var(--text-secondary)',
                }}>
                  Cost Per Unit (₹)
                </label>
                <input
                  type="number"
                  value={formData.cost_per_unit}
                  onChange={(e) => setFormData({ ...formData, cost_per_unit: e.target.value })}
                  required
                  min="0"
                  step="0.01"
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
                  placeholder="50"
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  marginBottom: '8px',
                  color: 'var(--text-secondary)',
                }}>
                  Expected Delivery Date
                </label>
                <input
                  type="date"
                  value={formData.expected_delivery_date}
                  onChange={(e) => setFormData({ ...formData, expected_delivery_date: e.target.value })}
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
                  Total Cost
                </label>
                <input
                  type="text"
                  value={formData.quantity && formData.cost_per_unit
                    ? formatCurrency(parseFloat(formData.quantity) * parseFloat(formData.cost_per_unit))
                    : '₹0'}
                  disabled
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    background: 'var(--bg-secondary)',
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
              Create Order
            </button>
          </form>
        </div>
      )}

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
          Order History
        </h2>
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
                }}>Item</th>
                <th style={{
                  textAlign: 'left',
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>Vendor</th>
                <th style={{
                  textAlign: 'center',
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>Quantity</th>
                <th style={{
                  textAlign: 'right',
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>Cost/Unit</th>
                <th style={{
                  textAlign: 'right',
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>Total</th>
                <th style={{
                  textAlign: 'left',
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>Delivery Date</th>
                <th style={{
                  textAlign: 'center',
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>Status</th>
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
                    {order.item_name}
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    color: 'var(--text-secondary)',
                    fontSize: '14px',
                  }}>
                    {order.vendor_name}
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    fontWeight: 500,
                  }}>
                    {order.quantity}
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    color: 'var(--text-secondary)',
                    fontSize: '14px',
                  }}>
                    {formatCurrency(order.cost_per_unit)}
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    fontWeight: 600,
                  }}>
                    {formatCurrency(order.total_cost)}
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    color: 'var(--text-secondary)',
                    fontSize: '14px',
                  }}>
                    {new Date(order.expected_delivery_date).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center',
                  }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '6px 12px',
                      background: getStatusColor(order.status) + '20',
                      color: getStatusColor(order.status),
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      border: `1px solid ${getStatusColor(order.status)}40`,
                    }}>
                      {order.status}
                    </span>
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
