import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET - Fetch all lanyard distribution statuses
export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('lanyard_distribution')
      .select('*')
      .order('updated_at', { ascending: false })

    if (error) {
      console.error('Error fetching lanyard distribution:', error)
      return NextResponse.json(
        { error: 'Failed to fetch lanyard distribution' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })
  } catch (err) {
    console.error('Error in GET /api/lanyard:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Update lanyard status for a member
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, received } = body

    if (!email || typeof received !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid request. Email and received status required.' },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    const { data, error } = await supabase
      .from('lanyard_distribution')
      .upsert({
        email,
        received,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'email'
      })
      .select()
      .single()

    if (error) {
      console.error('Error updating lanyard status:', error)
      return NextResponse.json(
        { error: 'Failed to update lanyard status' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })
  } catch (err) {
    console.error('Error in POST /api/lanyard:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
