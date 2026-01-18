-- Add is_core_team column to orders table
-- Run this in Supabase SQL Editor

ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS is_core_team BOOLEAN DEFAULT FALSE;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_orders_is_core_team ON public.orders(is_core_team);

-- Update core team members based on email
UPDATE public.orders
SET is_core_team = TRUE
WHERE paid_by_email IN (
  'kg9687@srmist.edu.in',  -- Keshav Gupta
  'ug9320@srmist.edu.in',  -- Ushnish Ghosal
  'ij0308@srmist.edu.in',  -- Iraa Jayakumar
  'ha1487@srmist.edu.in',  -- Harsh Agarwal
  'ka2937@srmist.edu.in',  -- Krishna Aggarwal
  'ao1527@srmist.edu.in',  -- Akshit Ohri
  'sb1324@srmist.edu.in',  -- Shubham Bhandari
  'vj2445@srmist.edu.in',  -- Vani Jaiswal
  'ak1320@srmist.edu.in',  -- Aayushman Kathayat
  'ms5852@srmist.edu.in',  -- Manaswi Singh
  'ss1807@srmist.edu.in',  -- Saumya Singh
  'vs9129@srmist.edu.in'   -- Vanshika Sharma
)
AND item_name = 'IEEE Lanyard';
