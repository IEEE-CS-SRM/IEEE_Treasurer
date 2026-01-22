-- Simplified IEEE Treasurer Portal Database Schema
-- Only ONE table: expenses
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Expense status enum
DO $$ BEGIN
  CREATE TYPE expense_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Expense category enum
DO $$ BEGIN
  CREATE TYPE expense_category AS ENUM ('food', 'printing', 'travel', 'events', 'misc');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Payment mode enum
DO $$ BEGIN
  CREATE TYPE payment_mode AS ENUM ('cash', 'upi', 'bank');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- SINGLE TABLE: Expenses
-- This is the only table we need - everything else is simplified
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category expense_category NOT NULL,
  amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
  date DATE NOT NULL,
  payment_mode payment_mode NOT NULL,
  description TEXT,
  paid_by TEXT NOT NULL,  -- Name of person who paid (required)
  status expense_status NOT NULL DEFAULT 'pending',
  bill_url TEXT,  -- Supabase Storage path (optional)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_expenses_status ON public.expenses(status);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON public.expenses(category);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.expenses(date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_paid_by ON public.expenses(paid_by);
CREATE INDEX IF NOT EXISTS idx_expenses_created_at ON public.expenses(created_at DESC);

-- Row Level Security (RLS) Policies
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- Everyone can view expenses (public read)
DROP POLICY IF EXISTS "Public can view expenses" ON public.expenses;
CREATE POLICY "Public can view expenses"
  ON public.expenses FOR SELECT
  USING (true);

-- Everyone can insert expenses (public insert)
DROP POLICY IF EXISTS "Public can insert expenses" ON public.expenses;
CREATE POLICY "Public can insert expenses"
  ON public.expenses FOR INSERT
  WITH CHECK (true);

-- Everyone can update expenses (public update)
DROP POLICY IF EXISTS "Public can update expenses" ON public.expenses;
CREATE POLICY "Public can update expenses"
  ON public.expenses FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Everyone can delete expenses (public delete)
DROP POLICY IF EXISTS "Public can delete expenses" ON public.expenses;
CREATE POLICY "Public can delete expenses"
  ON public.expenses FOR DELETE
  USING (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_expenses_updated_at ON public.expenses;
CREATE TRIGGER update_expenses_updated_at
  BEFORE UPDATE ON public.expenses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
