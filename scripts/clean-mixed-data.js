// Clean mixed up names and emails in orders table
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

// Check if string looks like an email
function isEmail(str) {
  if (!str) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(str).trim())
}

// Check if string looks like a name (has spaces, not an email)
function isName(str) {
  if (!str) return false
  const s = String(str).trim()
  return s.length > 2 && !isEmail(s) && (s.includes(' ') || s.length > 3)
}

// Check if string looks like a position/role
function isPosition(str) {
  if (!str) return false
  const positions = [
    'chairperson', 'vice', 'secretary', 'treasurer', 'technical',
    'web development', 'operations', 'social', 'event', 'design',
    'public relations', 'media', 'outreach', 'head', 'member'
  ]
  const s = String(str).toLowerCase()
  return positions.some(pos => s.includes(pos))
}

// Check if string looks like registration number
function isRegNo(str) {
  if (!str) return false
  return /^RA\d+/.test(String(str).trim())
}

async function cleanData() {
  const env = loadEnv()
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('❌ Missing Supabase credentials')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey)

  console.log('🔍 Fetching orders to clean...\n')

  const { data: orders, error } = await supabase
    .from('orders')
    .select('*')
    .eq('item_name', 'IEEE Lanyard')

  if (error) {
    console.error('❌ Error fetching orders:', error.message)
    return
  }

  console.log(`📊 Found ${orders?.length || 0} orders to check\n`)

  let fixedCount = 0
  const fixes = []

  for (const order of orders || []) {
    let needsFix = false
    const updates = {}

    // Check if name field has email
    if (order.paid_by_name && isEmail(order.paid_by_name)) {
      if (!order.paid_by_email || !isEmail(order.paid_by_email)) {
        updates.paid_by_email = order.paid_by_name
        updates.paid_by_name = null
        needsFix = true
        fixes.push({
          id: order.id,
          issue: 'Name field contains email',
          fix: `Moved "${order.paid_by_name}" to email field`
        })
      }
    }

    // Check if email field has name or position
    if (order.paid_by_email) {
      if (isName(order.paid_by_email) && !order.paid_by_name) {
        updates.paid_by_name = order.paid_by_email
        updates.paid_by_email = null
        needsFix = true
        fixes.push({
          id: order.id,
          issue: 'Email field contains name',
          fix: `Moved "${order.paid_by_email}" to name field`
        })
      } else if (isPosition(order.paid_by_email)) {
        // Position in email field - clear it
        updates.paid_by_email = null
        needsFix = true
        fixes.push({
          id: order.id,
          issue: 'Email field contains position',
          fix: `Cleared position "${order.paid_by_email}" from email field`
        })
      }
    }

    // Check if registration number is in wrong field
    if (order.paid_by_name && isRegNo(order.paid_by_name)) {
      if (!order.registration_number) {
        updates.registration_number = order.paid_by_name
        updates.paid_by_name = null
        needsFix = true
        fixes.push({
          id: order.id,
          issue: 'Name field contains registration number',
          fix: `Moved "${order.paid_by_name}" to registration_number field`
        })
      }
    }

    if (order.paid_by_email && isRegNo(order.paid_by_email)) {
      if (!order.registration_number) {
        updates.registration_number = order.paid_by_email
        updates.paid_by_email = null
        needsFix = true
        fixes.push({
          id: order.id,
          issue: 'Email field contains registration number',
          fix: `Moved "${order.paid_by_email}" to registration_number field`
        })
      }
    }

    if (needsFix) {
      try {
        const { error: updateError } = await supabase
          .from('orders')
          .update(updates)
          .eq('id', order.id)

        if (updateError) {
          console.error(`❌ Error updating order ${order.id}:`, updateError.message)
        } else {
          fixedCount++
        }
      } catch (err) {
        console.error(`❌ Exception updating order ${order.id}:`, err.message)
      }
    }
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📊 Cleaning Summary:')
  console.log(`  ✅ Fixed: ${fixedCount} orders`)
  console.log(`  📁 Total checked: ${orders?.length || 0}`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  if (fixes.length > 0) {
    console.log('🔧 Fixes applied:')
    fixes.slice(0, 10).forEach((fix, i) => {
      console.log(`  ${i + 1}. ${fix.issue}`)
      console.log(`     ${fix.fix}`)
    })
    if (fixes.length > 10) {
      console.log(`  ... and ${fixes.length - 10} more fixes`)
    }
  }

  // Now re-read from Excel and update correctly
  console.log('\n🔄 Re-importing from Excel with correct mapping...\n')
  
  const XLSX = require('xlsx')
  const workbook = XLSX.readFile(path.join(__dirname, '..', 'LANYARD Payments (Responses).xlsx'))
  const excelData = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]])

  let reimportCount = 0

  for (const row of excelData) {
    const email = row['Email Address'] || ''
    const name = row['Name:'] || row['Name'] || ''
    const regNo = row['Reg No:'] || row['Reg No'] || ''

    // Find matching order by email or name
    const matchingOrder = orders?.find(o => 
      (o.paid_by_email === email && email) ||
      (o.paid_by_name === name && name) ||
      (o.registration_number === regNo && regNo)
    )

    if (matchingOrder && email && name) {
      const updates = {}
      let needsUpdate = false

      // Fix name if it's wrong
      if (name && name !== matchingOrder.paid_by_name && isName(name)) {
        updates.paid_by_name = name
        needsUpdate = true
      }

      // Fix email if it's wrong
      if (email && email !== matchingOrder.paid_by_email && isEmail(email)) {
        updates.paid_by_email = email
        needsUpdate = true
      }

      // Fix registration number if it's wrong
      if (regNo && regNo !== matchingOrder.registration_number && isRegNo(regNo)) {
        updates.registration_number = regNo
        needsUpdate = true
      }

      if (needsUpdate) {
        try {
          const { error } = await supabase
            .from('orders')
            .update(updates)
            .eq('id', matchingOrder.id)

          if (!error) {
            reimportCount++
          }
        } catch (err) {
          // Skip errors
        }
      }
    }
  }

  console.log(`✅ Re-imported correct data for ${reimportCount} orders\n`)
  console.log('✅ Data cleaning complete!')
}

cleanData().catch(console.error)
