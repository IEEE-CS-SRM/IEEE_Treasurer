'use client'

import { useState, useEffect } from 'react'
import Sidebar from './Sidebar'

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const [sidebarWidth, setSidebarWidth] = useState('200px')
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }

    const updateSidebarWidth = () => {
      const isCollapsed = localStorage.getItem('ieee-treasurer-sidebar-collapsed') === 'true'
      if (window.innerWidth <= 768) {
        setSidebarWidth('0px') // No margin on mobile (sidebar is bottom bar)
      } else {
        setSidebarWidth(isCollapsed ? '60px' : '200px')
      }
    }

    checkMobile()
    updateSidebarWidth()
    
    window.addEventListener('resize', () => {
      checkMobile()
      updateSidebarWidth()
    })
    
    // Listen for sidebar toggle
    const handleStorageChange = () => {
      updateSidebarWidth()
    }
    
    window.addEventListener('storage', handleStorageChange)
    // Also listen for custom event
    const interval = setInterval(updateSidebarWidth, 100)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('resize', checkMobile)
      clearInterval(interval)
    }
  }, [])

  return (
    <>
      <Sidebar />
      <div style={{
        marginLeft: isMobile ? '0px' : sidebarWidth,
        paddingBottom: isMobile ? '70px' : '0px', // Space for bottom nav on mobile
        paddingRight: isMobile ? '0px' : '20px', // Right margin after sidebar on desktop
        transition: 'margin-left 0.3s ease',
      }}>
        {children}
      </div>
    </>
  )
}
