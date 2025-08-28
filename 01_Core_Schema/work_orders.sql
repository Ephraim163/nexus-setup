-- =====================================================
-- WORK ORDERS TABLE SCHEMA (UPDATED)
-- Must be linked to a Purchase Order
-- =====================================================

-- Drop existing work_orders table if it exists and recreate with PO requirement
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

-- Create indexes for efficient lookups
CREATE INDEX IF NOT EXISTS idx_work_orders_org_id ON work_orders(org_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_related_po_id ON work_orders(related_po_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_wo_number ON work_orders(wo_number);
CREATE INDEX IF NOT EXISTS idx_work_orders_status ON work_orders(status);
CREATE INDEX IF NOT EXISTS idx_work_orders_aircraft_msn ON work_orders(aircraft_msn);

-- Enable Row Level Security
ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view work orders from their organization" ON work_orders
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can create work orders in their organization" ON work_orders
    FOR INSERT WITH CHECK (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can update work orders in their organization" ON work_orders
    FOR UPDATE USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can delete work orders in their organization" ON work_orders
    FOR DELETE USING (org_id = ANY(current_user_org_ids()));

-- Create function to generate WO numbers linked to PO
CREATE OR REPLACE FUNCTION generate_wo_number()
RETURNS TRIGGER AS $$
DECLARE
    po_number TEXT;
    wo_suffix TEXT;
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

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_work_orders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update updated_at
CREATE TRIGGER trigger_update_work_orders_updated_at
    BEFORE UPDATE ON work_orders
    FOR EACH ROW
    EXECUTE FUNCTION update_work_orders_updated_at();

-- Create function to automatically create WO when PO is approved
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

-- Create audit log table for WO changes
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

-- Enable RLS on audit log
ALTER TABLE wo_audit_log ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for audit log
CREATE POLICY "Users can view WO audit log from their organization" ON wo_audit_log
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

-- Create function to log WO changes
CREATE OR REPLACE FUNCTION log_wo_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        -- Log changes for each column
        IF OLD.title != NEW.title THEN
            INSERT INTO wo_audit_log (org_id, wo_id, po_id, action, field_name, old_value, new_value, changed_by)
            VALUES (NEW.org_id, NEW.id, NEW.related_po_id, 'UPDATE', 'title', OLD.title, NEW.title, NEW.updated_by);
        END IF;
        
        IF OLD.status != NEW.status THEN
            INSERT INTO wo_audit_log (org_id, wo_id, po_id, action, field_name, old_value, new_value, changed_by)
            VALUES (NEW.org_id, NEW.id, NEW.related_po_id, 'UPDATE', 'status', OLD.status, NEW.status, NEW.updated_by);
        END IF;
        
        -- Add more field comparisons as needed
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO wo_audit_log (org_id, wo_id, po_id, action, field_name, new_value, changed_by)
        VALUES (NEW.org_id, NEW.id, NEW.related_po_id, 'INSERT', 'created', 'WO created', NEW.created_by);
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO wo_audit_log (org_id, wo_id, po_id, action, field_name, old_value, changed_by)
        VALUES (OLD.org_id, OLD.id, OLD.related_po_id, 'DELETE', 'deleted', 'WO deleted', OLD.updated_by);
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger for audit logging
CREATE TRIGGER trigger_log_wo_changes
    AFTER INSERT OR UPDATE OR DELETE ON work_orders
    FOR EACH ROW
    EXECUTE FUNCTION log_wo_changes();