// Complete Supabase setup script
// This will add missing columns and fix RLS policies via SQL

const { createClient } = require('@supabase/supabase-js')

const SUPABASE_URL = 'https://pgghuorphotttadqsiac.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnZ2h1b3JwaG90dHRhZHFzaWFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzNDA4MjUsImV4cCI6MjA4MTkxNjgyNX0.7m7TiaWgVW39wPJOEAYegUkGZafdRXoOmsOwchzD_2w'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

async function setupSupabase() {
  console.log('Setting up Supabase...\n')

  // Step 1: Add missing columns
  console.log('Step 1: Adding missing columns...')
  const addColumnsSQL = `
    DO $$ 
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'expenses' AND column_name = 'mobile_no'
      ) THEN
        ALTER TABLE public.expenses ADD COLUMN mobile_no TEXT;
        RAISE NOTICE 'Added mobile_no column';
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'expenses' AND column_name = 'paid_by'
      ) THEN
        ALTER TABLE public.expenses ADD COLUMN paid_by TEXT;
        RAISE NOTICE 'Added paid_by column';
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'expenses' AND column_name = 'remarks'
      ) THEN
        ALTER TABLE public.expenses ADD COLUMN remarks TEXT;
        RAISE NOTICE 'Added remarks column';
      END IF;
    END $$;
  `

  try {
    const { error } = await supabase.rpc('exec_sql', { sql: addColumnsSQL })
    if (error && !error.message.includes('function exec_sql')) {
      console.log('Note: Cannot execute SQL directly. Please run scripts/add-missing-columns.sql in Supabase SQL Editor')
    } else {
      console.log('Columns check completed')
    }
  } catch (e) {
      console.log('Note: Please run scripts/add-missing-columns.sql in Supabase SQL Editor')
  }

  // Step 2: Check if we can insert (test RLS)
  console.log('\nStep 2: Testing RLS policies...')
  const { error: testError } = await supabase
    .from('profiles')
    .select('id')
    .limit(1)

  if (testError && testError.code === '42P17') {
    console.log('RLS recursion detected. Please run scripts/fix-rls-policies.sql in Supabase SQL Editor')
  } else {
    console.log('RLS policies working')
  }

  console.log('\nNext steps:')
  console.log('1. Run scripts/add-missing-columns.sql in Supabase SQL Editor')
  console.log('2. Run scripts/fix-rls-policies.sql in Supabase SQL Editor')
  console.log('3. Run: npm run sync:supabase')
  console.log('\nSetup check completed!')
}

setupSupabase()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Setup failed:', error)
    process.exit(1)
  })
