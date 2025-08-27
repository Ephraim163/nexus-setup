-- =====================================================
-- MAINTENANCE BAY TECHNICIAN SEARCH & EXECUTE SYSTEM
-- Migration: 2025-08-26_mb_search.sql
-- CloudHangar Nexus - Compliance-First Aviation SaaS
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE signoffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts_used ENABLE ROW LEVEL SECURITY;
ALTER TABLE chemicals_used ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Create missing tables if they don't exist
CREATE TABLE IF NOT EXISTS work_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    customer_id UUID REFERENCES customers(id),
    aircraft_msn TEXT,
    tail_number TEXT,
    title TEXT NOT NULL,
    scope TEXT,
    created_by UUID NOT NULL REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'ENG_PREP', 'READY_FOR_TECH', 'IN_WORK', 'AWAITING_INSPECTION', 'CLOSED')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    work_order_id UUID REFERENCES work_orders(id),
    title TEXT NOT NULL,
    description TEXT,
    requires_inspection BOOLEAN DEFAULT false,
    rii_required BOOLEAN DEFAULT false,
    status TEXT NOT NULL DEFAULT 'READY' CHECK (status IN ('READY', 'IN_WORK', 'AWAITING_INSPECTION', 'BLOCKED', 'CLOSED')),
    priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    assigned_to UUID REFERENCES users(id),
    created_by UUID NOT NULL REFERENCES users(id),
    aircraft_msn TEXT,
    tail_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS task_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    step_no INTEGER NOT NULL,
    text TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'SKIPPED')),
    performed_by UUID REFERENCES users(id),
    performed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS signoffs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    task_id UUID NOT NULL REFERENCES tasks(id),
    step_id UUID REFERENCES task_steps(id),
    role TEXT NOT NULL CHECK (role IN ('TECH', 'INSP', 'RII')),
    signed_by UUID NOT NULL REFERENCES users(id),
    signed_at TIMESTAMPTZ DEFAULT NOW(),
    signature_hash TEXT,
    remarks TEXT
);

