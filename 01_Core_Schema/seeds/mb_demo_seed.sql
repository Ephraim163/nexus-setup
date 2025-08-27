-- =====================================================
-- MAINTENANCE BAY DEMO SEED DATA
-- File: mb_demo_seed.sql
-- CloudHangar Nexus - Compliance-First Aviation SaaS
-- =====================================================

-- Insert demo organization
INSERT INTO orgs (id, name, type, status) VALUES 
('demo-org-001', 'Demo Aviation MRO', 'mro', 'active')
ON CONFLICT (id) DO NOTHING;

-- Insert demo users with different roles
INSERT INTO users (id, email, full_name, role, is_active) VALUES 
('tech-001', 'tech1@demo.com', 'John Mechanic', 'technician', true),
('tech-002', 'tech2@demo.com', 'Sarah Avionics', 'technician', true),
('insp-001', 'insp1@demo.com', 'Mike Inspector', 'inspector', true),
('rii-001', 'rii1@demo.com', 'Lisa RII', 'inspector', true),
('eng-001', 'eng1@demo.com', 'Tom Engineer', 'engineer', true)
ON CONFLICT (id) DO NOTHING;

-- Insert user profiles
INSERT INTO user_profiles (user_id, org_id, role, permissions) VALUES 
('tech-001', 'demo-org-001', 'technician', '["read_work_orders", "update_work_orders", "sign_tasks"]'),
('tech-002', 'demo-org-001', 'technician', '["read_work_orders", "update_work_orders", "sign_tasks"]'),
('insp-001', 'demo-org-001', 'inspector', '["read_work_orders", "sign_inspections", "approve_ndt_results"]'),
('rii-001', 'demo-org-001', 'inspector', '["read_work_orders", "rii_signoff", "final_inspection"]'),
('eng-001', 'demo-org-001', 'engineer', '["read_work_orders", "create_work_orders", "approve_engineering"]')
ON CONFLICT (user_id, org_id) DO NOTHING;

-- Insert demo work order
INSERT INTO work_orders (id, org_id, aircraft_msn, tail_number, title, scope, created_by, status) VALUES 
('wo-001', 'demo-org-001', '12345', 'A6-ABC', 'A320 Landing Gear Inspection', 'Complete landing gear inspection per AMM 32-40-00', 'eng-001', 'READY_FOR_TECH')
ON CONFLICT (id) DO NOTHING;

-- Insert demo tasks with different statuses
INSERT INTO tasks (id, org_id, work_order_id, title, description, requires_inspection, rii_required, status, priority, assigned_to, aircraft_msn, tail_number, created_by) VALUES 
('task-001', 'demo-org-001', 'wo-001', 'Landing Gear Visual Inspection', 'Perform visual inspection of landing gear components', true, false, 'READY', 'HIGH', 'tech-001', '12345', 'A6-ABC', 'eng-001'),
('task-002', 'demo-org-001', 'wo-001', 'Landing Gear Extension Test', 'Test landing gear extension and retraction', true, true, 'IN_WORK', 'CRITICAL', 'tech-002', '12345', 'A6-ABC', 'eng-001'),
('task-003', 'demo-org-001', 'wo-001', 'Landing Gear Lubrication', 'Apply specified lubricant to landing gear', false, false, 'AWAITING_INSPECTION', 'MEDIUM', 'tech-001', '12345', 'A6-ABC', 'eng-001')
ON CONFLICT (id) DO NOTHING;

-- Insert task steps for task-001
INSERT INTO task_steps (id, task_id, step_no, text, status) VALUES 
('step-001-1', 'task-001', 1, 'Remove landing gear access panels', 'PENDING'),
('step-001-2', 'task-001', 2, 'Inspect landing gear strut for damage', 'PENDING'),
('step-001-3', 'task-001', 3, 'Check landing gear door seals', 'PENDING'),
('step-001-4', 'task-001', 4, 'Verify landing gear position indicators', 'PENDING')
ON CONFLICT (id) DO NOTHING;

-- Insert task steps for task-002
INSERT INTO task_steps (id, task_id, step_no, text, status) VALUES 
('step-002-1', 'task-002', 1, 'Connect hydraulic test equipment', 'COMPLETED'),
('step-002-2', 'task-002', 2, 'Perform landing gear extension test', 'COMPLETED'),
('step-002-3', 'task-002', 3, 'Perform landing gear retraction test', 'COMPLETED'),
('step-002-4', 'task-002', 4, 'Verify emergency extension system', 'PENDING')
ON CONFLICT (id) DO NOTHING;

