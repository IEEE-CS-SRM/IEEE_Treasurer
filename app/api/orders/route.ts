import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const {
      item_name,
      quantity,
      vendor_name,
      cost_per_unit,
      expected_delivery_date,
      paid_by_name,
      paid_by_email,
      registration_number,
      transaction_id,
      payment_proof_url,
      domain,
      year_of_study,
      payment_status,
      status,
      event_id,
    } = body

    if (!item_name || !quantity || !vendor_name || cost_per_unit === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('orders')
      .insert({
        item_name,
        quantity: parseInt(quantity),
        vendor_name,
        cost_per_unit: parseFloat(cost_per_unit),
        expected_delivery_date: expected_delivery_date || null,
        status: status || 'requested',
        payment_status: payment_status || 'PENDING',
        paid_by_name: paid_by_name || null,
        paid_by_email: paid_by_email || null,
        registration_number: registration_number || null,
        transaction_id: transaction_id || null,
        payment_proof_url: payment_proof_url || null,
        domain: domain || null,
        year_of_study: year_of_study || null,
        event_id: event_id || null,
      })
      .select()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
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
      .from('orders')
      .select('*, profiles:created_by(full_name, email), is_core_team')
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: data || [] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