CREATE TABLE IF NOT EXISTS inspections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    task_id UUID NOT NULL REFERENCES tasks(id),
    inspector_id UUID NOT NULL REFERENCES users(id),
    rii_id UUID REFERENCES users(id),
    result TEXT NOT NULL CHECK (result IN ('PASS', 'FAIL')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS parts_used (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    task_id UUID NOT NULL REFERENCES tasks(id),
    part_no TEXT NOT NULL,
    serial_no TEXT,
    qty INTEGER NOT NULL DEFAULT 1,
    batch_lot TEXT,
    issued_at TIMESTAMPTZ DEFAULT NOW(),
    issued_by UUID NOT NULL REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS chemicals_used (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    task_id UUID NOT NULL REFERENCES tasks(id),
    chemical_name TEXT NOT NULL,
    spec_ref TEXT,
    qty DECIMAL(10,2) NOT NULL,
    unit TEXT NOT NULL,
    batch_lot TEXT,
    expiry DATE,
    used_at TIMESTAMPTZ DEFAULT NOW(),
    recorded_by UUID NOT NULL REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS task_references (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    task_id UUID NOT NULL REFERENCES tasks(id),
    ref_type TEXT NOT NULL CHECK (ref_type IN ('AMM', 'SRM', 'IPC', 'SB', 'EASA_GM', 'FAA_AC', 'DRAWING')),
    ref_code TEXT NOT NULL,
    ref_rev TEXT,
    url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    task_id UUID NOT NULL REFERENCES tasks(id),
    file_name TEXT NOT NULL,
    path TEXT NOT NULL,
    content_type TEXT,
    uploaded_by UUID NOT NULL REFERENCES users(id),
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    entity TEXT NOT NULL,
    entity_id UUID NOT NULL,
    action TEXT NOT NULL,
    by_user UUID NOT NULL REFERENCES users(id),
    at TIMESTAMPTZ DEFAULT NOW(),
    diff JSONB
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_work_orders_aircraft_msn ON work_orders(aircraft_msn);
CREATE INDEX IF NOT EXISTS idx_work_orders_tail_number ON work_orders(tail_number);
CREATE INDEX IF NOT EXISTS idx_tasks_aircraft_msn ON tasks(aircraft_msn);
CREATE INDEX IF NOT EXISTS idx_tasks_tail_number ON tasks(tail_number);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_org_id ON tasks(org_id);
CREATE INDEX IF NOT EXISTS idx_task_steps_task_id ON task_steps(task_id);
CREATE INDEX IF NOT EXISTS idx_signoffs_task_id ON signoffs(task_id);
CREATE INDEX IF NOT EXISTS idx_inspections_task_id ON inspections(task_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_org_id ON audit_log(org_id);

-- Create RPC function for aircraft search
CREATE OR REPLACE FUNCTION search_tasks_by_aircraft(msn text DEFAULT NULL, tail text DEFAULT NULL)
RETURNS TABLE (
    id UUID,
    title TEXT,
    description TEXT,
    status TEXT,
    priority TEXT,
    aircraft_msn TEXT,
    tail_number TEXT,
    requires_inspection BOOLEAN,
    rii_required BOOLEAN,
    assigned_to UUID,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.aircraft_msn,
        t.tail_number,
        t.requires_inspection,
        t.rii_required,
        t.assigned_to,
        t.created_at,
        t.updated_at
    FROM tasks t
    WHERE t.org_id = ANY(current_user_org_ids())
    AND t.status != 'CLOSED'
    AND (
        (msn IS NOT NULL AND t.aircraft_msn ILIKE '%' || msn || '%')
        OR (tail IS NOT NULL AND t.tail_number ILIKE '%' || tail || '%')
        OR (msn IS NULL AND tail IS NULL)
    )
    ORDER BY 
        CASE t.priority 
            WHEN 'CRITICAL' THEN 1 
            WHEN 'HIGH' THEN 2 
            WHEN 'MEDIUM' THEN 3 
            WHEN 'LOW' THEN 4 
        END,
        t.updated_at DESC;
END;
$$;

-- Create view for technician task inbox
CREATE OR REPLACE VIEW vw_tech_task_inbox AS
SELECT 
    t.id,
    t.title,
    t.description,
    t.status,
    t.priority,
    t.aircraft_msn,
    t.tail_number,
    t.requires_inspection,
    t.rii_required,
    t.assigned_to,
    wo.title as work_order_title,
    t.created_at,
    t.updated_at
FROM tasks t
LEFT JOIN work_orders wo ON t.work_order_id = wo.id
WHERE t.org_id = ANY(current_user_org_ids())
AND (t.assigned_to = auth.uid() OR t.assigned_to IS NULL)
AND t.status IN ('READY', 'IN_WORK', 'AWAITING_INSPECTION', 'BLOCKED');

-- RLS Policies
-- Work Orders
CREATE POLICY "Users can view work orders from their org" ON work_orders
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Planners can create work orders" ON work_orders
    FOR INSERT WITH CHECK (
        org_id = ANY(current_user_org_ids()) 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('planner', 'engineer', 'admin')
        )
    );

CREATE POLICY "Engineers can update work orders" ON work_orders
    FOR UPDATE USING (
        org_id = ANY(current_user_org_ids()) 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('engineer', 'admin')
        )
    );

-- Tasks
CREATE POLICY "Users can view tasks from their org" ON tasks
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Planners can create tasks" ON tasks
    FOR INSERT WITH CHECK (
        org_id = ANY(current_user_org_ids()) 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('planner', 'engineer', 'admin')
        )
    );

CREATE POLICY "Assigned techs can update their tasks" ON tasks
    FOR UPDATE USING (
        org_id = ANY(current_user_org_ids()) 
        AND (assigned_to = auth.uid() OR 
             EXISTS (
                 SELECT 1 FROM user_profiles 
                 WHERE user_id = auth.uid() 
                 AND role IN ('inspector', 'engineer', 'admin')
             )
        )
    );

-- Task Steps
CREATE POLICY "Users can view task steps from their org" ON task_steps
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM tasks t 
            WHERE t.id = task_steps.task_id 
            AND t.org_id = ANY(current_user_org_ids())
        )
    );

CREATE POLICY "Assigned techs can update task steps" ON task_steps
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM tasks t 
            WHERE t.id = task_steps.task_id 
            AND t.org_id = ANY(current_user_org_ids())
            AND (t.assigned_to = auth.uid() OR 
                 EXISTS (
                     SELECT 1 FROM user_profiles 
                     WHERE user_id = auth.uid() 
                     AND role IN ('inspector', 'engineer', 'admin')
                 )
            )
        )
    );

-- Signoffs
CREATE POLICY "Users can view signoffs from their org" ON signoffs
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Techs and inspectors can create signoffs" ON signoffs
    FOR INSERT WITH CHECK (
        org_id = ANY(current_user_org_ids()) 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('technician', 'inspector', 'engineer', 'admin')
        )
    );

-- Inspections
CREATE POLICY "Users can view inspections from their org" ON inspections
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Inspectors can create inspections" ON inspections
    FOR INSERT WITH CHECK (
        org_id = ANY(current_user_org_ids()) 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('inspector', 'engineer', 'admin')
        )
    );

-- Parts Used
CREATE POLICY "Users can view parts from their org" ON parts_used
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Techs can record parts usage" ON parts_used
    FOR INSERT WITH CHECK (
        org_id = ANY(current_user_org_ids()) 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('technician', 'inspector', 'engineer', 'admin')
        )
    );

