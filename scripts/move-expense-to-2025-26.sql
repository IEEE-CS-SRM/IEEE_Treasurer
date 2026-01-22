-- Move expense "Heads & Leads Lanyard - Split By Team Rcd By Keshav" to 2025-2026 academic year
-- Current date: 2025-01-01 (falls in 2024-2025 academic year)
-- New date: 2025-07-01 (falls in 2025-2026 academic year)

UPDATE public.expenses
SET 
  date = '2025-07-01',
  updated_at = NOW()
WHERE 
  description ILIKE '%Heads & Leads Lanyard%Split By Team Rcd By Keshav%'
  AND paid_by = 'Harsh'
  AND amount = 1310
  AND date = '2025-01-01';

-- Verify the update
SELECT 
  id,
  description,
  amount,
  date,
  paid_by,
  status,
  updated_at
FROM public.expenses
WHERE 
  description ILIKE '%Heads & Leads Lanyard%Split By Team Rcd By Keshav%'
  AND paid_by = 'Harsh'
  AND amount = 1310;
