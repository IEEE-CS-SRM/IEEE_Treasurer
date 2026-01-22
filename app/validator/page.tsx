'use client'

import { useState, useEffect } from 'react'
import Header from '@/components/layout/Header'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import ProtectedRoute from '@/components/auth/ProtectedRoute'

interface ValidationResult {
  ieee_number: string
  name_initials: string | null
  membership_status: string | null
  member_grade: string | null
  standards_association_member: string | null
  society_memberships: string | null
  error: string | null
}

export default function ValidatorPage() {
  const [cookie, setCookie] = useState('')
  const [membershipIds, setMembershipIds] = useState('')
  const [results, setResults] = useState<ValidationResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState({ current: 0, total: 0 })
  const [cookieLocked, setCookieLocked] = useState(true)
  const [cookieStatus, setCookieStatus] = useState<{
    online: boolean
    cookieAge?: number
    hoursUntilExpiry?: number
    minutesUntilExpiry?: number
    status?: string
  }>({ online: false })

  // Load cookie from API on mount
  useEffect(() => {
    const loadCookie = async () => {
      try {
        const response = await fetch('/api/validator/refresh-cookie')
        if (response.ok) {
          const data = await response.json()
          if (data.cookie) {
            setCookie(data.cookie)
          }
        }
      } catch (err) {
        console.log('Could not load cookie from file, user can enter manually')
      }
    }
    loadCookie()
  }, [])

  // Check cookie freshness status every 30 seconds
  useEffect(() => {
    const checkCookieStatus = async () => {
      try {
        const response = await fetch('/api/validator/status')
        if (response.ok) {
          const data = await response.json()
          setCookieStatus(data)
        }
      } catch (err) {
        console.error('Error checking cookie status:', err)
      }
    }

    // Check immediately
    checkCookieStatus()

    // Then check every 30 seconds
    const interval = setInterval(checkCookieStatus, 30000)

    return () => clearInterval(interval)
  }, [])

  const handleValidate = async () => {
    if (!membershipIds.trim()) {
      setError('Please enter at least 1 membership number.')
      return
    }

    const ids = membershipIds
      .split(/[\n,\s]+/)
      .map(id => id.trim())
      .filter(id => id.length > 0)

    if (ids.length === 0) {
      setError('Please enter at least 1 membership number.')
      return
    }

    setLoading(true)
    setError(null)
    setResults([])
    setProgress({ current: 0, total: ids.length })

    try {
      const allResults: ValidationResult[] = []
      let batchStart = 0
      const batchSize = 50

      while (batchStart < ids.length) {
        const response = await fetch('/api/validator', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            cookie,
            membershipIds: ids,
            batchStart,
            batchSize,
            requestDelay: 0,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Validation failed')
        }

        const data = await response.json()
        allResults.push(...data.results)
        setResults([...allResults])
        setProgress({ current: allResults.length, total: ids.length })

        if (!data.hasMore) {
          break
        }

        batchStart = data.batchEnd
      }

      setProgress({ current: allResults.length, total: ids.length })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (results.length === 0) return

    const headers = [
      'ieee_number',
      'name_initials',
      'membership_status',
      'member_grade',
      'standards_association_member',
      'society_memberships',
      'error',
    ]

    const csvRows = [
      headers.join(','),
      ...results.map(result =>
        headers.map(header => {
          const value = result[header as keyof ValidationResult]
          if (value === null || value === undefined) return ''
          const stringValue = String(value)
          if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`
          }
          return stringValue
        }).join(',')
      ),
    ]

    const csv = csvRows.join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ieee_validation_results.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <ProtectedRoute>
      <div style={{
        minHeight: '100vh',
        paddingTop: 'calc(60px + env(safe-area-inset-top, 0px))',
      }}>
        <Header />
        <LayoutWrapper>
          <main style={{
            padding: '20px',
            maxWidth: '1400px',
            margin: '0 auto',
          }}>
            <div style={{
              color: 'var(--text-primary)',
            }}>
              <div style={{ marginBottom: '30px' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '8px',
                }}>
                  <h1 style={{
                    fontSize: '2rem',
                    fontWeight: 600,
                    margin: 0,
                    color: 'var(--text-primary)',
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  }}>
                    IEEE Membership Validator
                  </h1>
                  <div style={{
                    position: 'relative',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}>
                    <div
                      className={cookieStatus.online ? 'status-dot-online' : ''}
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: cookieStatus.online ? '#4ade80' : '#ef4444',
                        boxShadow: cookieStatus.online
                          ? '0 0 8px #4ade80, 0 0 16px rgba(74, 222, 128, 0.5)'
                          : 'none',
                      }}
                    />
                    <span style={{
                      marginLeft: '8px',
                      fontSize: '12px',
                      color: cookieStatus.online ? '#4ade80' : '#ef4444',
                      fontWeight: 500,
                      fontFamily: "'Space Grotesk', system-ui, sans-serif",
                    }}>
                      {cookieStatus.online ? 'Online' : 'Offline'}
                    </span>
                  </div>
                  {cookieStatus.online && cookieStatus.hoursUntilExpiry !== undefined && (
                    <span style={{
                      fontSize: '11px',
                      color: 'var(--text-tertiary)',
                      marginLeft: '8px',
                    }}>
                      (expires in {cookieStatus.hoursUntilExpiry}h {cookieStatus.minutesUntilExpiry}m)
                    </span>
                  )}
                </div>
                <style jsx>{`
                  @keyframes pulse {
                    0%, 100% {
                      opacity: 1;
                      box-shadow: 0 0 8px #4ade80, 0 0 16px rgba(74, 222, 128, 0.5);
                    }
                    50% {
                      opacity: 0.7;
                      box-shadow: 0 0 12px #4ade80, 0 0 24px rgba(74, 222, 128, 0.7);
                    }
                  }
                `}</style>
                <p style={{
                  color: 'var(--text-secondary)',
                  fontSize: '14px',
                }}>
                  Bulk validate IEEE membership numbers and extract membership details
                </p>
              </div>

              <div style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '24px',
              }}>
                <div style={{ marginBottom: '24px' }}>
                  <label htmlFor="membershipIds" style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                    marginBottom: '8px',
                  }}>
                    Membership IDs (one per line, or comma/space separated)
                  </label>
                  <textarea
                    id="membershipIds"
                    value={membershipIds}
                    onChange={(e) => setMembershipIds(e.target.value)}
                    placeholder="99634594&#10;12345678&#10;98765432"
                    rows={8}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid var(--border-color)',
                      borderRadius: '6px',
                      background: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                      fontFamily: 'monospace',
                      fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                      resize: 'vertical',
                    }}
                  />
                  <p style={{
                    marginTop: '8px',
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                  }}>
                    Enter IEEE member numbers (8-9 digits) or email addresses, one per line
                  </p>
                </div>

                {error && (
                  <div style={{
                    marginBottom: '16px',
                    padding: '12px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '6px',
                    color: '#ef4444',
                    fontSize: '14px',
                  }}>
                    {error}
                  </div>
                )}

                {loading && (
                  <div style={{
                    marginBottom: '16px',
                    padding: '12px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                      fontSize: '14px',
                      color: 'var(--text-primary)',
                    }}>
                      <span>Processing...</span>
                      <span>
                        {progress.current} / {progress.total}
                      </span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '4px',
                      background: 'var(--bg-primary)',
                      borderRadius: '2px',
                      overflow: 'hidden',
                    }}>
                      <div
                        style={{
                          height: '100%',
                          background: 'var(--text-primary)',
                          transition: 'width 0.3s ease',
                          width: `${(progress.current / progress.total) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={handleValidate}
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '12px 24px',
                    background: 'var(--text-primary)',
                    color: 'var(--bg-primary)',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.6 : 1,
                    transition: 'opacity 0.2s ease',
                  }}
                >
                  {loading ? 'Validating...' : 'Validate Memberships'}
                </button>

                {results.length > 0 && (
                  <div style={{ marginTop: '32px' }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '16px',
                    }}>
                      <h2 style={{
                        fontSize: '18px',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        fontFamily: "'Space Grotesk', system-ui, sans-serif",
                      }}>
                        Results ({results.length} members)
                      </h2>
                      <button
                        onClick={handleDownload}
                        style={{
                          padding: '8px 16px',
                          background: 'var(--text-primary)',
                          color: 'var(--bg-primary)',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        Download CSV
                      </button>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{
                            borderBottom: '1px solid var(--border-color)',
                            background: 'var(--bg-secondary)',
                          }}>
                            <th style={{
                              textAlign: 'left',
                              padding: '12px 16px',
                              fontSize: '12px',
                              fontWeight: 500,
                              color: 'var(--text-secondary)',
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                            }}>IEEE #</th>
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
                            }}>Status</th>
                            <th style={{
                              textAlign: 'left',
                              padding: '12px 16px',
                              fontSize: '12px',
                              fontWeight: 500,
                              color: 'var(--text-secondary)',
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                            }}>Grade</th>
                            <th style={{
                              textAlign: 'left',
                              padding: '12px 16px',
                              fontSize: '12px',
                              fontWeight: 500,
                              color: 'var(--text-secondary)',
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                            }}>Societies</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.map((result, idx) => (
                            <tr
                              key={idx}
                              style={{
                                borderBottom: '1px solid var(--border-color)',
                                background: result.error ? 'rgba(239, 68, 68, 0.05)' : 'transparent',
                              }}
                            >
                              <td style={{
                                padding: '12px 16px',
                                fontSize: '14px',
                                fontFamily: 'monospace',
                                color: 'var(--text-primary)',
                              }}>{result.ieee_number}</td>
                              <td style={{
                                padding: '12px 16px',
                                fontSize: '14px',
                                color: 'var(--text-primary)',
                              }}>{result.name_initials || '-'}</td>
                              <td style={{
                                padding: '12px 16px',
                                fontSize: '14px',
                                color: 'var(--text-primary)',
                              }}>
                                {result.error ? (
                                  <span style={{ color: '#ef4444', fontSize: '12px' }}>{result.error}</span>
                                ) : result.membership_status ? (
                                  <span style={{
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    fontWeight: 500,
                                    background: result.membership_status === 'Active' ? 'rgba(74, 222, 128, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                    color: result.membership_status === 'Active' ? '#4ade80' : '#ef4444',
                                  }}>
                                    {result.membership_status}
                                  </span>
                                ) : '-'}
                              </td>
                              <td style={{
                                padding: '12px 16px',
                                fontSize: '14px',
                                color: 'var(--text-secondary)',
                              }}>{result.member_grade || '-'}</td>
                              <td style={{
                                padding: '12px 16px',
                                fontSize: '14px',
                                color: 'var(--text-secondary)',
                                maxWidth: '300px',
                              }}>
                                {result.society_memberships ? (
                                  <div style={{ fontSize: '12px' }}>
                                    {result.society_memberships.split(', ').map((soc, i) => (
                                      <div key={i} style={{ marginBottom: '4px' }}>• {soc}</div>
                                    ))}
                                  </div>
                                ) : '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </main>
        </LayoutWrapper>
      </div>
    </ProtectedRoute>
  )
}
