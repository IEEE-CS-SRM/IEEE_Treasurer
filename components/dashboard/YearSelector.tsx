'use client'

import { useState, useEffect } from 'react'

export type AcademicYear = '2025-2026' | '2024-2025' | '2023-2024' | 'Combined'

interface YearSelectorProps {
  onYearChange?: (year: AcademicYear) => void
  defaultYear?: AcademicYear
}

export default function YearSelector({ onYearChange, defaultYear = '2025-2026' }: YearSelectorProps) {
  const [selectedYear, setSelectedYear] = useState<AcademicYear>(defaultYear)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [isMobile, setIsMobile] = useState(false)

  // Check mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    // Load from localStorage if available
    const savedYear = localStorage.getItem('ieee-treasurer-selected-year') as AcademicYear
    if (savedYear && ['2025-2026', '2024-2025', '2023-2024', 'Combined'].includes(savedYear)) {
      setSelectedYear(savedYear)
      onYearChange?.(savedYear)
    } else {
      onYearChange?.(selectedYear)
    }

    // Get current theme
    const updateTheme = () => {
      const currentTheme = (document.documentElement.getAttribute('data-theme') || 'dark') as 'dark' | 'light'
      setTheme(currentTheme)
    }
    updateTheme()
    
    // Listen for theme changes
    const observer = new MutationObserver(updateTheme)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    })
    
    const interval = setInterval(updateTheme, 100)
    
    return () => {
      observer.disconnect()
      clearInterval(interval)
    }
  }, [])

  const handleYearChange = (year: AcademicYear) => {
    setSelectedYear(year)
    localStorage.setItem('ieee-treasurer-selected-year', year)
    onYearChange?.(year)
    // Dispatch custom event for other components to listen
    window.dispatchEvent(new CustomEvent('yearChanged', { detail: year }))
  }

  // Arrow color based on theme
  const arrowColor = theme === 'light' ? '%23080808' : '%23f5f5f5'

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    }}>
      <select
        value={selectedYear}
        onChange={(e) => handleYearChange(e.target.value as AcademicYear)}
        style={{
          padding: isMobile ? '6px 28px 6px 12px' : '8px 36px 8px 16px',
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          color: 'var(--text-primary)',
          fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          fontWeight: 500,
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          minWidth: isMobile ? '120px' : '140px',
          appearance: 'none',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='${arrowColor}' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: isMobile ? 'right 8px center' : 'right 12px center',
          backgroundSize: '12px 12px',
          boxSizing: 'border-box',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
          textAlign: 'center',
          textAlignLast: 'center',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-hover)'
          e.currentTarget.style.background = 'var(--hover-bg)'
          e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-color)'
          e.currentTarget.style.background = 'var(--card-bg)'
          e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)'
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-hover)'
          e.currentTarget.style.outline = 'none'
          e.currentTarget.style.boxShadow = '0 0 0 2px rgba(245, 245, 245, 0.1)'
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-color)'
          e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)'
        }}
      >
        <option value="2025-2026">2025-2026</option>
        <option value="2024-2025">2024-2025</option>
        <option value="2023-2024">2023-2024</option>
        <option value="Combined">Combined</option>
      </select>
    </div>
  )
}
