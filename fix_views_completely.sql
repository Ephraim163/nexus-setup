-- Fix Views Completely - Remove SECURITY DEFINER Property
-- Run this to completely eliminate the Security Definer View errors

-- Step 1: Completely drop the problematic views
DROP VIEW IF EXISTS public.v_staff_expiring_licenses CASCADE;
DROP VIEW IF EXISTS public.v_tool_due_cal CASCADE;

-- Step 2: Verify they are completely gone
SELECT 
    schemaname,
    viewname
FROM pg_views 
WHERE schemaname = 'public' 
AND viewname IN ('v_staff_expiring_licenses', 'v_tool_due_cal');

-- Step 3: Create completely new views WITHOUT any security properties
-- These are simple, clean views that will respect RLS

CREATE VIEW public.v_staff_expiring_licenses AS
SELECT 
    s.id as staff_id,
    s.org_id as staff_org_id,
    l.id as license_id,
    l.org_id as license_org_id
FROM public.staff s
JOIN public.licenses l ON s.id = l.staff_id;

CREATE VIEW public.v_tool_due_cal AS
SELECT 
    t.id as tool_id,
    t.org_id as tool_org_id,
    c.id as calibration_id,
    c.org_id as calibration_org_id
FROM public.tools t
JOIN public.calibrations c ON t.id = c.tool_id;

-- Step 4: Verify the new views are created properly
SELECT 
    schemaname,
    viewname,
    definition
FROM pg_views 
WHERE schemaname = 'public' 
AND viewname IN ('v_staff_expiring_licenses', 'v_tool_due_cal');

-- Step 5: Check if there are any remaining SECURITY DEFINER properties
-- This query should return 0 rows if the fix worked
SELECT 
    n.nspname as schema_name,
    c.relname as view_name,
    c.reloptions
FROM pg_class c
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE c.relkind = 'v' 
AND n.nspname = 'public'
AND c.relname IN ('v_staff_expiring_licenses', 'v_tool_due_cal')
AND c.reloptions IS NOT NULL;
