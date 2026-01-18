'use client'

import { useState, useEffect } from 'react'
import { formatCurrency } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import type { Order } from '@/lib/types'

interface LanyardOrder extends Order {
  paid_by_name?: string | null
  paid_by_email?: string | null
  registration_number?: string | null
  transaction_id?: string | null
  payment_proof_url?: string | null
  domain?: string | null
  year_of_study?: string | null
}

export default function LanyardsManager() {
  const [orders, setOrders] = useState<LanyardOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    item_name: '',
    quantity: '',
    vendor_name: '',
    cost_per_unit: '',
    expected_delivery_date: '',
    paid_by_name: '',
    paid_by_email: '',
    registration_number: '',
    transaction_id: '',
    payment_proof_url: '',
    domain: '',
    year_of_study: '',
  })

  // Fetch orders from Supabase
  useEffect(() => {
    async function fetchOrders() {
      try {
        const supabase = createClient()
        // Simple select without joins to avoid RLS recursion
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })

        if (error) {
          console.error('Error fetching orders:', error)
          // If RLS error, try with service role or show message
          if (error.message?.includes('recursion') || error.message?.includes('policy')) {
            console.error('RLS Policy Error - Check Supabase policies')
          }
        } else {
          console.log(`Fetched ${data?.length || 0} orders from Supabase`)
          setOrders((data || []) as LanyardOrder[])
        }
      } catch (err: any) {
        console.error('Error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
    
    // Auto-refresh every 3 seconds
    const interval = setInterval(fetchOrders, 3000)
    return () => clearInterval(interval)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const quantity = parseInt(formData.quantity)
    const costPerUnit = parseFloat(formData.cost_per_unit)

    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('orders')
        .insert({
          item_name: formData.item_name,
          quantity,
          vendor_name: formData.vendor_name,
          cost_per_unit: costPerUnit,
          expected_delivery_date: formData.expected_delivery_date || null,
          status: 'requested',
          paid_by_name: formData.paid_by_name || null,
          paid_by_email: formData.paid_by_email || null,
          registration_number: formData.registration_number || null,
          transaction_id: formData.transaction_id || null,
          payment_proof_url: formData.payment_proof_url || null,
          domain: formData.domain || null,
          year_of_study: formData.year_of_study || null,
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating order:', error)
        alert('Error creating order: ' + error.message)
      } else {
        // Refresh orders list
        const { data: updatedOrders } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
        
        if (updatedOrders) {
          setOrders(updatedOrders as LanyardOrder[])
        }

        setFormData({
          item_name: '',
          quantity: '',
          vendor_name: '',
          cost_per_unit: '',
          expected_delivery_date: '',
          paid_by_name: '',
          paid_by_email: '',
          registration_number: '',
          transaction_id: '',
          payment_proof_url: '',
          domain: '',
          year_of_study: '',
        })
        setShowForm(false)
      }
    } catch (err) {
      console.error('Error:', err)
      alert('Error creating order')
    }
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

  if (loading) {
    return (
      <div style={{ 
        color: 'var(--text-primary)',
        textAlign: 'center',
        padding: '40px',
      }}>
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
            Manage lanyard orders and track payments ({orders.length} orders)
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

            <div style={{
              marginTop: '24px',
              paddingTop: '24px',
              borderTop: '1px solid var(--border-color)',
            }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: 600,
                marginBottom: '16px',
                color: 'var(--text-primary)',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}>
                Payment Information
              </h3>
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
                    Paid By (Name)
                  </label>
                  <input
                    type="text"
                    value={formData.paid_by_name}
                    onChange={(e) => setFormData({ ...formData, paid_by_name: e.target.value })}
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
                    placeholder="e.g., Sarthak Mangalwedhekar"
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    marginBottom: '8px',
                    color: 'var(--text-secondary)',
                  }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.paid_by_email}
                    onChange={(e) => setFormData({ ...formData, paid_by_email: e.target.value })}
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
                    placeholder="e.g., sm4454@srmist.edu.in"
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
                    placeholder="e.g., RA2511033010095"
                  />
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
                    placeholder="e.g., CICAgOiO1YHFYA"
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    marginBottom: '8px',
                    color: 'var(--text-secondary)',
                  }}>
                    Domain
                  </label>
                  <input
                    type="text"
                    value={formData.domain}
                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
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
                    placeholder="e.g., Corporate, Web Development"
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    marginBottom: '8px',
                    color: 'var(--text-secondary)',
                  }}>
                    Year of Study
                  </label>
                  <input
                    type="text"
                    value={formData.year_of_study}
                    onChange={(e) => setFormData({ ...formData, year_of_study: e.target.value })}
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
                    placeholder="e.g., I, II, III, IV"
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    marginBottom: '8px',
                    color: 'var(--text-secondary)',
                  }}>
                    Payment Proof URL (Google Drive)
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
                    placeholder="https://drive.google.com/open?id=..."
                  />
                </div>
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
                marginTop: '16px',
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
          Order History ({orders.length} orders)
        </h2>
        {orders.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px' }}>
            No orders found. Create your first order above.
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
                  }}>Qty</th>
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
                  }}>Paid By</th>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}>Transaction ID</th>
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
                      color: 'var(--text-primary)',
                      fontSize: '14px',
                      fontWeight: 600,
                    }}>
                      {formatCurrency(Number(order.total_cost))}
                    </td>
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
                      color: 'var(--text-secondary)',
                      fontSize: '13px',
                      fontFamily: 'monospace',
                    }}>
                      {order.transaction_id ? (
                        <span title={order.transaction_id}>
                          {order.transaction_id.length > 15 
                            ? order.transaction_id.substring(0, 15) + '...' 
                            : order.transaction_id}
                        </span>
                      ) : '-'}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-secondary)',
                      fontSize: '14px',
                    }}>
                      {order.expected_delivery_date 
                        ? new Date(order.expected_delivery_date).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '-'}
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
        )}
      </div>
    </div>
  )
}
