import Header from '@/components/layout/Header'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import ProtectedRoute from '@/components/auth/ProtectedRoute'

export default function HIZE2026Page() {
  return (
    <ProtectedRoute>
      <div style={{ 
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        paddingTop: '70px',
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
                <h1 style={{ 
                  fontSize: '2rem', 
                  fontWeight: 600, 
                  marginBottom: '8px',
                  color: 'var(--text-primary)',
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                }}>
                  HIZE 2026
                </h1>
                <p style={{ 
                  color: 'var(--text-secondary)',
                  fontSize: '14px',
                }}>
                  Event details and information
                </p>
              </div>

              <div style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '24px',
              }}>
                <p style={{
                  color: 'var(--text-secondary)',
                  fontSize: '14px',
                }}>
                  HIZE 2026 event page content will be displayed here.
                </p>
              </div>
            </div>
          </main>
        </LayoutWrapper>
      </div>
    </ProtectedRoute>
  )
}
