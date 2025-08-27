-- =====================================================
-- CLOUDHANGAR DEV ENVIRONMENT SETUP - SIMPLIFIED VERSION
-- Complete database structure for testing all roles
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. USERS & AUTHENTICATION TABLES
-- =====================================================

-- Create users table for role management
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'manager', 'technician', 'quality', 'hr', 'supplier', 'regulator')),
    employee_id VARCHAR(50) UNIQUE,
    department VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_profiles table for additional user information
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    phone VARCHAR(20),
    address TEXT,
    emergency_contact VARCHAR(255),
    certifications JSONB,
    training_records JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. AIRCRAFT & MAINTENANCE TABLES
-- =====================================================

-- Aircraft table
CREATE TABLE IF NOT EXISTS aircraft (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tail_number VARCHAR(20) UNIQUE NOT NULL,
    aircraft_type VARCHAR(100) NOT NULL,
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    year_manufactured INTEGER,
    total_flight_hours INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'inactive')),
    last_inspection_date DATE,
    next_inspection_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Work Orders table
CREATE TABLE IF NOT EXISTS work_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wo_number VARCHAR(50) UNIQUE NOT NULL,
    aircraft_id UUID REFERENCES aircraft(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'review', 'completed', 'cancelled')),
    assigned_technician_id UUID REFERENCES users(id),
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    scheduled_start_date TIMESTAMP WITH TIME ZONE,
    scheduled_end_date TIMESTAMP WITH TIME ZONE,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Work Order Tasks table
CREATE TABLE IF NOT EXISTS work_order_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    work_order_id UUID REFERENCES work_orders(id) ON DELETE CASCADE,
    task_name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'verified')),
    assigned_to UUID REFERENCES users(id),
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- CRS/RII Signatures table
CREATE TABLE IF NOT EXISTS crs_rii_signatures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    work_order_id UUID REFERENCES work_orders(id) ON DELETE CASCADE,
    task_id UUID REFERENCES work_order_tasks(id) ON DELETE CASCADE,
    signer_id UUID REFERENCES users(id),
    signature_type VARCHAR(20) NOT NULL CHECK (signature_type IN ('CRS', 'RII')),
    signature_data TEXT NOT NULL,
    signed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT
);

-- =====================================================
-- 3. TOOL MANAGEMENT TABLES
-- =====================================================

-- Tools table
CREATE TABLE IF NOT EXISTS tools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tool_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    serial_number VARCHAR(100),
    calibration_required BOOLEAN DEFAULT false,
    last_calibration_date DATE,
    next_calibration_date DATE,
    status VARCHAR(50) DEFAULT 'available' CHECK (status IN ('available', 'checked_out', 'maintenance', 'retired')),
    location VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tool Checkouts table
CREATE TABLE IF NOT EXISTS tool_checkouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tool_id UUID REFERENCES tools(id),
    checked_out_by UUID REFERENCES users(id),
    checked_out_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expected_return_at TIMESTAMP WITH TIME ZONE,
    actual_return_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    status VARCHAR(50) DEFAULT 'checked_out' CHECK (status IN ('checked_out', 'returned', 'overdue'))
);

-- =====================================================
-- 4. QUALITY & COMPLIANCE TABLES
-- =====================================================

-- Audits table
CREATE TABLE IF NOT EXISTS audits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    audit_number VARCHAR(50) UNIQUE NOT NULL,
    audit_type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    auditor_id UUID REFERENCES users(id),
    auditee_id UUID REFERENCES users(id),
    scheduled_date DATE,
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    findings TEXT,
    compliance_score DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Non-Conformance Reports (NCR) table
CREATE TABLE IF NOT EXISTS ncr_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ncr_number VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    reported_by UUID REFERENCES users(id),
    assigned_to UUID REFERENCES users(id),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'corrective_action', 'closed')),
    reported_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    due_date DATE,
    closed_date TIMESTAMP WITH TIME ZONE,
    root_cause TEXT,
    corrective_action TEXT,
    preventive_action TEXT
);

-- CAPA (Corrective and Preventive Actions) table
CREATE TABLE IF NOT EXISTS capa_actions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    capa_number VARCHAR(50) UNIQUE NOT NULL,
    ncr_id UUID REFERENCES ncr_reports(id),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    action_type VARCHAR(20) NOT NULL CHECK (action_type IN ('corrective', 'preventive')),
    assigned_to UUID REFERENCES users(id),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'verified')),
    due_date DATE,
    completed_date TIMESTAMP WITH TIME ZONE,
    effectiveness_review TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 5. HR & TRAINING TABLES
-- =====================================================

-- Training Records table
CREATE TABLE IF NOT EXISTS training_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    training_type VARCHAR(100) NOT NULL,
    training_name VARCHAR(255) NOT NULL,
    description TEXT,
    provider VARCHAR(255),
    start_date DATE,
    completion_date DATE,
    expiry_date DATE,
    status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'expired')),
    score DECIMAL(5,2),
    certificate_number VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Qualifications table
