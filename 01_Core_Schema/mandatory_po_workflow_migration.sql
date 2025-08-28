-- =====================================================
-- MANDATORY PURCHASE ORDER WORKFLOW MIGRATION
-- This script implements the complete PO → WO → CWO workflow
-- =====================================================

-- Start transaction
BEGIN;

-- Step 1: Create Purchase Orders table
-- =====================================
CREATE TABLE IF NOT EXISTS purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    po_number TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    
    -- Aircraft information
    aircraft_msn TEXT,
    tail_number TEXT,
    
    -- Financial information
    estimated_cost DECIMAL(12,2),
    approved_budget DECIMAL(12,2),
    actual_cost DECIMAL(12,2),
    currency TEXT DEFAULT 'USD',
    
    -- Dates
    requested_date DATE NOT NULL DEFAULT CURRENT_DATE,
    required_by_date DATE,
    approved_date DATE,
    completed_date DATE,
    
    -- Approval workflow
    requested_by UUID NOT NULL REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    planner_id UUID NOT NULL REFERENCES users(id),
    
    -- Compliance tracking
    compliance_notes TEXT,
    regulatory_requirements TEXT[],
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for purchase_orders
CREATE INDEX IF NOT EXISTS idx_purchase_orders_org_id ON purchase_orders(org_id);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_po_number ON purchase_orders(po_number);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_aircraft_msn ON purchase_orders(aircraft_msn);

-- Enable RLS on purchase_orders
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for purchase_orders
CREATE POLICY "Users can view purchase orders from their organization" ON purchase_orders
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can create purchase orders in their organization" ON purchase_orders
    FOR INSERT WITH CHECK (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can update purchase orders in their organization" ON purchase_orders
    FOR UPDATE USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can delete purchase orders in their organization" ON purchase_orders
    FOR DELETE USING (org_id = ANY(current_user_org_ids()));

-- Step 2: Create PO auto-numbering function
-- =========================================
CREATE OR REPLACE FUNCTION generate_po_number()
RETURNS TRIGGER AS $$
DECLARE
    next_number INTEGER;
    year_text TEXT;
BEGIN
    -- Get current year
    year_text := EXTRACT(YEAR FROM CURRENT_DATE)::TEXT;
    
    -- Find the next available number for this year
    SELECT COALESCE(MAX(CAST(SUBSTRING(po_number FROM 8) AS INTEGER)), 0) + 1
    INTO next_number
    FROM purchase_orders
    WHERE po_number LIKE 'PO-' || year_text || '-%';
    
    -- Set the PO number
    NEW.po_number := 'PO-' || year_text || '-' || LPAD(next_number::TEXT, 5, '0');
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate PO numbers
CREATE TRIGGER trigger_generate_po_number
    BEFORE INSERT ON purchase_orders
    FOR EACH ROW
    WHEN (NEW.po_number IS NULL OR NEW.po_number = '')
    EXECUTE FUNCTION generate_po_number();

-- Step 3: Update Work Orders table to require PO
-- ===============================================
-- First, backup existing work_orders data if table exists
CREATE TABLE IF NOT EXISTS work_orders_backup AS 
SELECT * FROM work_orders WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'work_orders');

-- Drop existing work_orders table and recreate with PO requirement
DROP TABLE IF EXISTS work_orders CASCADE;

