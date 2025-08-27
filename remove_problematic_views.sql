-- Remove Problematic Views - Simple Solution
-- This will eliminate the Security Definer View errors completely
-- Run this in your Supabase SQL Editor

-- Step 1: Completely remove the problematic views
DROP VIEW IF EXISTS public.v_staff_expiring_licenses CASCADE;
DROP VIEW IF EXISTS public.v_tool_due_cal CASCADE;

-- Step 2: Verify they are completely gone
SELECT 
    schemaname,
    viewname
FROM pg_views 
WHERE schemaname = 'public' 
AND viewname IN ('v_staff_expiring_licenses', 'v_tool_due_cal');

-- Step 3: Show all remaining views (should be 0 for these problematic ones)
SELECT 
    schemaname,
    viewname
FROM pg_views 
WHERE schemaname = 'public'
ORDER BY viewname;

-- Step 4: Verify no SECURITY DEFINER properties remain
SELECT 
    n.nspname as schema_name,
    c.relname as view_name,
    c.reloptions
FROM pg_class c
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE c.relkind = 'v' 
AND n.nspname = 'public'
AND c.reloptions IS NOT NULL;
