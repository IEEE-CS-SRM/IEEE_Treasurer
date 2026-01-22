'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import DevCredits from './DevCredits'
import { getLoggedInName } from '@/lib/auth-client'

export default function Header() {
  const [loggedInName, setLoggedInName] = useState<string | null>(null)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    const updateLoggedInName = async () => {
      const name = await getLoggedInName()
      setLoggedInName(name)
    }
    updateLoggedInName()
    
    // Function to update theme
    const updateTheme = () => {
      const currentTheme = (document.documentElement.getAttribute('data-theme') || 'dark') as 'dark' | 'light'
      setTheme(currentTheme)
    }
    
    // Get initial theme
    updateTheme()
    
    // Listen for theme changes
    const observer = new MutationObserver(updateTheme)
    
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    })
    
    // Also listen to storage changes (when theme is toggled)
    const handleStorageChange = () => {
      updateTheme()
    }
    window.addEventListener('storage', handleStorageChange)
    
    // Poll for theme changes (fallback)
    const interval = setInterval(updateTheme, 100)
    
    return () => {
      observer.disconnect()
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('resize', checkMobile)
      clearInterval(interval)
    }
  }, [])

  return (
    <header 
      style={{ 
        display: 'flex', 
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: 'var(--bg-primary)',
        boxSizing: 'border-box',
        minHeight: isMobile ? '60px' : '70px',
        height: isMobile 
          ? 'calc(60px + env(safe-area-inset-top, 0px))' 
          : '70px',
        borderBottom: '1px solid var(--border-color)',
        margin: 0,
        paddingTop: isMobile ? 'env(safe-area-inset-top, 0px)' : '0',
        paddingBottom: '0',
        paddingLeft: isMobile 
          ? 'max(8px, env(safe-area-inset-left, 0px) + 8px)' 
          : '12px',
        paddingRight: isMobile 
          ? 'max(8px, env(safe-area-inset-right, 0px) + 8px)' 
          : '12px',
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        flex: isMobile ? '0 0 auto' : 1,
        height: isMobile ? '60px' : '70px',
        minWidth: 0,
      }}>
        <img 
          src="/ieee-symbol.jpg" 
          alt="IEEE CS SRM" 
          style={{ 
            height: isMobile ? '36px' : '55px',
            width: 'auto',
            display: 'block',
            objectFit: 'contain',
            filter: theme === 'light' ? 'invert(1)' : 'none',
          }}
        />
      </div>
      {!isMobile && (
        <div style={{ 
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          height: '100%',
        }}>
          <span style={{ 
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            fontSize: '14px', 
            color: 'var(--text-primary)', 
            fontWeight: 700, 
            textTransform: 'uppercase', 
            letterSpacing: '0.08em',
            whiteSpace: 'nowrap',
            lineHeight: '1',
          }}>IEEE Treasurer Panel</span>
        </div>
      )}
      <div style={{ 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: isMobile ? '6px' : '12px',
        flex: isMobile ? 1 : 1,
        height: isMobile ? '60px' : '70px',
        minWidth: 0,
      }}>
        {!isMobile && <DevCredits />}
        {loggedInName && (
          <Link
            href="/user"
            style={{
              padding: isMobile ? '6px 10px' : '6px 12px',
              background: 'transparent',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              color: 'var(--text-secondary)',
              fontSize: isMobile ? '11px' : '12px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              whiteSpace: 'nowrap',
              textDecoration: 'none',
              maxWidth: isMobile ? '100px' : 'none',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              lineHeight: '1.2',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-hover)'
              e.currentTarget.style.color = 'var(--text-primary)'
              e.currentTarget.style.background = 'var(--hover-bg)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-color)'
              e.currentTarget.style.color = 'var(--text-secondary)'
              e.currentTarget.style.background = 'transparent'
            }}
          >
            {isMobile && loggedInName.length > 12 
              ? loggedInName.split(' ')[0] 
              : loggedInName}
          </Link>
        )}
      </div>
    </header>
  )
}
