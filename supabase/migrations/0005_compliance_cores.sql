-- Migration: Compliance Core Tables
-- Source: Adding missing tables for the 12 compliance cores

-- 1. CRS (Certification Review Sheets)
CREATE TABLE IF NOT EXISTS public.crs_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crs_number VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending','in_review','approved','rejected')),
  aircraft_id UUID REFERENCES public.aircraft(id),
  work_order_id UUID REFERENCES public.work_orders(id),
  due_date DATE NOT NULL,
  compliance_impact TEXT,
  regulatory_clauses TEXT[],
  assigned_reviewer_id UUID REFERENCES public.users(id),
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. RII (Required Inspection Items)
CREATE TABLE IF NOT EXISTS public.rii_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rii_number VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','failed')),
  aircraft_id UUID REFERENCES public.aircraft(id),
  work_order_id UUID REFERENCES public.work_orders(id),
  inspector_id UUID REFERENCES public.users(id),
  compliance_status VARCHAR(50) DEFAULT 'pending' CHECK (compliance_status IN ('pending','compliant','non_compliant')),
  regulatory_requirements TEXT[],
  inspection_date DATE,
  findings TEXT,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tool Loans
CREATE TABLE IF NOT EXISTS public.tool_loans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tool_id UUID REFERENCES public.tools(id) NOT NULL,
  borrower_id UUID REFERENCES public.users(id) NOT NULL,
  checkout_date TIMESTAMPTZ DEFAULT NOW(),
  expected_return_date TIMESTAMPTZ NOT NULL,
  actual_return_date TIMESTAMPTZ,
  status VARCHAR(50) DEFAULT 'checked_out' CHECK (status IN ('checked_out','returned','overdue','lost')),
  location VARCHAR(100),
  notes TEXT,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Calibration Records
CREATE TABLE IF NOT EXISTS public.calibration_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tool_id UUID REFERENCES public.tools(id) NOT NULL,
  calibration_date DATE NOT NULL,
  next_calibration_date DATE NOT NULL,
  technician_id UUID REFERENCES public.users(id),
  certificate_number VARCHAR(100),
  status VARCHAR(50) DEFAULT 'calibrated' CHECK (status IN ('calibrated','failed','expired')),
  calibration_standard VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tasks (for work orders)
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_order_id UUID REFERENCES public.work_orders(id) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','blocked')),
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low','medium','high','critical')),
  assigned_technician_id UUID REFERENCES public.users(id),
  estimated_hours DECIMAL(5,2),
  actual_hours DECIMAL(5,2),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Findings and Defects
CREATE TABLE IF NOT EXISTS public.findings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_order_id UUID REFERENCES public.work_orders(id) NOT NULL,
  task_id UUID REFERENCES public.tasks(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low','medium','high','critical')),
  status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open','investigating','resolved','closed')),
  regulatory_impact TEXT,
  corrective_action TEXT,
  assigned_to UUID REFERENCES public.users(id),
  due_date DATE,
  resolved_date DATE,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id),
  action VARCHAR(100) NOT NULL,
  table_name VARCHAR(100),
  record_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Safety Reports (SMS)
CREATE TABLE IF NOT EXISTS public.safety_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_number VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low','medium','high','critical')),
  status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open','investigating','resolved','closed')),
  reporter_id UUID REFERENCES public.users(id) NOT NULL,
  assigned_investigator_id UUID REFERENCES public.users(id),
  aircraft_id UUID REFERENCES public.aircraft(id),
  work_order_id UUID REFERENCES public.work_orders(id),
  incident_date DATE,
  location VARCHAR(100),
  corrective_actions TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Training Records
CREATE TABLE IF NOT EXISTS public.training_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) NOT NULL,
  training_type VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  start_date DATE,
  completion_date DATE,
  expiry_date DATE,
  status VARCHAR(50) DEFAULT 'in_progress' CHECK (status IN ('scheduled','in_progress','completed','expired','failed')),
  certificate_number VARCHAR(100),
  training_provider VARCHAR(100),
  regulatory_requirement TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Licenses and Certifications
CREATE TABLE IF NOT EXISTS public.licenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) NOT NULL,
  license_type VARCHAR(100) NOT NULL,
  license_number VARCHAR(100) UNIQUE NOT NULL,
  issuing_authority VARCHAR(100),
  issue_date DATE,
  expiry_date DATE,
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','expired','suspended','revoked')),
  restrictions TEXT[],
  regulatory_requirements TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Quality Audits