-- Chemicals Used
CREATE POLICY "Users can view chemicals from their org" ON chemicals_used
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Techs can record chemical usage" ON chemicals_used
    FOR INSERT WITH CHECK (
        org_id = ANY(current_user_org_ids()) 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('technician', 'inspector', 'engineer', 'admin')
        )
    );

-- Task References
CREATE POLICY "Users can view references from their org" ON task_references
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Techs can add references" ON task_references
    FOR INSERT WITH CHECK (
        org_id = ANY(current_user_org_ids()) 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('technician', 'inspector', 'engineer', 'admin')
        )
    );

-- Attachments
CREATE POLICY "Users can view attachments from their org" ON attachments
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Techs can upload attachments" ON attachments
    FOR INSERT WITH CHECK (
        org_id = ANY(current_user_org_ids()) 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('technician', 'inspector', 'engineer', 'admin')
        )
    );

-- Audit Log (read-only for most users)
CREATE POLICY "QA and regulators can view audit log" ON audit_log
    FOR SELECT USING (
        org_id = ANY(current_user_org_ids()) 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role IN ('qa', 'regulator', 'admin')
        )
    );

-- Create audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
DECLARE
    old_data JSONB;
    new_data JSONB;
BEGIN
    IF TG_OP = 'INSERT' THEN
        new_data = to_jsonb(NEW);
        INSERT INTO audit_log (org_id, entity, entity_id, action, by_user, diff)
        VALUES (NEW.org_id, TG_TABLE_NAME, NEW.id, 'INSERT', auth.uid(), jsonb_build_object('new', new_data));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        old_data = to_jsonb(OLD);
        new_data = to_jsonb(NEW);
        INSERT INTO audit_log (org_id, entity, entity_id, action, by_user, diff)
        VALUES (NEW.org_id, TG_TABLE_NAME, NEW.id, 'UPDATE', auth.uid(), jsonb_build_object('old', old_data, 'new', new_data));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        old_data = to_jsonb(OLD);
        INSERT INTO audit_log (org_id, entity, entity_id, action, by_user, diff)
        VALUES (OLD.org_id, TG_TABLE_NAME, OLD.id, 'DELETE', auth.uid(), jsonb_build_object('old', old_data));
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create audit triggers
CREATE TRIGGER audit_tasks_trigger
    AFTER INSERT OR UPDATE OR DELETE ON tasks
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_task_steps_trigger
    AFTER INSERT OR UPDATE OR DELETE ON task_steps
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_signoffs_trigger
    AFTER INSERT OR UPDATE OR DELETE ON signoffs
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_inspections_trigger
    AFTER INSERT OR UPDATE OR DELETE ON inspections
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Create workflow trigger function
CREATE OR REPLACE FUNCTION workflow_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    -- If task step is completed and task requires inspection, move to AWAITING_INSPECTION
    IF TG_TABLE_NAME = 'task_steps' AND NEW.status = 'COMPLETED' THEN
        UPDATE tasks 
        SET status = 'AWAITING_INSPECTION'
        WHERE id = NEW.task_id 
        AND requires_inspection = true
        AND NOT EXISTS (
            SELECT 1 FROM task_steps ts 
            WHERE ts.task_id = NEW.task_id 
            AND ts.status != 'COMPLETED'
        );
    END IF;
    
    -- If signoff is added for inspection, check if task can be closed
    IF TG_TABLE_NAME = 'signoffs' AND NEW.role = 'INSP' THEN
        UPDATE tasks 
        SET status = 'CLOSED'
        WHERE id = NEW.task_id 
        AND status = 'AWAITING_INSPECTION'
        AND NOT requires_inspection 
        OR (
            requires_inspection = true 
            AND EXISTS (
                SELECT 1 FROM signoffs s 
                WHERE s.task_id = NEW.task_id 
                AND s.role = 'INSP'
            )
            AND (
                rii_required = false 
                OR (
                    rii_required = true 
                    AND EXISTS (
                        SELECT 1 FROM signoffs s2 
                        WHERE s2.task_id = NEW.task_id 
                        AND s2.role = 'RII'
                    )
                )
            )
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create workflow triggers
CREATE TRIGGER workflow_task_steps_trigger
    AFTER UPDATE ON task_steps
    FOR EACH ROW EXECUTE FUNCTION workflow_trigger_function();

CREATE TRIGGER workflow_signoffs_trigger
    AFTER INSERT ON signoffs
    FOR EACH ROW EXECUTE FUNCTION workflow_trigger_function();

-- Grant permissions
GRANT SELECT ON vw_tech_task_inbox TO authenticated;
GRANT EXECUTE ON FUNCTION search_tasks_by_aircraft TO authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;
