-- Complete setup for pricing and core team tracking
-- Run this in Supabase SQL Editor

-- 1. Add is_core_team column
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS is_core_team BOOLEAN DEFAULT FALSE;

-- 2. Add index
CREATE INDEX IF NOT EXISTS idx_orders_is_core_team ON public.orders(is_core_team);

-- 3. Mark core team members
UPDATE public.orders
SET is_core_team = TRUE
WHERE paid_by_email IN (
  'kg9687@srmist.edu.in',  -- Keshav Gupta - Chairperson
  'ug9320@srmist.edu.in',  -- Ushnish Ghosal - Vice-Chairperson
  'ij0308@srmist.edu.in',  -- Iraa Jayakumar - Secretary
  'ha1487@srmist.edu.in',  -- Harsh Agarwal - Treasurer
  'ka2937@srmist.edu.in',  -- Krishna Aggarwal - Technical Head
  'ao1527@srmist.edu.in',  -- Akshit Ohri - Web Development Head
  'sb1324@srmist.edu.in',  -- Shubham Bhandari - Operations & Resources Head
  'vj2445@srmist.edu.in',  -- Vani Jaiswal - Social-Media Head
  'ak1320@srmist.edu.in',  -- Aayushman Kathayat - Event Management Head
  'ms5852@srmist.edu.in',  -- Manaswi Singh - Design Head
  'ss1807@srmist.edu.in',  -- Saumya Singh - Public Relations Head
  'vs9129@srmist.edu.in'   -- Vanshika Sharma - Media & Outreach Head
)
AND item_name = 'IEEE Lanyard';

-- 4. Update pricing to ₹60 per person for all
UPDATE public.orders
SET cost_per_unit = 60
WHERE item_name = 'IEEE Lanyard'
  AND cost_per_unit != 60;

-- 5. Update quantities for core team extras
-- Harsh Agarwal - Paid For 1 Extra (total 2 lanyards)
UPDATE public.orders
SET quantity = 2
WHERE item_name = 'IEEE Lanyard'
  AND paid_by_email = 'ha1487@srmist.edu.in'
  AND quantity != 2;

-- Aayushman Kathayat - Paid For 6 Extra (total 7 lanyards)
UPDATE public.orders
SET quantity = 7
WHERE item_name = 'IEEE Lanyard'
  AND paid_by_email = 'ak1320@srmist.edu.in'
  AND quantity != 7;

-- Other core team members - 1 lanyard each
UPDATE public.orders
SET quantity = 1
WHERE item_name = 'IEEE Lanyard'
  AND is_core_team = TRUE
  AND paid_by_email NOT IN ('ha1487@srmist.edu.in', 'ak1320@srmist.edu.in')
  AND quantity != 1;

-- Regular members - 1 lanyard each
UPDATE public.orders
SET quantity = 1
WHERE item_name = 'IEEE Lanyard'
  AND is_core_team = FALSE
  AND quantity != 1;

-- Verify totals
SELECT 
  'Total Collection' as metric,
  SUM(total_cost)::text as value
FROM public.orders
WHERE item_name = 'IEEE Lanyard'
UNION ALL
SELECT 
  'Total Cost (₹30 × lanyards)' as metric,
  (SUM(quantity) * 30)::text as value
FROM public.orders
WHERE item_name = 'IEEE Lanyard'
UNION ALL
SELECT 
  'Club Treasury' as metric,
  (SUM(total_cost) - SUM(quantity) * 30)::text as value
FROM public.orders
WHERE item_name = 'IEEE Lanyard'
UNION ALL
SELECT 
  'Core Team Collection' as metric,
  SUM(total_cost)::text as value
FROM public.orders
WHERE item_name = 'IEEE Lanyard' AND is_core_team = TRUE
UNION ALL
SELECT 
  'Members Collection' as metric,
  SUM(total_cost)::text as value
FROM public.orders
WHERE item_name = 'IEEE Lanyard' AND is_core_team = FALSE;
