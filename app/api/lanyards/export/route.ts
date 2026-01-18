import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET - Export payments as CSV
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('item_name', 'IEEE Lanyard')
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Convert to CSV
    const headers = [
      'Timestamp',
      'Email Address',
      'Name',
      'Reg No',
      'Domain',
      'Year of Study',
      'Transaction ID',
      'Payment Status',
      'Upload Screenshot Proof',
      'Amount',
      'Created At'
    ]

    const rows = (data || []).map(order => [
      order.created_at || '',
      order.paid_by_email || '',
      order.paid_by_name || '',
      order.registration_number || '',
      order.domain || '',
      order.year_of_study || '',
      order.transaction_id || '',
      order.payment_status || 'PENDING',
      order.payment_proof_url || '',
      order.total_cost || order.cost_per_unit || '',
      order.created_at || '',
    ])

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n')

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="lanyard-payments-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
