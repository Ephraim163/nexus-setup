-- =====================================================
-- NEXUS AVIATION COMPLIANCE PLATFORM
-- Initial Database Schema
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- CORE ORGANIZATION & USER MANAGEMENT
-- =====================================================

-- Organizations (MROs, Airlines, Regulators)
CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('mro', 'airline', 'regulator', 'supplier', 'manufacturer')),
    registration_number VARCHAR(100) UNIQUE,
    country VARCHAR(100),
    regulatory_authorities TEXT[], -- Array of authorities they work with
    compliance_rating DECIMAL(3,2) DEFAULT 0.00,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'inactive')),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users with role-based access control
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'manager', 'technician', 'inspector', 'auditor', 'viewer')),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    employee_id VARCHAR(100),
    certifications TEXT[], -- Array of certifications
    training_expiry DATE,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User sessions and authentication
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- REGULATORY COMPLIANCE FRAMEWORK
-- =====================================================

-- Regulatory authorities (EASA, FAA, GCAA, etc.)
CREATE TABLE IF NOT EXISTS regulatory_authorities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(10) UNIQUE NOT NULL, -- EASA, FAA, GCAA
    name VARCHAR(255) NOT NULL,
    country VARCHAR(100),
    website VARCHAR(255),
    contact_info JSONB,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Compliance requirements and standards
CREATE TABLE IF NOT EXISTS compliance_requirements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    authority_id UUID REFERENCES regulatory_authorities(id),
    requirement_code VARCHAR(100) NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    category VARCHAR(100), -- safety, quality, environmental, etc.
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    effective_date DATE,
    expiry_date DATE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Organization compliance status
CREATE TABLE IF NOT EXISTS organization_compliance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    requirement_id UUID REFERENCES compliance_requirements(id),
    compliance_status VARCHAR(20) DEFAULT 'pending' CHECK (compliance_status IN ('compliant', 'non_compliant', 'pending', 'under_review')),
    evidence_documentation TEXT[],
    last_assessment_date DATE,
    next_assessment_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- AIRCRAFT & EQUIPMENT MANAGEMENT
-- =====================================================

-- Aircraft registry
CREATE TABLE IF NOT EXISTS aircraft (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    registration VARCHAR(20) UNIQUE NOT NULL, -- Aircraft registration number
    type VARCHAR(100) NOT NULL, -- Aircraft type/model
    manufacturer VARCHAR(100),
    serial_number VARCHAR(100),
    year_manufactured INTEGER,
    total_flight_hours INTEGER DEFAULT 0,
    total_cycles INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'grounded', 'retired')),
    last_inspection_date DATE,
    next_inspection_date DATE,
    airworthiness_status VARCHAR(20) DEFAULT 'airworthy',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Aircraft maintenance history
CREATE TABLE IF NOT EXISTS aircraft_maintenance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    aircraft_id UUID REFERENCES aircraft(id) ON DELETE CASCADE,
    maintenance_type VARCHAR(50) NOT NULL CHECK (maintenance_type IN ('scheduled', 'unscheduled', 'inspection', 'modification')),
    description TEXT NOT NULL,
    performed_by UUID REFERENCES users(id),
    start_date TIMESTAMP WITH TIME ZONE,
    completion_date TIMESTAMP WITH TIME ZONE,
    flight_hours_before INTEGER,
    cycles_before INTEGER,
    status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('planned', 'in_progress', 'completed', 'cancelled')),
    compliance_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- WORK ORDERS & MAINTENANCE
-- =====================================================

-- Work orders
CREATE TABLE IF NOT EXISTS work_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    aircraft_id UUID REFERENCES aircraft(id),
    work_order_number VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'on_hold', 'completed', 'cancelled')),
    assigned_to UUID REFERENCES users(id),
    requested_by UUID REFERENCES users(id),
    due_date DATE,
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    compliance_required BOOLEAN DEFAULT false,
    regulatory_references TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Work order tasks
