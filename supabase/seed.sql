-- =====================================================
-- NEXUS AVIATION COMPLIANCE PLATFORM
-- Sample Data Seeding Script
-- =====================================================

-- This script populates the database with sample data for development and testing
-- Run this after applying the initial schema migration

-- =====================================================
-- SAMPLE ORGANIZATIONS
-- =====================================================

-- Insert sample organizations
INSERT INTO organizations (name, type, country, regulatory_authorities, compliance_rating, contact_email, status) VALUES
('SkyTech Aviation MRO', 'mro', 'United States', ARRAY['FAA', 'EASA'], 94.5, 'info@skytech-aviation.com', 'active'),
('Global Airlines', 'airline', 'United States', ARRAY['FAA', 'EASA', 'GCAA'], 91.2, 'operations@globalairlines.com', 'active'),
('European Aviation Authority', 'regulator', 'European Union', ARRAY['EASA'], 100.0, 'contact@eaa.eu', 'active'),
('Desert Air Services', 'mro', 'United Arab Emirates', ARRAY['GCAA', 'EASA'], 88.7, 'info@desertair.ae', 'active'),
('Pacific Aerospace', 'manufacturer', 'Canada', ARRAY['TC', 'FAA', 'EASA'], 96.3, 'quality@pacificaerospace.ca', 'active');

-- =====================================================
-- SAMPLE USERS
-- =====================================================

-- Insert sample users for SkyTech Aviation MRO
INSERT INTO users (email, organization_id, role, first_name, last_name, employee_id, certifications, status) 
SELECT 'admin@skytech-aviation.com', id, 'admin', 'John', 'Smith', 'ST001', ARRAY['A&P License', 'FAA Inspector'], 'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO users (email, organization_id, role, first_name, last_name, employee_id, certifications, status) 
SELECT 'manager@skytech-aviation.com', id, 'manager', 'Sarah', 'Johnson', 'ST002', ARRAY['A&P License', 'Project Management'], 'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO users (email, organization_id, role, first_name, last_name, employee_id, certifications, status) 
SELECT 'technician@skytech-aviation.com', id, 'technician', 'Mike', 'Davis', 'ST003', ARRAY['A&P License'], 'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO users (email, organization_id, role, first_name, last_name, employee_id, certifications, status) 
SELECT 'inspector@skytech-aviation.com', id, 'inspector', 'Lisa', 'Wilson', 'ST004', ARRAY['A&P License', 'NDT Level II'], 'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

-- Insert sample users for Global Airlines
INSERT INTO users (email, organization_id, role, first_name, last_name, employee_id, certifications, status) 
SELECT 'captain@globalairlines.com', id, 'manager', 'Robert', 'Brown', 'GA001', ARRAY['ATP License', 'Type Rating B737'], 'active'
FROM organizations WHERE name = 'Global Airlines';

INSERT INTO users (email, organization_id, role, first_name, last_name, employee_id, certifications, status) 
SELECT 'maintenance@globalairlines.com', id, 'technician', 'David', 'Miller', 'GA002', ARRAY['A&P License'], 'active'
FROM organizations WHERE name = 'Global Airlines';

-- =====================================================
-- SAMPLE AIRCRAFT
-- =====================================================

-- Insert sample aircraft for SkyTech Aviation MRO
INSERT INTO aircraft (organization_id, registration, type, manufacturer, serial_number, year_manufactured, total_flight_hours, total_cycles, status, airworthiness_status) 
SELECT id, 'N12345', 'Boeing 737-800', 'Boeing', 'LN-12345', 2015, 25000, 18000, 'active', 'airworthy'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO aircraft (organization_id, registration, type, manufacturer, serial_number, year_manufactured, total_flight_hours, total_cycles, status, airworthiness_status) 
SELECT id, 'N67890', 'Airbus A320', 'Airbus', 'MSN-67890', 2018, 18000, 12000, 'maintenance', 'conditional'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO aircraft (organization_id, registration, type, manufacturer, serial_number, year_manufactured, total_flight_hours, total_cycles, status, airworthiness_status) 
SELECT id, 'N11111', 'Boeing 777-300ER', 'Boeing', 'LN-11111', 2012, 45000, 28000, 'active', 'airworthy'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

