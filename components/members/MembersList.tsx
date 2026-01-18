'use client'

import { COMMITTEE_MEMBERS } from '@/lib/committee'
import { getLoggedInName } from '@/lib/auth-client'
import { useState } from 'react'

export default function MembersList() {
  const [loggedInName] = useState(() => getLoggedInName())
  const isHarshAgarwal = loggedInName?.toLowerCase() === 'harsh agarwal'

  return (
    <div style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '24px',
    }}>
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
            {COMMITTEE_MEMBERS.map((member, index) => (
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
                }}>
                  {member.name}
                </td>
                <td style={{
                  padding: '12px 16px',
                  color: 'var(--text-secondary)',
                  fontSize: '14px',
                }}>
                  {member.position}
                </td>
                {isHarshAgarwal && (
                  <>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-secondary)',
                      fontSize: '14px',
                    }}>
                      {member.email}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: 'var(--text-secondary)',
                      fontSize: '13px',
                      fontFamily: 'monospace',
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
}
