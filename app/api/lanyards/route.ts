import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET - Fetch all lanyard payments with search/filter
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const searchParams = request.nextUrl.searchParams
    
    const email = searchParams.get('email')
    const registration = searchParams.get('registration')
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabase
      .from('orders')
      .select('*, is_core_team')
      .eq('item_name', 'IEEE Lanyard')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (email) {
      query = query.ilike('paid_by_email', `%${email}%`)
    }

    if (registration) {
      query = query.ilike('registration_number', `%${registration}%`)
    }

    if (status) {
      query = query.eq('payment_status', status)
    }

    const { data, error, count } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      data: data || [],
      count: count || data?.length || 0,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// POST - Add new payment
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const {
      item_name = 'IEEE Lanyard',
      quantity = 1,
      vendor_name = 'IEEE CS SRM',
      cost_per_unit = 30,
      expected_delivery_date,
      paid_by_name,
      paid_by_email,
      registration_number,
      transaction_id,
      payment_proof_url,
      domain,
      year_of_study,
      payment_status = 'PENDING',
    } = body

    const { data, error } = await supabase
      .from('orders')
      .insert({
        item_name,
        quantity,
        vendor_name,
        cost_per_unit,
        expected_delivery_date: expected_delivery_date || null,
        status: 'requested',
        payment_status,
        paid_by_name: paid_by_name || null,
        paid_by_email: paid_by_email || null,
        registration_number: registration_number || null,
        transaction_id: transaction_id || null,
        payment_proof_url: payment_proof_url || null,
        domain: domain || null,
        year_of_study: year_of_study || null,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// PUT - Update payment status
export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient()
    const body = await request.json()
    const { id, payment_status, ...updates } = body

    if (!id) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 })
    }

    if (payment_status && !['PAID', 'PENDING', 'VERIFIED'].includes(payment_status)) {
      return NextResponse.json({ error: 'Invalid payment status' }, { status: 400 })
    }

    const updateData: any = { updated_at: new Date().toISOString() }
    if (payment_status) updateData.payment_status = payment_status
    Object.assign(updateData, updates)

    const { data, error } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// DELETE - Delete payment (soft delete by updating status)
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 })
    }

    // Soft delete - mark as cancelled or remove payment_status
    const { data, error } = await supabase
      .from('orders')
      .update({ payment_status: null })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