-- Insert sample aircraft for Global Airlines
INSERT INTO aircraft (organization_id, registration, type, manufacturer, serial_number, year_manufactured, total_flight_hours, total_cycles, status, airworthiness_status) 
SELECT id, 'N22222', 'Boeing 787-9', 'Boeing', 'LN-22222', 2019, 12000, 8000, 'active', 'airworthy'
FROM organizations WHERE name = 'Global Airlines';

INSERT INTO aircraft (organization_id, registration, type, manufacturer, serial_number, year_manufactured, total_flight_hours, total_cycles, status, airworthiness_status) 
SELECT id, 'N33333', 'Airbus A350-900', 'Airbus', 'MSN-33333', 2020, 8000, 5000, 'active', 'airworthy'
FROM organizations WHERE name = 'Global Airlines';

-- =====================================================
-- SAMPLE WORK ORDERS
-- =====================================================

-- Insert sample work orders for SkyTech Aviation MRO
INSERT INTO work_orders (organization_id, aircraft_id, work_order_number, title, description, priority, status, assigned_to, due_date, estimated_hours, compliance_required, regulatory_references) 
SELECT 
    o.id, 
    a.id, 
    'WO-2024-001', 
    'Annual Inspection - N12345', 
    'Complete annual inspection including airframe, powerplant, and systems inspection', 
    'high', 
    'in_progress', 
    u.id, 
    '2024-02-15', 
    24.0, 
    true, 
    ARRAY['FAR 91.409', 'FAR 43.15']
FROM organizations o
JOIN aircraft a ON a.organization_id = o.id AND a.registration = 'N12345'
JOIN users u ON u.organization_id = o.id AND u.role = 'inspector'
WHERE o.name = 'SkyTech Aviation MRO';

INSERT INTO work_orders (organization_id, aircraft_id, work_order_number, title, description, priority, status, assigned_to, due_date, estimated_hours, compliance_required, regulatory_references) 
SELECT 
    o.id, 
    a.id, 
    'WO-2024-002', 
    'Engine Overhaul - N67890', 
    'Complete engine overhaul and testing according to manufacturer specifications', 
    'critical', 
    'open', 
    u.id, 
    '2024-03-01', 
    120.0, 
    true, 
    ARRAY['FAR 33.201', 'FAR 43.15']
FROM organizations o
JOIN aircraft a ON a.organization_id = o.id AND a.registration = 'N67890'
JOIN users u ON u.organization_id = o.id AND u.role = 'technician'
WHERE o.name = 'SkyTech Aviation MRO';

-- Insert sample work orders for Global Airlines
INSERT INTO work_orders (organization_id, aircraft_id, work_order_number, title, description, priority, status, assigned_to, due_date, estimated_hours, compliance_required, regulatory_references) 
SELECT 
    o.id, 
    a.id, 
    'WO-2024-003', 
    'Pre-flight Inspection - N22222', 
    'Complete pre-flight inspection checklist', 
    'medium', 
    'open', 
    u.id, 
    '2024-01-20', 
    2.0, 
    true, 
    ARRAY['FAR 91.409', 'FAR 91.205']
FROM organizations o
JOIN aircraft a ON a.organization_id = o.id AND a.registration = 'N22222'
JOIN users u ON u.organization_id = o.id AND u.role = 'technician'
WHERE o.name = 'Global Airlines';

-- =====================================================
-- SAMPLE WORK ORDER TASKS
-- =====================================================

-- Insert sample tasks for Annual Inspection work order
INSERT INTO work_order_tasks (work_order_id, task_number, title, description, status, assigned_to, estimated_hours) 
SELECT 
    wo.id, 
    1, 
    'Airframe Inspection', 
    'Inspect airframe structure for damage, corrosion, and wear', 
    'in_progress', 
    wo.assigned_to, 
    8.0
FROM work_orders wo 
WHERE wo.work_order_number = 'WO-2024-001';

