import Header from '@/components/layout/Header'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import UserSection from '@/components/user/UserSection'

export default function UserPage() {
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
            <UserSection />
          </main>
        </LayoutWrapper>
      </div>
    </ProtectedRoute>
  )
}
