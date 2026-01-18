// Verify lanyard payments were synced correctly
const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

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
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function verifySync() {
  console.log('🔍 Verifying lanyard payments sync...\n')

  try {
    // Count total orders
    const { count: totalOrders, error: countError } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })

    if (countError) {
      console.error('❌ Error counting orders:', countError.message)
      return
    }

    console.log(`📊 Total orders in database: ${totalOrders}`)

    // Count lanyard orders with payment info
    const { data: lanyardOrders, error: lanyardError } = await supabase
      .from('orders')
      .select('id, item_name, paid_by_name, paid_by_email, registration_number, transaction_id, status')
      .eq('item_name', 'IEEE Lanyard')
      .not('paid_by_name', 'is', null)

    if (lanyardError) {
      console.error('❌ Error fetching lanyard orders:', lanyardError.message)
      return
    }

    console.log(`✅ Lanyard orders with payment info: ${lanyardOrders?.length || 0}\n`)

    if (lanyardOrders && lanyardOrders.length > 0) {
      console.log('📋 Sample records (first 5):')
      lanyardOrders.slice(0, 5).forEach((order, i) => {
        console.log(`\n  ${i + 1}. ${order.paid_by_name}`)
        console.log(`     Email: ${order.paid_by_email}`)
        console.log(`     Reg No: ${order.registration_number}`)
        console.log(`     Transaction ID: ${order.transaction_id?.substring(0, 30)}...`)
        console.log(`     Status: ${order.status}`)
      })

      // Count by status
      const statusCounts = {}
      lanyardOrders.forEach(order => {
        statusCounts[order.status] = (statusCounts[order.status] || 0) + 1
      })

      console.log('\n📊 Status breakdown:')
      Object.entries(statusCounts).forEach(([status, count]) => {
        console.log(`  ${status}: ${count}`)
      })

      // Count unique payers
      const uniquePayers = new Set(lanyardOrders.map(o => o.paid_by_email).filter(Boolean))
      console.log(`\n👥 Unique payers: ${uniquePayers.size}`)
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('✅ Verification complete!')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  } catch (error) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

verifySync()
