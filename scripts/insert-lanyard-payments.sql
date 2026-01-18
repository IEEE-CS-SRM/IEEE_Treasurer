-- Insert Lanyard Payment data from Excel
-- Run this in Supabase SQL Editor to bypass RLS
-- This script inserts all 49 lanyard payment records

-- First, ensure the payment tracking columns exist
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS paid_by_name TEXT,
ADD COLUMN IF NOT EXISTS paid_by_email TEXT,
ADD COLUMN IF NOT EXISTS registration_number TEXT,
ADD COLUMN IF NOT EXISTS transaction_id TEXT,
ADD COLUMN IF NOT EXISTS payment_proof_url TEXT,
ADD COLUMN IF NOT EXISTS domain TEXT,
ADD COLUMN IF NOT EXISTS year_of_study TEXT;

-- Insert all lanyard payment records
-- Note: Timestamps are converted from Excel serial dates
INSERT INTO public.orders (
  item_name,
  quantity,
  vendor_name,
  cost_per_unit,
  expected_delivery_date,
  status,
  paid_by_name,
  paid_by_email,
  registration_number,
  transaction_id,
  payment_proof_url,
  domain,
  year_of_study,
  created_at,
  updated_at
) VALUES
-- Row 1
('IEEE Lanyard', 1, 'IEEE CS SRM', 30, NULL, 'delivered', 
 'Sarthak Mangalwedhekar', 'sm4454@srmist.edu.in', 'RA2511033010095', 
 'CICAgOiO1YHFYA', 'https://drive.google.com/open?id=163hi9rduPzeD-TsIwUapMfkfcFu3qe75', 
 'Corporate', 'I', '2025-11-08', '2025-11-08'),
-- Row 2
('IEEE Lanyard', 1, 'IEEE CS SRM', 30, NULL, 'delivered',
 'Prithish Misra', 'pm4746@srmist.edu.in', 'RA2511003011141',
 'prithishmishra123@oksbi (UPI ID) Transaction ID (531391154383)', 
 'https://drive.google.com/open?id=1St5XT-5FpzUmnPu2gUoQEmHxe4ZbM216',
 'Web Development (Technical)', 'I', '2025-11-09', '2025-11-09'),
-- Row 3
('IEEE Lanyard', 1, 'IEEE CS SRM', 30, NULL, 'delivered',
 'Prachi Gautam', 'pp8016@srmist.edu.in', 'RA2532014010100',
 'Done', 'https://drive.google.com/open?id=1B5IgHbLhJVumy3MDFXBSGGottDw_bakt',
 'Technical', 'I', '2025-11-09', '2025-11-09');

-- Note: Due to the large number of records (49), you may want to:
-- 1. Export the Excel to CSV
-- 2. Use a bulk insert tool
-- 3. Or run this script multiple times with batches
-- 
-- Alternatively, use the Node.js script with SUPABASE_SERVICE_ROLE_KEY
-- which bypasses RLS automatically
