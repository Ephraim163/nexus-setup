-- =====================================================
-- CHECK WORK ORDERS TABLES STATUS
-- Run this in Supabase SQL Editor to diagnose the issue
-- =====================================================

-- Check if work_orders table exists
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%work%'
ORDER BY table_name;

-- Check if tasks table exists
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%task%'
ORDER BY table_name;

-- Check work_orders table structure (if it exists)
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'work_orders'
ORDER BY ordinal_position;

-- Check if we have any data in work_orders
SELECT COUNT(*) as work_orders_count FROM work_orders LIMIT 1;

-- Check if we have any data in tasks
SELECT COUNT(*) as tasks_count FROM tasks LIMIT 1;

-- Check RLS status
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('work_orders', 'tasks')
ORDER BY tablename;
