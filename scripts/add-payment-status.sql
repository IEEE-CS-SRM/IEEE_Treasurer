-- Add payment status column to orders table
-- Run this in Supabase SQL Editor

-- Add payment_status column if it doesn't exist
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'PENDING' CHECK (payment_status IN ('PAID', 'PENDING', 'VERIFIED'));

-- Update existing delivered orders to VERIFIED
UPDATE public.orders
SET payment_status = 'VERIFIED'
WHERE status = 'delivered' AND payment_status IS NULL;

-- Update orders with payment info to PAID
UPDATE public.orders
SET payment_status = 'PAID'
WHERE paid_by_name IS NOT NULL 
  AND paid_by_email IS NOT NULL 
  AND payment_status = 'PENDING';

-- Add index for faster status queries
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_paid_by_email ON public.orders(paid_by_email);
CREATE INDEX IF NOT EXISTS idx_orders_registration_number ON public.orders(registration_number);
