import Header from '@/components/layout/Header'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import DashboardWithYearFilter from '@/components/dashboard/DashboardWithYearFilter'
import HeaderImage from '@/components/dashboard/HeaderImage'
import YearSelector from '@/components/dashboard/YearSelector'
import AddExpenseButton from '@/components/dashboard/AddExpenseButton'
import InstallPrompt from '@/components/pwa/InstallPrompt'
import { MOCK_EXPENSES, MOCK_USER } from '@/lib/supabase/mock'
import { createClient } from '@/lib/supabase/server'

const DEMO_MODE = process.env.DEMO_MODE === 'true' || !process.env.NEXT_PUBLIC_SUPABASE_URL

export default async function HomePage() {
  // Always start with mock data as fallback
  let expenses: any[] = MOCK_EXPENSES
  let userRole: 'treasurer' | 'admin' | 'member' = MOCK_USER.role

  // Try to fetch from Supabase if not in demo mode
  if (!DEMO_MODE) {
    try {
      const supabase = await createClient()
      
      // Fetch expenses (get all, no limit, no joins - simple!)
      const { data: expensesData, error: expensesError } = await supabase
        .from('expenses')
        .select('*')
        .order('created_at', { ascending: false })

      if (expensesError) {
        console.error('Error fetching expenses:', JSON.stringify(expensesError, null, 2))
      } else if (expensesData && expensesData.length > 0) {
        expenses = expensesData
        console.log(`Fetched ${expenses.length} expenses from Supabase`)
      } else {
        console.log('No expenses found in Supabase, using mock data')
      }
    } catch (error) {
      console.error('Error fetching from Supabase:', error)
      // Keep mock data on error
    }
  }

  // Use all expenses (no limit, no orders)
  const recentExpenses = expenses

  return (
    <ProtectedRoute>
      <div style={{ 
        minHeight: '100vh',
        paddingTop: 'calc(60px + env(safe-area-inset-top, 0px))',
      }} className="page-content">
        <Header />
        <LayoutWrapper>
        <main style={{ 
          padding: 'clamp(12px, 2vw, 20px)',
          maxWidth: '1400px',
          margin: '0 auto',
        }}>
        <div style={{ 
          color: 'var(--text-primary)',
          position: 'relative',
        }}>
          <HeaderImage />
          <div style={{ marginBottom: 'clamp(20px, 3vw, 30px)' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'center',
              gap: 'clamp(12px, 2vw, 16px)',
              flexWrap: 'wrap',
            }}>
              <h1 style={{ 
                fontSize: 'clamp(1.25rem, 4vw, 2rem)', 
                fontWeight: 600, 
                margin: 0,
                color: 'var(--text-primary)',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
                whiteSpace: 'nowrap',
              }}>
                Financial Dashboard
              </h1>
              <YearSelector />
              <AddExpenseButton />
            </div>
          </div>

          <div style={{ marginTop: 'clamp(20px, 3vw, 30px)', position: 'relative' }}>
            <DashboardWithYearFilter
              initialExpenses={recentExpenses}
              userRole={userRole}
            />
          </div>
        </div>
        </main>
      </LayoutWrapper>
      <InstallPrompt />
    </div>
    </ProtectedRoute>
  )
}
