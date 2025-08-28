-- =====================================================
-- CLOUDHANGAR NEXUS - SAMPLE AVIATION DATA
-- This script populates the database with realistic aviation industry data
-- Run this in your Supabase SQL Editor
-- =====================================================

-- =====================================================
-- 1. SAMPLE USERS (Aviation Professionals)
-- =====================================================

INSERT INTO users (email, full_name, role, employee_id, department, is_active) VALUES
('captain.smith@cloudhangar.com', 'Captain Sarah Smith', 'admin', 'EMP001', 'Flight Operations', true),
('tech.johnson@cloudhangar.com', 'Mike Johnson', 'technician', 'EMP002', 'Maintenance', true),
('quality.davis@cloudhangar.com', 'Lisa Davis', 'quality', 'EMP003', 'Quality Assurance', true),
('manager.wilson@cloudhangar.com', 'Robert Wilson', 'manager', 'EMP004', 'Maintenance', true),
('inspector.brown@cloudhangar.com', 'Jennifer Brown', 'quality', 'EMP005', 'Quality Control', true),
('supplier.lee@cloudhangar.com', 'David Lee', 'supplier', 'EMP006', 'Supply Chain', true),
('regulator.garcia@cloudhangar.com', 'Maria Garcia', 'regulator', 'EMP007', 'Regulatory Affairs', true),
('hr.rodriguez@cloudhangar.com', 'Carlos Rodriguez', 'hr', 'EMP008', 'Human Resources', true);

-- =====================================================
-- 2. SAMPLE AIRCRAFT (Commercial Fleet)
-- =====================================================

INSERT INTO aircraft (tail_number, aircraft_type, manufacturer, model, year_manufactured, total_flight_hours, status, last_inspection_date, next_inspection_date) VALUES
('N12345', 'Commercial Jet', 'Boeing', '737-800', 2018, 12500, 'active', '2024-01-15', '2024-07-15'),
('N67890', 'Commercial Jet', 'Airbus', 'A320neo', 2019, 8900, 'active', '2024-02-01', '2024-08-01'),
('N11111', 'Commercial Jet', 'Boeing', '787-9', 2020, 5600, 'maintenance', '2024-01-30', '2024-07-30'),
('N22222', 'Commercial Jet', 'Airbus', 'A350-900', 2021, 3200, 'active', '2024-03-01', '2024-09-01'),
('N33333', 'Regional Jet', 'Embraer', 'E175', 2019, 7800, 'active', '2024-02-15', '2024-08-15'),
('N44444', 'Commercial Jet', 'Boeing', '777-300ER', 2017, 15800, 'maintenance', '2024-01-01', '2024-07-01');

-- =====================================================
-- 3. SAMPLE WORK ORDERS (Maintenance Tasks)
-- =====================================================

INSERT INTO work_orders (wo_number, aircraft_id, title, description, priority, status, assigned_technician_id, estimated_hours, scheduled_start_date, scheduled_end_date, created_by) VALUES
('WO-2024-001', (SELECT id FROM aircraft WHERE tail_number = 'N12345'), 'A-Check Inspection', 'Routine A-Check maintenance inspection including engine checks, landing gear inspection, and systems testing', 'medium', 'in_progress', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 24.0, '2024-01-20 08:00:00', '2024-01-22 17:00:00', (SELECT id FROM users WHERE email = 'manager.wilson@cloudhangar.com')),
('WO-2024-002', (SELECT id FROM aircraft WHERE tail_number = 'N11111'), 'Engine Overhaul', 'Complete engine overhaul including turbine replacement, fuel system inspection, and performance testing', 'high', 'open', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 72.0, '2024-02-01 08:00:00', '2024-02-08 17:00:00', (SELECT id FROM users WHERE email = 'manager.wilson@cloudhangar.com')),
('WO-2024-003', (SELECT id FROM aircraft WHERE tail_number = 'N44444'), 'C-Check Maintenance', 'Major C-Check maintenance including structural inspection, system overhauls, and component replacements', 'critical', 'open', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 120.0, '2024-02-15 08:00:00', '2024-03-01 17:00:00', (SELECT id FROM users WHERE email = 'manager.wilson@cloudhangar.com')),
('WO-2024-004', (SELECT id FROM aircraft WHERE tail_number = 'N67890'), 'Avionics Upgrade', 'Navigation system upgrade including GPS modernization and communication equipment updates', 'medium', 'open', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 48.0, '2024-03-01 08:00:00', '2024-03-05 17:00:00', (SELECT id FROM users WHERE email = 'manager.wilson@cloudhangar.com')),
('WO-2024-005', (SELECT id FROM aircraft WHERE tail_number = 'N22222'), 'Interior Refurbishment', 'Cabin interior refurbishment including seat replacement, carpet installation, and lighting upgrades', 'low', 'open', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 36.0, '2024-03-15 08:00:00', '2024-03-20 17:00:00', (SELECT id FROM users WHERE email = 'manager.wilson@cloudhangar.com'));

