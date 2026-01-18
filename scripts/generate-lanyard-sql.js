// Generate SQL INSERT statements from Excel file
const XLSX = require('xlsx')
const fs = require('fs')
const path = require('path')

// Read Excel file
const filePath = path.join(__dirname, '..', 'LANYARD Payments (Responses).xlsx')
const workbook = XLSX.readFile(filePath)
const sheetName = workbook.SheetNames[0]
const worksheet = workbook.Sheets[sheetName]
const data = XLSX.utils.sheet_to_json(worksheet)

// Convert Excel date to ISO string
function convertExcelDate(excelDate) {
  if (!excelDate) return new Date().toISOString().split('T')[0]
  if (typeof excelDate === 'number') {
    const excelEpoch = new Date(1899, 11, 30)
    const date = new Date(excelEpoch.getTime() + excelDate * 24 * 60 * 60 * 1000)
    return date.toISOString().split('T')[0]
  }
  if (typeof excelDate === 'string') {
    const date = new Date(excelDate)
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0]
    }
  }
  return new Date().toISOString().split('T')[0]
}

// Escape SQL strings
function escapeSQL(str) {
  if (!str) return ''
  return String(str).replace(/'/g, "''")
}

// Generate SQL INSERT statements
const sqlHeader = `-- Insert all lanyard payment records from Excel
-- Generated automatically from LANYARD Payments (Responses).xlsx
-- Total records: ${data.length}

-- First ensure columns exist
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS paid_by_name TEXT,
ADD COLUMN IF NOT EXISTS paid_by_email TEXT,
ADD COLUMN IF NOT EXISTS registration_number TEXT,
ADD COLUMN IF NOT EXISTS transaction_id TEXT,
ADD COLUMN IF NOT EXISTS payment_proof_url TEXT,
ADD COLUMN IF NOT EXISTS domain TEXT,
ADD COLUMN IF NOT EXISTS year_of_study TEXT;

-- Insert all records
INSERT INTO public.orders (
  item_name,
  quantity,
  vendor_name,
  cost_per_unit,
  expected_delivery_date,
  status,
  paid_by_name,
  paid_by_email,
  registration_number,
  transaction_id,
  payment_proof_url,
  domain,
  year_of_study,
  created_at,
  updated_at
) VALUES
`

const rows = data.map((row) => {
  const name = escapeSQL(row['Name:'] || row['Name'] || '')
  const email = escapeSQL(row['Email Address'] || '')
  const regNo = escapeSQL(row['Reg No:'] || row['Reg No'] || '')
  const domain = escapeSQL(row['Domain:'] || row['Domain'] || '')
  const year = escapeSQL(row['Year of Study:'] || row['Year of Study'] || '')
  const transId = escapeSQL(String(row['Transaction ID:'] || row['Transaction ID'] || '').replace(/\.0+$/, ''))
  const proof = escapeSQL(row['Upload Screenshot Proof'] || '')
  const date = convertExcelDate(row['Timestamp'] || row['timestamp'])

  return `('IEEE Lanyard', 1, 'IEEE CS SRM', 30, NULL, 'delivered', '${name}', '${email}', '${regNo}', '${transId}', '${proof}', '${domain}', '${year}', '${date}', '${date}')`
})

const sql = sqlHeader + rows.join(',\n') + ';\n'

// Write to file
const outputPath = path.join(__dirname, 'insert-all-lanyard-payments.sql')
fs.writeFileSync(outputPath, sql)

console.log(`✅ Generated SQL file: ${outputPath}`)
console.log(`📊 Total records: ${data.length}`)
console.log(`\n📝 To use:`)
console.log(`  1. Open Supabase SQL Editor`)
console.log(`  2. Copy and paste the contents of: ${outputPath}`)
console.log(`  3. Run the SQL`)
