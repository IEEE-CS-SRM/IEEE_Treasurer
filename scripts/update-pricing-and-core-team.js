// Update pricing to ₹60 per person and mark core team members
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

// Core team members from the image
const coreTeamEmails = [
  'kg9687@srmist.edu.in', // Keshav Gupta - Chairperson
  'ug9320@srmist.edu.in', // Ushnish Ghosal - Vice-Chairperson
  'ij0308@srmist.edu.in', // Iraa Jayakumar - Secretary
  'ha1487@srmist.edu.in', // Harsh Agarwal - Treasurer (Paid For 1 Extra)
  'ka2937@srmist.edu.in', // Krishna Aggarwal - Technical Head
  'ao1527@srmist.edu.in', // Akshit Ohri - Web Development Head
  'sb1324@srmist.edu.in', // Shubham Bhandari - Operations & Resources Head
  'vj2445@srmist.edu.in', // Vani Jaiswal - Social-Media Head
  'ak1320@srmist.edu.in', // Aayushman Kathayat - Event Management Head (Paid For 6 Extra)
  'ms5852@srmist.edu.in', // Manaswi Singh - Design Head
  'ss1807@srmist.edu.in', // Saumya Singh - Public Relations Head
  'vs9129@srmist.edu.in', // Vanshika Sharma - Media & Outreach Head
]

async function updatePricing() {
  const env = loadEnv()
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('❌ Missing Supabase credentials')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey)

  console.log('💰 Updating pricing and core team status...\n')

  // First, add is_core_team column if it doesn't exist
  console.log('📝 Adding is_core_team column...')
  // This will be done via SQL script, but we'll handle it here too

  // Get all lanyard orders
  const { data: orders, error } = await supabase
    .from('orders')
    .select('*')
    .eq('item_name', 'IEEE Lanyard')

  if (error) {
    console.error('❌ Error fetching orders:', error.message)
    return
  }

  console.log(`📊 Found ${orders?.length || 0} orders\n`)

  let updatedCount = 0
  let coreTeamCount = 0

  for (const order of orders || []) {
    const updates = {}
    let needsUpdate = false

    // Check if core team member
    const isCoreTeam = order.paid_by_email && coreTeamEmails.includes(order.paid_by_email.toLowerCase())
    
    if (isCoreTeam) {
      updates.is_core_team = true
      coreTeamCount++
    } else {
      updates.is_core_team = false
    }

    // Update cost_per_unit to ₹60 for all
    if (order.cost_per_unit !== 60) {
      updates.cost_per_unit = 60
      needsUpdate = true
    }

    // Update quantity based on core team extras
    if (isCoreTeam) {
      if (order.paid_by_email === 'ha1487@srmist.edu.in') {
        // Harsh Agarwal - Paid For 1 Extra (total 2 lanyards)
        if (order.quantity !== 2) {
          updates.quantity = 2
          needsUpdate = true
        }
      } else if (order.paid_by_email === 'ak1320@srmist.edu.in') {
        // Aayushman Kathayat - Paid For 6 Extra (total 7 lanyards)
        if (order.quantity !== 7) {
          updates.quantity = 7
          needsUpdate = true
        }
      } else {
        // Other core team - 1 lanyard
        if (order.quantity !== 1) {
          updates.quantity = 1
          needsUpdate = true
        }
      }
    } else {
      // Regular members - 1 lanyard
      if (order.quantity !== 1) {
        updates.quantity = 1
        needsUpdate = true
      }
    }

    if (needsUpdate || isCoreTeam) {
      try {
        const { error: updateError } = await supabase
          .from('orders')
          .update(updates)
          .eq('id', order.id)

        if (updateError) {
          console.error(`❌ Error updating order ${order.id}:`, updateError.message)
        } else {
          updatedCount++
        }
      } catch (err) {
        console.error(`❌ Exception updating order ${order.id}:`, err.message)
      }
    }
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📊 Update Summary:')
  console.log(`  ✅ Updated: ${updatedCount} orders`)
  console.log(`  👥 Core team members: ${coreTeamCount}`)
  console.log(`  📁 Total orders: ${orders?.length || 0}`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  // Calculate totals
  const { data: updatedOrders } = await supabase
    .from('orders')
    .select('cost_per_unit, quantity, total_cost, is_core_team')
    .eq('item_name', 'IEEE Lanyard')

  if (updatedOrders) {
    const totalCollection = updatedOrders.reduce((sum, o) => sum + (Number(o.total_cost) || 0), 0)
    const totalCost = updatedOrders.reduce((sum, o) => sum + (Number(o.cost_per_unit) * Number(o.quantity) || 0), 0)
    const clubTreasury = totalCollection - totalCost

    console.log('💰 Financial Summary:')
    console.log(`  Total Collection: ₹${totalCollection}`)
    console.log(`  Total Cost (₹30 × ${updatedOrders.reduce((sum, o) => sum + Number(o.quantity), 0)} lanyards): ₹${totalCost}`)
    console.log(`  Club Treasury: ₹${clubTreasury}\n`)
  }

  console.log('✅ Pricing update complete!')
}

updatePricing().catch(console.error)
