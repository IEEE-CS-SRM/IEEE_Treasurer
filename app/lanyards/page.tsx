import Header from '@/components/layout/Header'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import LanyardsManager from '@/components/lanyards/LanyardsManager'

export default function LanyardsPage() {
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
            padding: '20px 20px 20px 40px',
            maxWidth: '1400px',
            margin: '0 auto',
          }}>
            <LanyardsManager />
          </main>
        </LayoutWrapper>
      </div>
    </ProtectedRoute>
  )
}