INSERT INTO work_order_tasks (work_order_id, task_number, title, description, status, assigned_to, estimated_hours) 
SELECT 
    wo.id, 
    2, 
    'Powerplant Inspection', 
    'Inspect engines, propellers, and related systems', 
    'pending', 
    wo.assigned_to, 
    6.0
FROM work_orders wo 
WHERE wo.work_order_number = 'WO-2024-001';

INSERT INTO work_order_tasks (work_order_id, task_number, title, description, status, assigned_to, estimated_hours) 
SELECT 
    wo.id, 
    3, 
    'Systems Testing', 
    'Test all aircraft systems including electrical, hydraulic, and avionics', 
    'pending', 
    wo.assigned_to, 
    10.0
FROM work_orders wo 
WHERE wo.work_order_number = 'WO-2024-001';

-- =====================================================
-- SAMPLE PARTS
-- =====================================================

-- Insert sample parts for SkyTech Aviation MRO
INSERT INTO parts (organization_id, part_number, description, manufacturer, part_type, unit_cost, min_stock_level, current_stock, location, certification_required, status) 
SELECT id, 'P001', 'Oil Filter Element', 'Champion Aerospace', 'consumable', 45.00, 10, 25, 'Warehouse A - Shelf 1', true, 'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO parts (organization_id, part_number, description, manufacturer, part_type, unit_cost, min_stock_level, current_stock, location, certification_required, status) 
SELECT id, 'P002', 'Landing Gear Strut', 'Messier-Dowty', 'rotable', 2500.00, 2, 3, 'Warehouse B - Section 3', true, 'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO parts (organization_id, part_number, description, manufacturer, part_type, unit_cost, min_stock_level, current_stock, location, certification_required, status) 
SELECT id, 'P003', 'Brake Pads', 'Honeywell', 'consumable', 180.00, 8, 15, 'Warehouse A - Shelf 2', true, 'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

-- Insert sample parts for Global Airlines
INSERT INTO parts (organization_id, part_number, description, manufacturer, part_type, unit_cost, min_stock_level, current_stock, location, certification_required, status) 
SELECT id, 'P004', 'Tire Assembly', 'Goodyear Aviation', 'expendable', 1200.00, 4, 8, 'Main Hangar - Parts Room', true, 'active'
FROM organizations WHERE name = 'Global Airlines';

INSERT INTO parts (organization_id, part_number, description, manufacturer, part_type, unit_cost, min_stock_level, current_stock, location, certification_required, status) 
SELECT id, 'P005', 'Hydraulic Pump', 'Eaton Aerospace', 'rotable', 3500.00, 1, 2, 'Main Hangar - Parts Room', true, 'active'
FROM organizations WHERE name = 'Global Airlines';

-- =====================================================
-- SAMPLE PARTS COMPLIANCE
-- =====================================================

-- Insert sample compliance records for parts
INSERT INTO parts_compliance (part_id, certification_type, certification_number, issued_by, issue_date, expiry_date, status) 
SELECT 
    p.id, 
    'FAA 8130-3', 
    '8130-2024-001', 
    'Champion Aerospace', 
    '2024-01-01', 
    '2026-01-01', 
    'valid'
FROM parts p 
WHERE p.part_number = 'P001';

INSERT INTO parts_compliance (part_id, certification_type, certification_number, issued_by, issue_date, expiry_date, status) 
SELECT 
    p.id, 
    'EASA Form 1', 
    'EASA-2024-001', 
    'Messier-Dowty', 
    '2024-01-01', 
    '2027-01-01', 
    'valid'
FROM parts p 
WHERE p.part_number = 'P002';

-- =====================================================
-- SAMPLE INSPECTIONS
-- =====================================================

-- Insert sample inspections
INSERT INTO inspections (organization_id, aircraft_id, inspection_type, inspector_id, inspection_date, status, compliance_status, findings, next_inspection_date) 
SELECT 
    o.id, 
    a.id, 
    'annual', 
    u.id, 
    '2024-01-15', 
    'completed', 
    'compliant', 
    ARRAY['All systems operating within normal parameters', 'Minor wear on brake pads - monitor condition'], 
    '2025-01-15'
