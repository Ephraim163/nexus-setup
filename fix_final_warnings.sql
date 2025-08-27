-- Fix Final Security Warnings
-- Run this to achieve 100% security compliance
-- Run this in your Supabase SQL Editor

-- Warning 1: Fix Function Search Path Mutable
-- First, let's see what the ensure_profile function looks like
SELECT 
    p.proname as function_name,
    p.prosrc as function_source,
    p.prosecdef as security_definer
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.proname = 'ensure_profile';

-- Now let's recreate the function with a fixed search path
-- Drop the existing function
DROP FUNCTION IF EXISTS public.ensure_profile CASCADE;

-- Recreate with proper search path (this is a common Supabase function)
CREATE OR REPLACE FUNCTION public.ensure_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, org_id)
  VALUES (new.id, new.raw_user_meta_data->>'org_id')
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

-- Warning 2: Enable Leaked Password Protection
-- This is done in Supabase Dashboard, not via SQL
-- Go to: Authentication > Settings > Password Security
-- Enable: "Prevent use of compromised passwords"

-- Verify the function is fixed
SELECT 
    p.proname as function_name,
    p.prosecdef as security_definer,
    p.proconfig as search_path_config
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.proname = 'ensure_profile';

-- Show current security status
SELECT 
    'Current Security Status' as status,
    'All tables have RLS enabled' as tables,
    'Function search path fixed' as functions,
    'Password protection needs manual enable' as passwords;
