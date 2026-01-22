-- Verify Expenses Table Connections
-- Run this in Supabase SQL Editor to check all expense data

-- 1. Check all recent expenses with profile information
SELECT 
  e.id,
  e.category,
  e.amount,
  e.date,
  e.description,
  e.paid_by,
  e.status,
  e.submitted_by,
  p.full_name as submitted_by_name,
  p.email as submitted_by_email,
  e.created_at
FROM expenses e
LEFT JOIN profiles p ON e.submitted_by = p.id
ORDER BY e.created_at DESC
LIMIT 50;

-- 2. Summary: Check profile connections
SELECT 
  COUNT(*) as total_expenses,
  COUNT(submitted_by) as with_submitted_by_fk,
  COUNT(p.id) as with_valid_profile,
  COUNT(paid_by) as with_paid_by_name
FROM expenses e
LEFT JOIN profiles p ON e.submitted_by = p.id;

-- 3. Find expenses without valid profile connections
SELECT 
  e.id,
  e.description,
  e.paid_by,
  e.submitted_by,
  e.amount,
  e.created_at
FROM expenses e
LEFT JOIN profiles p ON e.submitted_by = p.id
WHERE p.id IS NULL AND e.submitted_by IS NOT NULL
ORDER BY e.created_at DESC;

-- 4. Check expenses by user (using paid_by field)
SELECT 
  COALESCE(p.full_name, e.paid_by, 'Unknown') as user_name,
  COUNT(*) as expense_count,
  SUM(e.amount) as total_amount,
  AVG(e.amount) as avg_amount
FROM expenses e
LEFT JOIN profiles p ON e.submitted_by = p.id
GROUP BY COALESCE(p.full_name, e.paid_by, 'Unknown')
ORDER BY total_amount DESC;

-- 5. Check expenses by status
SELECT 
  status,
  COUNT(*) as count,
  SUM(amount) as total_amount
FROM expenses
GROUP BY status
ORDER BY count DESC;

-- 6. Check for duplicate or missing data
SELECT 
  'Total expenses' as metric,
  COUNT(*) as count
FROM expenses
UNION ALL
SELECT 
  'Expenses with description' as metric,
  COUNT(*) as count
FROM expenses WHERE description IS NOT NULL
UNION ALL
SELECT 
  'Expenses with paid_by' as metric,
  COUNT(*) as count
FROM expenses WHERE paid_by IS NOT NULL
UNION ALL
SELECT 
  'Expenses with submitted_by FK' as metric,
  COUNT(*) as count
FROM expenses WHERE submitted_by IS NOT NULL;