CREATE TABLE IF NOT EXISTS work_order_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    work_order_id UUID REFERENCES work_orders(id) ON DELETE CASCADE,
    task_number INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
    assigned_to UUID REFERENCES users(id),
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    start_time TIMESTAMP WITH TIME ZONE,
    completion_time TIMESTAMP WITH TIME ZONE,
    compliance_checklist TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PARTS & INVENTORY MANAGEMENT
-- =====================================================

-- Parts catalog
CREATE TABLE IF NOT EXISTS parts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    part_number VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    manufacturer VARCHAR(100),
    part_type VARCHAR(50), -- consumable, rotable, expendable
    unit_cost DECIMAL(10,2),
    min_stock_level INTEGER DEFAULT 0,
    current_stock INTEGER DEFAULT 0,
    location VARCHAR(100),
    shelf_life_months INTEGER,
    certification_required BOOLEAN DEFAULT false,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Parts compliance and certification
CREATE TABLE IF NOT EXISTS parts_compliance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    part_id UUID REFERENCES parts(id) ON DELETE CASCADE,
    certification_type VARCHAR(100), -- EASA Form 1, FAA 8130, etc.
    certification_number VARCHAR(100),
    issued_by VARCHAR(100),
    issue_date DATE,
    expiry_date DATE,
    status VARCHAR(20) DEFAULT 'valid' CHECK (status IN ('valid', 'expired', 'suspended')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INSPECTIONS & AUDITS
-- =====================================================

-- Inspection records
CREATE TABLE IF NOT EXISTS inspections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    aircraft_id UUID REFERENCES aircraft(id),
    inspection_type VARCHAR(50) NOT NULL CHECK (inspection_type IN ('preflight', 'postflight', 'daily', 'weekly', 'monthly', 'annual')),
    inspector_id UUID REFERENCES users(id),
    inspection_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'failed')),
    findings TEXT[],
    compliance_status VARCHAR(20) DEFAULT 'compliant' CHECK (compliance_status IN ('compliant', 'non_compliant', 'conditional')),
    corrective_actions TEXT[],
    next_inspection_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit records
CREATE TABLE IF NOT EXISTS audits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    audit_type VARCHAR(50) NOT NULL CHECK (audit_type IN ('internal', 'external', 'regulatory', 'supplier')),
    auditor_id UUID REFERENCES users(id),
    audit_date DATE NOT NULL,
    scope TEXT,
    findings TEXT[],
    compliance_score DECIMAL(3,2),
    status VARCHAR(20) DEFAULT 'planned' CHECK (status IN ('planned', 'in_progress', 'completed', 'follow_up')),
    follow_up_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TRAINING & COMPETENCY
-- =====================================================

-- Training programs
CREATE TABLE IF NOT EXISTS training_programs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    program_name VARCHAR(255) NOT NULL,
    description TEXT,
    duration_hours INTEGER,
    certification_required BOOLEAN DEFAULT false,
    regulatory_authority VARCHAR(100),
    validity_months INTEGER,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User training records
CREATE TABLE IF NOT EXISTS user_training (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    program_id UUID REFERENCES training_programs(id),
    completion_date DATE,
    expiry_date DATE,
    certification_number VARCHAR(100),
    status VARCHAR(20) DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'in_progress', 'completed', 'expired')),
    score DECIMAL(5,2),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- DOCUMENT MANAGEMENT
-- =====================================================

-- Document categories
CREATE TABLE IF NOT EXISTS document_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    parent_category_id UUID REFERENCES document_categories(id),
    compliance_required BOOLEAN DEFAULT false,
    retention_period_months INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Documents
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    category_id UUID REFERENCES document_categories(id),
    title VARCHAR(255) NOT NULL,
    document_type VARCHAR(50), -- manual, procedure, checklist, form
    version VARCHAR(20),
    file_path VARCHAR(500),
    file_size BIGINT,
    mime_type VARCHAR(100),
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'approved', 'obsolete')),
    approved_by UUID REFERENCES users(id),
    approval_date DATE,
    effective_date DATE,
    expiry_date DATE,
    tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- COMPLIANCE MONITORING & REPORTING