FROM organizations o
JOIN aircraft a ON a.organization_id = o.id AND a.registration = 'N12345'
JOIN users u ON u.organization_id = o.id AND u.role = 'inspector'
WHERE o.name = 'SkyTech Aviation MRO';

INSERT INTO inspections (organization_id, aircraft_id, inspection_type, inspector_id, inspection_date, status, compliance_status, findings, next_inspection_date) 
SELECT 
    o.id, 
    a.id, 
    'preflight', 
    u.id, 
    '2024-01-20', 
    'completed', 
    'compliant', 
    ARRAY['Aircraft ready for flight'], 
    '2024-01-21'
FROM organizations o
JOIN aircraft a ON a.organization_id = o.id AND a.registration = 'N22222'
JOIN users u ON u.organization_id = o.id AND u.role = 'technician'
WHERE o.name = 'Global Airlines';

-- =====================================================
-- SAMPLE COMPLIANCE EVENTS
-- =====================================================

-- Insert sample compliance events
INSERT INTO compliance_events (organization_id, event_type, severity, title, description, affected_areas, regulatory_authorities, reported_by, assigned_to, status, due_date) 
SELECT 
    o.id, 
    'finding', 
    'medium', 
    'Training Record Update Required', 
    'Several technicians require updated training records for new procedures', 
    ARRAY['Training', 'Personnel'], 
    ARRAY['FAA'], 
    u1.id, 
    u2.id, 
    'open', 
    '2024-02-28'
FROM organizations o
JOIN users u1 ON u1.organization_id = o.id AND u1.role = 'inspector'
JOIN users u2 ON u2.organization_id = o.id AND u2.role = 'manager'
WHERE o.name = 'SkyTech Aviation MRO' AND u1.email = 'inspector@skytech-aviation.com' AND u2.email = 'manager@skytech-aviation.com';

INSERT INTO compliance_events (organization_id, event_type, severity, title, description, affected_areas, regulatory_authorities, reported_by, assigned_to, status, due_date) 
SELECT 
    o.id, 
    'corrective_action', 
    'high', 
    'Engine Oil Leak Investigation', 
    'Investigate and repair engine oil leak on N67890', 
    ARRAY['Maintenance', 'Safety'], 
    ARRAY['FAA', 'EASA'], 
    u1.id, 
    u2.id, 
    'investigating', 
    '2024-01-25'
FROM organizations o
JOIN users u1 ON u1.organization_id = o.id AND u1.role = 'inspector'
JOIN users u2 ON u2.organization_id = o.id AND u2.role = 'technician'
WHERE o.name = 'SkyTech Aviation MRO' AND u1.email = 'inspector@skytech-aviation.com' AND u2.email = 'technician@skytech-aviation.com';

-- =====================================================
-- SAMPLE COMPLIANCE METRICS
-- =====================================================

-- Insert sample compliance metrics
INSERT INTO compliance_metrics (organization_id, metric_name, metric_value, metric_unit, measurement_date, target_value, threshold_min, threshold_max, status) 
SELECT 
    id, 
    'Overall Compliance Score', 
    94.5, 
    'percentage', 
    '2024-01-20', 
    95.0, 
    90.0, 
    100.0, 
    'normal'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO compliance_metrics (organization_id, metric_name, metric_value, metric_unit, measurement_date, target_value, threshold_min, threshold_max, status) 
SELECT 
    id, 
    'Training Compliance', 
    87.2, 
    'percentage', 
    '2024-01-20', 
    90.0, 
    85.0, 
    100.0, 
    'warning'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO compliance_metrics (organization_id, metric_name, metric_value, metric_unit, measurement_date, target_value, threshold_min, threshold_max, status) 
SELECT 
    id, 
    'Documentation Compliance', 
    96.8, 
    'percentage', 
    '2024-01-20', 
    95.0, 
    90.0, 
    100.0, 
    'normal'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

-- =====================================================
-- SAMPLE TRAINING PROGRAMS
-- =====================================================

