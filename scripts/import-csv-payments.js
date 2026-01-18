// Import CSV payments into Supabase
// Usage: node scripts/import-csv-payments.js <path-to-csv-file>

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

function parseCSV(csvContent) {
  const lines = csvContent.split('\n').filter(line => line.trim())
  if (lines.length === 0) return []

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  const rows = []

  for (let i = 1; i < lines.length; i++) {
    const values = []
    let current = ''
    let inQuotes = false

    for (let j = 0; j < lines[i].length; j++) {
      const char = lines[i][j]
      if (char === '"') {
        if (inQuotes && lines[i][j + 1] === '"') {
          current += '"'
          j++
        } else {
          inQuotes = !inQuotes
        }
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    values.push(current.trim())

    if (values.length === headers.length) {
      const row = {}
      headers.forEach((header, index) => {
        row[header] = values[index]?.replace(/^"|"$/g, '') || ''
      })
      rows.push(row)
    }
  }

  return rows
}

function convertDate(dateStr) {
  if (!dateStr) return new Date().toISOString().split('T')[0]
  try {
    const date = new Date(dateStr)
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0]
    }
  } catch (e) {}
  return new Date().toISOString().split('T')[0]
}

async function importCSV() {
  const csvPath = process.argv[2] || path.join(__dirname, '..', 'LANYARD_Payments_Responses.csv')
  
  if (!fs.existsSync(csvPath)) {
    console.error(`❌ CSV file not found: ${csvPath}`)
    console.log('\nUsage: node scripts/import-csv-payments.js <path-to-csv>')
    process.exit(1)
  }

  const env = loadEnv()
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('❌ Missing Supabase credentials')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey)
  const csvContent = fs.readFileSync(csvPath, 'utf-8')
  const rows = parseCSV(csvContent)

  console.log(`📊 Found ${rows.length} rows in CSV\n`)

  const orders = rows.map(row => {
    // Map CSV columns to database fields
    const email = row['Email Address'] || row['Email'] || ''
    const name = row['Name'] || row['Name:'] || ''
    const regNo = row['Reg No'] || row['Reg No:'] || ''
    const domain = row['Domain'] || row['Domain:'] || ''
    const year = row['Year of Study'] || row['Year of Study:'] || ''
    const transId = row['Transaction ID'] || row['Transaction ID:'] || ''
    const proof = row['Upload Screenshot Proof'] || row['Payment Proof'] || ''
    const timestamp = row['Timestamp'] || row['Created At'] || ''
    const status = row['Payment Status'] || 'PENDING'

    return {
      item_name: 'IEEE Lanyard',
      quantity: 1,
      vendor_name: 'IEEE CS SRM',
      cost_per_unit: 30,
      expected_delivery_date: null,
      status: status === 'VERIFIED' ? 'delivered' : 'requested',
      payment_status: status,
      paid_by_name: name,
      paid_by_email: email,
      registration_number: regNo,
      transaction_id: String(transId).replace(/\.0+$/, ''),
      payment_proof_url: proof,
      domain: domain,
      year_of_study: year,
      created_at: convertDate(timestamp),
      updated_at: convertDate(timestamp),
    }
  })

  console.log('💾 Inserting into Supabase...\n')

  let successCount = 0
  let errorCount = 0
  const batchSize = 10

  for (let i = 0; i < orders.length; i += batchSize) {
    const batch = orders.slice(i, i + batchSize)
    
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
        console.log(`✅ Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(orders.length / batchSize)}: ${batch.length} orders`)
      }
    } catch (err: any) {
      console.error(`❌ Batch ${Math.floor(i / batchSize) + 1} exception:`, err.message)
      errorCount += batch.length
    }
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📊 Import Summary:')
  console.log(`  ✅ Successfully imported: ${successCount} orders`)
  console.log(`  ❌ Failed: ${errorCount} orders`)
  console.log(`  📁 Total rows: ${rows.length}`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
}

importCSV().catch(console.error)
