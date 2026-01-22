import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Check authentication - allow any logged-in user to submit expenses
    const { data: { session } } = await supabase.auth.getSession()
    const loggedInName = request.headers.get('x-logged-in-name') // For name-based login
    
    if (!session && !loggedInName) {
      return NextResponse.json({ error: 'Unauthorized - Please log in to submit expenses' }, { status: 401 })
    }
    
    const body = await request.json()

    const {
      category,
      amount,
      date,
      payment_mode,
      description,
      paid_by,
      bill_url,
      transaction_type,
    } = body

    if (!amount || !date || !paid_by) {
      return NextResponse.json(
        { error: 'Missing required fields (amount, date, paid_by)' },
        { status: 400 }
      )
    }

    // Use defaults if not provided
    const finalCategory = category || 'misc'
    const finalPaymentMode = payment_mode || 'upi'
    const finalTransactionType = transaction_type || 'expense' // Default to expense if not provided
    
    console.log('API POST /expenses - transaction_type received:', transaction_type, 'will save as:', finalTransactionType)

      const insertData = {
        category: finalCategory,
        amount: parseFloat(amount),
        date,
        payment_mode: finalPaymentMode,
        description: description || null,
        paid_by: paid_by,  // Required field
        bill_url: bill_url || null,
        transaction_type: finalTransactionType, // Use the determined transaction type
        status: finalTransactionType === 'collection' ? 'approved' : 'pending', // Collections are approved by default
      }
      
      console.log('API POST /expenses - Insert data:', JSON.stringify(insertData, null, 2))

      const { data, error } = await supabase
        .from('expenses')
        .insert(insertData)
        .select()

    if (error) {
      console.error('API POST /expenses - Supabase error:', JSON.stringify(error, null, 2))
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    console.log('API POST /expenses - Success! Inserted data:', JSON.stringify(data?.[0], null, 2))

    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Failed to create expense' }, { status: 500 })
    }

    return NextResponse.json({ data: data[0] }, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: data || [] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
