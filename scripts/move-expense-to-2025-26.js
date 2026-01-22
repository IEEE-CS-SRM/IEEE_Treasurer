/**
 * Script to move a specific expense to 2025-2026 academic year
 * 
 * Expense: "Heads & Leads Lanyard - Split By Team Rcd By Keshav"
 * Current date: 2025-01-01 (falls in 2024-2025 academic year)
 * New date: 2025-07-01 (falls in 2025-2026 academic year)
 */

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials in .env.local')
  console.error('Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function moveExpenseTo2025_26() {
  try {
    console.log('🔍 Searching for expense: "Heads & Leads Lanyard - Split By Team Rcd By Keshav"...')
    
    // Find the expense by description
    const { data: expenses, error: searchError } = await supabase
      .from('expenses')
      .select('*')
      .ilike('description', '%Heads & Leads Lanyard%Split By Team Rcd By Keshav%')
      .eq('paid_by', 'Harsh')
      .eq('amount', 1310)

    if (searchError) {
      console.error('❌ Error searching for expense:', searchError)
      return
    }

    if (!expenses || expenses.length === 0) {
      console.log('❌ No matching expense found')
      console.log('   Looking for: description contains "Heads & Leads Lanyard" and "Split By Team Rcd By Keshav"')
      console.log('   paid_by: "Harsh"')
      console.log('   amount: 1310')
      return
    }

    if (expenses.length > 1) {
      console.log(`⚠️  Found ${expenses.length} matching expenses. Updating all...`)
    }

    // Update each matching expense
    for (const expense of expenses) {
      console.log(`\n📝 Found expense:`)
      console.log(`   ID: ${expense.id}`)
      console.log(`   Description: ${expense.description}`)
      console.log(`   Amount: ₹${expense.amount}`)
      console.log(`   Current Date: ${expense.date}`)
      console.log(`   Paid By: ${expense.paid_by}`)
      console.log(`   Status: ${expense.status}`)

      // Update date to July 1, 2025 (start of 2025-2026 academic year)
      const newDate = '2025-07-01'
      
      console.log(`\n🔄 Updating date to ${newDate} (2025-2026 academic year)...`)

      const { data: updatedExpense, error: updateError } = await supabase
        .from('expenses')
        .update({ 
          date: newDate,
          updated_at: new Date().toISOString()
        })
        .eq('id', expense.id)
        .select()

      if (updateError) {
        console.error(`❌ Error updating expense ${expense.id}:`, updateError)
      } else {
        console.log(`✅ Successfully updated expense!`)
        console.log(`   New Date: ${updatedExpense[0].date}`)
        console.log(`   This expense now falls in the 2025-2026 academic year`)
      }
    }

    console.log('\n✨ Done!')
  } catch (error) {
    console.error('❌ Unexpected error:', error)
  }
}

// Run the script
moveExpenseTo2025_26()
