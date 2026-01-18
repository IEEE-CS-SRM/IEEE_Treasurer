// Verify orders data and provide RLS fix instructions
const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local')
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
const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function verifyAndFix() {
  console.log('🔍 Verifying orders data with service role key...\n')

  try {
    // Test with service role (bypasses RLS)
    const { data: orders, error: ordersError, count } = await supabase
      .from('orders')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(10)

    if (ordersError) {
      console.error('❌ Error:', ordersError.message)
      return
    }

    console.log(`✅ Data is accessible with service role key`)
    console.log(`📊 Total orders: ${count || orders?.length || 0}`)
    
    if (orders && orders.length > 0) {
      console.log(`\n📋 Sample orders (first 5):`)
      orders.slice(0, 5).forEach((order, i) => {
        console.log(`\n  ${i + 1}. ${order.item_name}`)
        console.log(`     Paid By: ${order.paid_by_name || 'N/A'}`)
        console.log(`     Email: ${order.paid_by_email || 'N/A'}`)
        console.log(`     Status: ${order.status}`)
        console.log(`     Total: ₹${order.total_cost}`)
      })

      const lanyardOrders = orders.filter(o => o.item_name === 'IEEE Lanyard')
      console.log(`\n🎗️  Lanyard orders: ${lanyardOrders.length}`)
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('✅ Data verification complete!')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

    console.log('🔧 To fix RLS for frontend access:')
    console.log('   1. Open: https://supabase.com/dashboard/project/pgghuorphotttadqsiac/sql')
    console.log('   2. Copy and run the SQL from: scripts/fix-orders-rls.sql')
    console.log('   3. Refresh http://localhost:3404/lanyards\n')

    // Read and display the SQL
    const sqlPath = path.join(__dirname, 'fix-orders-rls.sql')
    const sql = fs.readFileSync(sqlPath, 'utf-8')
    console.log('📝 SQL to run:\n')
    console.log(sql)

  } catch (error) {
    console.error('❌ Error:', error.message)
  }
}

verifyAndFix()
