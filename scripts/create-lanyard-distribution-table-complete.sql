-- Complete script to create lanyard_distribution table
-- Run this in your Supabase SQL Editor

-- Drop table if exists (for clean setup - remove this line if you want to keep existing data)
DROP TABLE IF EXISTS public.lanyard_distribution CASCADE;

-- Create the table with all required columns
CREATE TABLE public.lanyard_distribution (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  received INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on name for faster lookups
CREATE INDEX idx_lanyard_distribution_name ON public.lanyard_distribution(name);

-- Enable Row Level Security
ALTER TABLE public.lanyard_distribution ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public can view lanyard distribution" ON public.lanyard_distribution;
DROP POLICY IF EXISTS "Public can insert lanyard distribution" ON public.lanyard_distribution;
DROP POLICY IF EXISTS "Public can update lanyard distribution" ON public.lanyard_distribution;

-- Allow public read access
CREATE POLICY "Public can view lanyard distribution"
  ON public.lanyard_distribution FOR SELECT
  USING (true);

-- Allow public insert
CREATE POLICY "Public can insert lanyard distribution"
  ON public.lanyard_distribution FOR INSERT
  WITH CHECK (true);

-- Allow public update
CREATE POLICY "Public can update lanyard distribution"
  ON public.lanyard_distribution FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Add comment
COMMENT ON TABLE public.lanyard_distribution IS 'Tracks lanyard distribution status for committee members';
