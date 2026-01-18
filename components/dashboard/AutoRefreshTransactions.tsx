'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import RecentTransactions from './RecentTransactions'
import UserTotals from './UserTotals'
import TreasuryBox from './TreasuryBox'
import type { Expense, Order, UserRole } from '@/lib/types'

interface AutoRefreshTransactionsProps {
  initialExpenses: (Expense & { profiles?: { full_name: string; email: string } | null })[]
  initialOrders: (Order & { profiles?: { full_name: string; email: string } | null })[]
  userRole: UserRole
}

export default function AutoRefreshTransactions({
  initialExpenses,
  initialOrders,
  userRole,
}: AutoRefreshTransactionsProps) {
  const [expenses, setExpenses] = useState(initialExpenses)
  const [orders, setOrders] = useState(initialOrders)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    
    const fetchData = async () => {
      setIsLoading(true)
      try {
        // Fetch expenses
        const { data: expensesData, error: expensesError } = await supabase
          .from('expenses')
          .select(`
            *,
            profiles:submitted_by(full_name, email)
          `)
          .order('created_at', { ascending: false })
          .limit(10)

        if (!expensesError && expensesData) {
          setExpenses(expensesData.map(exp => ({
            ...exp,
            profiles: exp.profiles || { full_name: exp.paid_by || 'Unknown', email: '' },
          })))
        }

        // Fetch orders
        const { data: ordersData, error: ordersError } = await supabase
          .from('orders')
          .select(`
            *,
            profiles:created_by(full_name, email),
            is_core_team
          `)
          .order('created_at', { ascending: false })
          .limit(10)

        if (!ordersError && ordersData) {
          setOrders(ordersData.map(ord => ({
            ...ord,
            profiles: ord.profiles || { full_name: 'Unknown', email: '' },
          })))
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    // Fetch immediately on mount
    fetchData()

    // Set up interval to fetch every 3 seconds
    const interval = setInterval(fetchData, 3000)

    // Cleanup interval on unmount
    return () => clearInterval(interval)
  }, [])

  return (
    <div>
      {isLoading && (
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          fontSize: '12px',
          color: 'var(--text-tertiary)',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Updating...
        </div>
      )}
      <TreasuryBox expenses={expenses} orders={orders} />
      <UserTotals
        expenses={expenses}
        orders={orders}
      />
      <RecentTransactions
        expenses={expenses}
        orders={orders}
        userRole={userRole}
        onRefresh={() => {
          // Trigger refresh by fetching data again
          const supabase = createClient()
          const fetchData = async () => {
            const { data: expensesData } = await supabase
              .from('expenses')
              .select(`
                *,
                profiles:submitted_by(full_name, email)
              `)
              .order('created_at', { ascending: false })
              .limit(10)
            if (expensesData) {
              setExpenses(expensesData.map(exp => ({
                ...exp,
                profiles: exp.profiles || { full_name: exp.paid_by || 'Unknown', email: '' },
              })))
            }
            const { data: ordersData } = await supabase
              .from('orders')
              .select(`
                *,
                profiles:created_by(full_name, email),
                is_core_team
              `)
              .order('created_at', { ascending: false })
              .limit(10)
            if (ordersData) {
              setOrders(ordersData.map(ord => ({
                ...ord,
                profiles: ord.profiles || { full_name: 'Unknown', email: '' },
              })))
            }
          }
          fetchData()
        }}
      />
    </div>
  )
}
