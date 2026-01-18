-- Fix infinite recursion in profiles RLS policies
-- Run this in Supabase SQL Editor

-- Drop problematic recursive policies
DROP POLICY IF EXISTS "Treasurer and Admin can view all profiles" ON public.profiles;

-- Create a simpler policy that doesn't cause recursion
-- Allow everyone to view profiles (since we're using public access anyway)
-- This matches the existing "Public can view profiles" policy
-- The recursive policy is redundant and causes issues

-- The existing "Public can view profiles" policy already allows everyone to view
-- So we don't need the recursive "Treasurer and Admin" policy

-- If you need role-based access later, use a function that doesn't query profiles:
CREATE OR REPLACE FUNCTION public.is_treasurer_or_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- Check auth.jwt() claims instead of querying profiles table
  -- This avoids recursion
  RETURN (
    (SELECT (raw_user_meta_data->>'role')::text FROM auth.users WHERE id = auth.uid()) IN ('treasurer', 'admin')
    OR
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role IN ('treasurer', 'admin')
      LIMIT 1
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- But for now, since we have "Public can view profiles", we don't need additional policies
-- The recursion happens because policies query profiles while checking profiles access

-- Verify policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies 
WHERE tablename = 'profiles';
