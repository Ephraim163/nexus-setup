-- Migration: Compliance Core Sample Data
-- Source: Adding sample data for the 12 compliance cores

-- Sample CRS Items
INSERT INTO public.crs_items (crs_number, title, description, status, aircraft_id, work_order_id, due_date, compliance_impact, regulatory_clauses, assigned_reviewer_id, created_by) VALUES
('CRS-2024-001', 'Engine Oil Analysis Review', 'Review engine oil analysis results for compliance with EASA Part M.A.301', 'pending', 
 (SELECT id FROM public.aircraft WHERE tail_number = 'N12345' LIMIT 1),
 (SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-001' LIMIT 1),
 '2024-02-15', 'Critical for engine maintenance compliance', 
 ARRAY['EASA Part M.A.301', 'FAA 14 CFR 43.13'],
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1)),

('CRS-2024-002', 'Landing Gear Hydraulic System Review', 'Review landing gear hydraulic system maintenance for compliance', 'in_review',
 (SELECT id FROM public.aircraft WHERE tail_number = 'N12345' LIMIT 1),
 (SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-001' LIMIT 1),
 '2024-02-20', 'Required for airworthiness certification',
 ARRAY['EASA Part M.A.301', 'GCAA CAR M.A.301'],
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1));

-- Sample RII Items
INSERT INTO public.rii_items (rii_number, title, description, status, aircraft_id, work_order_id, inspector_id, compliance_status, regulatory_requirements, inspection_date, findings, created_by) VALUES
('RII-2024-001', 'Landing Gear Inspection', 'Required inspection of landing gear components after hydraulic seal replacement', 'completed',
 (SELECT id FROM public.aircraft WHERE tail_number = 'N12345' LIMIT 1),
 (SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-001' LIMIT 1),
 (SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1),
 'compliant', ARRAY['EASA Part M.A.301', 'FAA 14 CFR 43.13'], '2024-01-25',
 'All landing gear components inspected and found serviceable. Hydraulic seals properly installed and tested.',
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1)),

('RII-2024-002', 'Engine Oil System Inspection', 'Inspection of engine oil system after oil change', 'pending',
 (SELECT id FROM public.aircraft WHERE tail_number = 'N67890' LIMIT 1),
 (SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-002' LIMIT 1),
 (SELECT id FROM public.users WHERE email = 'tech2@cloudhangar.com' LIMIT 1),
 'pending', ARRAY['EASA Part M.A.301'], NULL, NULL,
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1));

-- Sample Tool Loans
INSERT INTO public.tool_loans (tool_id, borrower_id, expected_return_date, status, location, notes, created_by) VALUES
((SELECT id FROM public.tools WHERE tool_number = 'T002' LIMIT 1),
 (SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1),
 NOW() + INTERVAL '4 hours', 'checked_out', 'Hangar 1', 'Working on landing gear seals',
 (SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1)),

((SELECT id FROM public.tools WHERE tool_number = 'T001' LIMIT 1),
 (SELECT id FROM public.users WHERE email = 'tech2@cloudhangar.com' LIMIT 1),
 NOW() + INTERVAL '2 hours', 'checked_out', 'Hangar 2', 'Engine oil change measurements',
 (SELECT id FROM public.users WHERE email = 'tech2@cloudhangar.com' LIMIT 1));

-- Sample Calibration Records
INSERT INTO public.calibration_records (tool_id, calibration_date, next_calibration_date, technician_id, certificate_number, status, calibration_standard, notes) VALUES
((SELECT id FROM public.tools WHERE tool_number = 'T001' LIMIT 1),
 '2024-01-15', '2024-07-15', 
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 'CAL-2024-001', 'calibrated', 'ISO 17025', 'Calibrated to NIST traceable standards'),

((SELECT id FROM public.tools WHERE tool_number = 'T002' LIMIT 1),
 '2024-01-20', '2024-07-20',
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 'CAL-2024-002', 'calibrated', 'ISO 17025', 'Torque wrench calibrated to manufacturer specifications'),

((SELECT id FROM public.tools WHERE tool_number = 'T003' LIMIT 1),
 '2024-01-15', '2024-06-15',
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 'CAL-2024-003', 'calibrated', 'ISO 17025', 'Micrometer calibrated to NIST traceable standards');

-- Sample Tasks
INSERT INTO public.tasks (work_order_id, title, description, status, priority, assigned_technician_id, estimated_hours, actual_hours, created_by) VALUES
((SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-001' LIMIT 1),
 'Remove landing gear hydraulic seals', 'Remove old hydraulic seals from landing gear strut', 'completed', 'high',
 (SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1), 2.0, 2.0,
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1)),

((SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-001' LIMIT 1),
 'Install new hydraulic seals', 'Install new hydraulic seals in landing gear strut', 'completed', 'high',
 (SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1), 3.0, 3.0,
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1)),

((SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-001' LIMIT 1),
 'Test hydraulic system', 'Pressure test landing gear hydraulic system', 'in_progress', 'high',
 (SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1), 3.0, NULL,
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1)),

((SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-002' LIMIT 1),
 'Drain engine oil', 'Drain old engine oil from engine sump', 'completed', 'medium',
 (SELECT id FROM public.users WHERE email = 'tech2@cloudhangar.com' LIMIT 1), 1.0, 1.0,
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1)),

((SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-002' LIMIT 1),
 'Replace oil filter', 'Remove old oil filter and install new one', 'completed', 'medium',
 (SELECT id FROM public.users WHERE email = 'tech2@cloudhangar.com' LIMIT 1), 1.0, 1.0,
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1)),

((SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-002' LIMIT 1),
 'Fill with new oil', 'Fill engine with new oil to proper level', 'in_progress', 'medium',
 (SELECT id FROM public.users WHERE email = 'tech2@cloudhangar.com' LIMIT 1), 1.0, NULL,
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1));

-- Sample Findings
INSERT INTO public.findings (work_order_id, task_id, title, description, severity, status, regulatory_impact, corrective_action, assigned_to, due_date, created_by) VALUES
((SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-001' LIMIT 1),
 (SELECT id FROM public.tasks WHERE title = 'Remove landing gear hydraulic seals' LIMIT 1),
 'Minor wear on hydraulic seal surface', 'Slight wear detected on hydraulic seal contact surface', 'low', 'resolved',
 'EASA Part M.A.301 compliance maintained', 'Surface cleaned and new seals installed', 
 (SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1), '2024-01-25',
 (SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1)),

((SELECT id FROM public.work_orders WHERE wo_number = 'WO-2024-002' LIMIT 1),
 (SELECT id FROM public.tasks WHERE title = 'Replace oil filter' LIMIT 1),
 'Oil filter housing gasket replacement', 'Oil filter housing gasket shows signs of deterioration', 'medium', 'open',
 'FAA 14 CFR 43.13 compliance required', 'Replace gasket with new OEM part',
 (SELECT id FROM public.users WHERE email = 'tech2@cloudhangar.com' LIMIT 1), '2024-02-01',
 (SELECT id FROM public.users WHERE email = 'tech2@cloudhangar.com' LIMIT 1));

-- Sample Safety Reports
INSERT INTO public.safety_reports (report_number, title, description, severity, status, reporter_id, assigned_investigator_id, aircraft_id, incident_date, location, corrective_actions, created_at) VALUES
('SR-2024-001', 'Minor hydraulic fluid leak during maintenance', 'Small hydraulic fluid leak detected during landing gear maintenance', 'low', 'resolved',
 (SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1),
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 (SELECT id FROM public.aircraft WHERE tail_number = 'N12345' LIMIT 1), '2024-01-25', 'Hangar 1',
 ARRAY['Immediate cleanup of spilled fluid', 'Inspection of hydraulic system', 'Verification of seal installation'],
 '2024-01-25 10:30:00'),

('SR-2024-002', 'Tool calibration due warning', 'Several tools approaching calibration due date', 'medium', 'open',
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1), NULL, '2024-01-26', 'Tool Crib',
 ARRAY['Schedule calibration for overdue tools', 'Review calibration schedule', 'Implement early warning system'],
 '2024-01-26 09:15:00');

-- Sample Training Records
INSERT INTO public.training_records (user_id, training_type, title, description, start_date, completion_date, expiry_date, status, certificate_number, training_provider, regulatory_requirement, created_at) VALUES
((SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1),
 'Aircraft Maintenance', 'Boeing 737 Type Rating', 'Type rating training for Boeing 737 aircraft', '2023-06-01', '2023-08-15', '2025-08-15',
 'completed', 'TR-B737-2023-001', 'Boeing Training Center', 'EASA Part 66 Type Rating',
 '2023-06-01 00:00:00'),

((SELECT id FROM public.users WHERE email = 'tech2@cloudhangar.com' LIMIT 1),
 'Safety Training', 'SMS Awareness Training', 'Safety Management System awareness training', '2024-01-15', '2024-01-15', '2025-01-15',
 'completed', 'SMS-2024-001', 'CloudHangar Training', 'EASA Part 145.A.30',
 '2024-01-15 00:00:00'),

((SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 'Quality Assurance', 'Internal Auditor Training', 'Training for conducting internal quality audits', '2023-12-01', '2023-12-15', '2024-12-15',
 'completed', 'IA-2023-001', 'Quality Training Institute', 'ISO 9001:2015',
 '2023-12-01 00:00:00');

-- Sample Licenses
INSERT INTO public.licenses (user_id, license_type, license_number, issuing_authority, issue_date, expiry_date, status, restrictions, regulatory_requirements, created_at) VALUES
((SELECT id FROM public.users WHERE email = 'tech1@cloudhangar.com' LIMIT 1),
 'A&P License', 'A&P-12345', 'FAA', '2020-06-15', '2025-06-15', 'active',
 ARRAY['Limited to aircraft under 12,500 lbs', 'No turbine engine work'],
 ARRAY['FAA 14 CFR Part 65', 'EASA Part 66'],
 '2020-06-15 00:00:00'),

((SELECT id FROM public.users WHERE email = 'tech2@cloudhangar.com' LIMIT 1),
 'EASA Part 66', 'EASA-67890', 'EASA', '2021-03-20', '2026-03-20', 'active',
 ARRAY['Limited to line maintenance', 'No base maintenance'],
 ARRAY['EASA Part 66', 'EASA Part 145'],
 '2021-03-20 00:00:00'),

((SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 'Quality Manager', 'QM-2023-001', 'EASA', '2023-01-15', '2028-01-15', 'active',
 ARRAY['Quality management only', 'No direct maintenance'],
 ARRAY['EASA Part 145.A.30', 'ISO 9001:2015'],
 '2023-01-15 00:00:00');

-- Sample Quality Audits
INSERT INTO public.quality_audits (audit_number, title, audit_type, status, auditor_id, auditee_id, scheduled_date, actual_date, scope, findings, corrective_actions, compliance_score, regulatory_standards, created_by, created_at) VALUES
('QA-2024-001', 'Monthly Tool Calibration Audit', 'Internal', 'completed',
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1),
 '2024-01-20', '2024-01-20', 'Tool calibration compliance and procedures',
 ARRAY['Two tools overdue for calibration', 'Calibration records incomplete for one tool'],
 ARRAY['Immediate calibration of overdue tools', 'Update calibration tracking system'],
 85.5, ARRAY['EASA Part 145.A.25', 'ISO 9001:2015'],
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 '2024-01-20 00:00:00'),

('QA-2024-002', 'Work Order Documentation Review', 'Internal', 'in_progress',
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 (SELECT id FROM public.users WHERE email = 'manager@cloudhangar.com' LIMIT 1),
 '2024-01-25', '2024-01-25', 'Work order documentation and compliance',
 ARRAY['Some work orders missing regulatory clause references'],
 ARRAY['Update work order template', 'Train technicians on regulatory requirements'],
 NULL, ARRAY['EASA Part 145.A.25', 'FAA 14 CFR Part 145'],
 (SELECT id FROM public.users WHERE email = 'quality@cloudhangar.com' LIMIT 1),
 '2024-01-25 00:00:00');

-- Sample Suppliers
INSERT INTO public.suppliers (supplier_name, supplier_code, contact_person, email, phone, address, status, approval_date, expiry_date, regulatory_approvals, quality_rating, created_at) VALUES
('AeroParts International', 'API-001', 'John Smith', 'john.smith@aeroparts.com', '+1-555-0101', '123 Aviation Blvd, Seattle, WA 98101', 'active',
 '2023-01-15', '2025-01-15', ARRAY['FAA PMA', 'EASA Part 21G'], 4.8,
 '2023-01-15 00:00:00'),

('Global Tool Supply', 'GTS-002', 'Sarah Johnson', 'sarah.johnson@globaltools.com', '+1-555-0102', '456 Tool Street, Miami, FL 33101', 'active',
 '2023-03-20', '2025-03-20', ARRAY['ISO 17025', 'NIST Traceable'], 4.6,
 '2023-03-20 00:00:00'),

('Aviation Training Center', 'ATC-003', 'Mike Wilson', 'mike.wilson@aviationtraining.com', '+1-555-0103', '789 Training Ave, Dallas, TX 75201', 'active',
 '2023-06-10', '2025-06-10', ARRAY['FAA Approved', 'EASA Approved'], 4.9,
 '2023-06-10 00:00:00');

-- Update tools table with calibration due status
UPDATE public.tools 
SET calibration_due = CASE 
  WHEN next_calibration_date <= CURRENT_DATE + INTERVAL '30 days' THEN true 
  ELSE false 
END
WHERE id IN (SELECT id FROM public.tools);

-- Update work orders with compliance status based on findings
UPDATE public.work_orders 
SET compliance_status = CASE 
  WHEN EXISTS (SELECT 1 FROM public.findings f WHERE f.work_order_id = work_orders.id AND f.status = 'open') THEN 'pending'
  WHEN EXISTS (SELECT 1 FROM public.findings f WHERE f.work_order_id = work_orders.id AND f.severity = 'critical') THEN 'non_compliant'
  ELSE 'compliant'
END
WHERE id IN (SELECT id FROM public.work_orders);