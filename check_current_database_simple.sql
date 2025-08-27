-- =====================================================
-- CHECK CURRENT DATABASE STATE - SIMPLE & SAFE VERSION
-- Run this in Supabase SQL Editor to see what exists
-- =====================================================

-- Check which tables exist
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Check table structure for key tables
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'work_orders', 'aircraft', 'tools')
ORDER BY table_name, ordinal_position;

-- Check if RLS is enabled (using a safe method)
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Check for existing RLS policies
SELECT 
    schemaname,
    tablename,
    policyname
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
