-- Fix RLS policies for orders table to avoid recursion
-- Run this in Supabase SQL Editor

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
