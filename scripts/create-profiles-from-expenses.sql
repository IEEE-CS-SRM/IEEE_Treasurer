-- Create profiles for all unique names found in expenses paid_by field
-- Run this in Supabase SQL Editor before syncing expenses

-- Temporarily drop foreign key constraint if it exists
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Create profiles for each person who paid expenses
-- Harsh -> Harsh Agarwal (Treasurer)
INSERT INTO public.profiles (id, email, full_name, role)
VALUES (
  'a1b2c3d4-e5f6-4789-a012-b3c4d5e6f789'::uuid,
  'harsh.agarwal@ieee.org',
  'Harsh Agarwal',
  'treasurer'
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role;

-- Shubham (Member)
INSERT INTO public.profiles (id, email, full_name, role)
VALUES (
  'b2c3d4e5-f6a7-4890-b123-c4d5e6f7a890'::uuid,
  'shubham@ieee.org',
  'Shubham',
  'member'
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role;

-- Akshit (Member)
INSERT INTO public.profiles (id, email, full_name, role)
VALUES (
  'c3d4e5f6-a7b8-4901-c234-d5e6f7a8b901'::uuid,
  'akshit@ieee.org',
  'Akshit',
  'member'
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role;

-- Note: The foreign key constraint is left dropped for easier testing
-- In production, you may want to re-add it:
-- ALTER TABLE public.profiles ADD CONSTRAINT profiles_id_fkey 
--   FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
