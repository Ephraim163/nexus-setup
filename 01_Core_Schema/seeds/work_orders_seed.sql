-- =====================================================
-- WORK ORDERS SEED DATA
-- File: work_orders_seed.sql
-- CloudHangar Nexus - Compliance-First Aviation SaaS
-- =====================================================

-- Insert demo work orders with MSN 12345 for testing
INSERT INTO work_orders (id, org_id, aircraft_msn, tail_number, title, scope, created_by, status, wo_number) VALUES 
('wo-test-001', 'demo-org-001', '12345', 'A6-ABC', 'A320 Landing Gear Inspection', 'Complete landing gear inspection per AMM 32-40-00', 'eng-001', 'open', 'WO-2025-001'),
('wo-test-002', 'demo-org-001', '12345', 'A6-ABC', 'A320 Engine Oil Change', 'Engine oil change and filter replacement', 'eng-001', 'in_progress', 'WO-2025-002'),
('wo-test-003', 'demo-org-001', '12346', 'A6-DEF', 'A320 Brake Inspection', 'Brake system inspection and maintenance', 'eng-001', 'review', 'WO-2025-003'),
('wo-test-004', 'demo-org-001', '12347', 'A6-GHI', 'A320 Avionics Check', 'Avionics system functional check', 'eng-001', 'completed', 'WO-2025-004')
ON CONFLICT (id) DO NOTHING;

-- Insert corresponding tasks for the work orders
INSERT INTO tasks (id, org_id, work_order_id, title, description, requires_inspection, rii_required, status, priority, assigned_to, aircraft_msn, tail_number, created_by) VALUES 
('task-test-001', 'demo-org-001', 'wo-test-001', 'Landing Gear Visual Inspection', 'Perform visual inspection of landing gear components', true, false, 'READY', 'HIGH', 'tech-001', '12345', 'A6-ABC', 'eng-001'),
('task-test-002', 'demo-org-001', 'wo-test-001', 'Landing Gear Extension Test', 'Test landing gear extension and retraction', true, true, 'IN_WORK', 'CRITICAL', 'tech-002', '12345', 'A6-ABC', 'eng-001'),
('task-test-003', 'demo-org-001', 'wo-test-002', 'Engine Oil Drain', 'Drain engine oil and remove filter', false, false, 'READY', 'MEDIUM', 'tech-001', '12345', 'A6-ABC', 'eng-001'),
('task-test-004', 'demo-org-001', 'wo-test-002', 'Engine Oil Fill', 'Install new filter and fill with oil', false, false, 'READY', 'MEDIUM', 'tech-001', '12345', 'A6-ABC', 'eng-001')
ON CONFLICT (id) DO NOTHING;

-- Verify the data
SELECT 
    'Work Orders' as table_name,
    COUNT(*) as count
FROM work_orders 
WHERE org_id = 'demo-org-001'

UNION ALL

SELECT 
    'Tasks' as table_name,
    COUNT(*) as count
FROM tasks 
WHERE org_id = 'demo-org-001'

UNION ALL

SELECT 
    'MSN 12345 Work Orders' as table_name,
    COUNT(*) as count
FROM work_orders 
WHERE org_id = 'demo-org-001' AND aircraft_msn = '12345';
