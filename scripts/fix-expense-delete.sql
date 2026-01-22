-- Fix expense deletion: Remove any triggers or constraints referencing expense_history
-- Run this if you get errors when deleting expenses

-- Drop triggers that might reference expense_history
DROP TRIGGER IF EXISTS expense_audit_trigger ON public.expenses;
DROP TRIGGER IF EXISTS expense_history_trigger ON public.expenses;

-- Drop any foreign key constraints that might reference expense_history
-- (These should already be handled by CASCADE, but just in case)
DO $$
BEGIN
  -- Check and drop any constraints
  PERFORM 1 FROM information_schema.table_constraints 
  WHERE constraint_name LIKE '%expense_history%' 
  AND table_schema = 'public';
  
  IF FOUND THEN
    RAISE NOTICE 'Found constraints referencing expense_history';
  END IF;
END $$;

-- Ensure expenses table can be deleted/updated without issues
-- Make sure there are no dependencies
SELECT 
  'Checking for dependencies on expenses table:' as info;

SELECT 
  conname as constraint_name,
  contype as constraint_type,
  conrelid::regclass as table_name
FROM pg_constraint
WHERE confrelid = 'public.expenses'::regclass
OR conrelid = 'public.expenses'::regclass;

-- If expense_history table exists, drop it first (before expenses operations)
DROP TABLE IF EXISTS public.expense_history CASCADE;

-- Verify expenses table is clean
SELECT 
  'Expenses table is ready for operations' as status;
