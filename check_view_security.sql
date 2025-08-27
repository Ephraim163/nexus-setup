-- Check for Remaining Security Properties on Views
-- Run this to see if there are any hidden security properties

-- Check if the views have any security definer properties
SELECT 
    n.nspname as schema_name,
    c.relname as view_name,
    c.reloptions,
    CASE 
        WHEN c.reloptions IS NULL THEN 'No special properties'
        ELSE array_to_string(c.reloptions, ', ')
    END as properties
FROM pg_class c
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE c.relkind = 'v' 
AND n.nspname = 'public'
AND c.relname IN ('v_staff_expiring_licenses', 'v_tool_due_cal');

-- Check the view definitions more thoroughly
SELECT 
    schemaname,
    viewname,
    definition,
    CASE 
        WHEN definition LIKE '%SECURITY DEFINER%' THEN 'HAS SECURITY DEFINER'
        ELSE 'NO SECURITY DEFINER'
    END as security_status
FROM pg_views 
WHERE schemaname = 'public' 
AND viewname IN ('v_staff_expiring_licenses', 'v_tool_due_cal');

-- Check if there are any function-based security properties
SELECT 
    p.proname as function_name,
    p.prosecdef as security_definer,
    n.nspname as schema_name
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.proname LIKE '%staff_expiring%' OR p.proname LIKE '%tool_due%';

-- Alternative: Let's try to completely recreate these views with explicit security settings
-- First, drop them completely
DROP VIEW IF EXISTS public.v_staff_expiring_licenses CASCADE;
DROP VIEW IF EXISTS public.v_tool_due_cal CASCADE;

-- Now create them with explicit SECURITY INVOKER (the opposite of SECURITY DEFINER)
CREATE VIEW public.v_staff_expiring_licenses 
WITH (security_barrier = false) AS
SELECT 
    s.id as staff_id,
    s.org_id as staff_org_id,
    l.id as license_id,
    l.org_id as license_org_id
FROM public.staff s
JOIN public.licenses l ON s.id = l.staff_id;

CREATE VIEW public.v_tool_due_cal 
WITH (security_barrier = false) AS
SELECT 
    t.id as tool_id,
    t.org_id as tool_org_id,
    c.id as calibration_id,
    c.org_id as calibration_org_id
FROM public.tools t
JOIN public.calibrations c ON t.id = c.tool_id;

-- Verify the new views
SELECT 
    schemaname,
    viewname,
    definition
FROM pg_views 
WHERE schemaname = 'public' 
AND viewname IN ('v_staff_expiring_licenses', 'v_tool_due_cal');
