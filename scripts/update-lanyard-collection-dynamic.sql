-- Update lanyard collection entry to be dynamic based on total lanyards
-- This script updates the collection entry to show "Lanyards X {total}" with calculated amount

-- First, let's see the current entry
SELECT 
  id,
  description,
  amount,
  date,
  paid_by,
  status,
  transaction_type
FROM public.expenses
WHERE 
  description ILIKE '%Lanyards%'
  AND transaction_type = 'collection'
ORDER BY created_at DESC
LIMIT 5;

-- Calculate total lanyards from lanyard_distribution table
SELECT 
  SUM(total) as total_lanyards,
  SUM(total) * 60 as total_amount
FROM public.lanyard_distribution;

-- Update the collection entry with dynamic total
-- This will update the most recent "Lanyards" collection entry
UPDATE public.expenses
SET 
  description = 'Lanyards X ' || (
    SELECT COALESCE(SUM(total), 0)::TEXT
    FROM public.lanyard_distribution
  ),
  amount = (
    SELECT COALESCE(SUM(total), 0) * 60
    FROM public.lanyard_distribution
  ),
  updated_at = NOW()
WHERE 
  id = (
    SELECT id
    FROM public.expenses
    WHERE 
      description ILIKE '%Lanyards%'
      AND transaction_type = 'collection'
    ORDER BY created_at DESC
    LIMIT 1
  );

-- Verify the update
SELECT 
  id,
  description,
  amount,
  date,
  paid_by,
  status,
  transaction_type,
  updated_at
FROM public.expenses
WHERE 
  description ILIKE '%Lanyards%'
  AND transaction_type = 'collection'
ORDER BY created_at DESC
LIMIT 1;
