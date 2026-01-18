-- Verify lanyard payments sync
-- Run this in Supabase SQL Editor to check if data was inserted correctly

-- Count total orders
SELECT COUNT(*) as total_orders FROM public.orders;

-- Count lanyard orders with payment info
SELECT COUNT(*) as lanyard_orders_with_payment
FROM public.orders
WHERE item_name = 'IEEE Lanyard'
  AND paid_by_name IS NOT NULL;

-- Show sample records
SELECT 
  paid_by_name,
  paid_by_email,
  registration_number,
  LEFT(transaction_id, 30) as transaction_id_preview,
  status,
  created_at
FROM public.orders
WHERE item_name = 'IEEE Lanyard'
  AND paid_by_name IS NOT NULL
ORDER BY created_at DESC
LIMIT 10;

-- Status breakdown
SELECT 
  status,
  COUNT(*) as count
FROM public.orders
WHERE item_name = 'IEEE Lanyard'
GROUP BY status
ORDER BY count DESC;

-- Unique payers count
SELECT COUNT(DISTINCT paid_by_email) as unique_payers
FROM public.orders
WHERE item_name = 'IEEE Lanyard'
  AND paid_by_email IS NOT NULL;

-- Domain breakdown
SELECT 
  domain,
  COUNT(*) as count
FROM public.orders
WHERE item_name = 'IEEE Lanyard'
  AND domain IS NOT NULL
GROUP BY domain
ORDER BY count DESC;

-- Year of study breakdown
SELECT 
  year_of_study,
  COUNT(*) as count
FROM public.orders
WHERE item_name = 'IEEE Lanyard'
  AND year_of_study IS NOT NULL
GROUP BY year_of_study
ORDER BY count DESC;

-- Summary
SELECT 
  'Total Orders' as metric,
  COUNT(*)::text as value
FROM public.orders
UNION ALL
SELECT 
  'Lanyard Orders with Payment Info' as metric,
  COUNT(*)::text as value
FROM public.orders
WHERE item_name = 'IEEE Lanyard' AND paid_by_name IS NOT NULL
UNION ALL
SELECT 
  'Unique Payers' as metric,
  COUNT(DISTINCT paid_by_email)::text as value
FROM public.orders
WHERE item_name = 'IEEE Lanyard' AND paid_by_email IS NOT NULL
UNION ALL
SELECT 
  'Total Revenue' as metric,
  COALESCE(SUM(total_cost), 0)::text as value
FROM public.orders
WHERE item_name = 'IEEE Lanyard';
