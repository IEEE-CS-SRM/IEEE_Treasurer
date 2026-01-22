/**
 * Script to update lanyard collection entry dynamically
 * Updates the collection to show "Lanyards X {total}" with calculated amount (₹60 per lanyard)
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

const LANYARD_PRICE_PER_UNIT = 60 // ₹60 per lanyard

async function updateLanyardCollection() {
  try {
    console.log('🔍 Fetching total lanyards from lanyard_distribution table...')
    
    // Get total lanyards
    const { data: lanyardData, error: lanyardError } = await supabase
      .from('lanyard_distribution')
      .select('total')

    if (lanyardError) {
      console.error('❌ Error fetching lanyard data:', lanyardError)
      return
    }

    const totalLanyards = lanyardData?.reduce((sum, item) => sum + (item.total || 0), 0) || 0
    const totalAmount = totalLanyards * LANYARD_PRICE_PER_UNIT

    console.log(`\n📊 Lanyard Summary:`)
    console.log(`   Total Lanyards: ${totalLanyards}`)
    console.log(`   Amount (₹${LANYARD_PRICE_PER_UNIT} × ${totalLanyards}): ₹${totalAmount}`)

    // Find the lanyard collection entry
    console.log('\n🔍 Searching for lanyard collection entry...')
    const { data: collections, error: searchError } = await supabase
      .from('expenses')
      .select('*')
      .ilike('description', '%Lanyards%')
      .eq('transaction_type', 'collection')
      .order('created_at', { ascending: false })
      .limit(1)

    if (searchError) {
      console.error('❌ Error searching for collection:', searchError)
      return
    }

    if (!collections || collections.length === 0) {
      console.log('⚠️  No lanyard collection entry found.')
      console.log('   Creating a new collection entry...')
      
      // Create new collection entry
      const { data: newCollection, error: createError } = await supabase
        .from('expenses')
        .insert({
          description: `Lanyards X ${totalLanyards}`,
          amount: totalAmount,
          date: new Date().toISOString().split('T')[0],
          paid_by: 'Team',
          transaction_type: 'collection',
          status: 'approved',
          category: 'misc',
          payment_mode: 'upi',
        })
        .select()

      if (createError) {
        console.error('❌ Error creating collection:', createError)
      } else {
        console.log('✅ Created new lanyard collection entry!')
        console.log(`   Description: ${newCollection[0].description}`)
        console.log(`   Amount: ₹${newCollection[0].amount}`)
      }
      return
    }

    const collection = collections[0]
    console.log(`\n📝 Found collection entry:`)
    console.log(`   ID: ${collection.id}`)
    console.log(`   Current Description: ${collection.description}`)
    console.log(`   Current Amount: ₹${collection.amount}`)

    // Update the collection entry
    console.log(`\n🔄 Updating collection entry...`)
    const { data: updatedCollection, error: updateError } = await supabase
      .from('expenses')
      .update({
        description: `Lanyards X ${totalLanyards}`,
        amount: totalAmount,
        updated_at: new Date().toISOString(),
      })
      .eq('id', collection.id)
      .select()

    if (updateError) {
      console.error('❌ Error updating collection:', updateError)
    } else {
      console.log('✅ Successfully updated lanyard collection!')
      console.log(`   New Description: ${updatedCollection[0].description}`)
      console.log(`   New Amount: ₹${updatedCollection[0].amount}`)
    }

    console.log('\n✨ Done!')
  } catch (error) {
    console.error('❌ Unexpected error:', error)
  }
}

// Run the script
updateLanyardCollection()
