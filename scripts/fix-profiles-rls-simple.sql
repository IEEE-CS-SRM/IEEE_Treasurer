-- Fix infinite recursion in profiles RLS policies
-- Run this in Supabase SQL Editor

-- The issue: Policies that query profiles table while checking profiles access cause recursion
-- Solution: Remove redundant recursive policies, keep simple public access

-- Drop the problematic recursive policy
DROP POLICY IF EXISTS "Treasurer and Admin can view all profiles" ON public.profiles;

-- Keep only the simple public view policy (already exists)
-- This is sufficient since we're allowing public read access anyway

-- Verify the fix
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY policyname;
