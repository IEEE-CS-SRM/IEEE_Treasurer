'use client'

import { COMMITTEE_MEMBERS } from '@/lib/committee'
import { getLoggedInName } from '@/lib/auth-client'
import { useState, useEffect } from 'react'

export default function MembersList() {
  const [loggedInName, setLoggedInName] = useState<string | null>(null)
  
  useEffect(() => {
    const updateName = async () => {
      const name = await getLoggedInName()
      setLoggedInName(name)
    }
    updateName()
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
          fontSize: '16px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          marginBottom: '20px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}>
          {members[0]?.position === 'Web Dev' ? 'Web Development Domain' : ''}
        </h3>
      )}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', tableLayout: 'fixed' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{
                textAlign: 'left',
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Name</th>
              <th style={{
                textAlign: 'left',
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Position</th>
              {isHarshAgarwal && (
                <>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}>Email</th>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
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
                  padding: '12px 16px',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  fontWeight: 500,
                  verticalAlign: 'top',
                }}>
                  {member.name}
                </td>
                <td style={{
                  padding: '12px 16px',
                  color: 'var(--text-secondary)',
                  fontSize: '14px',
                  verticalAlign: 'top',
                }}>
                  {member.position}
                </td>
                {isHarshAgarwal && (
                  <>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-secondary)',
                      fontSize: '14px',
                      verticalAlign: 'top',
                    }}>
                      {member.email}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-secondary)',
                      fontSize: '13px',
                      fontFamily: 'monospace',
                      verticalAlign: 'top',
                    }}>
                      {member.raNumber}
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
      padding: '24px',
    }}>
      {/* Core Team Section */}
      <h3 style={{
        fontSize: '16px',
        fontWeight: 600,
        color: 'var(--text-primary)',
        marginBottom: '20px',
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
      }}>
        Core Team
      </h3>
      {renderTable(CORE_TEAM_MEMBERS)}

      {/* Web Development Domain Section */}
      {WEB_DEV_MEMBERS.length > 0 && (
        <>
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
