import Header from '@/components/layout/Header'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import UserSection from '@/components/user/UserSection'

export default function UserPage() {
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
            <UserSection />
          </main>
        </LayoutWrapper>
      </div>
    </ProtectedRoute>
  )
}