CREATE TABLE IF NOT EXISTS qualifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    qualification_type VARCHAR(100) NOT NULL,
    qualification_name VARCHAR(255) NOT NULL,
    issuing_authority VARCHAR(255),
    issue_date DATE,
    expiry_date DATE,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'expired', 'suspended', 'revoked')),
    certificate_number VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 6. SUPPLIER & VENDOR TABLES
-- =====================================================

-- Suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    supplier_code VARCHAR(50) UNIQUE NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    services TEXT[],
    contract_start_date DATE,
    contract_end_date DATE,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    performance_rating DECIMAL(3,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Supplier Tasks table
CREATE TABLE IF NOT EXISTS supplier_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    supplier_id UUID REFERENCES suppliers(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    assigned_by UUID REFERENCES users(id),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(50) DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'verified')),
    due_date DATE,
    completed_date TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 7. COMPLIANCE MONITORING TABLES
-- =====================================================

-- Compliance Checks table
CREATE TABLE IF NOT EXISTS compliance_checks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    check_type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    frequency VARCHAR(50),
    last_check_date DATE,
    next_check_date DATE,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'overdue')),
    assigned_to UUID REFERENCES users(id),
    result VARCHAR(50) CHECK (result IN ('compliant', 'non_compliant', 'requires_action')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Compliance Alerts table
CREATE TABLE IF NOT EXISTS compliance_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alert_type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'resolved')),
    assigned_to UUID REFERENCES users(id),
    due_date DATE,
    resolved_date TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 8. AUDIT TRAIL & LOGGING
-- =====================================================

-- Activity Log table
CREATE TABLE IF NOT EXISTS activity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(100),
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 9. INSERT TEST DATA
-- =====================================================

-- Insert test users with different roles
INSERT INTO users (email, full_name, role, employee_id, department) VALUES
('admin@cloudhangar.com', 'System Administrator', 'admin', 'ADM001', 'IT'),
('manager@cloudhangar.com', 'Operations Manager', 'manager', 'MGR001', 'Operations'),
('tech1@cloudhangar.com', 'Mike Johnson', 'technician', 'TECH001', 'Maintenance'),
('tech2@cloudhangar.com', 'Sarah Chen', 'technician', 'TECH002', 'Maintenance'),
('quality@cloudhangar.com', 'Quality Inspector', 'quality', 'QA001', 'Quality Assurance'),
('hr@cloudhangar.com', 'HR Manager', 'hr', 'HR001', 'Human Resources'),
('supplier@aero.com', 'AeroParts Inc', 'supplier', 'SUP001', 'External'),
('regulator@faa.gov', 'FAA Inspector', 'regulator', 'REG001', 'External');

-- Insert test aircraft
INSERT INTO aircraft (tail_number, aircraft_type, manufacturer, model, year_manufactured, total_flight_hours, status) VALUES
('N12345', 'Commercial', 'Boeing', '737-800', 2015, 25000, 'active'),
('N67890', 'Commercial', 'Airbus', 'A320', 2018, 18000, 'active'),
('N11111', 'Commercial', 'Boeing', '777-200', 2012, 35000, 'maintenance');

-- Insert test work orders
INSERT INTO work_orders (wo_number, aircraft_id, title, description, priority, status, assigned_technician_id, estimated_hours, created_by) VALUES
('WO-2024-001', (SELECT id FROM aircraft WHERE tail_number = 'N12345'), 'Replace landing gear hydraulic seals', 'Inspect and replace worn hydraulic seals on main landing gear', 'high', 'in_progress', (SELECT id FROM users WHERE email = 'tech1@cloudhangar.com'), 8.0, (SELECT id FROM users WHERE email = 'manager@cloudhangar.com')),
('WO-2024-002', (SELECT id FROM aircraft WHERE tail_number = 'N67890'), 'Engine oil change and inspection', 'Perform scheduled engine oil change and visual inspection', 'medium', 'open', (SELECT id FROM users WHERE email = 'tech2@cloudhangar.com'), 4.0, (SELECT id FROM users WHERE email = 'manager@cloudhangar.com'));

-- Insert test tools
INSERT INTO tools (tool_number, name, description, category, manufacturer, model, serial_number, calibration_required, last_calibration_date, next_calibration_date, status, location) VALUES
('T001', 'Hydraulic Pressure Gauge', 'Digital pressure gauge for hydraulic systems', 'Measurement', 'Fluke', '700G', 'SN001', true, '2024-01-15', '2024-07-15', 'available', 'Tool Crib A'),
('T002', 'Torque Wrench Set', 'Complete torque wrench set 10-100 ft-lbs', 'Torque', 'Snap-on', 'TW100', 'SN002', true, '2024-02-01', '2024-08-01', 'checked_out', 'Tool Crib A'),
('T003', 'Digital Caliper', 'Precision digital caliper 0-6 inches', 'Measurement', 'Mitutoyo', 'DC-001', 'SN003', true, '2024-01-20', '2024-07-20', 'available', 'Tool Crib B');

