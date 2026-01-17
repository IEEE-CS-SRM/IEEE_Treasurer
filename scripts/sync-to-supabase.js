// Run with: node scripts/sync-to-supabase.js
// Or: npx tsx scripts/sync-to-supabase.ts

const { createClient } = require('@supabase/supabase-js')

const SUPABASE_URL = 'https://pgghuorphotttadqsiac.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnZ2h1b3JwaG90dHRhZHFzaWFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzNDA4MjUsImV4cCI6MjA4MTkxNjgyNX0.7m7TiaWgVW39wPJOEAYegUkGZafdRXoOmsOwchzD_2w'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Map categories from data to schema enum values
const categoryMap = {
  'materials': 'misc',
  'services': 'misc',
  'food': 'food',
  'printing': 'printing',
  'travel': 'travel',
  'events': 'events',
  'misc': 'misc',
}

// Real expense data from the spreadsheet
const EXPENSES_DATA = [
  {
    category: 'materials',
    amount: 1310,
    date: '2024-08-28',
    payment_mode: 'upi',
    description: 'Heads & Leads Lanyard',
    mobile_no: '8709964141',
    paid_by: 'Harsh',
    bill_url: null,
    status: 'pending',
    remarks: 'Split By Team, Rcd By Keshav',
    event_id: null,
  },
  {
    category: 'materials',
    amount: 900,
    date: '2024-09-20',
    payment_mode: 'upi',
    description: 'Momentos',
    mobile_no: '8709964141',
    paid_by: 'Harsh',
    bill_url: null,
    status: 'pending',
    remarks: 'Department',
    event_id: null,
  },
  {
    category: 'services',
    amount: 1916,
    date: '2024-02-23',
    payment_mode: 'upi',
    description: 'IEEECSSRM.IN - Domain Name',
    mobile_no: '8709964141',
    paid_by: 'Harsh',
    bill_url: null,
    status: 'pending',
    remarks: 'Department',
    event_id: null,
  },
  {
    category: 'services',
    amount: 1650,
    date: '2024-02-23',
    payment_mode: 'upi',
    description: 'Website Hosting',
    mobile_no: '8709964141',
    paid_by: 'Harsh',
    bill_url: null,
    status: 'pending',
    remarks: 'Department',
    event_id: null,
  },
  {
    category: 'travel',
    amount: 400,
    date: '2024-10-24',
    payment_mode: 'cash',
    description: 'Uber For Guest',
    mobile_no: '8709964141',
    paid_by: 'Harsh',
    bill_url: null,
    status: 'pending',
    remarks: 'Department',
    event_id: null,
  },
  {
    category: 'materials',
    amount: 5600,
    date: '2025-07-09',
    payment_mode: 'upi',
    description: 'Certificate Frames X 14',
    mobile_no: '8709964141',
    paid_by: 'Harsh',
    bill_url: null,
    status: 'approved',
    remarks: 'Split - Rs 4800, Rcd By Harsh',
    event_id: null,
  },
  {
    category: 'materials',
    amount: 800,
    date: '2025-07-09',
    payment_mode: 'upi',
    description: 'Certificate Frames X 2',
    mobile_no: '8709964141',
    paid_by: 'Harsh',
    bill_url: null,
    status: 'pending',
    remarks: 'Pending',
    event_id: null,
  },
  {
    category: 'materials',
    amount: 240,
    date: '2025-09-08',
    payment_mode: 'upi',
    description: 'Certificates',
    mobile_no: '8709964141',
    paid_by: 'Harsh',
    bill_url: null,
    status: 'pending',
    remarks: 'Pending',
    event_id: null,
  },
  {
    category: 'materials',
    amount: 960,
    date: '2025-09-08',
    payment_mode: 'upi',
    description: 'Posters',
    mobile_no: '8890074470',
    paid_by: 'Shubham',
    bill_url: null,
    status: 'pending',
    remarks: 'Pending',
    event_id: null,
  },
  {
    category: 'materials',
    amount: 100,
    date: '2026-01-13',
    payment_mode: 'upi',
    description: 'Poster',
    mobile_no: '9967108168',
    paid_by: 'Akshit',
    bill_url: null,
    status: 'pending',
    remarks: 'Pending',
    event_id: null,
  },
]

