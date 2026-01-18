-- IEEE Treasurer Portal Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User roles enum
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('treasurer', 'admin', 'member');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Order status enum
DO $$ BEGIN
  CREATE TYPE order_status AS ENUM ('requested', 'approved', 'ordered', 'delivered');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Expense status enum
DO $$ BEGIN
  CREATE TYPE expense_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Expense category enum
DO $$ BEGIN
  CREATE TYPE expense_category AS ENUM ('food', 'printing', 'travel', 'events', 'misc');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Payment mode enum
DO $$ BEGIN
  CREATE TYPE payment_mode AS ENUM ('cash', 'upi', 'bank');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  role user_role NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Events table
CREATE TABLE IF NOT EXISTS public.events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  date DATE NOT NULL,
  budget DECIMAL(12, 2) NOT NULL DEFAULT 0,
  description TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders table (Lanyard & Merchandise)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  vendor_name TEXT NOT NULL,
  cost_per_unit DECIMAL(10, 2) NOT NULL CHECK (cost_per_unit >= 0),
  total_cost DECIMAL(12, 2) GENERATED ALWAYS AS (quantity * cost_per_unit) STORED,
  expected_delivery_date DATE,
  status order_status NOT NULL DEFAULT 'requested',
  event_id UUID REFERENCES public.events(id),
  -- Payment tracking fields
  paid_by_name TEXT,
  paid_by_email TEXT,
  registration_number TEXT,
  transaction_id TEXT,
  payment_proof_url TEXT,
  domain TEXT,
  year_of_study TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Expenses table
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category expense_category NOT NULL,
  amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
  date DATE NOT NULL,
  payment_mode payment_mode NOT NULL,
  description TEXT,
  mobile_no TEXT,
  paid_by TEXT,
  bill_url TEXT, -- Supabase Storage path
  status expense_status NOT NULL DEFAULT 'pending',
  remarks TEXT,
  event_id UUID REFERENCES public.events(id),
  submitted_by UUID REFERENCES public.profiles(id),
  approved_by UUID REFERENCES public.profiles(id),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit logs table (immutable)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL, -- 'create', 'update', 'delete', 'approve', 'reject'
  old_data JSONB,
  new_data JSONB,
  user_id UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Edit history for expenses
CREATE TABLE IF NOT EXISTS public.expense_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  expense_id UUID REFERENCES public.expenses(id) ON DELETE CASCADE,
  changed_by UUID REFERENCES public.profiles(id),
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Edit history for orders
CREATE TABLE IF NOT EXISTS public.order_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  changed_by UUID REFERENCES public.profiles(id),
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_vendor ON public.orders(vendor_name);
CREATE INDEX IF NOT EXISTS idx_orders_event ON public.orders(event_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_expenses_status ON public.expenses(status);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON public.expenses(category);
CREATE INDEX IF NOT EXISTS idx_expenses_event ON public.expenses(event_id);
CREATE INDEX IF NOT EXISTS idx_expenses_submitted_by ON public.expenses(submitted_by);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.expenses(date DESC);

CREATE INDEX IF NOT EXISTS idx_events_date ON public.events(date DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_table_record ON public.audit_logs(table_name, record_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- Row Level Security (RLS) Policies

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_history ENABLE ROW LEVEL SECURITY;

-- Profiles policies
-- Allow public read for sync/testing (can be restricted later)
DROP POLICY IF EXISTS "Public can view profiles" ON public.profiles;
CREATE POLICY "Public can view profiles"
  ON public.profiles FOR SELECT
  USING (true);

-- Allow public insert for sync script (can be restricted later)
DROP POLICY IF EXISTS "Public can insert profiles" ON public.profiles;
CREATE POLICY "Public can insert profiles"
  ON public.profiles FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Treasurer and Admin can view all profiles" ON public.profiles;
CREATE POLICY "Treasurer and Admin can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('treasurer', 'admin')
  );

-- Events policies
DROP POLICY IF EXISTS "Everyone can view events" ON public.events;
CREATE POLICY "Everyone can view events"
  ON public.events FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Treasurer can manage events" ON public.events;
CREATE POLICY "Treasurer can manage events"
  ON public.events FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'treasurer'
    )
  );

-- Orders policies
DROP POLICY IF EXISTS "Everyone can view orders" ON public.orders;
CREATE POLICY "Everyone can view orders"
  ON public.orders FOR SELECT
  USING (true);

