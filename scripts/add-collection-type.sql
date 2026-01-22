-- Add transaction_type field to expenses table to support collections
-- Run this in your Supabase SQL Editor

-- Add transaction_type column (default 'expense' for existing records)
ALTER TABLE public.expenses
ADD COLUMN IF NOT EXISTS transaction_type TEXT DEFAULT 'expense' CHECK (transaction_type IN ('expense', 'collection'));

-- Update existing records to be expenses
UPDATE public.expenses SET transaction_type = 'expense' WHERE transaction_type IS NULL;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_expenses_transaction_type ON public.expenses(transaction_type);

-- Add comment for clarity
COMMENT ON COLUMN public.expenses.transaction_type IS 'Type of transaction: expense (money going out) or collection (money coming in)';
