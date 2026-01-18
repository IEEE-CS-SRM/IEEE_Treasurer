import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    const body = await request.json()
    const { id } = params

    const {
      category,
      amount,
      date,
      payment_mode,
      description,
      paid_by,
      bill_url,
      event_id,
      status,
    } = body

    if (!amount || !date) {
      return NextResponse.json(
        { error: 'Missing required fields (amount, date)' },
        { status: 400 }
      )
    }

    // Build update object with only provided fields
    const updateData: any = {
      amount: parseFloat(amount),
      date,
      updated_at: new Date().toISOString(),
    }

    // Only include optional fields if they're provided
    if (category) updateData.category = category
    if (payment_mode) updateData.payment_mode = payment_mode
    if (description !== undefined) updateData.description = description || null
    if (paid_by !== undefined) updateData.paid_by = paid_by || null
    if (bill_url !== undefined) updateData.bill_url = bill_url || null
    if (status) updateData.status = status
    
    // Handle UUID fields - only set if valid UUID or explicitly null
    if (event_id !== undefined) {
      updateData.event_id = event_id && event_id !== 'undefined' && event_id !== 'null' ? event_id : null
    }

    const { data, error } = await supabase
      .from('expenses')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    const { id } = params

    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
