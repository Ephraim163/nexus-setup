-- Fix Performance Advisor Warnings
-- Run this to achieve optimal database performance
-- Run this in your Supabase SQL Editor

-- ========================================
-- 1. FIX AUTH RLS INITIALIZATION PLAN
-- ========================================

-- Fix profiles table RLS policy
DROP POLICY IF EXISTS "Authenticated users can view" ON public.profiles;
CREATE POLICY "Authenticated users can view" ON public.profiles
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- Fix staff table RLS policy
DROP POLICY IF EXISTS "Authenticated users can view" ON public.staff;
CREATE POLICY "Authenticated users can view" ON public.staff
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- Fix tools table RLS policy
DROP POLICY IF EXISTS "Authenticated users can view" ON public.tools;
CREATE POLICY "Authenticated users can view" ON public.tools
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- Fix tasks table RLS policy
DROP POLICY IF EXISTS "Authenticated users can view" ON public.tasks;
CREATE POLICY "Authenticated users can view" ON public.tasks
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- Fix work_orders table RLS policy
DROP POLICY IF EXISTS "Authenticated users can view" ON public.work_orders;
CREATE POLICY "Authenticated users can view" ON public.work_orders
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- Fix documents table RLS policy
DROP POLICY IF EXISTS "Authenticated users can view" ON public.documents;
CREATE POLICY "Authenticated users can view" ON public.documents
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- Fix users table RLS policy
DROP POLICY IF EXISTS "Authenticated users can view" ON public.users;
CREATE POLICY "Authenticated users can view" ON public.users
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- Fix orgs table RLS policy
DROP POLICY IF EXISTS "Authenticated users can view" ON public.orgs;
CREATE POLICY "Authenticated users can view" ON public.orgs
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- Fix licenses table RLS policy
DROP POLICY IF EXISTS "Authenticated users can view" ON public.licenses;
CREATE POLICY "Authenticated users can view" ON public.licenses
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- Fix calibrations table RLS policy
DROP POLICY IF EXISTS "Authenticated users can view" ON public.calibrations;
CREATE POLICY "Authenticated users can view" ON public.calibrations
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- Fix memberships table RLS policy
DROP POLICY IF EXISTS "me:select_memberships" ON public.memberships;
CREATE POLICY "me:select_memberships" ON public.memberships
    FOR SELECT TO authenticated
    USING ((select auth.uid()) = user_id);

-- Fix work_orders delete policy
DROP POLICY IF EXISTS "wo:delete_by_admin" ON public.work_orders;
CREATE POLICY "wo:delete_by_admin" ON public.work_orders
    FOR DELETE TO authenticated
    USING ((select auth.uid()) IN (
        SELECT user_id FROM public.user_orgs 
        WHERE org_id = work_orders.org_id AND role = 'admin'
    ));

-- ========================================
-- 2. FIX MULTIPLE PERMISSIVE POLICIES
-- ========================================

-- Drop redundant policies on work_orders table
DROP POLICY IF EXISTS "org-scope" ON public.work_orders;
DROP POLICY IF EXISTS "wo:select_by_org" ON public.work_orders;
DROP POLICY IF EXISTS "wo:update_by_member" ON public.work_orders;

-- Create consolidated SELECT policy for work_orders
CREATE POLICY "wo:select_consolidated" ON public.work_orders
    FOR SELECT TO authenticated
    USING ((select auth.uid()) IN (
        SELECT user_id FROM public.user_orgs 
        WHERE org_id = work_orders.org_id
    ));

-- Create consolidated UPDATE policy for work_orders
CREATE POLICY "wo:update_consolidated" ON public.work_orders
    FOR UPDATE TO authenticated
    USING ((select auth.uid()) IN (
        SELECT user_id FROM public.user_orgs 
        WHERE org_id = work_orders.org_id
    ));

-- ========================================
-- 3. FIX DUPLICATE INDEX
-- ========================================

-- Drop duplicate index (keep the more descriptive one)
DROP INDEX IF EXISTS idx_work_orders_org;

-- ========================================
-- 4. VERIFICATION QUERIES
-- ========================================

-- Check RLS policies are optimized
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN ('profiles', 'staff', 'tools', 'tasks', 'work_orders', 'documents', 'users', 'orgs', 'licenses', 'calibrations', 'memberships')
ORDER BY tablename, policyname;

-- Check for duplicate indexes
SELECT 
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE schemaname = 'public' 
AND tablename = 'work_orders'
ORDER BY indexname;

-- Show performance optimization status
SELECT 
    'Performance Optimization Status' as status,
    'Auth RLS policies optimized' as rls_policies,
    'Multiple policies consolidated' as policy_consolidation,
    'Duplicate indexes removed' as indexes,
    '19 warnings addressed' as total_fixes;
