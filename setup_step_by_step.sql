-- =====================================================
-- CLOUDHANGAR DEV ENVIRONMENT SETUP - STEP BY STEP
-- Run this script in Supabase SQL Editor
-- =====================================================

-- Step 1: Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Step 2: Create users table first
DROP TABLE IF EXISTS users CASCADE;
CREATE TABLE users (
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

-- Verify users table was created
SELECT 'Users table created successfully' as status, 
       COUNT(*) as column_count 
FROM information_schema.columns 
WHERE table_name = 'users';

-- Step 3: Insert test users
INSERT INTO users (email, full_name, role, employee_id, department) VALUES
('admin@cloudhangar.com', 'System Administrator', 'admin', 'ADM001', 'IT'),
('manager@cloudhangar.com', 'Operations Manager', 'manager', 'MGR001', 'Operations'),
('tech1@cloudhangar.com', 'Mike Johnson', 'technician', 'TECH001', 'Maintenance'),
('tech2@cloudhangar.com', 'Sarah Chen', 'technician', 'TECH002', 'Maintenance'),
('quality@cloudhangar.com', 'Quality Inspector', 'quality', 'QA001', 'Quality Assurance'),
('hr@cloudhangar.com', 'HR Manager', 'hr', 'HR001', 'Human Resources'),
('supplier@aero.com', 'AeroParts Inc', 'supplier', 'SUP001', 'External'),
('regulator@faa.gov', 'FAA Inspector', 'regulator', 'REG001', 'External');

-- Verify users were inserted
SELECT 'Users inserted successfully' as status, 
       COUNT(*) as user_count 
FROM users;

-- Step 4: Create aircraft table
DROP TABLE IF EXISTS aircraft CASCADE;
CREATE TABLE aircraft (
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

-- Insert test aircraft
INSERT INTO aircraft (tail_number, aircraft_type, manufacturer, model, year_manufactured, total_flight_hours, status) VALUES
('N12345', 'Commercial', 'Boeing', '737-800', 2015, 25000, 'active'),
('N67890', 'Commercial', 'Airbus', 'A320', 2018, 18000, 'active'),
('N11111', 'Commercial', 'Boeing', '777-200', 2012, 35000, 'maintenance');

-- Step 5: Create work orders table
DROP TABLE IF EXISTS work_orders CASCADE;
CREATE TABLE work_orders (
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

-- Insert test work orders
INSERT INTO work_orders (wo_number, aircraft_id, title, description, priority, status, assigned_technician_id, estimated_hours, created_by) VALUES
('WO-2024-001', (SELECT id FROM aircraft WHERE tail_number = 'N12345'), 'Replace landing gear hydraulic seals', 'Inspect and replace worn hydraulic seals on main landing gear', 'high', 'in_progress', (SELECT id FROM users WHERE email = 'tech1@cloudhangar.com'), 8.0, (SELECT id FROM users WHERE email = 'manager@cloudhangar.com')),
('WO-2024-002', (SELECT id FROM aircraft WHERE tail_number = 'N67890'), 'Engine oil change and inspection', 'Perform scheduled engine oil change and visual inspection', 'medium', 'open', (SELECT id FROM users WHERE email = 'tech2@cloudhangar.com'), 4.0, (SELECT id FROM users WHERE email = 'manager@cloudhangar.com'));

-- Step 6: Create tools table
DROP TABLE IF EXISTS tools CASCADE;
CREATE TABLE tools (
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

-- Insert test tools
INSERT INTO tools (tool_number, name, description, category, manufacturer, model, serial_number, calibration_required, last_calibration_date, next_calibration_date, status, location) VALUES
('T001', 'Hydraulic Pressure Gauge', 'Digital pressure gauge for hydraulic systems', 'Measurement', 'Fluke', '700G', 'SN001', true, '2024-01-15', '2024-07-15', 'available', 'Tool Crib A'),
('T002', 'Torque Wrench Set', 'Complete torque wrench set 10-100 ft-lbs', 'Torque', 'Snap-on', 'TW100', 'SN002', true, '2024-02-01', '2024-08-01', 'checked_out', 'Tool Crib A'),
('T003', 'Digital Caliper', 'Precision digital caliper 0-6 inches', 'Measurement', 'Mitutoyo', 'DC-001', 'SN003', true, '2024-01-20', '2024-07-20', 'available', 'Tool Crib B');

-- Step 7: Create basic indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_work_orders_status ON work_orders(status);
CREATE INDEX IF NOT EXISTS idx_tools_status ON tools(status);

-- Step 8: Verify all tables and data
SELECT 'Setup completed successfully' as status,
       (SELECT COUNT(*) FROM users) as users_count,
       (SELECT COUNT(*) FROM aircraft) as aircraft_count,
       (SELECT COUNT(*) FROM work_orders) as work_orders_count,
       (SELECT COUNT(*) FROM tools) as tools_count;

-- Step 9: Show sample data
SELECT 'Sample Users:' as info;
SELECT email, full_name, role, department FROM users LIMIT 3;

SELECT 'Sample Aircraft:' as info;
SELECT tail_number, aircraft_type, manufacturer, model FROM aircraft LIMIT 3;

SELECT 'Sample Work Orders:' as info;
SELECT wo_number, title, priority, status FROM work_orders LIMIT 3;

SELECT 'Sample Tools:' as info;
SELECT tool_number, name, category, status FROM tools LIMIT 3;