async function syncExpenses() {
  console.log('Starting expense sync to Supabase...')
  
  // Check if profiles table exists
  const { data: profilesCheck, error: profilesError } = await supabase
    .from('profiles')
    .select('id')
    .limit(1)

  if (profilesError && profilesError.code === 'PGRST205') {
    console.error('Error: profiles table does not exist!')
    console.error('Please run the schema.sql file in your Supabase SQL editor first.')
    console.error('Schema file location: supabase/schema.sql')
    return
  }

  // Get unique names from paid_by field
  const uniqueNames = [...new Set(EXPENSES_DATA.map(exp => exp.paid_by).filter(Boolean))]
  console.log('Found unique names:', uniqueNames)

  // Map names to full names (expand as needed)
  const nameMapping = {
    'Harsh': 'Harsh Agarwal',
    'Shubham': 'Shubham',
    'Akshit': 'Akshit',
    'Keshav': 'Keshav Gupta',
  }

  // Create or get profiles for each unique name
  const profileMap = new Map()
  
  for (const name of uniqueNames) {
    const fullName = nameMapping[name] || name
    const email = `${name.toLowerCase().replace(/\s+/g, '.')}@ieee.org`
    
    // Check if profile exists
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id, full_name')
      .eq('full_name', fullName)
      .single()

    if (existingProfile) {
      profileMap.set(name, existingProfile.id)
      console.log(`Using existing profile for ${fullName}: ${existingProfile.id}`)
    } else {
      // Create new profile
      // Generate a deterministic UUID based on name
      const crypto = require('crypto')
      const uuid = crypto.createHash('md5').update(fullName).digest('hex')
      const profileId = `${uuid.substring(0, 8)}-${uuid.substring(8, 12)}-${uuid.substring(12, 16)}-${uuid.substring(16, 20)}-${uuid.substring(20, 32)}`
      
      // Try to insert profile (may fail if constraint exists, that's ok)
      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: profileId,
          email: email,
          full_name: fullName,
          role: name === 'Harsh' || name === 'Keshav' ? 'treasurer' : 'member',
        })
        .select()
        .single()

      if (newProfile) {
        profileMap.set(name, newProfile.id)
        console.log(`Created profile for ${fullName}: ${newProfile.id}`)
      } else if (insertError && insertError.code !== '23505') { // 23505 = unique violation
        console.log(`Could not create profile for ${fullName}, using placeholder`)
        profileMap.set(name, '00000000-0000-0000-0000-000000000001')
      } else {
        // Profile might already exist, try to fetch it
        const { data: fetchedProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('full_name', fullName)
          .single()
        
        if (fetchedProfile) {
          profileMap.set(name, fetchedProfile.id)
          console.log(`Found existing profile for ${fullName}: ${fetchedProfile.id}`)
        } else {
          profileMap.set(name, '00000000-0000-0000-0000-000000000001')
        }
      }
    }
  }

  // Use Harsh as default submitter/approver if available, otherwise first profile
  const defaultUserId = profileMap.get('Harsh') || profileMap.values().next().value || '00000000-0000-0000-0000-000000000001'

  // First, try to insert with all columns
  // If it fails due to missing columns, try without optional columns
  let expensesToInsert = EXPENSES_DATA.map(exp => {
    // Get the profile ID for the person who paid
    const paidByName = exp.paid_by || 'Harsh'
    const submittedByProfileId = profileMap.get(paidByName) || defaultUserId
    
    return {
      category: categoryMap[exp.category] || 'misc', // Map to valid enum value
      amount: exp.amount,
      date: exp.date,
      payment_mode: exp.payment_mode,
      description: exp.description,
      bill_url: exp.bill_url,
      status: exp.status === 'approved' ? 'approved' : 'pending',
      remarks: exp.remarks || null,
      mobile_no: exp.mobile_no || null,
      paid_by: exp.paid_by || null,
      event_id: exp.event_id,
      submitted_by: submittedByProfileId, // Use the profile of the person who paid
      approved_by: exp.status === 'approved' ? defaultUserId : null, // Treasurer approves
      approved_at: exp.status === 'approved' ? new Date().toISOString() : null,
    }
  })

  // Try inserting with all columns first
  let { data, error } = await supabase
    .from('expenses')
    .insert(expensesToInsert)
    .select()

  // If error due to missing columns, try without optional columns
  if (error && (error.message.includes('mobile_no') || error.message.includes('paid_by') || error.message.includes('remarks'))) {
    console.log('Some columns missing, trying without optional columns...')
    expensesToInsert = EXPENSES_DATA.map(exp => ({
      category: categoryMap[exp.category] || 'misc', // Map to valid enum value
      amount: exp.amount,
      date: exp.date,
      payment_mode: exp.payment_mode,
      description: exp.description,
      bill_url: exp.bill_url,
      status: exp.status === 'approved' ? 'approved' : 'pending',
      event_id: exp.event_id,
      submitted_by: profileMap.get(exp.paid_by || 'Harsh') || defaultUserId,
      approved_by: exp.status === 'approved' ? defaultUserId : null,
      approved_at: exp.status === 'approved' ? new Date().toISOString() : null,
    }))
    
    const retry = await supabase
      .from('expenses')
      .insert(expensesToInsert)
      .select()
    
    data = retry.data
    error = retry.error
  }

  if (error) {
    console.error('Error syncing expenses:', error)
    return
  }

  console.log(`Successfully synced ${data?.length || 0} expenses to Supabase`)
  console.log('Expense IDs:', data?.map(e => e.id))
}

// Run the sync
syncExpenses()
  .then(() => {
    console.log('Sync completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Sync failed:', error)
    process.exit(1)
  })
