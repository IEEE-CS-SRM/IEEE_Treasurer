-- Create storage bucket for bills
-- Run this in Supabase SQL Editor after creating the schema

-- Create bills bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('bills', 'bills', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for bills bucket
CREATE POLICY "Users can upload bills"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'bills' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Users can view bills"
ON storage.objects FOR SELECT
USING (bucket_id = 'bills');

CREATE POLICY "Treasurer can delete bills"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'bills' AND
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'treasurer'
  )
);

