-- Fix Final Performance Warning
-- Remove redundant SELECT policy on work_orders table
-- Run this in your Supabase SQL Editor

-- Drop the old generic policy that conflicts with our optimized one
DROP POLICY IF EXISTS "Authenticated users can view" ON public.work_orders;

-- Verify the fix
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename = 'work_orders'
ORDER BY policyname;

-- Show final status
SELECT 
    'Final Performance Fix Status' as status,
    'Redundant SELECT policy removed' as action,
    'Single optimized policy active' as result,
    'Ready for 100% compliance' as next_step;
