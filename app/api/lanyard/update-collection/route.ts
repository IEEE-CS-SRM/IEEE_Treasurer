import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const LANYARD_PRICE_PER_UNIT = 60 // ₹60 per lanyard

// Calculate total from PAID_MEMBERS list
// This matches the logic in LanyardTracker.tsx getTotalCount()
// Always use this as the source of truth, not the database
const calculateTotalFromPaidMembers = () => {
  // PAID_MEMBERS quantities (matching LanyardTracker.tsx exactly)
  // Sum all quantities, defaulting to 1 if not specified
  const quantities: Record<string, number> = {
    'Keshav Gupta': 1,
    'Ushnish Ghosal': 1,
    'Iraa Jayakumar': 1,
    'Harsh Agarwal': 4,
    'Krishna Aggarwal': 1,
    'Akshit Ohri': 1,
    'Shubham Bhandari': 1,
    'Vani Jaiswal': 1,
    'Aayushman Kathayat': 7,
    'Saumya Singh': 1,
    'Vanshika Sharma': 1,
    'Shloka Nangare': 1,
    'Sarthak Mangalwedhekar': 1,
    'Prithish Misra': 1,
    'Prachi Gautam': 1,
    'Vishesh Jhabak': 1,
    'Tanishi Agrawal': 1,
    'Shreya': 1,
    'Boda Om': 1,
    'Aanya Agrawal': 1,
    'Shambhavi Mishra': 1,
    'Yatharth Gupta': 1,
    'J D Nivedha': 1,
    'Devangana Rameshan': 1,
    'Samarth Periwal': 1,
    'Priyanshi Singh': 1,
    'R.Vedasree': 1,
    'Seetharam H': 1,
    'MD NAYAJ MONDAL': 1,
    'Rachana R': 1,
    'Astha Singh': 1,
    'Neev Agarwal': 1,
    'Premkumar Adesh Mali': 1,
    'NIKITA DEB': 1,
    'Sneh Prasad': 1,
    'Ishant Singh': 1,
    'Arya Sachin Phanase': 1,
    'Roudra Ghosal': 1,
    'Bhoomika Khoiya': 1,
    'Purav Agarwal': 1,
    'Dipesh Kumar Pirojiwala': 1,
    'Altamash Tariq': 1,
    'Shine Kaninwal': 1,
    'Arti ManojKumar Akade': 1,
    'Sumant Dash': 1,
    'Aditya Kumar': 1,
  }
  
  return Object.values(quantities).reduce((sum, qty) => sum + qty, 0)
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Always calculate total from PAID_MEMBERS list (source of truth)
    // This matches the getTotalCount() logic in LanyardTracker.tsx
    // The database might not have all members initialized yet
    const totalLanyards = calculateTotalFromPaidMembers()
    const totalAmount = totalLanyards * LANYARD_PRICE_PER_UNIT
    
    console.log(`Calculating lanyard collection: ${totalLanyards} lanyards × ₹${LANYARD_PRICE_PER_UNIT} = ₹${totalAmount}`)

    // Find the lanyard collection entry (search for both old and new format)
    const { data: collections, error: searchError } = await supabase
      .from('expenses')
      .select('*')
      .or('description.ilike.%Lanyards%,description.ilike.%Lanyard%')
      .eq('transaction_type', 'collection')
      .order('created_at', { ascending: false })
      .limit(1)

    if (searchError) {
      console.error('Error searching for collection:', searchError)
      return NextResponse.json(
        { error: 'Failed to search for collection' },
        { status: 500 }
      )
    }

    if (!collections || collections.length === 0) {
      // Create new collection entry
      const { data: newCollection, error: createError } = await supabase
        .from('expenses')
        .insert({
          description: 'Lanyards Collection',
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
        console.error('Error creating collection:', createError)
        return NextResponse.json(
          { error: 'Failed to create collection' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        success: true,
        data: newCollection[0],
        message: 'Created new lanyard collection entry',
      })
    }

    // Update existing collection entry
    const collection = collections[0]
    const { data: updatedCollection, error: updateError } = await supabase
      .from('expenses')
      .update({
        description: `Lanyards Collection (${totalLanyards} lanyards)`,
        amount: totalAmount,
        updated_at: new Date().toISOString(),
      })
      .eq('id', collection.id)
      .select()

    if (updateError) {
      console.error('Error updating collection:', updateError)
      return NextResponse.json(
        { error: 'Failed to update collection' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: updatedCollection[0],
      message: 'Updated lanyard collection entry',
    })
  } catch (error: any) {
    console.error('Error in update collection:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
