-- Fix Supabase Security Issues
-- Run this in your Supabase SQL Editor

-- 1. Enable Row Level Security (RLS) on all tables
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

-- 2. Create basic RLS policies for authenticated users
-- Profiles table - users can only see their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Staff table - authenticated users can view staff info
CREATE POLICY "Authenticated users can view staff" ON public.staff
    FOR SELECT USING (auth.role() = 'authenticated');

-- Tools table - authenticated users can view tools
CREATE POLICY "Authenticated users can view tools" ON public.tools
    FOR SELECT USING (auth.role() = 'authenticated');

-- Tasks table - authenticated users can view tasks
CREATE POLICY "Authenticated users can view tasks" ON public.tasks
    FOR SELECT USING (auth.role() = 'authenticated');

-- Documents table - authenticated users can view documents
CREATE POLICY "Authenticated users can view documents" ON public.documents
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

-- 4. Create a function to check if user has access to specific records
CREATE OR REPLACE FUNCTION public.check_user_access(table_name text, record_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Basic access control - you can customize this based on your needs
    RETURN auth.role() = 'authenticated';
END;
$$;

-- 5. Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;

-- 6. Create indexes for better performance with RLS
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(id);
CREATE INDEX IF NOT EXISTS idx_staff_user_id ON public.staff(id);
CREATE INDEX IF NOT EXISTS idx_tools_id ON public.tools(id);
CREATE INDEX IF NOT EXISTS idx_tasks_id ON public.tasks(id);

-- 7. Add comments for documentation
COMMENT ON TABLE public.profiles IS 'User profiles with RLS enabled - users can only access their own profile';
COMMENT ON TABLE public.staff IS 'Staff information with RLS enabled - authenticated users can view';
COMMENT ON TABLE public.tools IS 'Tools inventory with RLS enabled - authenticated users can view';
COMMENT ON TABLE public.tasks IS 'Work tasks with RLS enabled - authenticated users can view';

-- 8. Verify RLS is enabled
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
    'parts', 'part_movements'
)
ORDER BY tablename;