-- Insert sample training programs
INSERT INTO training_programs (organization_id, program_name, description, duration_hours, certification_required, regulatory_authority, validity_months, status) 
SELECT 
    id, 
    'A&P License Renewal', 
    'Annual renewal training for A&P licensed technicians', 
    16, 
    true, 
    'FAA', 
    12, 
    'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO training_programs (organization_id, program_name, description, duration_hours, certification_required, regulatory_authority, validity_months, status) 
SELECT 
    id, 
    'Safety Management System', 
    'Comprehensive SMS training for all personnel', 
    8, 
    false, 
    'FAA', 
    24, 
    'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO training_programs (organization_id, program_name, description, duration_hours, certification_required, regulatory_authority, validity_months, status) 
SELECT 
    id, 
    'Human Factors Training', 
    'Human factors and error prevention training', 
    4, 
    false, 
    'FAA', 
    12, 
    'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

-- =====================================================
-- SAMPLE USER TRAINING RECORDS
-- =====================================================

-- Insert sample training records
INSERT INTO user_training (user_id, program_id, completion_date, expiry_date, certification_number, status, score) 
SELECT 
    u.id, 
    tp.id, 
    '2024-01-15', 
    '2025-01-15', 
    'TR-2024-001', 
    'completed', 
    95.0
FROM users u
JOIN training_programs tp ON tp.organization_id = u.organization_id
WHERE u.email = 'technician@skytech-aviation.com' AND tp.program_name = 'A&P License Renewal';

INSERT INTO user_training (user_id, program_id, completion_date, expiry_date, certification_number, status, score) 
SELECT 
    u.id, 
    tp.id, 
    '2024-01-10', 
    '2026-01-10', 
    'TR-2024-002', 
    'completed', 
    92.0
FROM users u
JOIN training_programs tp ON tp.organization_id = u.organization_id
WHERE u.email = 'technician@skytech-aviation.com' AND tp.program_name = 'Safety Management System';

-- =====================================================
-- SAMPLE DOCUMENT CATEGORIES
-- =====================================================

-- Insert sample document categories
INSERT INTO document_categories (organization_id, name, description, compliance_required, retention_period_months, status) 
SELECT 
    id, 
    'Maintenance Manuals', 
    'Aircraft maintenance and service manuals', 
    true, 
    120, 
    'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO document_categories (organization_id, name, description, compliance_required, retention_period_months, status) 
SELECT 
    id, 
    'Procedures', 
    'Standard operating procedures and work instructions', 
    true, 
    60, 
    'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

INSERT INTO document_categories (organization_id, name, description, compliance_required, retention_period_months, status) 
SELECT 
    id, 
    'Training Materials', 
    'Training programs and course materials', 
    false, 
    36, 
    'active'
FROM organizations WHERE name = 'SkyTech Aviation MRO';

-- =====================================================
-- SAMPLE DOCUMENTS
-- =====================================================

-- Insert sample documents
INSERT INTO documents (organization_id, category_id, title, document_type, version, status, effective_date, tags) 
SELECT 
    o.id, 
    dc.id, 
    'Boeing 737-800 Maintenance Manual', 
    'manual', 
    'Rev 15', 
    'approved', 
    '2024-01-01', 
    ARRAY['Boeing', '737', 'Maintenance', 'Manual']
FROM organizations o
JOIN document_categories dc ON dc.organization_id = o.id AND dc.name = 'Maintenance Manuals'
WHERE o.name = 'SkyTech Aviation MRO';

INSERT INTO documents (organization_id, category_id, title, document_type, version, status, effective_date, tags) 
SELECT 
    o.id, 
    dc.id, 
    'Annual Inspection Checklist', 
    'checklist', 
    'Rev 8', 
    'approved', 
    '2024-01-01', 
    ARRAY['Inspection', 'Annual', 'Checklist', 'FAA']
FROM organizations o
JOIN document_categories dc ON dc.organization_id = o.id AND dc.name = 'Procedures'
WHERE o.name = 'SkyTech Aviation MRO';

-- =====================================================
-- SAMPLE AIRCRAFT MAINTENANCE RECORDS
-- =====================================================

