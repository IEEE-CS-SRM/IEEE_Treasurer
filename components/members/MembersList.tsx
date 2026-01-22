'use client'

import { COMMITTEE_MEMBERS } from '@/lib/committee'
import { getLoggedInName } from '@/lib/auth-client'
import { useState, useEffect } from 'react'

export default function MembersList() {
  const [loggedInName, setLoggedInName] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  
  useEffect(() => {
    const updateName = async () => {
      const name = await getLoggedInName()
      setLoggedInName(name)
    }
    updateName()
    
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])
  
  const isHarshAgarwal = loggedInName && typeof loggedInName === 'string' && loggedInName.toLowerCase() === 'harsh agarwal'

  // Core Team: First 12 members (Executive Committee)
  const CORE_TEAM_MEMBERS = COMMITTEE_MEMBERS.slice(0, 12)
  
  // Web Development Domain: Members with position "Web Dev"
  const WEB_DEV_MEMBERS = COMMITTEE_MEMBERS.filter(m => m.position === 'Web Dev')
  
  // All other members (Technical, Operations, etc.)
  const OTHER_MEMBERS = COMMITTEE_MEMBERS.slice(12).filter(m => m.position !== 'Web Dev')

  const renderTable = (members: typeof COMMITTEE_MEMBERS, showSectionTitle = false) => (
    <div style={{ marginBottom: showSectionTitle ? '40px' : '0' }}>
      {showSectionTitle && (
        <h3 style={{
          fontSize: isMobile ? '12px' : '16px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          marginBottom: isMobile ? '12px' : '20px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          whiteSpace: 'nowrap',
        }}>
          {members[0]?.position === 'Web Dev' ? 'Web Development Domain' : ''}
        </h3>
      )}
      <div style={{ 
        overflowX: isMobile ? 'hidden' : 'auto',
        msOverflowStyle: 'none',
        scrollbarWidth: 'none',
        width: '100%',
      }} className="scrollbar-hide">
        <table style={{ 
          width: '100%', 
          tableLayout: isMobile ? 'fixed' : 'auto',
        }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{
                textAlign: 'left',
                padding: isMobile ? '8px 10px' : '12px 16px',
                fontSize: isMobile ? '9px' : '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
                width: isMobile ? '50%' : 'auto',
                minWidth: isMobile ? '0' : '150px',
              }}>Name</th>
              <th style={{
                textAlign: 'left',
                padding: isMobile ? '8px 10px' : '12px 16px',
                fontSize: isMobile ? '9px' : '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
                width: isMobile ? '50%' : 'auto',
                minWidth: isMobile ? '0' : '150px',
              }}>Position</th>
              {isHarshAgarwal && !isMobile && (
                <>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                    minWidth: '200px',
                  }}>Email</th>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                    minWidth: '120px',
                  }}>RA Number</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr
                key={member.email}
                style={{
                  borderBottom: '1px solid var(--border-color)',
                  transition: 'background 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-secondary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                <td style={{
                  padding: isMobile ? '8px 10px' : '12px 16px',
                  color: 'var(--text-primary)',
                  fontSize: isMobile ? '11px' : '14px',
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  fontWeight: 500,
                  verticalAlign: 'middle',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  width: isMobile ? '50%' : 'auto',
                  maxWidth: isMobile ? 'none' : '200px',
                }}>
                  <span style={{ 
                    color: member.name && member.name.toLowerCase().includes('harsh') ? '#7E5C09' : 'inherit',
                    whiteSpace: 'nowrap',
                  }}>
                    {member.name}
                  </span>
                </td>
                <td style={{
                  padding: isMobile ? '8px 10px' : '12px 16px',
                  color: 'var(--text-secondary)',
                  fontSize: isMobile ? '10px' : '14px',
                  verticalAlign: 'middle',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  width: isMobile ? '50%' : 'auto',
                  maxWidth: isMobile ? 'none' : '200px',
                }}>
                  <span style={{ whiteSpace: 'nowrap' }}>{member.position}</span>
                </td>
                {isHarshAgarwal && !isMobile && (
                  <>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-secondary)',
                      fontSize: '14px',
                      verticalAlign: 'top',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '250px',
                    }}>
                      <span style={{ whiteSpace: 'nowrap' }}>{member.email}</span>
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-secondary)',
                      fontSize: '13px',
                      fontFamily: 'monospace',
                      verticalAlign: 'top',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '150px',
                    }}>
                      <span style={{ whiteSpace: 'nowrap' }}>{member.raNumber}</span>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  return (
    <div style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: isMobile ? '12px' : '24px',
      width: '100%',
      boxSizing: 'border-box',
    }}>
      {/* Core Team Section */}
      <h3 style={{
        fontSize: isMobile ? '12px' : '16px',
        fontWeight: 600,
        color: 'var(--text-primary)',
        marginBottom: isMobile ? '12px' : '20px',
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        whiteSpace: 'nowrap',
      }}>
        Core Team
      </h3>
      {renderTable(CORE_TEAM_MEMBERS)}

      {/* Web Development Domain Section */}
      {WEB_DEV_MEMBERS.length > 0 && (
        <>
          <h3 style={{
            fontSize: isMobile ? '12px' : '16px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginTop: isMobile ? '24px' : '40px',
            marginBottom: isMobile ? '12px' : '20px',
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            whiteSpace: 'nowrap',
          }}>
            Web Development Domain
          </h3>
          {renderTable(WEB_DEV_MEMBERS)}
        </>
      )}

      {/* Other Domains (if any) */}
      {OTHER_MEMBERS.length > 0 && (
        <>
          {Object.entries(
            OTHER_MEMBERS.reduce((acc, member) => {
              const domain = member.position
              if (!acc[domain]) acc[domain] = []
              acc[domain].push(member)
              return acc
            }, {} as Record<string, typeof COMMITTEE_MEMBERS>)
          ).map(([domain, members]) => (
            <div key={domain}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginTop: '40px',
                marginBottom: '20px',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>
                {domain} Domain
              </h3>
              {renderTable(members)}
            </div>
          ))}
        </>
      )}
    </div>
  )
}
