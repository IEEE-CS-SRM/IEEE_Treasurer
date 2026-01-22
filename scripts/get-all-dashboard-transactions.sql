-- Get All Transactions as Shown in Dashboard
-- This query shows only EXPENSES (orders table doesn't exist)

-- EXPENSES (negative amounts in dashboard)
SELECT 
  e.id,
  'expense' as type,
  e.description,
  -e.amount as amount,  -- Negative for expenses
  e.date,
  e.status,
  COALESCE(p.full_name, e.paid_by, 'Unknown') as user,
  e.created_at,
  e.category,
  e.payment_mode,
  e.bill_url
FROM expenses e
LEFT JOIN profiles p ON e.submitted_by = p.id
ORDER BY e.created_at DESC
LIMIT 10;

-- ALL EXPENSES (no limit)
SELECT 
  e.id,
  'expense' as type,
  e.description,
  -e.amount as amount,
  e.date,
  e.status,
  COALESCE(p.full_name, e.paid_by, 'Unknown') as user,
  e.created_at,
  e.category,
  e.payment_mode,
  e.paid_by,
  p.full_name as profile_name,
  p.email as profile_email
FROM expenses e
LEFT JOIN profiles p ON e.submitted_by = p.id
ORDER BY e.created_at DESC;

-- SUMMARY: Totals by User (from UserTotals component)
-- Only expenses, no orders
SELECT 
  CASE 
    WHEN LOWER(COALESCE(p.full_name, e.paid_by, 'Unknown')) LIKE '%harsh%' 
         OR LOWER(COALESCE(p.full_name, e.paid_by, 'Unknown')) LIKE '%treasurer%' 
         OR LOWER(COALESCE(p.full_name, e.paid_by, 'Unknown')) LIKE '%demo treasurer%' 
    THEN 'Harsh Agarwal'
    ELSE COALESCE(p.full_name, e.paid_by, 'Unknown')
  END as normalized_name,
  COUNT(*) as expense_count,
  SUM(e.amount) as total_expenses
FROM expenses e
LEFT JOIN profiles p ON e.submitted_by = p.id
GROUP BY normalized_name
ORDER BY total_expenses DESC;

-- TREASURY SUMMARY: Total Expenses Only
-- Note: Collections would be added here if orders table existed
SELECT 
  COUNT(*) as total_expenses,
  SUM(e.amount) as total_expense_amount,
  AVG(e.amount) as avg_expense_amount,
  MIN(e.amount) as min_expense,
  MAX(e.amount) as max_expense
FROM expenses e;

-- EXPENSES BY STATUS
SELECT 
  status,
  COUNT(*) as count,
  SUM(amount) as total_amount,
  AVG(amount) as avg_amount
FROM expenses
GROUP BY status
ORDER BY count DESC;

-- EXPENSES BY CATEGORY
SELECT 
  category,
  COUNT(*) as count,
  SUM(amount) as total_amount,
  AVG(amount) as avg_amount
FROM expenses
GROUP BY category
ORDER BY total_amount DESC;

-- EXPENSES BY PAYMENT MODE
SELECT 
  payment_mode,
  COUNT(*) as count,
  SUM(amount) as total_amount
FROM expenses
GROUP BY payment_mode
ORDER BY total_amount DESC;
