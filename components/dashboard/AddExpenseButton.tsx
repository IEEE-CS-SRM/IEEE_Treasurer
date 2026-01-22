'use client'

import { useState, useEffect } from 'react'
import { isHarshAgarwal } from '@/lib/auth-client'
import SubmitExpenseModal from './SubmitExpenseModal'

export default function AddExpenseButton() {
  const [isHarsh, setIsHarsh] = useState(true) // Default to true to hide button initially
  const [showModal, setShowModal] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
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
    const checkUser = async () => {
      const harsh = await isHarshAgarwal()
      setIsHarsh(harsh)
    }
    checkUser()
  }, [])

  // Only show button to non-Harsh users
  if (isHarsh) {
    return null
  }

  const handleSuccess = () => {
    setRefreshKey(prev => prev + 1)
    // Trigger page refresh to show new expense
    window.location.reload()
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        style={{
          padding: isMobile ? '5px 12px' : '6px 14px',
          background: '#ffffff',
          color: '#000000',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          fontSize: isMobile ? '11px' : '12px',
          fontWeight: 500,
          cursor: 'pointer',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          transition: 'all 0.2s ease',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
          whiteSpace: 'nowrap',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#f5f5f5'
          e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#ffffff'
          e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)'
        }}
      >
        + Add Expense
      </button>
      <SubmitExpenseModal
        key={refreshKey}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleSuccess}
      />
    </>
  )
}