-- =====================================================
-- 4. SAMPLE WORK ORDER TASKS (Detailed Maintenance Steps)
-- =====================================================

INSERT INTO work_order_tasks (work_order_id, task_name, description, status, assigned_to, estimated_hours, started_at) VALUES
((SELECT id FROM work_orders WHERE wo_number = 'WO-2024-001'), 'Engine Inspection', 'Inspect engine components for wear and damage, check oil levels and filters', 'in_progress', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 4.0, '2024-01-20 08:00:00'),
((SELECT id FROM work_orders WHERE wo_number = 'WO-2024-001'), 'Landing Gear Check', 'Inspect landing gear for hydraulic leaks, check tire condition and brake wear', 'pending', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 3.0, NULL),
((SELECT id FROM work_orders WHERE wo_number = 'WO-2024-001'), 'Avionics Test', 'Test all navigation and communication systems, verify instrument accuracy', 'pending', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 2.0, NULL),
((SELECT id FROM work_orders WHERE wo_number = 'WO-2024-002'), 'Engine Removal', 'Safely remove engine from aircraft using proper lifting equipment', 'pending', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 8.0, NULL),
((SELECT id FROM work_orders WHERE wo_number = 'WO-2024-002'), 'Turbine Inspection', 'Inspect turbine blades for damage, measure clearances, check for hot spots', 'pending', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 12.0, NULL),
((SELECT id FROM work_orders WHERE wo_number = 'WO-2024-003'), 'Structural Inspection', 'Perform detailed structural inspection using NDT methods', 'pending', (SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), 16.0, NULL);

-- =====================================================
-- 5. SAMPLE USER PROFILES (Extended Information)
-- =====================================================

INSERT INTO user_profiles (user_id, phone, address, emergency_contact, certifications, training_records) VALUES
((SELECT id FROM users WHERE email = 'captain.smith@cloudhangar.com'), '+1-555-0101', '123 Aviation Way, Sky City, SC 12345', 'Emergency: +1-555-9999', '["ATP", "Type Rating: B737", "Type Rating: A320"]', '["CRM Training: 2024-01", "Safety Management: 2023-12"]'),
((SELECT id FROM users WHERE email = 'tech.johnson@cloudhangar.com'), '+1-555-0102', '456 Maintenance Blvd, Hangar Town, HT 67890', 'Emergency: +1-555-8888', '["A&P License", "Boeing 737 Certified", "Airbus A320 Certified"]', '["Engine Overhaul: 2024-01", "Avionics: 2023-11"]'),
((SELECT id FROM users WHERE email = 'quality.davis@cloudhangar.com'), '+1-555-0103', '789 Quality Circle, Standards City, SC 11111', 'Emergency: +1-555-7777', '["Quality Auditor", "ISO 9001 Lead Auditor", "AS9100 Certified"]', '["Audit Techniques: 2024-01", "Regulatory Compliance: 2023-12"]'),
((SELECT id FROM users WHERE email = 'manager.wilson@cloudhangar.com'), '+1-555-0104', '321 Management Drive, Leadership Lane, LL 22222', 'Emergency: +1-555-6666', '["Project Management", "Maintenance Planning", "Safety Management"]', '["Leadership Training: 2024-01", "Risk Management: 2023-12"]');

-- =====================================================
-- 6. COMPLIANCE STATUS SUMMARY
-- =====================================================

-- Display summary of what was created
SELECT 'Sample Data Summary' as summary;
SELECT 'Users Created:' as item, count(*) as count FROM users;
SELECT 'Aircraft Added:' as item, count(*) as count FROM aircraft;
SELECT 'Work Orders Created:' as item, count(*) as count FROM work_orders;
SELECT 'Tasks Defined:' as item, count(*) as count FROM work_order_tasks;
SELECT 'User Profiles:' as item, count(*) as count FROM user_profiles;

-- =====================================================
-- 7. SAMPLE COMPLIANCE CHECKS
-- =====================================================

-- Check aircraft inspection compliance
SELECT 
    a.tail_number,
    a.last_inspection_date,
    a.next_inspection_date,
    CASE 
        WHEN a.next_inspection_date < CURRENT_DATE THEN 'OVERDUE'
        WHEN a.next_inspection_date < CURRENT_DATE + INTERVAL '30 days' THEN 'DUE SOON'
        ELSE 'COMPLIANT'
    END as inspection_status
FROM aircraft a
ORDER BY a.next_inspection_date;

-- Check work order status
SELECT 
    wo.wo_number,
    a.tail_number,
    wo.title,
    wo.status,
    wo.priority,
    wo.scheduled_start_date,
    wo.scheduled_end_date
FROM work_orders wo
JOIN aircraft a ON wo.aircraft_id = a.id
ORDER BY wo.priority DESC, wo.scheduled_start_date;