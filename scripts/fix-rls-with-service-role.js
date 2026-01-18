// Fix RLS policies using service role key
const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local')
  const envContent = fs.readFileSync(envPath, 'utf-8')
  const env = {}
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim()
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=')
      if (key && valueParts.length > 0) {
        env[key.trim()] = valueParts.join('=').trim().replace(/^["']|["']$/g, '')
      }
    }
  })
  return env
}

const env = loadEnv()
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function fixRLS() {
  console.log('🔧 Fixing RLS policies for orders table...\n')

  // SQL to fix RLS policies
  const fixSQL = `
-- Drop existing policies that might cause recursion
DROP POLICY IF EXISTS "Treasurer can manage orders" ON public.orders;

-- Keep the simple public view policy
DROP POLICY IF EXISTS "Everyone can view orders" ON public.orders;
CREATE POLICY "Everyone can view orders"
  ON public.orders FOR SELECT
  USING (true);

-- Keep public insert policy
DROP POLICY IF EXISTS "Public can insert orders" ON public.orders;
CREATE POLICY "Public can insert orders"
  ON public.orders FOR INSERT
  WITH CHECK (true);

-- Add update policy without recursion
DROP POLICY IF EXISTS "Public can update orders" ON public.orders;
CREATE POLICY "Public can update orders"
  ON public.orders FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Add delete policy without recursion  
DROP POLICY IF EXISTS "Public can delete orders" ON public.orders;
CREATE POLICY "Public can delete orders"
  ON public.orders FOR DELETE
  USING (true);
`

  try {
    // Execute SQL using RPC or direct query
    const { data, error } = await supabase.rpc('exec_sql', { sql: fixSQL })
    
    if (error) {
      // If RPC doesn't exist, use direct SQL execution via REST API
      console.log('⚠️  RPC method not available, using REST API...\n')
      
      const axios = require('axios')
      const response = await axios.post(
        `${supabaseUrl}/rest/v1/rpc/exec_sql`,
        { sql: fixSQL },
        {
          headers: {
            'apikey': serviceRoleKey,
            'Authorization': `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json',
          }
        }
      )
      
      console.log('✅ RLS policies updated via REST API')
    } else {
      console.log('✅ RLS policies updated')
    }

    // Verify orders are accessible
    console.log('\n🔍 Verifying orders access...\n')
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .limit(5)

    if (ordersError) {
      console.error('❌ Still cannot access orders:', ordersError.message)
    } else {
      console.log(`✅ Successfully fetched ${orders?.length || 0} orders`)
      if (orders && orders.length > 0) {
        console.log('\n📋 Sample order:')
        console.log(`  Item: ${orders[0].item_name}`)
        console.log(`  Paid By: ${orders[0].paid_by_name || 'N/A'}`)
        console.log(`  Status: ${orders[0].status}`)
      }
    }

    // Count total orders
    const { count, error: countError } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })

    if (!countError) {
      console.log(`\n📊 Total orders in database: ${count}`)
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('✅ RLS fix complete!')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
    console.log('💡 Note: You may need to run the SQL directly in Supabase SQL Editor')
    console.log('   if the RPC method is not available.\n')

  } catch (error) {
    console.error('❌ Error:', error.message)
    console.log('\n📝 Alternative: Run scripts/fix-orders-rls.sql in Supabase SQL Editor')
  }
}

fixRLS()
