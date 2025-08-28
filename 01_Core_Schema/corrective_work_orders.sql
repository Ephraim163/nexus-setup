-- =====================================================
-- CORRECTIVE WORK ORDERS TABLE SCHEMA
-- Must be linked to a Work Order (which is linked to a PO)
-- =====================================================

-- Create corrective_work_orders table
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

-- Create indexes for efficient lookups
CREATE INDEX IF NOT EXISTS idx_corrective_work_orders_org_id ON corrective_work_orders(org_id);
CREATE INDEX IF NOT EXISTS idx_corrective_work_orders_related_wo_id ON corrective_work_orders(related_wo_id);
CREATE INDEX IF NOT EXISTS idx_corrective_work_orders_cwo_number ON corrective_work_orders(cwo_number);
CREATE INDEX IF NOT EXISTS idx_corrective_work_orders_status ON corrective_work_orders(status);
CREATE INDEX IF NOT EXISTS idx_corrective_work_orders_aircraft_msn ON corrective_work_orders(aircraft_msn);

-- Enable Row Level Security
ALTER TABLE corrective_work_orders ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view corrective work orders from their organization" ON corrective_work_orders
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can create corrective work orders in their organization" ON corrective_work_orders
    FOR INSERT WITH CHECK (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can update corrective work orders in their organization" ON corrective_work_orders
    FOR UPDATE USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can delete corrective work orders in their organization" ON corrective_work_orders
    FOR DELETE USING (org_id = ANY(current_user_org_ids()));

-- Create function to generate CWO numbers linked to WO and PO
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

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_corrective_work_orders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update updated_at
CREATE TRIGGER trigger_update_corrective_work_orders_updated_at
    BEFORE UPDATE ON corrective_work_orders
    FOR EACH ROW
    EXECUTE FUNCTION update_corrective_work_orders_updated_at();

-- Create audit log table for CWO changes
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

-- Enable RLS on audit log
ALTER TABLE cwo_audit_log ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for audit log
CREATE POLICY "Users can view CWO audit log from their organization" ON cwo_audit_log
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

-- Create function to log CWO changes
CREATE OR REPLACE FUNCTION log_cwo_changes()
RETURNS TRIGGER AS $$
DECLARE
    wo_po_id UUID;
BEGIN
    -- Get the PO ID from the linked WO
    SELECT related_po_id INTO wo_po_id
    FROM work_orders
    WHERE id = NEW.related_wo_id;
    
    IF TG_OP = 'UPDATE' THEN
        -- Log changes for each column
        IF OLD.title != NEW.title THEN
            INSERT INTO cwo_audit_log (org_id, cwo_id, wo_id, po_id, action, field_name, old_value, new_value, changed_by)
            VALUES (NEW.org_id, NEW.id, NEW.related_wo_id, wo_po_id, 'UPDATE', 'title', OLD.title, NEW.title, NEW.updated_by);
        END IF;
        
        IF OLD.status != NEW.status THEN
            INSERT INTO cwo_audit_log (org_id, cwo_id, wo_id, po_id, action, field_name, old_value, new_value, changed_by)
            VALUES (NEW.org_id, NEW.id, NEW.related_wo_id, wo_po_id, 'UPDATE', 'status', OLD.status, NEW.status, NEW.updated_by);
        END IF;
        
        -- Add more field comparisons as needed
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO cwo_audit_log (org_id, cwo_id, wo_id, po_id, action, field_name, new_value, changed_by)
        VALUES (NEW.org_id, NEW.id, NEW.related_wo_id, wo_po_id, 'INSERT', 'created', 'CWO created', NEW.created_by);
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO cwo_audit_log (org_id, cwo_id, wo_id, po_id, action, field_name, old_value, changed_by)
        VALUES (OLD.org_id, OLD.id, OLD.related_wo_id, wo_po_id, 'DELETE', 'deleted', 'CWO deleted', OLD.updated_by);
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger for audit logging
CREATE TRIGGER trigger_log_cwo_changes
    AFTER INSERT OR UPDATE OR DELETE ON corrective_work_orders
    FOR EACH ROW
    EXECUTE FUNCTION log_cwo_changes();