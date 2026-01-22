'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const Icon = ({ children, size = 20 }: { children: React.ReactNode; size?: number }) => (
  <span style={{ width: `${size}px`, height: `${size}px`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
    {children}
  </span>
)

const icons = {
  dashboard: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"></rect>
      <rect x="14" y="3" width="7" height="7"></rect>
      <rect x="14" y="14" width="7" height="7"></rect>
      <rect x="3" y="14" width="7" height="7"></rect>
    </svg>
  ),
  validator: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 12l2 2 4-4"></path>
      <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"></path>
    </svg>
  ),
  orders: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
  ),
  expenses: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23"></line>
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
    </svg>
  ),
  events: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  ),
  links: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
    </svg>
  ),
  members: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
      <circle cx="9" cy="7" r="4"></circle>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
  ),
  lanyard: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="2" width="12" height="16" rx="2" ry="2"></rect>
      <path d="M12 6v4"></path>
      <path d="M12 12h.01"></path>
      <path d="M8 20h8"></path>
      <path d="M10 20v-2"></path>
      <path d="M14 20v-2"></path>
    </svg>
  ),
  reports: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  ),
  settings: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24"></path>
    </svg>
  ),
}

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  return isMobile
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', path: '/' },
  { id: 'members', label: 'Team', path: '/members' },
  { id: 'lanyard', label: 'Lanyard', path: '/lanyard' },
  { id: 'links', label: 'Important Links', path: '/links' },
  { id: 'validator', label: 'IEEE Validator', path: '/validator' },
]

