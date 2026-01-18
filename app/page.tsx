import Header from '@/components/layout/Header'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import AutoRefreshTransactions from '@/components/dashboard/AutoRefreshTransactions'
import HeaderImage from '@/components/dashboard/HeaderImage'
import { MOCK_EXPENSES, MOCK_ORDERS, MOCK_USER } from '@/lib/supabase/mock'
import { createClient } from '@/lib/supabase/server'

const DEMO_MODE = process.env.DEMO_MODE === 'true' || !process.env.NEXT_PUBLIC_SUPABASE_URL

export default async function HomePage() {
  // Always start with mock data as fallback
  let expenses: any[] = MOCK_EXPENSES
  let orders: any[] = MOCK_ORDERS
  let userRole: 'treasurer' | 'admin' | 'member' = MOCK_USER.role

  // Try to fetch from Supabase if not in demo mode
  if (!DEMO_MODE) {
    try {
      const supabase = await createClient()
      
      // Fetch expenses
      const { data: expensesData, error: expensesError } = await supabase
        .from('expenses')
        .select(`
          *,
          profiles:submitted_by(full_name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(10)

      if (expensesError) {
        console.error('Error fetching expenses:', JSON.stringify(expensesError, null, 2))
      } else if (expensesData && expensesData.length > 0) {
        expenses = expensesData.map((exp: any) => ({
          ...exp,
          profiles: exp.profiles || { full_name: exp.paid_by || 'Unknown', email: '' },
        }))
        console.log(`Fetched ${expenses.length} expenses from Supabase`)
      } else {
        console.log('No expenses found in Supabase, using mock data')
      }

      // Fetch orders/collections (get all lanyard orders for financial summary)
      // Note: If orders table doesn't exist, we'll use mock data as fallback
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select(`
          *,
          profiles:created_by(full_name, email),
          is_core_team
        `)
        .order('created_at', { ascending: false })

      if (ordersError) {
        // If table doesn't exist, silently use mock data (expected behavior)
        if (ordersError.code === 'PGRST205') {
          console.log('Orders table not found, using mock data for collections/orders')
        } else {
          console.error('Error fetching orders:', JSON.stringify(ordersError, null, 2))
        }
      } else if (ordersData && ordersData.length > 0) {
        orders = ordersData.map((ord: any) => ({
          ...ord,
          profiles: ord.profiles || { full_name: 'Unknown', email: '' },
        }))
        console.log(`Fetched ${orders.length} orders/collections from Supabase`)
      } else {
        console.log('No orders/collections found in Supabase, using mock data')
      }
    } catch (error) {
      console.error('Error fetching from Supabase:', error)
      // Keep mock data on error
    }
  }

  const recentExpenses = expenses.slice(0, 10)
  const recentOrders = orders.slice(0, 10)

  return (
    <ProtectedRoute>
      <div style={{ 
        minHeight: '100vh',
        paddingTop: '70px',
      }}>
        <Header />
        <LayoutWrapper>
        <main style={{ 
          padding: '20px 20px 20px 40px',
          maxWidth: '1400px',
          margin: '0 auto',
        }}>
        <div style={{ 
          color: 'var(--text-primary)',
          position: 'relative',
        }}>
          <HeaderImage />
          <div style={{ marginBottom: '30px' }}>
            <h1 style={{ 
              fontSize: '2rem', 
              fontWeight: 600, 
              marginBottom: '8px',
              color: 'var(--text-primary)',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}>
              Financial Dashboard
            </h1>
            <p style={{ 
              color: 'var(--text-secondary)',
              fontSize: '14px',
            }}>
              Overview and analytics
            </p>
          </div>

          <div style={{ marginTop: '30px', position: 'relative' }}>
            <AutoRefreshTransactions
              initialExpenses={recentExpenses}
              initialOrders={recentOrders}
              userRole={userRole}
            />
          </div>
        </div>
        </main>
      </LayoutWrapper>
    </div>
    </ProtectedRoute>
  )
}
