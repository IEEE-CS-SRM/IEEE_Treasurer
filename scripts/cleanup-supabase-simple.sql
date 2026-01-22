-- Cleanup Supabase: Remove all tables except expenses
-- Run this AFTER creating the new simple schema
-- This script safely removes tables that may or may not exist

-- First, drop any triggers that might reference these tables
DROP TRIGGER IF EXISTS expense_audit_trigger ON public.expenses;
DROP TRIGGER IF EXISTS expense_history_trigger ON public.expenses;
DROP TRIGGER IF EXISTS order_audit_trigger ON public.orders;

-- Drop all unnecessary tables (if they exist) - using IF EXISTS to avoid errors
DROP TABLE IF EXISTS public.order_history CASCADE;
DROP TABLE IF EXISTS public.expense_history CASCADE;
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.events CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Drop unnecessary enums (if they exist)
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS order_status CASCADE;

-- Verify what remains
SELECT 
  'Remaining tables:' as info,
  tablename 
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Keep only:
-- - expenses table
-- - expense_status enum
-- - expense_category enum
-- - payment_mode enum
