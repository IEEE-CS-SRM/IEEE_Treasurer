-- Fix existing lanyard_distribution table
-- Run this if the table exists but has wrong structure

-- Check if table exists and has wrong columns, then fix it
DO $$ 
BEGIN
  -- Check if table exists
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'lanyard_distribution'
  ) THEN
    -- Check if name column doesn't exist
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND table_name = 'lanyard_distribution' 
      AND column_name = 'name'
    ) THEN
      -- Add name column
      ALTER TABLE public.lanyard_distribution 
      ADD COLUMN name TEXT;
      
      -- Add other missing columns if needed
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'lanyard_distribution' 
        AND column_name = 'received'
      ) THEN
        ALTER TABLE public.lanyard_distribution 
        ADD COLUMN received INTEGER NOT NULL DEFAULT 0;
      END IF;
      
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'lanyard_distribution' 
        AND column_name = 'total'
      ) THEN
        ALTER TABLE public.lanyard_distribution 
        ADD COLUMN total INTEGER NOT NULL DEFAULT 1;
      END IF;
      
      -- Make name NOT NULL and UNIQUE
      ALTER TABLE public.lanyard_distribution 
      ALTER COLUMN name SET NOT NULL;
      
      ALTER TABLE public.lanyard_distribution 
      ADD CONSTRAINT lanyard_distribution_name_key UNIQUE (name);
    END IF;
  END IF;
END $$;

-- Create index if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_lanyard_distribution_name ON public.lanyard_distribution(name);

-- Enable RLS
ALTER TABLE public.lanyard_distribution ENABLE ROW LEVEL SECURITY;

-- Recreate policies
DROP POLICY IF EXISTS "Public can view lanyard distribution" ON public.lanyard_distribution;
DROP POLICY IF EXISTS "Public can insert lanyard distribution" ON public.lanyard_distribution;
DROP POLICY IF EXISTS "Public can update lanyard distribution" ON public.lanyard_distribution;

CREATE POLICY "Public can view lanyard distribution"
  ON public.lanyard_distribution FOR SELECT
  USING (true);

CREATE POLICY "Public can insert lanyard distribution"
  ON public.lanyard_distribution FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can update lanyard distribution"
  ON public.lanyard_distribution FOR UPDATE
  USING (true)
  WITH CHECK (true);