-- Insert test tool checkout
INSERT INTO tool_checkouts (tool_id, checked_out_by, expected_return_at, notes) VALUES
((SELECT id FROM tools WHERE tool_number = 'T002'), (SELECT id FROM users WHERE email = 'tech1@cloudhangar.com'), NOW() + INTERVAL '4 hours', 'Working on landing gear seals');

-- Insert test suppliers
INSERT INTO suppliers (supplier_code, company_name, contact_person, email, phone, services, contract_start_date, contract_end_date, status, performance_rating) VALUES
('SUP001', 'AeroParts Inc', 'John Smith', 'john@aeroparts.com', '+1-555-0101', ARRAY['Parts Supply', 'Maintenance Support'], '2024-01-01', '2024-12-31', 'active', 4.8),
('SUP002', 'SkyTech Solutions', 'Jane Doe', 'jane@skytech.com', '+1-555-0102', ARRAY['Technical Services', 'Training'], '2024-01-01', '2024-12-31', 'active', 4.5);

-- Insert test compliance checks
INSERT INTO compliance_checks (check_type, title, description, category, frequency, last_check_date, next_check_date, status, assigned_to) VALUES
('Training Review', 'Annual Training Compliance', 'Review all staff training records for compliance', 'HR', 'annual', '2024-01-01', '2025-01-01', 'completed', (SELECT id FROM users WHERE email = 'hr@cloudhangar.com')),
('Tool Calibration', 'Tool Calibration Status', 'Check all calibrated tools for current status', 'Maintenance', 'monthly', '2024-02-01', '2024-03-01', 'pending', (SELECT id FROM users WHERE email = 'tech1@cloudhangar.com'));

-- =====================================================
-- 10. CREATE INDEXES FOR PERFORMANCE
-- =====================================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_department ON users(department);

-- Work orders indexes
CREATE INDEX idx_work_orders_aircraft ON work_orders(aircraft_id);
CREATE INDEX idx_work_orders_status ON work_orders(status);
CREATE INDEX idx_work_orders_assigned_tech ON work_orders(assigned_technician_id);
CREATE INDEX idx_work_orders_created_by ON work_orders(created_by);

-- Tools indexes
CREATE INDEX idx_tools_status ON tools(status);
CREATE INDEX idx_tools_category ON tools(category);
CREATE INDEX idx_tools_calibration ON tools(next_calibration_date);

-- Compliance indexes
CREATE INDEX idx_compliance_checks_next_date ON compliance_checks(next_check_date);
CREATE INDEX idx_compliance_alerts_severity ON compliance_alerts(severity);

-- Activity log indexes
CREATE INDEX idx_activity_log_user ON activity_log(user_id);
CREATE INDEX idx_activity_log_created ON activity_log(created_at);

-- =====================================================
-- 11. CREATE VIEWS FOR COMMON QUERIES
-- =====================================================

-- View for active work orders with details
CREATE VIEW active_work_orders AS
SELECT 
    wo.wo_number,
    wo.title,
    wo.priority,
    wo.status,
    wo.estimated_hours,
    wo.actual_hours,
    a.tail_number,
    u.full_name as assigned_technician,
    wo.scheduled_start_date,
    wo.scheduled_end_date
FROM work_orders wo
JOIN aircraft a ON wo.aircraft_id = a.id
LEFT JOIN users u ON wo.assigned_technician_id = u.id
WHERE wo.status IN ('open', 'in_progress', 'review');

-- View for tool status
CREATE VIEW tool_status AS
SELECT 
    t.tool_number,
    t.name,
    t.status,
    t.location,
    t.next_calibration_date,
    CASE 
        WHEN t.next_calibration_date < NOW() THEN 'OVERDUE'
        WHEN t.next_calibration_date < NOW() + INTERVAL '7 days' THEN 'DUE SOON'
        ELSE 'CURRENT'
    END as calibration_status,
    tc.checked_out_by,
    u.full_name as checked_out_by_name
FROM tools t
LEFT JOIN tool_checkouts tc ON t.id = tc.tool_id AND tc.status = 'checked_out'
LEFT JOIN users u ON tc.checked_out_by = u.id;

-- View for compliance overview
CREATE VIEW compliance_overview AS
SELECT 
    'Training' as category,
    COUNT(*) as total_items,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as compliant,
    COUNT(CASE WHEN status = 'expired' THEN 1 END) as non_compliant
FROM training_records
UNION ALL
SELECT 
    'Tools' as category,
    COUNT(*) as total_items,
    COUNT(CASE WHEN next_calibration_date > NOW() THEN 1 END) as compliant,
    COUNT(CASE WHEN next_calibration_date <= NOW() THEN 1 END) as non_compliant
FROM tools
WHERE calibration_required = true;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

-- This script creates a complete dev environment with:
-- ✅ All necessary tables for all user roles
-- ✅ Test data for immediate testing
-- ✅ Indexes for performance
-- ✅ Views for common queries

-- Next steps:
-- 1. Run this script in Supabase SQL Editor
-- 2. Create authentication users in Supabase Auth
-- 3. Link auth users to database users
-- 4. Add RLS policies (see separate script)
-- 5. Test all functionality with different roles

-- IMPORTANT: RLS policies will be added in a separate step to avoid dependency issues