CREATE TABLE IF NOT EXISTS public.quality_audits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_number VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  audit_type VARCHAR(100) NOT NULL,
  status VARCHAR(50) DEFAULT 'planned' CHECK (status IN ('planned','in_progress','completed','cancelled')),
  auditor_id UUID REFERENCES public.users(id),
  auditee_id UUID REFERENCES public.users(id),
  scheduled_date DATE,
  actual_date DATE,
  scope TEXT,
  findings TEXT[],
  corrective_actions TEXT[],
  compliance_score DECIMAL(3,2),
  regulatory_standards TEXT[],
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Supplier Management
CREATE TABLE IF NOT EXISTS public.suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_name VARCHAR(255) NOT NULL,
  supplier_code VARCHAR(50) UNIQUE NOT NULL,
  contact_person VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  address TEXT,
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','inactive','suspended')),
  approval_date DATE,
  expiry_date DATE,
  regulatory_approvals TEXT[],
  quality_rating DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indices for performance
CREATE INDEX IF NOT EXISTS idx_crs_items_aircraft ON public.crs_items(aircraft_id);
CREATE INDEX IF NOT EXISTS idx_crs_items_status ON public.crs_items(status);
CREATE INDEX IF NOT EXISTS idx_rii_items_aircraft ON public.rii_items(aircraft_id);
CREATE INDEX IF NOT EXISTS idx_rii_items_inspector ON public.rii_items(inspector_id);
CREATE INDEX IF NOT EXISTS idx_tool_loans_tool ON public.tool_loans(tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_loans_borrower ON public.tool_loans(borrower_id);
CREATE INDEX IF NOT EXISTS idx_tool_loans_status ON public.tool_loans(status);
CREATE INDEX IF NOT EXISTS idx_calibration_records_tool ON public.calibration_records(tool_id);
CREATE INDEX IF NOT EXISTS idx_tasks_work_order ON public.tasks(work_order_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned ON public.tasks(assigned_technician_id);
CREATE INDEX IF NOT EXISTS idx_findings_work_order ON public.findings(work_order_id);
CREATE INDEX IF NOT EXISTS idx_findings_severity ON public.findings(severity);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_safety_reports_reporter ON public.safety_reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_safety_reports_severity ON public.safety_reports(severity);
CREATE INDEX IF NOT EXISTS idx_training_records_user ON public.training_records(user_id);
CREATE INDEX IF NOT EXISTS idx_training_records_status ON public.training_records(status);
CREATE INDEX IF NOT EXISTS idx_licenses_user ON public.licenses(user_id);
CREATE INDEX IF NOT EXISTS idx_licenses_type ON public.licenses(license_type);
CREATE INDEX IF NOT EXISTS idx_quality_audits_auditor ON public.quality_audits(auditor_id);
CREATE INDEX IF NOT EXISTS idx_quality_audits_status ON public.quality_audits(status);
CREATE INDEX IF NOT EXISTS idx_suppliers_status ON public.suppliers(status);

-- Add updated_at triggers for new tables
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_crs_items_updated_at') THEN
    CREATE TRIGGER update_crs_items_updated_at BEFORE UPDATE ON public.crs_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_rii_items_updated_at') THEN
    CREATE TRIGGER update_rii_items_updated_at BEFORE UPDATE ON public.rii_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_tool_loans_updated_at') THEN
    CREATE TRIGGER update_tool_loans_updated_at BEFORE UPDATE ON public.tool_loans FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_calibration_records_updated_at') THEN
    CREATE TRIGGER update_calibration_records_updated_at BEFORE UPDATE ON public.calibration_records FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_tasks_updated_at') THEN
    CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_findings_updated_at') THEN
    CREATE TRIGGER update_findings_updated_at BEFORE UPDATE ON public.findings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_safety_reports_updated_at') THEN
    CREATE TRIGGER update_safety_reports_updated_at BEFORE UPDATE ON public.safety_reports FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_training_records_updated_at') THEN
    CREATE TRIGGER update_training_records_updated_at BEFORE UPDATE ON public.training_records FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_licenses_updated_at') THEN
    CREATE TRIGGER update_licenses_updated_at BEFORE UPDATE ON public.licenses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_quality_audits_updated_at') THEN
    CREATE TRIGGER update_quality_audits_updated_at BEFORE UPDATE ON public.quality_audits FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_suppliers_updated_at') THEN
    CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON public.suppliers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END$$;