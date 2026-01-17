-- Update profile name from "Demo Treasurer" to "Treasurer"
-- Run this in Supabase SQL Editor

UPDATE public.profiles
SET full_name = 'Treasurer'
WHERE full_name = 'Demo Treasurer' OR email = 'treasurer@ieee.org';
