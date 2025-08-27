-- Migration: Compliance Core RLS Policies
-- Source: Adding RLS policies for the 12 compliance cores

-- Enable RLS on all new compliance tables
ALTER TABLE public.crs_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rii_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calibration_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.licenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quality_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

-- CRS Items Policies
CREATE POLICY "CRS: Admin full access" ON public.crs_items FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "CRS: Quality staff can manage" ON public.crs_items FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('quality', 'admin')
);

CREATE POLICY "CRS: Assigned reviewers can view" ON public.crs_items FOR SELECT USING (
  assigned_reviewer_id = auth.uid() OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('quality', 'admin', 'manager')
);

-- RII Items Policies
CREATE POLICY "RII: Admin full access" ON public.rii_items FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "RII: Inspectors can manage assigned" ON public.rii_items FOR ALL USING (
  inspector_id = auth.uid() OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('quality', 'admin', 'manager')
);

CREATE POLICY "RII: Quality staff can view all" ON public.rii_items FOR SELECT USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('quality', 'admin', 'manager')
);

-- Tool Loans Policies
CREATE POLICY "Tool Loans: Admin full access" ON public.tool_loans FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Tool Loans: Users can manage own loans" ON public.tool_loans FOR ALL USING (
  borrower_id = auth.uid() OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager')
);

CREATE POLICY "Tool Loans: Tool crib staff can view all" ON public.tool_loans FOR SELECT USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager', 'technician')
);

-- Calibration Records Policies
CREATE POLICY "Calibration: Admin full access" ON public.calibration_records FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Calibration: Calibration staff can manage" ON public.calibration_records FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager', 'technician')
);

CREATE POLICY "Calibration: All users can view" ON public.calibration_records FOR SELECT USING (true);

-- Tasks Policies
CREATE POLICY "Tasks: Admin full access" ON public.tasks FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Tasks: Assigned technicians can manage" ON public.tasks FOR ALL USING (
  assigned_technician_id = auth.uid() OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager')
);

CREATE POLICY "Tasks: Quality staff can view all" ON public.tasks FOR SELECT USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('quality', 'admin', 'manager')
);

-- Findings Policies
CREATE POLICY "Findings: Admin full access" ON public.findings FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Findings: Assigned users can manage" ON public.findings FOR ALL USING (
  assigned_to = auth.uid() OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager', 'quality')
);

CREATE POLICY "Findings: Quality staff can view all" ON public.findings FOR SELECT USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('quality', 'admin', 'manager')
);

-- Audit Logs Policies (Read-only for most users)
CREATE POLICY "Audit Logs: Admin full access" ON public.audit_logs FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Audit Logs: Users can view own logs" ON public.audit_logs FOR SELECT USING (
  user_id = auth.uid() OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager', 'quality')
);

-- Safety Reports Policies
CREATE POLICY "Safety Reports: Admin full access" ON public.safety_reports FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Safety Reports: Reporters can manage own" ON public.safety_reports FOR ALL USING (
  reporter_id = auth.uid() OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager', 'quality')
);

CREATE POLICY "Safety Reports: Quality staff can view all" ON public.safety_reports FOR SELECT USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('quality', 'admin', 'manager')
);

-- Training Records Policies
CREATE POLICY "Training Records: Admin full access" ON public.training_records FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Training Records: Users can manage own" ON public.training_records FOR ALL USING (
  user_id = auth.uid() OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager', 'hr')
);

CREATE POLICY "Training Records: HR staff can view all" ON public.training_records FOR SELECT USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('hr', 'admin', 'manager')
);

-- Licenses Policies
CREATE POLICY "Licenses: Admin full access" ON public.licenses FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Licenses: Users can view own" ON public.licenses FOR SELECT USING (
  user_id = auth.uid() OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager', 'hr', 'quality')
);

CREATE POLICY "Licenses: HR staff can manage" ON public.licenses FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('hr', 'admin', 'manager')
);

-- Quality Audits Policies
CREATE POLICY "Quality Audits: Admin full access" ON public.quality_audits FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Quality Audits: Auditors can manage assigned" ON public.quality_audits FOR ALL USING (
  auditor_id = auth.uid() OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager')
);

CREATE POLICY "Quality Audits: Quality staff can view all" ON public.quality_audits FOR SELECT USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('quality', 'admin', 'manager')
);

-- Suppliers Policies
CREATE POLICY "Suppliers: Admin full access" ON public.suppliers FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Suppliers: Managers can manage" ON public.suppliers FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager')
);

CREATE POLICY "Suppliers: All users can view active" ON public.suppliers FOR SELECT USING (
  status = 'active' OR 
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin', 'manager')
);

-- Add audit logging trigger function
CREATE OR REPLACE FUNCTION public.audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_logs (user_id, action, table_name, record_id, new_values)
    VALUES (auth.uid(), 'INSERT', TG_TABLE_NAME, NEW.id, to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (auth.uid(), 'UPDATE', TG_TABLE_NAME, NEW.id, to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_logs (user_id, action, table_name, record_id, old_values)
    VALUES (auth.uid(), 'DELETE', TG_TABLE_NAME, OLD.id, to_jsonb(OLD));
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add audit triggers to key tables
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_work_orders') THEN
    CREATE TRIGGER audit_work_orders AFTER INSERT OR UPDATE OR DELETE ON public.work_orders
    FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_crs_items') THEN
    CREATE TRIGGER audit_crs_items AFTER INSERT OR UPDATE OR DELETE ON public.crs_items
    FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_rii_items') THEN
    CREATE TRIGGER audit_rii_items AFTER INSERT OR UPDATE OR DELETE ON public.rii_items
    FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_tool_loans') THEN
    CREATE TRIGGER audit_tool_loans AFTER INSERT OR UPDATE OR DELETE ON public.tool_loans
    FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_safety_reports') THEN
    CREATE TRIGGER audit_safety_reports AFTER INSERT OR UPDATE OR DELETE ON public.safety_reports
    FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();
  END IF;
END$$;