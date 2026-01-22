'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import RecentTransactions from './RecentTransactions'
import UserTotals from './UserTotals'
import Sponsors from './Sponsors'
import TreasuryBox from './TreasuryBox'
import type { Expense, UserRole } from '@/lib/types'
import type { AcademicYear } from '@/lib/utils'
import { filterExpensesByYear } from '@/lib/utils'

interface AutoRefreshTransactionsProps {
  initialExpenses: Expense[]
  userRole: UserRole
  selectedYear?: AcademicYear
}

export default function AutoRefreshTransactions({
  initialExpenses,
  userRole,
  selectedYear = '2025-2026',
}: AutoRefreshTransactionsProps) {
  const [allExpenses, setAllExpenses] = useState(initialExpenses)
  const [expenses, setExpenses] = useState(initialExpenses)
  const [isLoading, setIsLoading] = useState(false)

  const fetchData = async () => {
    const supabase = createClient()
    setIsLoading(true)
    try {
      // Fetch expenses (get all, no limit, no joins - simple!)
      const { data: expensesData, error: expensesError } = await supabase
        .from('expenses')
        .select('*')
        .order('created_at', { ascending: false })

      if (!expensesError && expensesData) {
        const fetchedExpenses = Array.isArray(expensesData) ? expensesData : []
        setAllExpenses(fetchedExpenses)
        // Filter by selected year
        const filtered = filterExpensesByYear(fetchedExpenses, selectedYear)
        setExpenses(filtered)
      } else if (expensesError) {
        console.error('Error fetching expenses:', expensesError)
        setAllExpenses([])
        setExpenses([])
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Filter expenses whenever selectedYear changes
    const filtered = filterExpensesByYear(allExpenses, selectedYear)
    setExpenses(filtered)
  }, [selectedYear, allExpenses])

  useEffect(() => {
    // Update lanyard collection when site opens
    const updateLanyardCollection = async () => {
      try {
        await fetch('/api/lanyard/update-collection', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        })
      } catch (err) {
        console.error('Error updating lanyard collection:', err)
      }
    }
    
    // Update collection on mount
    updateLanyardCollection()

    // Fetch immediately on mount
    fetchData()

    // Set up interval to fetch every 2 minutes (120000 ms)
    const interval = setInterval(fetchData, 120000)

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
      <TreasuryBox expenses={expenses} />
      <Sponsors expenses={expenses} />
      <UserTotals expenses={expenses} />
      <RecentTransactions
        expenses={expenses}
        userRole={userRole}
        onRefresh={fetchData}
      />
    </div>
  )
}
