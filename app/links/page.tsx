import Header from '@/components/layout/Header'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import ImportantLinks from '@/components/links/ImportantLinks'

export default function LinksPage() {
  return (
    <ProtectedRoute>
      <div style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        paddingTop: 'calc(60px + env(safe-area-inset-top, 0px))',
      }}>
        <Header />
        <LayoutWrapper>
          <main style={{
            padding: '20px',
            maxWidth: '1400px',
            margin: '0 auto',
          }}>
            <ImportantLinks />
          </main>
        </LayoutWrapper>
      </div>
    </ProtectedRoute>
  )
}
