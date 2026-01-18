// Direct insert using Supabase REST API to bypass RLS
const XLSX = require('xlsx')
const axios = require('axios')
const fs = require('fs')
const path = require('path')

// Read .env.local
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

if (!supabaseUrl) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL')
  process.exit(1)
}

if (!serviceRoleKey) {
  console.error('❌ Missing SUPABASE_SERVICE_ROLE_KEY')
  console.error('   Get it from: Supabase Dashboard > Settings > API > service_role key')
  process.exit(1)
}

// Read Excel
const workbook = XLSX.readFile(path.join(__dirname, '..', 'LANYARD Payments (Responses).xlsx'))
const data = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]])

function convertDate(excelDate) {
  if (!excelDate) return new Date().toISOString().split('T')[0]
  if (typeof excelDate === 'number') {
    const excelEpoch = new Date(1899, 11, 30)
    const date = new Date(excelEpoch.getTime() + excelDate * 24 * 60 * 60 * 1000)
    return date.toISOString().split('T')[0]
  }
  return new Date().toISOString().split('T')[0]
}

const orders = data.map(row => ({
  item_name: 'IEEE Lanyard',
  quantity: 1,
  vendor_name: 'IEEE CS SRM',
  cost_per_unit: 30,
  expected_delivery_date: null,
  status: 'delivered',
  paid_by_name: row['Name:'] || row['Name'] || '',
  paid_by_email: row['Email Address'] || '',
  registration_number: row['Reg No:'] || row['Reg No'] || '',
  transaction_id: String(row['Transaction ID:'] || row['Transaction ID'] || '').replace(/\.0+$/, ''),
  payment_proof_url: row['Upload Screenshot Proof'] || '',
  domain: row['Domain:'] || row['Domain'] || '',
  year_of_study: row['Year of Study:'] || row['Year of Study'] || '',
  created_at: convertDate(row['Timestamp']),
  updated_at: convertDate(row['Timestamp']),
}))

async function insertData() {
  console.log(`📊 Inserting ${orders.length} orders into Supabase...\n`)

  let successCount = 0
  let errorCount = 0

  // Insert in batches using REST API with service role key
  const batchSize = 10
  for (let i = 0; i < orders.length; i += batchSize) {
    const batch = orders.slice(i, i + batchSize)
    
    try {
      const response = await axios.post(
        `${supabaseUrl}/rest/v1/orders`,
        batch,
        {
          headers: {
            'apikey': serviceRoleKey,
            'Authorization': `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
          }
        }
      )

      successCount += batch.length
      console.log(`✅ Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(orders.length / batchSize)}: Inserted ${batch.length} orders`)
    } catch (error) {
      errorCount += batch.length
      console.error(`❌ Batch ${Math.floor(i / batchSize) + 1} failed:`, error.response?.data?.message || error.message)
      if (error.response?.data) {
        console.error('   Details:', JSON.stringify(error.response.data, null, 2))
      }
    }
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📊 Summary:')
  console.log(`  ✅ Successfully inserted: ${successCount} orders`)
  console.log(`  ❌ Failed: ${errorCount} orders`)
  console.log(`  📁 Total: ${orders.length} orders`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  if (successCount > 0) {
    console.log('✅ Data inserted successfully! Check Supabase dashboard.')
  }
}

insertData().catch(console.error)
