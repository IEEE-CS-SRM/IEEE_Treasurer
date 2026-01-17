-- Setup profile for data syncing
-- Run this in Supabase SQL Editor

-- Option 1: If you have Supabase Auth enabled, create a user first:
-- Go to Supabase Dashboard > Authentication > Add User
-- Email: treasurer@ieee.org
-- Then get the UUID from the users table

-- Option 2: Temporarily disable foreign key constraint (for testing only)
-- This allows inserting expenses without a real auth user

-- First, let's check if we can insert a profile without auth.users reference
-- We'll use a workaround by temporarily modifying the constraint

-- Step 1: Drop the foreign key constraint temporarily
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Step 2: Insert the profile
INSERT INTO public.profiles (id, email, full_name, role)
VALUES (
  '00000000-0000-0000-0000-000000000001'::uuid,
  'treasurer@ieee.org',
  'Treasurer',
  'treasurer'
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role;

-- Step 3: Re-add the foreign key constraint (optional, for production)
-- ALTER TABLE public.profiles ADD CONSTRAINT profiles_id_fkey 
--   FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Also ensure expenses can reference this profile
-- The expenses_submitted_by_fkey should work now
