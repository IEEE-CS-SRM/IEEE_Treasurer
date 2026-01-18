-- Migration: Add payment tracking columns to orders table
-- Run this in Supabase SQL Editor if you have an existing database

-- Add payment tracking columns to orders table
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS paid_by_name TEXT,
ADD COLUMN IF NOT EXISTS paid_by_email TEXT,
ADD COLUMN IF NOT EXISTS registration_number TEXT,
ADD COLUMN IF NOT EXISTS transaction_id TEXT,
ADD COLUMN IF NOT EXISTS payment_proof_url TEXT,
ADD COLUMN IF NOT EXISTS domain TEXT,
ADD COLUMN IF NOT EXISTS year_of_study TEXT;

-- Add comments for documentation
COMMENT ON COLUMN public.orders.paid_by_name IS 'Name of person who paid for the lanyard order';
COMMENT ON COLUMN public.orders.paid_by_email IS 'Email address of person who paid';
COMMENT ON COLUMN public.orders.registration_number IS 'Registration number (RA number) of the payer';
COMMENT ON COLUMN public.orders.transaction_id IS 'Transaction ID from payment gateway';
COMMENT ON COLUMN public.orders.payment_proof_url IS 'URL to payment proof screenshot (Google Drive)';
COMMENT ON COLUMN public.orders.domain IS 'Domain/Department of the payer';
COMMENT ON COLUMN public.orders.year_of_study IS 'Year of study (I, II, III, IV)';
