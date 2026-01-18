// Re-import data from Excel with correct mapping and remove duplicates/summary rows
const { createClient } = require('@supabase/supabase-js')
const XLSX = require('xlsx')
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
        env[key.trim()] = valueParts.join('=').trim().replace(/^["']|[""]$/g, '')
      }
    }
  })
  return env
}

function isEmail(str) {
  if (!str) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(str).trim())
}

function isName(str) {
  if (!str) return false
  const s = String(str).trim()
  // Exclude summary rows, positions, numbers
  if (/^\d+$/.test(s)) return false // Just numbers
  if (/Total|Collection|Members|Pcs|Rs|Treasury/i.test(s)) return false // Summary text
  if (s.length < 2) return false
  return !isEmail(s) && s.length > 2
}

function isRegNo(str) {
  if (!str) return false
  return /^RA\d+/.test(String(str).trim())
}

function convertDate(excelDate) {
  if (!excelDate) return new Date().toISOString().split('T')[0]
  if (typeof excelDate === 'number') {
    const excelEpoch = new Date(1899, 11, 30)
    const date = new Date(excelEpoch.getTime() + excelDate * 24 * 60 * 60 * 1000)
    return date.toISOString().split('T')[0]
  }
  return new Date().toISOString().split('T')[0]
}

async function reimportClean() {
  const env = loadEnv()
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('❌ Missing Supabase credentials')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey)

  console.log('📊 Reading Excel file...\n')
  const workbook = XLSX.readFile(path.join(__dirname, '..', 'LANYARD Payments (Responses).xlsx'))
  const excelData = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]])

  console.log(`✅ Found ${excelData.length} rows in Excel\n`)

  // Filter out invalid rows (summary rows, headers, etc.)
  const validRows = excelData.filter(row => {
    const email = row['Email Address'] || ''
    const name = row['Name:'] || row['Name'] || ''
    
    // Skip rows that are clearly summary/header rows
    if (!email && !name) return false
    if (/Total|Collection|Members|Summary|Core Team/i.test(name)) return false
    if (/Total|Collection|Members|Summary/i.test(email)) return false
    if (isEmail(name) && !isEmail(email)) return false // Skip if name is email but email field is not
    
    return true
  })

  console.log(`📋 Valid payment rows: ${validRows.length}\n`)

  // Get all existing orders
  const { data: existingOrders } = await supabase
    .from('orders')
    .select('*')
    .eq('item_name', 'IEEE Lanyard')

  console.log(`📦 Existing orders in DB: ${existingOrders?.length || 0}\n`)

  // Delete all existing lanyard orders to start fresh
  console.log('🗑️  Deleting existing lanyard orders...\n')
  const { error: deleteError } = await supabase
    .from('orders')
    .delete()
    .eq('item_name', 'IEEE Lanyard')

  if (deleteError) {
    console.error('❌ Error deleting:', deleteError.message)
    return
  }

  console.log('✅ Deleted existing orders\n')

  // Prepare clean data
  const cleanOrders = validRows.map(row => {
    const email = String(row['Email Address'] || '').trim()
    const name = String(row['Name:'] || row['Name'] || '').trim()
    const regNo = String(row['Reg No:'] || row['Reg No'] || '').trim()
    const domain = String(row['Domain:'] || row['Domain'] || '').trim()
    const year = String(row['Year of Study:'] || row['Year of Study'] || '').trim()
    const transId = String(row['Transaction ID:'] || row['Transaction ID'] || '').trim().replace(/\.0+$/, '')
    const proof = String(row['Upload Screenshot Proof'] || '').trim()
    const timestamp = row['Timestamp'] || row['timestamp'] || ''

    // Fix swapped name/email
    let finalName = name
    let finalEmail = email

    if (isEmail(name) && !isEmail(email)) {
      // Name field has email, email field has something else
      finalEmail = name
      finalName = email
    } else if (!isEmail(email) && isName(email) && !isEmail(name)) {
      // Email field has name, name field might be empty or wrong
      finalName = email
      finalEmail = ''
    }

    // Clean up
    finalName = finalName.replace(/^\d+$/, '').trim() // Remove if just numbers
    if (!isName(finalName)) finalName = ''
    if (!isEmail(finalEmail)) finalEmail = ''

    return {
      item_name: 'IEEE Lanyard',
      quantity: 1,
      vendor_name: 'IEEE CS SRM',
      cost_per_unit: 30,
      expected_delivery_date: null,
      status: 'delivered',
      payment_status: finalEmail && finalName ? 'VERIFIED' : 'PENDING',
      paid_by_name: finalName || null,
      paid_by_email: finalEmail || null,
      registration_number: isRegNo(regNo) ? regNo : null,
      transaction_id: transId || null,
      payment_proof_url: proof || null,
      domain: domain || null,
      year_of_study: year || null,
      created_at: convertDate(timestamp),
      updated_at: convertDate(timestamp),
    }
  }).filter(order => order.paid_by_name || order.paid_by_email) // Only keep orders with at least name or email

  console.log(`💾 Inserting ${cleanOrders.length} clean orders...\n`)

  let successCount = 0
  let errorCount = 0
  const batchSize = 10

  for (let i = 0; i < cleanOrders.length; i += batchSize) {
    const batch = cleanOrders.slice(i, i + batchSize)
    
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert(batch)
        .select()

      if (error) {
        console.error(`❌ Batch ${Math.floor(i / batchSize) + 1} failed:`, error.message)
        errorCount += batch.length
      } else {
        successCount += batch.length
        console.log(`✅ Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(cleanOrders.length / batchSize)}: ${batch.length} orders`)
      }
    } catch (err) {
      console.error(`❌ Batch ${Math.floor(i / batchSize) + 1} exception:`, err.message)
      errorCount += batch.length
    }
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📊 Re-import Summary:')
  console.log(`  ✅ Successfully imported: ${successCount} orders`)
  console.log(`  ❌ Failed: ${errorCount} orders`)
  console.log(`  📁 Total valid rows: ${cleanOrders.length}`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  // Verify final data
  const { data: finalOrders } = await supabase
    .from('orders')
    .select('paid_by_name, paid_by_email')
    .eq('item_name', 'IEEE Lanyard')
    .limit(10)

  console.log('📋 Sample of cleaned data (first 10):')
  finalOrders?.forEach((o, i) => {
    console.log(`  ${i + 1}. ${o.paid_by_name || 'N/A'} | ${o.paid_by_email || 'N/A'}`)
  })

  console.log('\n✅ Data cleaning and re-import complete!')
}

reimportClean().catch(console.error)
