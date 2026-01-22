import Header from '@/components/layout/Header'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import LanyardTracker from '@/components/lanyard/LanyardTracker'

export default function LanyardPage() {
  return (
    <div style={{ 
      minHeight: '100vh',
      paddingTop: 'calc(60px + env(safe-area-inset-top, 0px))',
    }}>
      <Header />
      <LayoutWrapper>
        <main style={{ 
          padding: 'clamp(12px, 4vw, 20px)',
          maxWidth: '1400px',
          margin: '0 auto',
          width: '100%',
          boxSizing: 'border-box',
        }}>
          <div style={{ 
            color: 'var(--text-primary)',
          }}>
            <div style={{ marginBottom: 'clamp(20px, 4vw, 30px)' }}>
              <h1 style={{ 
                fontSize: 'clamp(1.5rem, 5vw, 2rem)', 
                fontWeight: 600, 
                marginBottom: '8px',
                color: 'var(--text-primary)',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}>
                Lanyard Distribution
              </h1>
              <p style={{ 
                color: 'var(--text-secondary)',
                fontSize: 'clamp(12px, 3vw, 14px)',
              }}>
                Track lanyard distribution to committee members
              </p>
            </div>

            <LanyardTracker />
          </div>
        </main>
      </LayoutWrapper>
    </div>
  )
}
