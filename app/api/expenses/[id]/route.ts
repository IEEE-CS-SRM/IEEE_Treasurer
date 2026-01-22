import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  try {
    const supabase = await createClient()
    
    // Check authentication - only Harsh Agarwal can edit
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized - Authentication required' }, { status: 401 })
    }
    
    // Check if user is Harsh Agarwal
    if (user.email?.toLowerCase() !== 'ha1487@srmist.edu.in') {
      return NextResponse.json({ error: 'Forbidden - Only Harsh Agarwal can edit transactions' }, { status: 403 })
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
      status,
      transaction_type,
    } = body

    // Build update object - preserve transaction_type if provided, otherwise keep existing
    const updateData: any = {
      amount: parseFloat(amount),
      date,
      paid_by: paid_by || null,
      description: description || null,
      bill_url: bill_url || null,
      status: status || 'pending',
      updated_at: new Date().toISOString(),
    }

    // Preserve transaction_type when editing (don't change expense to collection or vice versa)
    if (transaction_type) {
      updateData.transaction_type = transaction_type
    }

    const { data, error } = await supabase
      .from('expenses')
      .update(updateData)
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
    
    // Check authentication - only Harsh Agarwal can delete
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized - Authentication required' }, { status: 401 })
    }
    
    // Check if user is Harsh Agarwal
    if (user.email?.toLowerCase() !== 'ha1487@srmist.edu.in') {
      return NextResponse.json({ error: 'Forbidden - Only Harsh Agarwal can delete transactions' }, { status: 403 })
    }
    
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
    
    // Hard delete - actually remove from database
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting expense:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: 'Expense deleted successfully' }, { status: 200 })
  } catch (error: any) {
    console.error('Delete expense error:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