-- Allow public insert for sync script (can be restricted later)
DROP POLICY IF EXISTS "Public can insert orders" ON public.orders;
CREATE POLICY "Public can insert orders"
  ON public.orders FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Treasurer can manage orders" ON public.orders;
CREATE POLICY "Treasurer can manage orders"
  ON public.orders FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'treasurer'
    )
  );

-- Expenses policies
-- Allow public read access for now (can be restricted later)
DROP POLICY IF EXISTS "Public can view expenses" ON public.expenses;
CREATE POLICY "Public can view expenses"
  ON public.expenses FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can view own expenses" ON public.expenses;
CREATE POLICY "Users can view own expenses"
  ON public.expenses FOR SELECT
  USING (auth.uid() = submitted_by);

DROP POLICY IF EXISTS "Treasurer and Admin can view all expenses" ON public.expenses;
CREATE POLICY "Treasurer and Admin can view all expenses"
  ON public.expenses FOR SELECT
  USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('treasurer', 'admin')
  );

-- Allow public insert for sync script (can be restricted later)
DROP POLICY IF EXISTS "Public can insert expenses" ON public.expenses;
CREATE POLICY "Public can insert expenses"
  ON public.expenses FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can create expenses" ON public.expenses;
CREATE POLICY "Users can create expenses"
  ON public.expenses FOR INSERT
  WITH CHECK (auth.uid() = submitted_by);

DROP POLICY IF EXISTS "Treasurer can update expenses" ON public.expenses;
CREATE POLICY "Treasurer can update expenses"
  ON public.expenses FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'treasurer'
    )
  );

-- Audit logs policies
DROP POLICY IF EXISTS "Treasurer and Admin can view audit logs" ON public.audit_logs;
CREATE POLICY "Treasurer and Admin can view audit logs"
  ON public.audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('treasurer', 'admin')
    )
  );

-- History policies
DROP POLICY IF EXISTS "Treasurer and Admin can view expense history" ON public.expense_history;
CREATE POLICY "Treasurer and Admin can view expense history"
  ON public.expense_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('treasurer', 'admin')
    )
  );

DROP POLICY IF EXISTS "Treasurer and Admin can view order history" ON public.order_history;
CREATE POLICY "Treasurer and Admin can view order history"
  ON public.order_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('treasurer', 'admin')
    )
  );

-- Functions for audit logging
CREATE OR REPLACE FUNCTION log_expense_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'UPDATE') THEN
    INSERT INTO public.expense_history (expense_id, changed_by, old_data, new_data)
    VALUES (
      NEW.id,
      auth.uid(),
      row_to_json(OLD),
      row_to_json(NEW)
    );
    
    INSERT INTO public.audit_logs (table_name, record_id, action, old_data, new_data, user_id)
    VALUES (
      'expenses',
      NEW.id,
      'update',
      row_to_json(OLD),
      row_to_json(NEW),
      auth.uid()
    );
  ELSIF (TG_OP = 'INSERT') THEN
    INSERT INTO public.audit_logs (table_name, record_id, action, new_data, user_id)
    VALUES (
      'expenses',
      NEW.id,
      'create',
      row_to_json(NEW),
      auth.uid()
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION log_order_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'UPDATE') THEN
    INSERT INTO public.order_history (order_id, changed_by, old_data, new_data)
    VALUES (
      NEW.id,
      auth.uid(),
      row_to_json(OLD),
      row_to_json(NEW)
    );
    
    INSERT INTO public.audit_logs (table_name, record_id, action, old_data, new_data, user_id)
    VALUES (
      'orders',
      NEW.id,
      'update',
      row_to_json(OLD),
      row_to_json(NEW),
      auth.uid()
    );
  ELSIF (TG_OP = 'INSERT') THEN
    INSERT INTO public.audit_logs (table_name, record_id, action, new_data, user_id)
    VALUES (
      'orders',
      NEW.id,
      'create',
      row_to_json(NEW),
      auth.uid()
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers
DROP TRIGGER IF EXISTS expense_audit_trigger ON public.expenses;
CREATE TRIGGER expense_audit_trigger
  AFTER INSERT OR UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION log_expense_changes();

DROP TRIGGER IF EXISTS order_audit_trigger ON public.orders;
CREATE TRIGGER order_audit_trigger
  AFTER INSERT OR UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION log_order_changes();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_events_updated_at ON public.events;
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_expenses_updated_at ON public.expenses;
CREATE TRIGGER update_expenses_updated_at BEFORE UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

