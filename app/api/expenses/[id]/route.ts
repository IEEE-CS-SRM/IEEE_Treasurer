import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  try {
    const supabase = await createClient()
    const body = await request.json()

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

    const { data, error } = await supabase
      .from('expenses')
      .update({
        category,
        amount: parseFloat(amount),
        date,
        payment_mode,
        description: description || null,
        paid_by: paid_by || null,
        bill_url: bill_url || null,
        event_id: event_id || null,
        status: status || 'pending',
        updated_at: new Date().toISOString(),
      })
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

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  try {
    const supabase = await createClient()
    
    // Soft delete by updating status to rejected
    const { data, error } = await supabase
      .from('expenses')
      .update({
        status: 'rejected',
        updated_at: new Date().toISOString(),
      })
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
