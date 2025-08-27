-- =====================================================
-- QUICK CHECK FOR MISSING TABLES
-- Run this first to see what's missing
-- =====================================================

-- Check current database state
SELECT 
    'DATABASE STATUS' as info,
    COUNT(*) as total_tables
FROM information_schema.tables 
WHERE table_schema = 'public';

-- List all existing tables
SELECT 
    'EXISTING TABLES' as info,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Check for specific expected tables
WITH expected_tables AS (
    SELECT unnest(ARRAY[
        'users', 'aircraft', 'work_orders', 'tools', 'leads',
        'crs_items', 'rii_items', 'tool_loans', 'calibration_records',
        'tasks', 'findings', 'audit_logs', 'safety_reports',
        'training_records', 'licenses', 'quality_audits', 'suppliers',
        'task_steps', 'signoffs', 'inspections', 'parts_used',
        'chemicals_used', 'task_references', 'attachments'
    ]) as table_name
),
table_status AS (
    SELECT 
        et.table_name,
        CASE 
            WHEN EXISTS (
                SELECT 1 FROM information_schema.tables 
                WHERE table_schema = 'public' AND table_name = et.table_name
            ) THEN 'EXISTS' 
            ELSE 'MISSING' 
        END as status
    FROM expected_tables et
)
SELECT 
    'TABLE STATUS CHECK' as info,
    table_name,
    status
FROM table_status
ORDER BY status DESC, table_name;

-- Count missing vs existing
WITH expected_tables AS (
    SELECT unnest(ARRAY[
        'users', 'aircraft', 'work_orders', 'tools', 'leads',
        'crs_items', 'rii_items', 'tool_loans', 'calibration_records',
        'tasks', 'findings', 'audit_logs', 'safety_reports',
        'training_records', 'licenses', 'quality_audits', 'suppliers',
        'task_steps', 'signoffs', 'inspections', 'parts_used',
        'chemicals_used', 'task_references', 'attachments'
    ]) as table_name
),
table_status AS (
    SELECT 
        et.table_name,
        CASE 
            WHEN EXISTS (
                SELECT 1 FROM information_schema.tables 
                WHERE table_schema = 'public' AND table_name = et.table_name
            ) THEN 'EXISTS' 
            ELSE 'MISSING' 
        END as status
    FROM expected_tables et
)
SELECT 
    'SUMMARY' as info,
    COUNT(CASE WHEN status = 'EXISTS' THEN 1 END) as existing_count,
    COUNT(CASE WHEN status = 'MISSING' THEN 1 END) as missing_count,
    COUNT(*) as total_expected
FROM table_status;