// Script to fetch names from the database
const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Read .env.local file
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local')
  if (!fs.existsSync(envPath)) {
    console.error('❌ .env.local file not found')
    process.exit(1)
  }

  const envContent = fs.readFileSync(envPath, 'utf-8')
  const env = {}
  
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim()
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=')
      if (key && valueParts.length > 0) {
        env[key.trim()] = valueParts.join('=').trim().replace(/^["']|["']$/g, '')
      }
    }
  })
  
  return env
}

const env = loadEnv()
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function getNames() {
  console.log('📊 Fetching names from database...\n')

  try {
    // Get names from expenses (paid_by field) - direct query, no join
    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select('paid_by')
      .not('paid_by', 'is', null)

    if (expensesError) {
      console.error('❌ Error fetching expenses:', expensesError.message)
      console.error('   Hint: Check RLS policies or use service role key\n')
    } else if (expenses && expenses.length > 0) {
      const expenseNames = [...new Set(expenses.map(e => e.paid_by).filter(Boolean))]
      console.log('💰 Names from Expenses (paid_by):')
      expenseNames.forEach((name, i) => {
        console.log(`  ${i + 1}. ${name}`)
      })
      console.log(`\n  Total: ${expenseNames.length} unique names\n`)
    } else {
      console.log('💰 No expenses found with paid_by field\n')
    }

    // Get names from orders (paid_by_name field) - direct query
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('paid_by_name, paid_by_email')
      .not('paid_by_name', 'is', null)

    if (ordersError) {
      console.error('❌ Error fetching orders:', ordersError.message)
    } else if (orders && orders.length > 0) {
      const orderNames = [...new Set(orders.map(o => o.paid_by_name).filter(Boolean))]
      console.log('🛒 Names from Orders (paid_by_name):')
      orderNames.forEach((name, i) => {
        const order = orders.find(o => o.paid_by_name === name)
        console.log(`  ${i + 1}. ${name}${order?.paid_by_email ? ` (${order.paid_by_email})` : ''}`)
      })
      console.log(`\n  Total: ${orderNames.length} unique names\n`)
    } else {
      console.log('🛒 No orders found with paid_by_name field\n')
    }

    // Try to get profiles with a simpler query
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('full_name, email')
        .not('full_name', 'is', null)
        .limit(100)

      if (profilesError) {
        console.log('⚠️  Could not fetch profiles (RLS policy issue)')
        console.log('   To fix: Run SQL to temporarily disable RLS or use service role key\n')
      } else if (profiles && profiles.length > 0) {
        console.log('👥 Names from Profiles:')
        profiles.forEach((profile, i) => {
          console.log(`  ${i + 1}. ${profile.full_name} (${profile.email})`)
        })
        console.log(`\n  Total: ${profiles.length} profiles\n`)
      } else {
        console.log('👥 No profiles found\n')
      }
    } catch (err) {
      console.log('⚠️  Could not fetch profiles:', err.message, '\n')
    }

    // Summary
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('✅ Database query complete!')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('\n💡 Tip: If you see RLS errors, add SUPABASE_SERVICE_ROLE_KEY to .env.local')
    console.log('   Or temporarily disable RLS in Supabase dashboard\n')

  } catch (error) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

getNames()
