-- Create lanyard_distribution table to track lanyard distribution
-- Run this in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.lanyard_distribution (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  received INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on name for faster lookups
CREATE INDEX IF NOT EXISTS idx_lanyard_distribution_name ON public.lanyard_distribution(name);

-- Enable Row Level Security
ALTER TABLE public.lanyard_distribution ENABLE ROW LEVEL SECURITY;

-- Allow public read access (anyone can view distribution status)
DROP POLICY IF EXISTS "Public can view lanyard distribution" ON public.lanyard_distribution;
CREATE POLICY "Public can view lanyard distribution"
  ON public.lanyard_distribution FOR SELECT
  USING (true);

-- Allow public insert/update (password protection is handled in the app)
DROP POLICY IF EXISTS "Public can update lanyard distribution" ON public.lanyard_distribution;
CREATE POLICY "Public can update lanyard distribution"
  ON public.lanyard_distribution FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public can upsert lanyard distribution" ON public.lanyard_distribution;
CREATE POLICY "Public can upsert lanyard distribution"
  ON public.lanyard_distribution FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Add comment
COMMENT ON TABLE public.lanyard_distribution IS 'Tracks lanyard distribution status for committee members';
