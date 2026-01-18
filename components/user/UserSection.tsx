'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getLoggedInName, logout } from '@/lib/auth-client'
import { getMemberByName, COMMITTEE_MEMBERS } from '@/lib/committee'

export default function UserSection() {
  const router = useRouter()
  const [loggedInName, setLoggedInName] = useState<string | null>(null)
  const [member, setMember] = useState<ReturnType<typeof getMemberByName>>(undefined)

  useEffect(() => {
    const name = getLoggedInName()
    setLoggedInName(name)
    if (name) {
      setMember(getMemberByName(name))
    }
  }, [])

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <div style={{ 
      color: 'var(--text-primary)',
    }}>
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ 
          fontSize: '2rem', 
          fontWeight: 600, 
          marginBottom: '8px',
          color: 'var(--text-primary)',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          User Profile
        </h1>
        <p style={{ 
          color: 'var(--text-secondary)',
          fontSize: '14px',
        }}>
          Manage your account settings
        </p>
      </div>

      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '24px',
        marginBottom: '30px',
      }}>
        {member && (
          <>
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}>
                Position
              </label>
              <div style={{
                fontSize: '16px',
                color: 'var(--text-primary)',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
                fontWeight: 500,
              }}>
                {member.position}
              </div>
            </div>

            {loggedInName && loggedInName.toLowerCase() === 'harsh agarwal' && (
              <>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    marginBottom: '8px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}>
                    Email
                  </label>
                  <div style={{
                    fontSize: '14px',
                    color: 'var(--text-secondary)',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}>
                    {member.email}
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    marginBottom: '8px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}>
                    RA Number
                  </label>
                  <div style={{
                    fontSize: '14px',
                    color: 'var(--text-secondary)',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}>
                    {member.raNumber}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {!member && loggedInName && (
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}>
              Logged in as
            </label>
            <div style={{
              fontSize: '16px',
              color: 'var(--text-primary)',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}>
              {loggedInName}
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          style={{
            padding: '12px 24px',
            background: 'transparent',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            color: 'var(--text-secondary)',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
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
          Logout
        </button>
      </div>

      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '24px',
      }}>
        <h2 style={{
          fontSize: '18px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          marginBottom: '20px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Committee Members
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%' }}>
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
                {loggedInName && loggedInName.toLowerCase() === 'harsh agarwal' && (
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
              {COMMITTEE_MEMBERS.map((member) => (
                <tr
                  key={member.name}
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
                  }}>{member.name}</td>
                  <td style={{
                    padding: '12px 16px',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}>{member.position}</td>
                  {loggedInName && loggedInName.toLowerCase() === 'harsh agarwal' && (
                    <>
                      <td style={{
                        padding: '12px 16px',
                        color: 'var(--text-secondary)',
                        fontSize: '14px',
                      }}>{member.email}</td>
                      <td style={{
                        padding: '12px 16px',
                        color: 'var(--text-secondary)',
                        fontSize: '14px',
                        fontFamily: 'monospace',
                      }}>{member.raNumber}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
