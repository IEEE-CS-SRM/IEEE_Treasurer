'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Expense } from '@/lib/types'
import { isHarshAgarwal } from '@/lib/auth-client'

interface Settlement {
  date: string
  sold: number // Number of collections (sales)
  collections: number // Total collection amount
  expenses: number // Total expense amount
  net: number // collections - expenses
  transactions: Array<{
    id: string
    type: 'expense' | 'collection'
    description: string
    amount: number
  }>
}

export default function HIZE2026Settlements() {
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [canEdit, setCanEdit] = useState(false)

  useEffect(() => {
    const checkEditAccess = async () => {
      const isHarsh = await isHarshAgarwal()
      setCanEdit(isHarsh)
    }
    checkEditAccess()
  }, [])

  useEffect(() => {
    const fetchSettlements = async () => {
      setIsLoading(true)
      try {
        const supabase = createClient()
        
        // Fetch all expenses/collections that might be related to HIZE 2026
        // Filter by description containing "hize" (case-insensitive) or event_id if available
        const { data, error } = await supabase
          .from('expenses')
          .select('*')
          .or('description.ilike.%hize%,description.ilike.%HIZE%')
          .order('date', { ascending: false })

        if (error) {
          console.error('Error fetching settlements:', error)
          setIsLoading(false)
          return
        }

        // Group transactions by date
        const groupedByDate = new Map<string, Settlement>()

        if (data && Array.isArray(data)) {
          data.forEach((exp: any) => {
            const transactionType = exp.transaction_type || 'expense'
            const date = exp.date || exp.created_at?.split('T')[0] || new Date().toISOString().split('T')[0]
            const amount = Number(exp.amount) || 0

            if (!groupedByDate.has(date)) {
              groupedByDate.set(date, {
                date,
                sold: 0,
                collections: 0,
                expenses: 0,
                net: 0,
                transactions: [],
              })
            }

            const settlement = groupedByDate.get(date)!
            
            if (transactionType === 'collection') {
              settlement.sold += 1
              settlement.collections += amount
              settlement.transactions.push({
                id: exp.id,
                type: 'collection',
                description: exp.description || 'Collection',
                amount,
              })
            } else {
              settlement.expenses += amount
              settlement.transactions.push({
                id: exp.id,
                type: 'expense',
                description: exp.description || 'Expense',
                amount,
              })
            }
          })
        }

        // Calculate net for each settlement
        const settlementsArray = Array.from(groupedByDate.values()).map(s => ({
          ...s,
          net: s.collections - s.expenses,
        }))

        // Sort by date (newest first)
        settlementsArray.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

        // Hardcode settlement for 11 Jan 2026
        const hardcodedSettlement: Settlement = {
          date: '2026-01-11',
          sold: 1,
          collections: 103.38,
          expenses: 4.38,
          net: 99,
          transactions: [
            {
              id: 'hardcoded-collection-1',
              type: 'collection',
              description: 'HIZE 2026 Sale',
              amount: 103.38,
            },
            {
              id: 'hardcoded-expense-1',
              type: 'expense',
              description: 'HIZE 2026 Cost',
              amount: 4.38,
            },
          ],
        }

        // Add hardcoded settlement at the beginning (it will be sorted properly)
        settlementsArray.push(hardcodedSettlement)

        // Re-sort by date (newest first) to ensure hardcoded entry is in correct position
        settlementsArray.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

        setSettlements(settlementsArray)
      } catch (error) {
        console.error('Error fetching settlements:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchSettlements()
  }, [])

  if (isLoading) {
    return (
      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '24px',
      }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading settlements...</p>
      </div>
    )
  }

  return (
    <div style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '24px',
    }}>
      <h2 style={{
        fontSize: '18px',
        fontWeight: 600,
        color: 'var(--text-primary)',
        marginBottom: '24px',
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
      }}>
        Settlements
      </h2>

      {settlements.length === 0 ? (
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '14px',
        }}>
          No settlements found for HIZE 2026. Add expenses or collections with "HIZE" in the description.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {settlements.map((settlement) => (
            <div
              key={settlement.date}
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '20px',
                background: 'var(--bg-primary)',
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '16px',
                flexWrap: 'wrap',
                gap: '16px',
              }}>
                <div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '8px',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}>
                    {formatDate(settlement.date)}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                  }}>
                    Sold - {settlement.sold}
                  </div>
                </div>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  gap: '4px',
                }}>
                  {settlement.collections > 0 && (
                    <div style={{
                      fontSize: '14px',
                      color: '#4ade80',
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                    }}>
                      + {formatCurrency(settlement.collections)}
                    </div>
                  )}
                  {settlement.expenses > 0 && (
                    <div style={{
                      fontSize: '14px',
                      color: '#ef4444',
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                    }}>
                      - {formatCurrency(settlement.expenses)}
                    </div>
                  )}
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    color: settlement.net >= 0 ? '#4ade80' : '#ef4444',
                    marginTop: '4px',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                    whiteSpace: 'nowrap',
                  }}>
                    {formatCurrency(settlement.net)}
                  </div>
                </div>
              </div>

              {/* Transaction details (expandable) */}
              {settlement.transactions.length > 0 && (
                <div style={{
                  marginTop: '16px',
                  paddingTop: '16px',
                  borderTop: '1px solid var(--border-color)',
                }}>
                  <details>
                    <summary style={{
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      userSelect: 'none',
                      fontFamily: "'Space Grotesk', system-ui, sans-serif",
                    }}>
                      View {settlement.transactions.length} transaction{settlement.transactions.length !== 1 ? 's' : ''}
                    </summary>
                    <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {settlement.transactions.map((txn) => (
                        <div
                          key={txn.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '8px 12px',
                            background: 'var(--bg-secondary)',
                            borderRadius: '6px',
                            fontSize: '12px',
                          }}
                        >
                          <span style={{ color: 'var(--text-primary)' }}>
                            {txn.description}
                          </span>
                          <span style={{
                            color: txn.type === 'collection' ? '#4ade80' : '#ef4444',
                            fontWeight: 500,
                            whiteSpace: 'nowrap',
                          }}>
                            {txn.type === 'collection' ? '+' : '-'}{formatCurrency(Math.abs(txn.amount))}
                          </span>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
