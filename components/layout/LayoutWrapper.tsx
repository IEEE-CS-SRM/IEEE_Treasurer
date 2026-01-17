'use client'

import { useState, useEffect } from 'react'
import Sidebar from './Sidebar'

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const [sidebarWidth, setSidebarWidth] = useState('200px')

  useEffect(() => {
    const updateSidebarWidth = () => {
      const isCollapsed = localStorage.getItem('ieee-treasurer-sidebar-collapsed') === 'true'
      setSidebarWidth(isCollapsed ? '60px' : '200px')
    }

    updateSidebarWidth()
    
    // Listen for sidebar toggle
    const handleStorageChange = () => {
      updateSidebarWidth()
    }
    
    window.addEventListener('storage', handleStorageChange)
    // Also listen for custom event
    const interval = setInterval(updateSidebarWidth, 100)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])

  return (
    <>
      <Sidebar />
      <div style={{
        marginLeft: sidebarWidth,
        transition: 'margin-left 0.3s ease',
      }}>
        {children}
      </div>
    </>
  )
}