-- =====================================================

-- Compliance events and alerts
CREATE TABLE IF NOT EXISTS compliance_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('violation', 'near_miss', 'incident', 'finding', 'corrective_action')),
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    affected_areas TEXT[],
    regulatory_authorities TEXT[],
    reported_by UUID REFERENCES users(id),
    assigned_to UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed')),
    due_date DATE,
    resolution_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Compliance metrics and KPIs
CREATE TABLE IF NOT EXISTS compliance_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(10,4),
    metric_unit VARCHAR(50),
    measurement_date DATE NOT NULL,
    target_value DECIMAL(10,4),
    threshold_min DECIMAL(10,4),
    threshold_max DECIMAL(10,4),
    status VARCHAR(20) DEFAULT 'normal' CHECK (status IN ('normal', 'warning', 'critical')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- AUDIT TRAIL & LOGGING
-- =====================================================

-- Audit trail for all changes
CREATE TABLE IF NOT EXISTS audit_trail (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    action VARCHAR(20) NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
    user_id UUID REFERENCES users(id),
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- System logs
CREATE TABLE IF NOT EXISTS system_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    level VARCHAR(20) NOT NULL CHECK (level IN ('DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL')),
    message TEXT NOT NULL,
    context JSONB,
    user_id UUID REFERENCES users(id),
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Organization indexes
CREATE INDEX idx_organizations_type ON organizations(type);
CREATE INDEX idx_organizations_status ON organizations(status);
CREATE INDEX idx_organizations_country ON organizations(country);

-- User indexes (commented out due to existing table structure)
-- CREATE INDEX IF NOT EXISTS idx_users_organization ON users(organization_id);
-- CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
-- CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
-- CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- Aircraft indexes (commented out due to existing table structure)
-- CREATE INDEX IF NOT EXISTS idx_aircraft_organization ON aircraft(organization_id);
-- CREATE INDEX IF NOT EXISTS idx_aircraft_registration ON aircraft(registration);
-- CREATE INDEX IF NOT EXISTS idx_aircraft_status ON aircraft(status);
-- CREATE INDEX IF NOT EXISTS idx_aircraft_next_inspection ON aircraft(next_inspection_date);

-- Work order indexes (commented out due to existing table structure)
-- CREATE INDEX IF NOT EXISTS idx_work_orders_organization ON work_orders(organization_id);
-- CREATE INDEX IF NOT EXISTS idx_work_orders_aircraft ON work_orders(aircraft_id);
-- CREATE INDEX IF NOT EXISTS idx_work_orders_status ON work_orders(status);
-- CREATE INDEX IF NOT EXISTS idx_work_orders_due_date ON work_orders(due_date);
-- CREATE INDEX IF NOT EXISTS idx_work_orders_assigned_to ON work_orders(assigned_to);

-- Parts indexes (commented out due to existing table structure)
-- CREATE INDEX IF NOT EXISTS idx_parts_organization ON parts(organization_id);
-- CREATE INDEX IF NOT EXISTS idx_parts_part_number ON parts(part_number);
-- CREATE INDEX IF NOT EXISTS idx_parts_type ON parts(part_type);
-- CREATE INDEX IF NOT EXISTS idx_parts_status ON parts(status);

-- Compliance indexes (commented out due to existing table structure)
-- CREATE INDEX IF NOT EXISTS idx_compliance_events_organization ON compliance_events(organization_id);
-- CREATE INDEX IF NOT EXISTS idx_compliance_events_severity ON compliance_events(severity);
-- CREATE INDEX IF NOT EXISTS idx_compliance_events_status ON compliance_events(status);
-- CREATE INDEX IF NOT EXISTS idx_compliance_events_due_date ON compliance_events(due_date);

-- Audit trail indexes (commented out due to existing table structure)
-- CREATE INDEX IF NOT EXISTS idx_audit_trail_table_record ON audit_trail(table_name, record_id);
-- CREATE INDEX IF NOT EXISTS idx_audit_trail_user ON audit_trail(user_id);
-- CREATE INDEX IF NOT EXISTS idx_audit_trail_timestamp ON audit_trail(timestamp);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE aircraft ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_events ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies (commented out due to existing table structure)
-- CREATE POLICY "Users can view their own organization data" ON organizations
--     FOR SELECT USING (id IN (
--         SELECT organization_id FROM users WHERE id = auth.uid()
--     ));

-- CREATE POLICY "Users can view users in their organization" ON users
--     FOR SELECT USING (organization_id IN (
--         SELECT organization_id FROM users WHERE id = auth.uid()
--     ));

-- =====================================================
-- INITIAL DATA SEEDING
-- =====================================================

-- Insert default regulatory authorities
INSERT INTO regulatory_authorities (code, name, country, status) VALUES
('EASA', 'European Union Aviation Safety Agency', 'European Union', 'active'),
('FAA', 'Federal Aviation Administration', 'United States', 'active'),
('GCAA', 'General Civil Aviation Authority', 'United Arab Emirates', 'active'),
('CAA', 'Civil Aviation Authority', 'United Kingdom', 'active'),
('TC', 'Transport Canada', 'Canada', 'active');

-- Insert sample organization types
INSERT INTO organizations (name, type, country, status) VALUES
('Demo Aviation MRO', 'mro', 'United States', 'active'),
('Demo Airlines', 'airline', 'United States', 'active'),
('Demo Regulator', 'regulator', 'United States', 'active');

-- =====================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at (commented out due to existing triggers)
-- CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- CREATE TRIGGER update_aircraft_updated_at BEFORE UPDATE ON aircraft
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- CREATE TRIGGER update_work_orders_updated_at BEFORE UPDATE ON work_orders
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- CREATE TRIGGER update_parts_updated_at BEFORE UPDATE ON parts
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to log audit trail
CREATE OR REPLACE FUNCTION log_audit_trail()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_trail (table_name, record_id, action, new_values)
        VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_trail (table_name, record_id, action, old_values, new_values)
        VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_trail (table_name, record_id, action, old_values)
        VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', to_jsonb(OLD));
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

-- Create audit trail triggers for critical tables (commented out due to existing triggers)
-- CREATE TRIGGER audit_organizations AFTER INSERT OR UPDATE OR DELETE ON organizations
--     FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

-- CREATE TRIGGER audit_users AFTER INSERT OR UPDATE OR DELETE ON users
--     FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

-- CREATE TRIGGER audit_aircraft AFTER INSERT OR UPDATE OR DELETE ON aircraft
--     FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

-- CREATE TRIGGER audit_work_orders AFTER INSERT OR UPDATE OR DELETE ON work_orders
--     FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

-- =====================================================
-- SCHEMA COMPLETION
-- =====================================================

COMMENT ON SCHEMA public IS 'Nexus Aviation Compliance Platform Database Schema';
COMMENT ON TABLE organizations IS 'Organizations using the platform (MROs, Airlines, Regulators)';
COMMENT ON TABLE users IS 'Users with role-based access control';
COMMENT ON TABLE aircraft IS 'Aircraft registry and maintenance tracking';
COMMENT ON TABLE work_orders IS 'Maintenance work orders and tasks';
COMMENT ON TABLE parts IS 'Parts inventory and compliance tracking';
COMMENT ON TABLE inspections IS 'Aircraft inspections and audits';
COMMENT ON TABLE compliance_events IS 'Compliance violations and corrective actions';

-- Schema version tracking
CREATE TABLE IF NOT EXISTS schema_version (
    version VARCHAR(20) PRIMARY KEY,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    description TEXT
);

INSERT INTO schema_version (version, description) VALUES 
('1.0.0', 'Initial Nexus Aviation Compliance Platform Schema');
