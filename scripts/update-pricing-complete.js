// Update pricing after SQL column is added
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

const coreTeamEmails = [
  'kg9687@srmist.edu.in',
  'ug9320@srmist.edu.in',
  'ij0308@srmist.edu.in',
  'ha1487@srmist.edu.in',
  'ka2937@srmist.edu.in',
  'ao1527@srmist.edu.in',
  'sb1324@srmist.edu.in',
  'vj2445@srmist.edu.in',
  'ak1320@srmist.edu.in',
  'ms5852@srmist.edu.in',
  'ss1807@srmist.edu.in',
  'vs9129@srmist.edu.in',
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

  console.log('💰 Updating pricing and quantities...\n')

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

  for (const order of orders || []) {
    const updates = {}
    let needsUpdate = false

    const isCoreTeam = order.paid_by_email && coreTeamEmails.includes(order.paid_by_email.toLowerCase())

    // Update cost_per_unit to ₹60
    if (Number(order.cost_per_unit) !== 60) {
      updates.cost_per_unit = 60
      needsUpdate = true
    }

    // Update quantities
    if (isCoreTeam) {
      if (order.paid_by_email === 'ha1487@srmist.edu.in') {
        // Harsh - 2 lanyards (1 + 1 extra)
        if (Number(order.quantity) !== 2) {
          updates.quantity = 2
          needsUpdate = true
        }
      } else if (order.paid_by_email === 'ak1320@srmist.edu.in') {
        // Aayushman - 7 lanyards (1 + 6 extra)
        if (Number(order.quantity) !== 7) {
          updates.quantity = 7
          needsUpdate = true
        }
      } else {
        // Other core team - 1 lanyard
        if (Number(order.quantity) !== 1) {
          updates.quantity = 1
          needsUpdate = true
        }
      }
    } else {
      // Regular members - 1 lanyard
      if (Number(order.quantity) !== 1) {
        updates.quantity = 1
        needsUpdate = true
      }
    }

    if (needsUpdate) {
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
        console.error(`❌ Exception:`, err.message)
      }
    }
  }

  console.log(`✅ Updated ${updatedCount} orders\n`)

  // Calculate and display summary
  const { data: finalOrders } = await supabase
    .from('orders')
    .select('cost_per_unit, quantity, total_cost, is_core_team')
    .eq('item_name', 'IEEE Lanyard')

  if (finalOrders) {
    const totalCollection = finalOrders.reduce((sum, o) => sum + (Number(o.total_cost) || 0), 0)
    const totalLanyards = finalOrders.reduce((sum, o) => sum + (Number(o.quantity) || 1), 0)
    const totalCost = totalLanyards * 30 // ₹30 per lanyard actual cost
    const clubTreasury = totalCollection - totalCost

    const coreTeamOrders = finalOrders.filter(o => o.is_core_team === true)
    const memberOrders = finalOrders.filter(o => !o.is_core_team)

    const coreTeamCollection = coreTeamOrders.reduce((sum, o) => sum + (Number(o.total_cost) || 0), 0)
    const membersCollection = memberOrders.reduce((sum, o) => sum + (Number(o.total_cost) || 0), 0)

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('💰 Financial Summary:')
    console.log(`  Total Collection: ₹${totalCollection}`)
    console.log(`  Total Lanyards: ${totalLanyards}`)
    console.log(`  Actual Cost (₹30 × ${totalLanyards}): ₹${totalCost}`)
    console.log(`  Club Treasury: ₹${clubTreasury}`)
    console.log(`  Core Team Collection: ₹${coreTeamCollection} (${coreTeamOrders.length} members)`)
    console.log(`  Members Collection: ₹${membersCollection} (${memberOrders.length} members)`)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  }

  console.log('✅ Pricing update complete!')
}

updatePricing().catch(console.error)
