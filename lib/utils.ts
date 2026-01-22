export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: string | Date): string {
  const d = new Date(date)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const day = d.getDate()
  const month = months[d.getMonth()]
  const year = d.getFullYear()
  return `${day} ${month} ${year}`
}

export type AcademicYear = '2025-2026' | '2024-2025' | '2023-2024' | 'Combined'

/**
 * Get date range for an academic year
 * Academic years run from July 1 to June 30
 */
export function getAcademicYearRange(year: AcademicYear): { start: Date; end: Date } | null {
  if (year === 'Combined') {
    return null // No filtering for combined
  }

  const [startYear, endYear] = year.split('-').map(Number)
  
  // Academic year starts July 1 of start year, ends June 30 of end year
  const start = new Date(startYear, 6, 1) // July 1 (month 6 = July)
  const end = new Date(endYear, 5, 30, 23, 59, 59, 999) // June 30 (month 5 = June)
  
  return { start, end }
}

/**
 * Filter expenses by academic year based on their date
 */
export function filterExpensesByYear<T extends { date?: string; created_at?: string }>(
  expenses: T[],
  year: AcademicYear
): T[] {
  if (year === 'Combined' || !expenses || !Array.isArray(expenses)) {
    return expenses || []
  }

  const range = getAcademicYearRange(year)
  if (!range) {
    return expenses
  }

  return expenses.filter((exp) => {
    // Try date field first, then created_at
    const dateStr = exp.date || exp.created_at
    if (!dateStr) return false

    const expenseDate = new Date(dateStr)
    return expenseDate >= range.start && expenseDate <= range.end
  })
}


