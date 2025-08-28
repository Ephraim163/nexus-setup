-- =====================================================
-- PURCHASE ORDERS TABLE SCHEMA
-- Mandatory entry point for all Work Orders
-- =====================================================

-- Create purchase_orders table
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

-- Create index for efficient lookups
CREATE INDEX IF NOT EXISTS idx_purchase_orders_org_id ON purchase_orders(org_id);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_po_number ON purchase_orders(po_number);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_aircraft_msn ON purchase_orders(aircraft_msn);

-- Enable Row Level Security
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view purchase orders from their organization" ON purchase_orders
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can create purchase orders in their organization" ON purchase_orders
    FOR INSERT WITH CHECK (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can update purchase orders in their organization" ON purchase_orders
    FOR UPDATE USING (org_id = ANY(current_user_org_ids()));

CREATE POLICY "Users can delete purchase orders in their organization" ON purchase_orders
    FOR DELETE USING (org_id = ANY(current_user_org_ids()));

-- Create function to generate sequential PO numbers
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

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_purchase_orders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update updated_at
CREATE TRIGGER trigger_update_purchase_orders_updated_at
    BEFORE UPDATE ON purchase_orders
    FOR EACH ROW
    EXECUTE FUNCTION update_purchase_orders_updated_at();

-- Create audit log table for PO changes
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

-- Enable RLS on audit log
ALTER TABLE po_audit_log ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for audit log
CREATE POLICY "Users can view PO audit log from their organization" ON po_audit_log
    FOR SELECT USING (org_id = ANY(current_user_org_ids()));

-- Create function to log PO changes
CREATE OR REPLACE FUNCTION log_po_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        -- Log changes for each column
        IF OLD.title != NEW.title THEN
            INSERT INTO po_audit_log (org_id, po_id, action, field_name, old_value, new_value, changed_by)
            VALUES (NEW.org_id, NEW.id, 'UPDATE', 'title', OLD.title, NEW.title, NEW.updated_by);
        END IF;
        
        IF OLD.status != NEW.status THEN
            INSERT INTO po_audit_log (org_id, po_id, action, field_name, old_value, new_value, changed_by)
            VALUES (NEW.org_id, NEW.id, 'UPDATE', 'status', OLD.status, NEW.status, NEW.updated_by);
        END IF;
        
        -- Add more field comparisons as needed
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO po_audit_log (org_id, po_id, action, field_name, new_value, changed_by)
        VALUES (NEW.org_id, NEW.id, 'INSERT', 'created', 'PO created', NEW.requested_by);
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO po_audit_log (org_id, po_id, action, field_name, old_value, changed_by)
        VALUES (OLD.org_id, OLD.id, 'DELETE', 'deleted', 'PO deleted', OLD.updated_by);
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger for audit logging
CREATE TRIGGER trigger_log_po_changes
    AFTER INSERT OR UPDATE OR DELETE ON purchase_orders
    FOR EACH ROW
    EXECUTE FUNCTION log_po_changes();