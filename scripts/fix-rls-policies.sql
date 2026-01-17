-- Fix RLS policies to avoid recursion
-- Run this in Supabase SQL Editor

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Public can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Public can insert profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Treasurer and Admin can view all profiles" ON public.profiles;

-- Temporarily disable RLS for profiles to allow sync
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create simple policies that don't cause recursion
CREATE POLICY "Public can view all profiles"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Public can insert profiles"
  ON public.profiles FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can update profiles"
  ON public.profiles FOR UPDATE
  USING (true);

-- Fix expenses policies
DROP POLICY IF EXISTS "Public can view expenses" ON public.expenses;
DROP POLICY IF EXISTS "Public can insert expenses" ON public.expenses;

CREATE POLICY "Public can view expenses"
  ON public.expenses FOR SELECT
  USING (true);

CREATE POLICY "Public can insert expenses"
  ON public.expenses FOR INSERT
  WITH CHECK (true);

-- Fix orders policies  
DROP POLICY IF EXISTS "Public can insert orders" ON public.orders;

CREATE POLICY "Public can insert orders"
  ON public.orders FOR INSERT
  WITH CHECK (true);
