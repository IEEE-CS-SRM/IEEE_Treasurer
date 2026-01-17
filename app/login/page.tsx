'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'

const ALLOWED_NAMES = ['Harsh Agarwal', 'Keshav Gupta']

export default function LoginPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Check if already logged in
    const loggedInName = localStorage.getItem('ieee-treasurer-logged-in-name')
    if (loggedInName && ALLOWED_NAMES.includes(loggedInName)) {
      router.push('/')
    }
  }, [router])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    const trimmedName = name.trim()
    
    if (!trimmedName) {
      setError('Please enter your name')
      setIsLoading(false)
      return
    }

    // Check if name matches allowed names (case-insensitive)
    const matchedName = ALLOWED_NAMES.find(
      allowedName => allowedName.toLowerCase() === trimmedName.toLowerCase()
    )

    if (matchedName) {
      // Save to localStorage
      localStorage.setItem('ieee-treasurer-logged-in-name', matchedName)
      localStorage.setItem('ieee-treasurer-logged-in', 'true')
      
      // Redirect to home
      router.push('/')
    } else {
      setError('Access denied. Your name is not authorized.')
      setIsLoading(false)
    }
  }

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      paddingTop: '70px',
    }}>
      <Header />
      <main style={{ 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 70px)',
        padding: '20px',
      }}>
        <div style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '40px',
          maxWidth: '400px',
          width: '100%',
        }}>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: '48px',
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            textAlign: 'center',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}>
            Authenticate Please
          </h1>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '48px' }}>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setError('')
                }}
                placeholder="Name"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  transition: 'all 0.2s ease',
                  boxSizing: 'border-box',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-hover)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-color)'
                }}
                autoFocus
                disabled={isLoading}
              />
            </div>

            {error && (
              <div style={{
                padding: '12px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                color: '#ef4444',
                fontSize: '14px',
                marginBottom: '48px',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '12px 24px',
                background: isLoading ? 'var(--text-tertiary)' : 'var(--text-primary)',
                color: isLoading ? 'var(--text-secondary)' : 'var(--bg-primary)',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: isLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.opacity = '0.9'
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.opacity = '1'
                }
              }}
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
