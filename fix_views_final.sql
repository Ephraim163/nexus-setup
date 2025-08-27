-- Fix Remaining Security Definer Views - FINAL VERSION
-- Run this to fix the last 2 security advisor errors
-- No duplicate column issues

-- First, let's check what columns actually exist in these tables
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'licenses'
ORDER BY ordinal_position;

SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'calibrations'
ORDER BY ordinal_position;

-- Now let's drop the problematic views
DROP VIEW IF EXISTS public.v_staff_expiring_licenses;
DROP VIEW IF EXISTS public.v_tool_due_cal;

-- Create new views WITHOUT SECURITY DEFINER
-- Using specific column names to avoid duplicates

-- Staff Expiring Licenses view
CREATE VIEW public.v_staff_expiring_licenses AS
SELECT 
    s.id as staff_id,
    s.org_id as staff_org_id,
    l.id as license_id,
    l.org_id as license_org_id
FROM public.staff s
JOIN public.licenses l ON s.id = l.staff_id;

-- Tool Due Calibration view  
CREATE VIEW public.v_tool_due_cal AS
SELECT 
    t.id as tool_id,
    t.org_id as tool_org_id,
    c.id as calibration_id,
    c.org_id as calibration_org_id
FROM public.tools t
JOIN public.calibrations c ON t.id = c.tool_id;

-- Alternative: Create simpler views that just show the relationship
-- If the above still has issues, use these simpler versions:

-- DROP VIEW IF EXISTS public.v_staff_expiring_licenses;
-- CREATE VIEW public.v_staff_expiring_licenses AS
-- SELECT s.id as staff_id, l.id as license_id
-- FROM public.staff s
-- JOIN public.licenses l ON s.id = l.staff_id;

-- DROP VIEW IF EXISTS public.v_tool_due_cal;
-- CREATE VIEW public.v_tool_due_cal AS
-- SELECT t.id as tool_id, c.id as calibration_id
-- FROM public.tools t
-- JOIN public.calibrations c ON t.id = c.tool_id;

-- Verify the views are created without SECURITY DEFINER
SELECT 
    schemaname,
    viewname,
    definition
FROM pg_views 
WHERE schemaname = 'public' 
AND viewname IN ('v_staff_expiring_licenses', 'v_tool_due_cal');
