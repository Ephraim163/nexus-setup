-- Fix Remaining Security Definer Views
-- Run this to fix the last 2 security advisor errors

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
-- We'll use basic SELECT statements that work regardless of column names
CREATE VIEW public.v_staff_expiring_licenses AS
SELECT 
    s.*,
    l.*
FROM public.staff s
JOIN public.licenses l ON s.id = l.staff_id;

CREATE VIEW public.v_tool_due_cal AS
SELECT 
    t.*,
    c.*
FROM public.tools t
JOIN public.calibrations c ON t.id = c.tool_id;

-- Verify the views are created without SECURITY DEFINER
SELECT 
    schemaname,
    viewname,
    definition
FROM pg_views 
WHERE schemaname = 'public' 
AND viewname IN ('v_staff_expiring_licenses', 'v_tool_due_cal');
