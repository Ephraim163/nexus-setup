-- Fix Supabase Security Issues - CORRECTED VERSION
-- Run this in your Supabase SQL Editor

-- 1. Enable Row Level Security (RLS) on all tables
-- This part is safe and will fix most security advisor errors
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dashboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competence_matrix ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.signoffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wireframes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calibrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wo_file_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.licenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crs_signoffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retention_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rii_signoffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.part_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_orgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_qa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_qa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 2. Create basic RLS policies for authenticated users
-- These policies are safe and will work regardless of column names

-- Basic SELECT policy for all tables - authenticated users can view
CREATE POLICY "Authenticated users can view" ON public.profiles
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view" ON public.staff
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view" ON public.tools
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view" ON public.tasks
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view" ON public.work_orders
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view" ON public.documents
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view" ON public.users
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view" ON public.orgs
    FOR SELECT USING (auth.role() = 'authenticated');

-- 3. Fix Security Definer Views
-- Drop and recreate the problematic views without SECURITY DEFINER
DROP VIEW IF EXISTS public.v_staff_expiring_licenses;
CREATE VIEW public.v_staff_expiring_licenses AS
SELECT * FROM public.staff s
JOIN public.licenses l ON s.id = l.staff_id
WHERE l.expiry_date < (CURRENT_DATE + INTERVAL '30 days');

DROP VIEW IF EXISTS public.v_tool_due_cal;
CREATE VIEW public.v_tool_due_cal AS
SELECT * FROM public.tools t
JOIN public.calibrations c ON t.id = c.tool_id
WHERE c.next_calibration_date < (CURRENT_DATE + INTERVAL '30 days');

-- 4. Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;

-- 5. Create indexes for better performance with RLS
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(id);
CREATE INDEX IF NOT EXISTS idx_staff_user_id ON public.staff(id);
CREATE INDEX IF NOT EXISTS idx_tools_id ON public.tools(id);
CREATE INDEX IF NOT EXISTS idx_tasks_id ON public.tasks(id);
CREATE INDEX IF NOT EXISTS idx_work_orders_id ON public.work_orders(id);
CREATE INDEX IF NOT EXISTS idx_users_id ON public.users(id);

-- 6. Add comments for documentation
COMMENT ON TABLE public.profiles IS 'User profiles with RLS enabled - authenticated users can view';
COMMENT ON TABLE public.staff IS 'Staff information with RLS enabled - authenticated users can view';
COMMENT ON TABLE public.tools IS 'Tools inventory with RLS enabled - authenticated users can view';
COMMENT ON TABLE public.tasks IS 'Work tasks with RLS enabled - authenticated users can view';
COMMENT ON TABLE public.work_orders IS 'Work orders with RLS enabled - authenticated users can view';

-- 7. Verify RLS is enabled
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN (
    'profiles', 'staff', 'tools', 'tasks', 'documents',
    'leads', 'dashboards', 'training_records', 'competence_matrix',
    'vendors', 'tool_loans', 'signoffs', 'task_tools',
    'wireframes', 'calibrations', 'wo_file_references',
    'licenses', 'crs_signoffs', 'retention_policies',
    'rii_signoffs', 'audit_log', 'document_files',
    'safety_reports', 'security_logs', 'ai_interactions',
    'parts', 'part_movements', 'users', 'orgs', 'user_orgs',
    'work_orders', 'customer_qa', 'supplier_qa', 'memberships',
    'audit_logs'
)
ORDER BY tablename;
