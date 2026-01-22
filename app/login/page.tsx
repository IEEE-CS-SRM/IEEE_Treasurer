'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import { createClient } from '@/lib/supabase/client'
import { COMMITTEE_MEMBERS, getMemberByName } from '@/lib/committee'
import { isLoggedIn } from '@/lib/auth-client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loginMode, setLoginMode] = useState<'harsh' | 'team'>('team') // Default to team member login
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Check if already logged in
    const checkAuth = async () => {
      const loggedIn = await isLoggedIn()
      if (loggedIn) {
        router.push('/')
      }
    }
    checkAuth()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    if (loginMode === 'harsh') {
      // Harsh Agarwal: Email/Password login via Supabase
      if (!email || !password) {
        setError('Please enter both email and password')
        setIsLoading(false)
        return
      }

      try {
        const supabase = createClient()
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        })

        if (authError) {
          setError(authError.message || 'Invalid email or password')
          setIsLoading(false)
          return
        }

        if (data.user) {
          router.push('/')
          router.refresh()
        }
      } catch (err: any) {
        setError(err.message || 'An error occurred during login')
        setIsLoading(false)
      }
    } else {
      // Team members: Name-only login (view-only access)
      const trimmedName = name.trim()
      
      if (!trimmedName) {
        setError('Please enter your name')
        setIsLoading(false)
        return
      }

      // Check if name matches a committee member (using flexible matching)
      const matchedMember = getMemberByName(trimmedName)

      if (matchedMember) {
        // Save to localStorage (view-only access, no edit)
        localStorage.setItem('ieee-treasurer-logged-in-name', matchedMember.name)
        localStorage.setItem('ieee-treasurer-logged-in', 'true')
        
        router.push('/')
        router.refresh()
      } else {
        setError('Access denied. Your name is not authorized.')
        setIsLoading(false)
      }
    }
  }

  return (
    <div style={{ 
      minHeight: '100vh',
      paddingTop: 'calc(60px + env(safe-area-inset-top, 0px))',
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
            marginBottom: '32px',
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            textAlign: 'center',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}>
            Authenticate Please
          </h1>

          {/* Mode selector */}
          <div style={{ 
            display: 'flex', 
            gap: '8px', 
            marginBottom: '32px',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            padding: '4px',
          }}>
            <button
              type="button"
              onClick={() => {
                setLoginMode('team')
                setError('')
                setEmail('')
                setPassword('')
                setName('')
              }}
              style={{
                flex: 1,
                padding: '8px 16px',
                background: loginMode === 'team' ? 'var(--text-primary)' : 'transparent',
                color: loginMode === 'team' ? 'var(--bg-primary)' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
            >
              Team Member
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('harsh')
                setError('')
                setEmail('')
                setPassword('')
                setName('')
              }}
              style={{
                flex: 1,
                padding: '8px 16px',
                background: loginMode === 'harsh' ? 'var(--text-primary)' : 'transparent',
                color: loginMode === 'harsh' ? 'var(--bg-primary)' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
            >
              Harsh Agarwal
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {loginMode === 'harsh' ? (
              <>
                <div style={{ marginBottom: '24px' }}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError('')
                    }}
                    placeholder="Email"
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      background: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                      fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                      fontFamily: "'Space Grotesk', system-ui, sans-serif",
                      transition: 'all 0.2s ease',
                      boxSizing: 'border-box',
                      WebkitAppearance: 'none',
                      appearance: 'none',
                    }}
                    autoFocus
                    disabled={isLoading}
                  />
                </div>
                <div style={{ marginBottom: '48px' }}>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setError('')
                    }}
                    placeholder="Password"
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      background: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                      fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                      fontFamily: "'Space Grotesk', system-ui, sans-serif",
                      transition: 'all 0.2s ease',
                      boxSizing: 'border-box',
                      WebkitAppearance: 'none',
                      appearance: 'none',
                    }}
                    disabled={isLoading}
                  />
                </div>
              </>
            ) : (
              <div style={{ marginBottom: '48px' }}>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setError('')
                  }}
                  placeholder="Name"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                    fontFamily: "'Space Grotesk', system-ui, sans-serif",
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box',
                    WebkitAppearance: 'none',
                    appearance: 'none',
                  }}
                  autoFocus
                  disabled={isLoading}
                />
              </div>
            )}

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
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
