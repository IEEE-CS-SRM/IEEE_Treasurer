'use client'

import { useState, useEffect } from 'react'
import AutoRefreshTransactions from './AutoRefreshTransactions'
import type { Expense, UserRole } from '@/lib/types'
import type { AcademicYear } from '@/lib/utils'

interface DashboardWithYearFilterProps {
  initialExpenses: Expense[]
  userRole: UserRole
}

export default function DashboardWithYearFilter({
  initialExpenses,
  userRole,
}: DashboardWithYearFilterProps) {
  const [selectedYear, setSelectedYear] = useState<AcademicYear>('2025-2026')

  useEffect(() => {
    // Load saved year from localStorage
    const savedYear = localStorage.getItem('ieee-treasurer-selected-year') as AcademicYear
    if (savedYear && ['2025-2026', '2024-2025', '2023-2024', 'Combined'].includes(savedYear)) {
      setSelectedYear(savedYear)
    }
  }, [])

  // Listen for year changes from YearSelector
  useEffect(() => {
    const handleYearChange = (event: CustomEvent<AcademicYear>) => {
      setSelectedYear(event.detail)
    }

    const handleStorageChange = () => {
      const savedYear = localStorage.getItem('ieee-treasurer-selected-year') as AcademicYear
      if (savedYear && ['2025-2026', '2024-2025', '2023-2024', 'Combined'].includes(savedYear)) {
        setSelectedYear(savedYear)
      }
    }

    // Listen to custom event from YearSelector
    window.addEventListener('yearChanged', handleYearChange as EventListener)
    
    // Also listen to storage events (for cross-tab sync)
    window.addEventListener('storage', handleStorageChange)
    
    // Poll for changes as fallback
    const interval = setInterval(handleStorageChange, 500)

    return () => {
      window.removeEventListener('yearChanged', handleYearChange as EventListener)
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])

  return (
    <>
      <AutoRefreshTransactions
        initialExpenses={initialExpenses}
        userRole={userRole}
        selectedYear={selectedYear}
      />
    </>
  )
}