-- Insert sample aircraft maintenance records
INSERT INTO aircraft_maintenance (aircraft_id, maintenance_type, description, performed_by, start_date, completion_date, flight_hours_before, cycles_before, status, compliance_notes) 
SELECT 
    a.id, 
    'scheduled', 
    '100-hour inspection completed', 
    u.id, 
    '2024-01-10', 
    '2024-01-12', 
    9900, 
    7200, 
    'completed', 
    'All items within limits, aircraft returned to service'
FROM aircraft a
JOIN users u ON u.organization_id = a.organization_id AND u.role = 'technician'
WHERE a.registration = 'N12345' AND u.email = 'technician@skytech-aviation.com';

INSERT INTO aircraft_maintenance (aircraft_id, maintenance_type, description, performed_by, start_date, completion_date, flight_hours_before, cycles_before, status, compliance_notes) 
SELECT 
    a.id, 
    'inspection', 
    'Pre-flight inspection', 
    u.id, 
    '2024-01-20', 
    '2024-01-20', 
    10000, 
    7300, 
    'completed', 
    'Aircraft ready for flight'
FROM aircraft a
JOIN users u ON u.organization_id = a.organization_id AND u.role = 'technician'
WHERE a.registration = 'N22222' AND u.email = 'maintenance@globalairlines.com';

-- =====================================================
-- SAMPLE AUDITS
-- =====================================================

-- Insert sample audits
INSERT INTO audits (organization_id, audit_type, auditor_id, audit_date, scope, findings, compliance_score, status) 
SELECT 
    o.id, 
    'internal', 
    u.id, 
    '2024-01-15', 
    'Annual internal audit covering maintenance, training, and documentation', 
    ARRAY['Training records need updating', 'Documentation is current and complete', 'Maintenance procedures are being followed correctly'], 
    87.5, 
    'completed'
FROM organizations o
JOIN users u ON u.organization_id = o.id AND u.role = 'inspector'
WHERE o.name = 'SkyTech Aviation MRO' AND u.email = 'inspector@skytech-aviation.com';

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Verify data insertion
SELECT 'Organizations' as table_name, COUNT(*) as record_count FROM organizations
UNION ALL
SELECT 'Users', COUNT(*) FROM users
UNION ALL
SELECT 'Aircraft', COUNT(*) FROM aircraft
UNION ALL
SELECT 'Work Orders', COUNT(*) FROM work_orders
UNION ALL
SELECT 'Work Order Tasks', COUNT(*) FROM work_order_tasks
UNION ALL
SELECT 'Parts', COUNT(*) FROM parts
UNION ALL
SELECT 'Parts Compliance', COUNT(*) FROM parts_compliance
UNION ALL
SELECT 'Inspections', COUNT(*) FROM inspections
UNION ALL
SELECT 'Compliance Events', COUNT(*) FROM compliance_events
UNION ALL
SELECT 'Compliance Metrics', COUNT(*) FROM compliance_metrics
UNION ALL
SELECT 'Training Programs', COUNT(*) FROM training_programs
UNION ALL
SELECT 'User Training', COUNT(*) FROM user_training
UNION ALL
SELECT 'Document Categories', COUNT(*) FROM document_categories
UNION ALL
SELECT 'Documents', COUNT(*) FROM documents
UNION ALL
SELECT 'Aircraft Maintenance', COUNT(*) FROM aircraft_maintenance
UNION ALL
SELECT 'Audits', COUNT(*) FROM audits;

-- =====================================================
-- SAMPLE DATA COMPLETION
-- =====================================================

COMMENT ON TABLE organizations IS 'Sample data populated for development and testing';
COMMENT ON TABLE users IS 'Sample users with various roles for testing';
COMMENT ON TABLE aircraft IS 'Sample aircraft for different organizations';
COMMENT ON TABLE work_orders IS 'Sample work orders with various priorities and statuses';
COMMENT ON TABLE parts IS 'Sample parts inventory for testing';
COMMENT ON TABLE inspections IS 'Sample inspection records for compliance testing';

-- Update schema version to indicate sample data has been loaded
INSERT INTO schema_version (version, description) VALUES 
('1.0.1', 'Sample data populated for development and testing');
