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

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
    }

    return NextResponse.json({ data: data[0] }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  try {
    const supabase = await createClient()
    
    // First check if expense exists (without .single() to avoid coercion error)
    const { data: existingData, error: checkError } = await supabase
      .from('expenses')
      .select('id')
      .eq('id', id)
      .limit(1)

    if (checkError) {
      console.error('Error checking expense:', checkError)
      return NextResponse.json({ error: checkError.message }, { status: 500 })
    }

    if (!existingData || existingData.length === 0) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
    }
    
    // Soft delete by updating status to rejected
    const { data, error } = await supabase
      .from('expenses')
      .update({
        status: 'rejected',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()

    if (error) {
      console.error('Error updating expense:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Failed to update expense' }, { status: 500 })
    }

    return NextResponse.json({ data: data[0], message: 'Expense deleted successfully' }, { status: 200 })
  } catch (error: any) {
    console.error('Delete expense error:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