const eventItems = [
  { id: 'hize-2026', label: 'HIZE 2026', path: '/events/hize-2026' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [isHovered, setIsHovered] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ieee-treasurer-sidebar-collapsed')
      return saved === 'true'
    }
    return false
  })
  const isMobile = useIsMobile()

  const isActive = (path: string) => {
    if (path === '/') {
      return pathname === '/'
    }
    return pathname?.startsWith(path)
  }

  // When collapsed, show expanded on hover; otherwise use actual state
  // On mobile, always show expanded (but as bottom bar)
  const shouldShowExpanded = isMobile ? true : (isCollapsed ? isHovered : true)
  const sidebarWidth = shouldShowExpanded ? '200px' : '60px'

  const toggleSidebar = () => {
    const newState = !isCollapsed
    setIsCollapsed(newState)
    if (typeof window !== 'undefined') {
      localStorage.setItem('ieee-treasurer-sidebar-collapsed', String(newState))
    }
  }

  // Mobile bottom bar layout
  if (isMobile) {
    return (
      <nav 
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '70px',
          background: 'var(--bg-primary)',
          borderTop: '1px solid var(--border-color)',
          padding: '8px 4px',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          overflowX: 'auto',
          overflowY: 'hidden',
          boxShadow: '0 -2px 10px var(--shadow-color)',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        <style>{`
          nav::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        {navItems.map((item) => {
            const icon = icons[item.id as keyof typeof icons] || icons.dashboard
            return (
              <Link
                key={item.id}
                href={item.path}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  padding: '6px 8px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: isActive(item.path) ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: isActive(item.path) ? 'var(--hover-bg)' : 'transparent',
                  transition: 'all 0.2s ease',
                  minWidth: '60px',
                  flex: '0 0 auto',
                }}
              >
                <Icon size={20}>
                  {icon}
                </Icon>
                <span style={{
                  fontSize: '10px',
                  fontWeight: isActive(item.path) ? 600 : 400,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '60px',
                  textAlign: 'center'
                }}>
                  {item.label}
                </span>
              </Link>
            )
          })}
          {eventItems.map((item) => {
            const icon = icons.events
            return (
              <Link
                key={item.id}
                href={item.path}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  padding: '6px 8px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: isActive(item.path) ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: isActive(item.path) ? 'var(--hover-bg)' : 'transparent',
                  transition: 'all 0.2s ease',
                  minWidth: '60px',
                  flex: '0 0 auto',
                }}
              >
                <Icon size={20}>
                  {icon}
                </Icon>
                <span style={{
                  fontSize: '10px',
                  fontWeight: isActive(item.path) ? 600 : 400,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '60px',
                  textAlign: 'center'
                }}>
                  {item.label}
                </span>
              </Link>
            )
          })}
      </nav>
    )
  }

  // Desktop sidebar layout
  return (
    <>
      <nav 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          position: 'fixed',
          left: 0,
          top: '70px',
          bottom: 0,
          width: sidebarWidth,
          background: 'var(--bg-primary)',
          borderRight: '1px solid var(--border-color)',
          padding: '20px 0',
          zIndex: 100,
          overflowY: 'auto',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          transition: 'width 0.3s ease',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          opacity: 1,
        }}
      >
        <style>{`
          nav::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        
        {/* Main Navigation Items */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          padding: shouldShowExpanded ? '0 12px' : '0',
          alignItems: shouldShowExpanded ? 'stretch' : 'center',
          flex: 1
        }}>
          {navItems.map((item) => {
            const icon = icons[item.id as keyof typeof icons] || icons.dashboard
            return (
              <Link
                key={item.id}
                href={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: shouldShowExpanded ? 'flex-start' : 'center',
                  gap: shouldShowExpanded ? '12px' : '0',
                  padding: '12px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: isActive(item.path) ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: isActive(item.path) ? 'var(--hover-bg)' : 'transparent',
                  transition: 'all 0.2s ease',
                  fontSize: '14px',
                  fontWeight: isActive(item.path) ? 500 : 400,
                  position: 'relative',
                  width: shouldShowExpanded ? 'auto' : '100%',
                }}
                onMouseEnter={(e) => {
                  if (!isActive(item.path)) {
                    e.currentTarget.style.background = 'var(--hover-bg)'
                    e.currentTarget.style.color = 'var(--text-primary)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive(item.path)) {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = 'var(--text-secondary)'
                  }
                }}
              >
                <Icon size={20}>
                  {icon}
                </Icon>
                {shouldShowExpanded && (
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    whiteSpace: 'nowrap',
                    flex: 1
                  }}>
                    {item.label}
                  </span>
                )}
              </Link>
            )
          })}

          {/* Events Section Header */}
          {shouldShowExpanded && (
            <div style={{
              marginTop: '16px',
              marginBottom: '8px',
              padding: '8px 12px',
            }}>
              <span style={{
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--text-tertiary)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}>
                Events
              </span>
            </div>
          )}

          {/* Event Items */}
          {eventItems.map((item) => {
            const icon = icons.events
            return (
              <Link
                key={item.id}
                href={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: shouldShowExpanded ? 'flex-start' : 'center',
                  gap: shouldShowExpanded ? '12px' : '0',
                  padding: '12px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: isActive(item.path) ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: isActive(item.path) ? 'var(--hover-bg)' : 'transparent',
                  transition: 'all 0.2s ease',
                  fontSize: '14px',
                  fontWeight: isActive(item.path) ? 500 : 400,
                  position: 'relative',
                  width: shouldShowExpanded ? 'auto' : '100%',
                  paddingLeft: shouldShowExpanded ? '24px' : '12px',
                }}
                onMouseEnter={(e) => {
                  if (!isActive(item.path)) {
                    e.currentTarget.style.background = 'var(--hover-bg)'
                    e.currentTarget.style.color = 'var(--text-primary)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive(item.path)) {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = 'var(--text-secondary)'
                  }
                }}
              >
                {!shouldShowExpanded && (
                  <Icon size={20}>
                    {icon}
                  </Icon>
                )}
                {shouldShowExpanded && (
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    whiteSpace: 'nowrap',
                    flex: 1
                  }}>
                    {item.label}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      </nav>
    
      {/* Toggle Button - Positioned on right edge (hidden on mobile) */}
      <button
        onClick={toggleSidebar}
        style={{
          position: 'fixed',
          left: sidebarWidth,
          top: '50%',
          transform: 'translateY(-50%)',
          width: '20px',
          height: '40px',
          padding: 0,
          border: '1px solid var(--border-color)',
          borderLeft: 'none',
          background: 'var(--card-bg)',
          borderTopRightRadius: '6px',
          borderBottomRightRadius: '6px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s ease',
          color: 'var(--text-primary)',
          zIndex: 101,
          boxShadow: '2px 0 4px var(--shadow-color)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-hover)'
          e.currentTarget.style.background = 'var(--hover-bg)'
          e.currentTarget.style.width = '24px'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-color)'
          e.currentTarget.style.background = 'var(--card-bg)'
          e.currentTarget.style.width = '20px'
        }}
        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <svg 
          width="12" 
          height="12" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          style={{
            transform: isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease'
          }}
        >
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      </button>
    </>
  )
}