-- Insert task steps for task-003
INSERT INTO task_steps (id, task_id, step_no, text, status) VALUES 
('step-003-1', 'task-003', 1, 'Clean landing gear components', 'COMPLETED'),
('step-003-2', 'task-003', 2, 'Apply specified lubricant', 'COMPLETED'),
('step-003-3', 'task-003', 3, 'Verify lubrication coverage', 'COMPLETED')
ON CONFLICT (id) DO NOTHING;

-- Insert signoffs for completed steps
INSERT INTO signoffs (id, org_id, task_id, step_id, role, signed_by, remarks) VALUES 
('signoff-001', 'demo-org-001', 'task-002', 'step-002-1', 'TECH', 'tech-002', 'Hydraulic equipment connected and tested'),
('signoff-002', 'demo-org-001', 'task-002', 'step-002-2', 'TECH', 'tech-002', 'Extension test completed successfully'),
('signoff-003', 'demo-org-001', 'task-002', 'step-002-3', 'TECH', 'tech-002', 'Retraction test completed successfully'),
('signoff-004', 'demo-org-001', 'task-003', 'step-003-1', 'TECH', 'tech-001', 'Components cleaned per procedure'),
('signoff-005', 'demo-org-001', 'task-003', 'step-003-2', 'TECH', 'tech-001', 'Lubricant applied per specification'),
('signoff-006', 'demo-org-001', 'task-003', 'step-003-3', 'TECH', 'tech-001', 'Lubrication coverage verified')
ON CONFLICT (id) DO NOTHING;

-- Insert inspection for task-003
INSERT INTO inspections (id, org_id, task_id, inspector_id, result, notes) VALUES 
('insp-001', 'demo-org-001', 'task-003', 'insp-001', 'PASS', 'Lubrication properly applied and verified')
ON CONFLICT (id) DO NOTHING;

-- Insert signoff for inspection
INSERT INTO signoffs (id, org_id, task_id, step_id, role, signed_by, remarks) VALUES 
('signoff-007', 'demo-org-001', 'task-003', NULL, 'INSP', 'insp-001', 'Inspection completed - PASS')
ON CONFLICT (id) DO NOTHING;

-- Insert task references
INSERT INTO task_references (id, org_id, task_id, ref_type, ref_code, ref_rev) VALUES 
('ref-001', 'demo-org-001', 'task-001', 'AMM', '32-40-00', 'Rev 45'),
('ref-002', 'demo-org-001', 'task-002', 'AMM', '32-40-10', 'Rev 45'),
('ref-003', 'demo-org-001', 'task-003', 'AMM', '12-15-00', 'Rev 45'),
('ref-004', 'demo-org-001', 'task-001', 'IPC', '32-40-00-01', 'Rev 45')
ON CONFLICT (id) DO NOTHING;

-- Insert parts used
INSERT INTO parts_used (id, org_id, task_id, part_no, serial_no, qty, batch_lot, issued_by) VALUES 
('part-001', 'demo-org-001', 'task-003', 'LUB-001', NULL, 1, 'BATCH-2025-001', 'tech-001')
ON CONFLICT (id) DO NOTHING;

-- Insert chemicals used
INSERT INTO chemicals_used (id, org_id, task_id, chemical_name, spec_ref, qty, unit, batch_lot, expiry, recorded_by) VALUES 
('chem-001', 'demo-org-001', 'task-003', 'Landing Gear Lubricant', 'MS-25-1', 0.5, 'L', 'CHEM-2025-001', '2026-12-31', 'tech-001')
ON CONFLICT (id) DO NOTHING;

-- Update task statuses based on completed steps
UPDATE tasks SET status = 'AWAITING_INSPECTION' WHERE id = 'task-003';

-- Verify data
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
    'Task Steps' as table_name,
    COUNT(*) as count
FROM task_steps ts
JOIN tasks t ON ts.task_id = t.id
WHERE t.org_id = 'demo-org-001'

UNION ALL

SELECT 
    'Signoffs' as table_name,
    COUNT(*) as count
FROM signoffs 
WHERE org_id = 'demo-org-001'

UNION ALL

SELECT 
    'Inspections' as table_name,
    COUNT(*) as count
FROM inspections 
WHERE org_id = 'demo-org-001';
