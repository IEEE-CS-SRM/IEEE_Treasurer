// Script to sync Lanyard Payments Excel data to Supabase
const { createClient } = require('@supabase/supabase-js')
const XLSX = require('xlsx')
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
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

// Read Excel file
function readExcelFile() {
  const filePath = path.join(__dirname, '..', 'LANYARD Payments (Responses).xlsx')
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Excel file not found: ${filePath}`)
    process.exit(1)
  }

  const workbook = XLSX.readFile(filePath)
  const sheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[sheetName]
  const data = XLSX.utils.sheet_to_json(worksheet)
  
  return data
}

// Convert Excel date to ISO string
function convertExcelDate(excelDate) {
  if (!excelDate) return null
  // Excel dates are numbers representing days since 1900-01-01
  if (typeof excelDate === 'number') {
    const excelEpoch = new Date(1899, 11, 30)
    const date = new Date(excelEpoch.getTime() + excelDate * 24 * 60 * 60 * 1000)
    return date.toISOString().split('T')[0]
  }
  // If it's already a string date, try to parse it
  if (typeof excelDate === 'string') {
    const date = new Date(excelDate)
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0]
    }
  }
  return null
}

// Transform Excel row to Supabase order format
function transformRow(row, index) {
  // Map Excel columns to our format
  const name = row['Name:'] || row['Name'] || ''
  const email = row['Email Address'] || ''
  const regNo = row['Reg No:'] || row['Reg No'] || ''
  const domain = row['Domain:'] || row['Domain'] || ''
  const yearOfStudy = row['Year of Study:'] || row['Year of Study'] || ''
  const transactionId = row['Transaction ID:'] || row['Transaction ID'] || ''
  const paymentProof = row['Upload Screenshot Proof'] || ''
  const timestamp = row['Timestamp'] || row['timestamp'] || ''

  // Convert timestamp to date
  const createdAt = convertExcelDate(timestamp) || new Date().toISOString().split('T')[0]

  return {
    item_name: 'IEEE Lanyard',
    quantity: 1,
    vendor_name: 'IEEE CS SRM',
    cost_per_unit: 30, // Based on the image: ₹30 per piece
    // total_cost is GENERATED, don't include it
    expected_delivery_date: null,
    status: 'delivered', // Assuming these are completed payments
    // Payment tracking fields
    paid_by_name: name,
    paid_by_email: email,
    registration_number: regNo,
    transaction_id: String(transactionId).replace(/\.0+$/, ''), // Remove trailing .0 from numbers
    payment_proof_url: paymentProof,
    domain: domain,
    year_of_study: yearOfStudy,
    created_at: createdAt,
    updated_at: createdAt,
  }
}

async function syncToSupabase() {
  console.log('📊 Reading Excel file...\n')
  
  const excelData = readExcelFile()
  console.log(`✅ Found ${excelData.length} rows in Excel file\n`)

  if (excelData.length === 0) {
    console.log('⚠️  No data found in Excel file')
    return
  }

  console.log('🔄 Transforming data...\n')
  const orders = excelData.map((row, index) => transformRow(row, index))

  // Show sample
  console.log('📋 Sample data (first row):')
  console.log(JSON.stringify(orders[0], null, 2))
  console.log('\n')

  console.log('💾 Inserting into Supabase...\n')
  
  let successCount = 0
  let errorCount = 0
  const errors = []

  // Insert in batches to avoid overwhelming the database
  const batchSize = 10
  for (let i = 0; i < orders.length; i += batchSize) {
    const batch = orders.slice(i, i + batchSize)
    
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert(batch)
        .select()

      if (error) {
        console.error(`❌ Error inserting batch ${Math.floor(i / batchSize) + 1}:`, error.message)
        errorCount += batch.length
        errors.push({ batch: Math.floor(i / batchSize) + 1, error: error.message })
      } else {
        successCount += batch.length
        console.log(`✅ Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(orders.length / batchSize)} (${batch.length} orders)`)
      }
    } catch (err) {
      console.error(`❌ Exception in batch ${Math.floor(i / batchSize) + 1}:`, err.message)
      errorCount += batch.length
      errors.push({ batch: Math.floor(i / batchSize) + 1, error: err.message })
    }
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📊 Sync Summary:')
  console.log(`  ✅ Successfully inserted: ${successCount} orders`)
  console.log(`  ❌ Failed: ${errorCount} orders`)
  console.log(`  📁 Total rows in Excel: ${excelData.length}`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  if (errors.length > 0) {
    console.log('⚠️  Errors encountered:')
    errors.forEach(({ batch, error }) => {
      console.log(`  Batch ${batch}: ${error}`)
    })
  }

  if (successCount > 0) {
    console.log('✅ Sync complete! Check Supabase dashboard to verify.')
  }
}

syncToSupabase().catch(console.error)
