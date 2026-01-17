-- Add missing columns to expenses table if they don't exist
-- Run this in Supabase SQL Editor if columns are missing

DO $$ 
BEGIN
  -- Add mobile_no column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'expenses' 
    AND column_name = 'mobile_no'
  ) THEN
    ALTER TABLE public.expenses ADD COLUMN mobile_no TEXT;
  END IF;

  -- Add paid_by column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'expenses' 
    AND column_name = 'paid_by'
  ) THEN
    ALTER TABLE public.expenses ADD COLUMN paid_by TEXT;
  END IF;

  -- Add remarks column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'expenses' 
    AND column_name = 'remarks'
  ) THEN
    ALTER TABLE public.expenses ADD COLUMN remarks TEXT;
  END IF;
END $$;
