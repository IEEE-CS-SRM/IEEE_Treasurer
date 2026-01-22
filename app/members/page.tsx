import Header from '@/components/layout/Header'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import MembersList from '@/components/members/MembersList'

export default function MembersPage() {
  return (
    <ProtectedRoute>
      <div style={{ 
        minHeight: '100vh',
        paddingTop: 'calc(60px + env(safe-area-inset-top, 0px))',
      }}>
        <Header />
        <LayoutWrapper>
          <main style={{ 
            padding: 'clamp(12px, 2vw, 20px)',
            maxWidth: '1400px',
            margin: '0 auto',
            width: '100%',
            boxSizing: 'border-box',
          }}>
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
                  Team
                </h1>
                <p style={{ 
                  color: 'var(--text-secondary)',
                  fontSize: '14px',
                }}>
                  IEEE Computer Society SRMIST Committee
                </p>
              </div>

              <MembersList />
            </div>
          </main>
        </LayoutWrapper>
      </div>
    </ProtectedRoute>
  )
}