-- Create updated work_orders table with mandatory PO reference
CREATE TABLE work_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    
    -- MANDATORY: Link to Purchase Order
    related_po_id UUID NOT NULL REFERENCES purchase_orders(id),
    
    -- Work Order number (linked to PO number)
    wo_number TEXT UNIQUE NOT NULL,
    
    -- Basic information
    title TEXT NOT NULL,
    description TEXT,
    scope TEXT,
    
    -- Status and priority
    status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'ENG_PREP', 'READY_FOR_TECH', 'IN_WORK', 'AWAITING_INSPECTION', 'CLOSED')),
    priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    
    -- Aircraft information (inherited from PO)
    aircraft_msn TEXT,
    tail_number TEXT,
    
    -- Work details
    estimated_hours INTEGER,
    actual_hours INTEGER,
    scheduled_start_date TIMESTAMPTZ,
    scheduled_end_date TIMESTAMPTZ,
    
    -- Personnel
    created_by UUID NOT NULL REFERENCES users(id),
    assigned_engineer UUID REFERENCES users(id),
    
    -- Compliance
    compliance_notes TEXT,
    regulatory_references TEXT[],
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for work_orders
CREATE INDEX IF NOT EXISTS idx_work_orders_org_id ON work_orders(org_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_related_po_id ON work_orders(related_po_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_wo_number ON work_orders(wo_number);
CREATE INDEX IF NOT EXISTS idx_work_orders_status ON work_orders(status);
CREATE INDEX IF NOT EXISTS idx_work_orders_aircraft_msn ON work_orders(aircraft_msn);

-- Enable RLS on work_orders
ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for work_orders
CREATE POLICY "Users can view work orders from their organization" ON work_orders
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can create work orders in their organization" ON work_orders
    FOR INSERT WITH CHECK (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can update work orders in their organization" ON work_orders
    FOR UPDATE USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can delete work orders in their organization" ON work_orders
    FOR DELETE USING (org_id = ANY(current_user_org_ids()));

-- Step 4: Create WO auto-numbering function linked to PO
-- =====================================================
CREATE OR REPLACE FUNCTION generate_wo_number()
RETURNS TRIGGER AS $$
DECLARE
    po_number TEXT;
    next_number INTEGER;
    year_text TEXT;
BEGIN
    -- Get the PO number this WO is linked to
    SELECT po_number INTO po_number
    FROM purchase_orders
    WHERE id = NEW.related_po_id;
    
    IF po_number IS NULL THEN
        RAISE EXCEPTION 'Cannot create Work Order: Purchase Order not found';
    END IF;
    
    -- Extract year and number from PO (e.g., PO-2025-00001 -> 2025, 00001)
    year_text := SUBSTRING(po_number FROM 4 FOR 4);
    
    -- Find the next available WO number for this PO
    SELECT COALESCE(MAX(CAST(SUBSTRING(wo_number FROM 9) AS INTEGER)), 0) + 1
    INTO next_number
    FROM work_orders
    WHERE wo_number LIKE 'WO-' || year_text || '-' || SUBSTRING(po_number FROM 9) || '-%';
    
    -- Set the WO number: WO-2025-00001-001 (linked to PO-2025-00001)
    NEW.wo_number := 'WO-' || year_text || '-' || SUBSTRING(po_number FROM 9) || '-' || LPAD(next_number::TEXT, 3, '0');
    
    -- Inherit aircraft information from PO if not specified
    IF NEW.aircraft_msn IS NULL THEN
        SELECT aircraft_msn INTO NEW.aircraft_msn
        FROM purchase_orders
        WHERE id = NEW.related_po_id;
    END IF;
    
    IF NEW.tail_number IS NULL THEN
        SELECT tail_number INTO NEW.tail_number
        FROM purchase_orders
        WHERE id = NEW.related_po_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate WO numbers
CREATE TRIGGER trigger_generate_wo_number
    BEFORE INSERT ON work_orders
    FOR EACH ROW
    WHEN (NEW.wo_number IS NULL OR NEW.wo_number = '')
    EXECUTE FUNCTION generate_wo_number();

-- Step 5: Create Corrective Work Orders table
-- ===========================================
CREATE TABLE IF NOT EXISTS corrective_work_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    
    -- MANDATORY: Link to Work Order (which links to PO)
    related_wo_id UUID NOT NULL REFERENCES work_orders(id),
    
    -- CWO number (linked to WO and PO)
    cwo_number TEXT UNIQUE NOT NULL,
    
    -- Basic information
    title TEXT NOT NULL,
    description TEXT,
    root_cause TEXT,
    
    -- Status and priority
    status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'IN_PROGRESS', 'AWAITING_PARTS', 'AWAITING_INSPECTION', 'COMPLETED', 'CANCELLED')),
    priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    
    -- Aircraft information (inherited from WO/PO)
    aircraft_msn TEXT,
    tail_number TEXT,
    
    -- Work details
    estimated_hours INTEGER,
    actual_hours INTEGER,
    discovered_date DATE NOT NULL DEFAULT CURRENT_DATE,
    required_completion_date DATE,
    actual_completion_date DATE,
    
    -- Personnel
    created_by UUID NOT NULL REFERENCES users(id),
    assigned_technician UUID REFERENCES users(id),
    inspector_id UUID REFERENCES users(id),
    
    -- Compliance and safety
    safety_implications TEXT,
    compliance_notes TEXT,
    regulatory_references TEXT[],
    requires_rii BOOLEAN DEFAULT false,
    
    -- Related findings
    inspection_findings TEXT,
    non_conformity_reports TEXT[],
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for corrective_work_orders
CREATE INDEX IF NOT EXISTS idx_corrective_work_orders_org_id ON corrective_work_orders(org_id);
CREATE INDEX IF NOT EXISTS idx_corrective_work_orders_related_wo_id ON corrective_work_orders(related_wo_id);
CREATE INDEX IF NOT EXISTS idx_corrective_work_orders_cwo_number ON corrective_work_orders(cwo_number);
CREATE INDEX IF NOT EXISTS idx_corrective_work_orders_status ON corrective_work_orders(status);
CREATE INDEX IF NOT EXISTS idx_corrective_work_orders_aircraft_msn ON corrective_work_orders(aircraft_msn);

-- Enable RLS on corrective_work_orders
ALTER TABLE corrective_work_orders ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for corrective_work_orders
CREATE POLICY "Users can view corrective work orders from their organization" ON corrective_work_orders
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can create corrective work orders in their organization" ON corrective_work_orders
    FOR INSERT WITH CHECK (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can update corrective work orders in their organization" ON corrective_work_orders
    FOR UPDATE USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can delete corrective work orders in their organization" ON corrective_work_orders
    FOR DELETE USING (org_id = ANY(current_user_org_ids()));

-- Step 6: Create CWO auto-numbering function
-- =========================================
CREATE OR REPLACE FUNCTION generate_cwo_number()
RETURNS TRIGGER AS $$
DECLARE
    wo_number TEXT;
    po_number TEXT;
    next_number INTEGER;
    year_text TEXT;
    po_suffix TEXT;
BEGIN
    -- Get the WO number this CWO is linked to
    SELECT wo_number INTO wo_number
    FROM work_orders
    WHERE id = NEW.related_wo_id;
    
    IF wo_number IS NULL THEN
        RAISE EXCEPTION 'Cannot create Corrective Work Order: Work Order not found';
    END IF;
    
    -- Get the PO number from the linked WO
    SELECT po.po_number INTO po_number
    FROM purchase_orders po
    JOIN work_orders wo ON wo.related_po_id = po.id
    WHERE wo.id = NEW.related_wo_id;
    
    IF po_number IS NULL THEN
        RAISE EXCEPTION 'Cannot create Corrective Work Order: Purchase Order not found';
    END IF;
    
    -- Extract year and PO number from PO (e.g., PO-2025-00001 -> 2025, 00001)
    year_text := SUBSTRING(po_number FROM 4 FOR 4);
    po_suffix := SUBSTRING(po_number FROM 9);
    
    -- Find the next available CWO number for this WO
    SELECT COALESCE(MAX(CAST(SUBSTRING(cwo_number FROM 15) AS INTEGER)), 0) + 1
    INTO next_number
    FROM corrective_work_orders
    WHERE cwo_number LIKE 'CWO-' || year_text || '-' || po_suffix || '-%';
    
    -- Set the CWO number: CWO-2025-00001-001-001 (linked to WO-2025-00001-001 and PO-2025-00001)
    NEW.cwo_number := 'CWO-' || year_text || '-' || po_suffix || '-' || LPAD(next_number::TEXT, 3, '0');
    
    -- Inherit aircraft information from WO if not specified
    IF NEW.aircraft_msn IS NULL THEN
        SELECT aircraft_msn INTO NEW.aircraft_msn
        FROM work_orders
        WHERE id = NEW.related_wo_id;
    END IF;
    
    IF NEW.tail_number IS NULL THEN
        SELECT tail_number INTO NEW.tail_number
        FROM work_orders
        WHERE id = NEW.related_wo_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate CWO numbers
CREATE TRIGGER trigger_generate_cwo_number
    BEFORE INSERT ON corrective_work_orders
    FOR EACH ROW
    WHEN (NEW.cwo_number IS NULL OR NEW.cwo_number = '')
    EXECUTE FUNCTION generate_cwo_number();

-- Step 7: Create auto-WO creation function when PO is approved
-- ===========================================================
CREATE OR REPLACE FUNCTION auto_create_wo_on_po_approval()
RETURNS TRIGGER AS $$
BEGIN
    -- When PO status changes to APPROVED, automatically create a draft WO
    IF NEW.status = 'APPROVED' AND OLD.status != 'APPROVED' THEN
        INSERT INTO work_orders (
            org_id,
            related_po_id,
            title,
            description,
            aircraft_msn,
            tail_number,
            created_by,
            status
        ) VALUES (
            NEW.org_id,
            NEW.id,
            'Work Order for ' || NEW.title,
            NEW.description,
            NEW.aircraft_msn,
            NEW.tail_number,
            NEW.planner_id,
            'DRAFT'
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-create WO on PO approval
CREATE TRIGGER trigger_auto_create_wo_on_po_approval
    AFTER UPDATE ON purchase_orders
    FOR EACH ROW
    EXECUTE FUNCTION auto_create_wo_on_po_approval();

-- Step 8: Create audit logging tables and functions
-- =================================================
-- PO Audit Log
CREATE TABLE IF NOT EXISTS po_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    po_id UUID NOT NULL REFERENCES purchase_orders(id),
    action TEXT NOT NULL,
    field_name TEXT,
    old_value TEXT,
    new_value TEXT,
    changed_by UUID NOT NULL REFERENCES users(id),
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- WO Audit Log
CREATE TABLE IF NOT EXISTS wo_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    wo_id UUID NOT NULL REFERENCES work_orders(id),
    po_id UUID NOT NULL REFERENCES purchase_orders(id),
    action TEXT NOT NULL,
    field_name TEXT,
    old_value TEXT,
    new_value TEXT,
    changed_by UUID NOT NULL REFERENCES users(id),
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- CWO Audit Log
CREATE TABLE IF NOT EXISTS cwo_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES orgs(id),
    cwo_id UUID NOT NULL REFERENCES corrective_work_orders(id),
    wo_id UUID NOT NULL REFERENCES work_orders(id),
    po_id UUID NOT NULL REFERENCES purchase_orders(id),
    action TEXT NOT NULL,
    field_name TEXT,
    old_value TEXT,
    new_value TEXT,
    changed_by UUID NOT NULL REFERENCES users(id),
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all audit log tables
ALTER TABLE po_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE wo_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE cwo_audit_log ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for audit logs
CREATE POLICY "Users can view PO audit log from their organization" ON po_audit_log
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can view WO audit log from their organization" ON wo_audit_log
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can view CWO audit log from their organization" ON cwo_audit_log
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

-- Step 9: Create compliance view for regulators
-- =============================================
CREATE OR REPLACE VIEW po_wo_cwo_compliance_view AS
SELECT 
    po.id as po_id,
    po.po_number,
    po.title as po_title,
    po.status as po_status,
    po.aircraft_msn,
    po.tail_number,
    po.created_at as po_created_at,
    po.approved_at,
    
    wo.id as wo_id,
    wo.wo_number,
    wo.title as wo_title,
    wo.status as wo_status,
    wo.created_at as wo_created_at,
    
    cwo.id as cwo_id,
    cwo.cwo_number,
    cwo.title as cwo_title,
    cwo.status as cwo_status,
    cwo.created_at as cwo_created_at,
    
    po.org_id,
    po.compliance_notes,
    po.regulatory_requirements
    
FROM purchase_orders po
LEFT JOIN work_orders wo ON wo.related_po_id = po.id
LEFT JOIN corrective_work_orders cwo ON cwo.related_wo_id = wo.id
WHERE po.org_id = ANY(current_user_org_ids())
ORDER BY po.created_at DESC, wo.created_at DESC, cwo.created_at DESC;

-- Grant access to compliance view
GRANT SELECT ON po_wo_cwo_compliance_view TO authenticated;

-- Step 10: Create utility functions
-- =================================
-- Function to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers to all tables
CREATE TRIGGER trigger_update_purchase_orders_updated_at
    BEFORE UPDATE ON purchase_orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_work_orders_updated_at
    BEFORE UPDATE ON work_orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_corrective_work_orders_updated_at
    BEFORE UPDATE ON corrective_work_orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Step 11: Insert sample data for testing
-- =======================================
-- Insert a sample Purchase Order
INSERT INTO purchase_orders (
    org_id,
    title,
    description,
    priority,
    aircraft_msn,
    tail_number,
    estimated_cost,
    requested_by,
    planner_id,
    status
) VALUES (
    'demo-org-001', -- Replace with actual org ID
    'A320 Landing Gear Inspection',
    'Complete landing gear inspection per AMM 32-40-00',
    'HIGH',
    '12345',
    'A6-ABC',
    5000.00,
    'demo-user-001', -- Replace with actual user ID
    'demo-user-001', -- Replace with actual user ID
    'APPROVED'
) ON CONFLICT DO NOTHING;

-- Step 12: Verification queries
-- =============================
-- Verify tables were created
SELECT 
    'Tables Created' as status,
    COUNT(*) as count
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('purchase_orders', 'work_orders', 'corrective_work_orders');

-- Verify triggers were created
SELECT 
    'Triggers Created' as status,
    COUNT(*) as count
FROM information_schema.triggers 
WHERE trigger_schema = 'public' 
AND trigger_name LIKE '%po%' OR trigger_name LIKE '%wo%' OR trigger_name LIKE '%cwo%';

-- Verify RLS policies
SELECT 
    'RLS Policies' as status,
    COUNT(*) as count
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN ('purchase_orders', 'work_orders', 'corrective_work_orders');

-- Commit transaction
COMMIT;

-- Final status
SELECT 'MANDATORY PO WORKFLOW MIGRATION COMPLETED SUCCESSFULLY' as status;