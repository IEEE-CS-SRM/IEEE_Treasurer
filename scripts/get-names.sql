-- Get all names from the database
-- Run this in Supabase SQL Editor to bypass RLS

-- Names from Expenses (paid_by field)
SELECT DISTINCT paid_by as name, 'expense' as source
FROM public.expenses
WHERE paid_by IS NOT NULL
ORDER BY paid_by;

-- Names from Profiles
SELECT full_name as name, email, 'profile' as source
FROM public.profiles
WHERE full_name IS NOT NULL
ORDER BY full_name;

-- Names from Orders (paid_by_name field)
SELECT DISTINCT paid_by_name as name, paid_by_email as email, 'order' as source
FROM public.orders
WHERE paid_by_name IS NOT NULL
ORDER BY paid_by_name;

-- Combined unique names summary
SELECT 
  'Total Unique Names' as summary,
  COUNT(DISTINCT paid_by) as count
FROM public.expenses
WHERE paid_by IS NOT NULL
UNION ALL
SELECT 
  'Total Profiles' as summary,
  COUNT(*) as count
FROM public.profiles
WHERE full_name IS NOT NULL
UNION ALL
SELECT 
  'Total Order Payers' as summary,
  COUNT(DISTINCT paid_by_name) as count
FROM public.orders
WHERE paid_by_name IS NOT NULL;
