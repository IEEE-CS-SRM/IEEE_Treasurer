'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getLoggedInName, logout } from '@/lib/auth-client'

export default function UserSection() {
  const router = useRouter()
  const [loggedInName, setLoggedInName] = useState<string | null>(null)

  useEffect(() => {
    setLoggedInName(getLoggedInName())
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
      }}>
        {loggedInName && (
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
    </div>
  )
}
