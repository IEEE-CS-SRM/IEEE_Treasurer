// Insert expenses from CSV data into Supabase
// Run with: node scripts/insert-expenses-from-csv.js

const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Read .env.local file
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local')
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8')
    envContent.split('\n').forEach(line => {
      const [key, ...valueParts] = line.split('=')
      if (key && valueParts.length > 0) {
        const value = valueParts.join('=').trim()
        process.env[key.trim()] = value.replace(/^["']|["']$/g, '')
      }
    })
  }
}

loadEnv()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env.local')
  console.error('Required: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

// CSV data provided by user
const csvData = `Amount,Date,Purpose,Mobile No,Paid By,Status,Remarks
1310,28/08/24,Heads & Leads Lanyard,8709964141,Harsh,Not Settled Yet,Split By Team Rcd By Keshav
900,20/09/24,Momentos,8709964141,Harsh,Not Settled Yet,Department
1916,23/02/24,IEEECSSRM.IN Domain Name,8709964141,Harsh,Not Settled Yet,Department
1650,23/02/24,Website Hosting,8709964141,Harsh,Not Settled Yet,Department
400,24/10/24,Uber For Guest,8709964141,Harsh,Not Settled Yet,Department
5600,09/07/25,Certificate Frames X 14,8709964141,Harsh,Settled,Split Rs 4800 Rcd By Harsh
800,09/07/25,Certificate Frames X 2,8709964141,Harsh,Not Settled Yet,Pending
240,08/09/25,Certificates,8709964141,Harsh,Not Settled Yet,Pending
960,08/09/25,Posters,8890074470,Shubham,Not Settled Yet,Pending
100,13/01/26,Poster,9967108168,Akshit,Not Settled Yet,Pending`

// Parse CSV
function parseCSV(csv) {
  const lines = csv.trim().split('\n')
  const headers = lines[0].split(',').map(h => h.trim())
  const rows = []

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim())
    const row = {}
    headers.forEach((header, index) => {
      row[header] = values[index] || ''
    })
    rows.push(row)
  }

  return rows
}

// Convert date from DD/MM/YY to YYYY-MM-DD
function convertDate(dateStr) {
  if (!dateStr) return null
  
  const [day, month, year] = dateStr.split('/')
  // Handle 2-digit year (assume 2000s for 00-99, since we're in 2024-2026)
  const yearInt = parseInt(year)
  const fullYear = yearInt < 50 ? `20${year.padStart(2, '0')}` : `19${year}`
  return `${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
}

// Map status
function mapStatus(status) {
  const lower = status.toLowerCase().trim()
  // Check "not settled" first (before "settled") to avoid false matches
  if (lower.includes('not settled') || lower.includes('pending')) return 'pending'
  if (lower.includes('settled')) return 'approved'
  return 'pending' // default
}

// Determine category from purpose/description
function determineCategory(purpose) {
  const lower = purpose.toLowerCase()
  if (lower.includes('food') || lower.includes('uber') || lower.includes('guest')) return 'food'
  if (lower.includes('certificate') || lower.includes('poster') || lower.includes('printing') || lower.includes('print')) return 'printing'
  if (lower.includes('travel') || lower.includes('uber')) return 'travel'
  if (lower.includes('domain') || lower.includes('hosting') || lower.includes('website')) return 'misc'
  if (lower.includes('lanyard') || lower.includes('momento')) return 'misc'
  return 'misc' // default
}

// Determine payment mode (default to upi)
function determinePaymentMode() {
  return 'upi' // Most expenses seem to be UPI based on mobile numbers
}

async function insertExpenses() {
  const rows = parseCSV(csvData)
  console.log(`\n📊 Parsed ${rows.length} expenses from CSV\n`)

  const expenses = rows.map((row, index) => {
    const purpose = row['Purpose'] || ''
    const remarks = row['Remarks'] || ''
    const description = remarks ? `${purpose} - ${remarks}` : purpose

    return {
      category: determineCategory(purpose),
      amount: parseFloat(row['Amount']),
      date: convertDate(row['Date']),
      payment_mode: determinePaymentMode(),
      description: description,
      paid_by: row['Paid By'] || 'Unknown',
      status: mapStatus(row['Status']),
    }
  })

  console.log('Expenses to insert:')
  expenses.forEach((exp, i) => {
    console.log(`${i + 1}. ${exp.paid_by} - ${exp.description} - ₹${exp.amount} - ${exp.date} - ${exp.status}`)
  })

  console.log('\n🔄 Inserting into Supabase...\n')

  // Insert in batches to avoid issues
  const batchSize = 5
  let successCount = 0
  let errorCount = 0

  for (let i = 0; i < expenses.length; i += batchSize) {
    const batch = expenses.slice(i, i + batchSize)
    
    const { data, error } = await supabase
      .from('expenses')
      .insert(batch)
      .select()

    if (error) {
      console.error(`❌ Error inserting batch ${Math.floor(i / batchSize) + 1}:`, error.message)
      errorCount += batch.length
    } else {
      console.log(`✅ Inserted batch ${Math.floor(i / batchSize) + 1}: ${data.length} expenses`)
      successCount += data.length
    }
  }

  console.log(`\n📊 Summary:`)
  console.log(`  ✅ Successfully inserted: ${successCount}`)
  console.log(`  ❌ Failed: ${errorCount}`)
  console.log(`  📝 Total: ${expenses.length}\n`)
}

insertExpenses().catch(console.error)
