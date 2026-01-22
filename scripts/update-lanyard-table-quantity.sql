-- Update lanyard_distribution table to support quantities
-- Run this in your Supabase SQL Editor if the table already exists

-- Add total column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'lanyard_distribution' AND column_name = 'total'
  ) THEN
    ALTER TABLE public.lanyard_distribution ADD COLUMN total INTEGER NOT NULL DEFAULT 1;
  END IF;
END $$;

-- Convert received from BOOLEAN to INTEGER if needed
DO $$ 
BEGIN
  -- Check if received is boolean type
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'lanyard_distribution' 
    AND column_name = 'received' 
    AND data_type = 'boolean'
  ) THEN
    -- Convert boolean to integer (true = 1, false = 0)
    ALTER TABLE public.lanyard_distribution 
    ALTER COLUMN received TYPE INTEGER USING CASE WHEN received THEN 1 ELSE 0 END;
  END IF;
END $$;

-- Update existing records to have total = 1 if not set
UPDATE public.lanyard_distribution 
SET total = 1 
WHERE total IS NULL OR total = 0;

-- Set specific quantities for members who paid for multiple
UPDATE public.lanyard_distribution 
SET total = 4 
WHERE name = 'Harsh Agarwal';

UPDATE public.lanyard_distribution 
SET total = 7 
WHERE name = 'Aayushman Kathayat';
