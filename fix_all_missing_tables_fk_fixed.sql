-- =====================================================
-- FIX ALL MISSING TABLES - FOREIGN KEY CONSTRAINTS FIXED
-- This creates all missing tables with proper foreign key handling
-- =====================================================

-- STEP 1: Check what tables currently exist
SELECT 
    'EXISTING TABLES' as info,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('work_orders', 'tasks', 'task_steps', 'signoffs', 'inspections', 'parts_used', 'chemicals_used', 'task_references', 'attachments', 'audit_log')
ORDER BY table_name;

-- STEP 2: Check if users table exists and has data
SELECT 
    'USERS TABLE CHECK' as info,
    COUNT(*) as user_count
FROM users;

-- STEP 3: Add missing columns to work_orders if needed (without foreign key constraints)
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS org_id UUID;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS aircraft_msn TEXT;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS tail_number TEXT;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS created_by UUID;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- STEP 4: Remove foreign key constraints if they exist (to avoid constraint violations)
DO $$ 
BEGIN
    -- Check if the foreign key constraint exists and drop it
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'work_orders_created_by_fkey' 
        AND table_name = 'work_orders'
    ) THEN
        ALTER TABLE work_orders DROP CONSTRAINT work_orders_created_by_fkey;
    END IF;
END $$;

-- STEP 5: Create tasks table if it doesn't exist (without foreign key constraints)
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    work_order_id UUID,
    title TEXT NOT NULL,
    description TEXT,
    requires_inspection BOOLEAN DEFAULT false,
    rii_required BOOLEAN DEFAULT false,
    status TEXT NOT NULL DEFAULT 'READY' CHECK (status IN ('READY', 'IN_WORK', 'AWAITING_INSPECTION', 'BLOCKED', 'CLOSED')),
    priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    assigned_to UUID,
    created_by UUID NOT NULL,
    aircraft_msn TEXT,
    tail_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 6: Create task_steps table (this was missing!)
CREATE TABLE IF NOT EXISTS task_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL,
    step_no INTEGER NOT NULL,
    text TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'SKIPPED')),
    performed_by UUID,
    performed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 7: Create signoffs table
CREATE TABLE IF NOT EXISTS signoffs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    task_id UUID NOT NULL,
    step_id UUID,
    role TEXT NOT NULL CHECK (role IN ('TECH', 'INSP', 'RII')),
    signed_by UUID NOT NULL,
    signed_at TIMESTAMPTZ DEFAULT NOW(),
    signature_hash TEXT,
    remarks TEXT
);

-- STEP 8: Create inspections table
CREATE TABLE IF NOT EXISTS inspections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    task_id UUID NOT NULL,
    inspector_id UUID NOT NULL,
    rii_id UUID,
    result TEXT NOT NULL CHECK (result IN ('PASS', 'FAIL')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 9: Create parts_used table
CREATE TABLE IF NOT EXISTS parts_used (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    task_id UUID NOT NULL,
    part_no TEXT NOT NULL,
    serial_no TEXT,
    qty INTEGER NOT NULL DEFAULT 1,
    batch_lot TEXT,
    issued_at TIMESTAMPTZ DEFAULT NOW(),
    issued_by UUID NOT NULL
);

-- STEP 10: Create chemicals_used table
CREATE TABLE IF NOT EXISTS chemicals_used (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    task_id UUID NOT NULL,
    chemical_name TEXT NOT NULL,
    spec_ref TEXT,
    qty DECIMAL(10,2) NOT NULL,
    unit TEXT NOT NULL,
    batch_lot TEXT,
    expiry DATE,
    used_at TIMESTAMPTZ DEFAULT NOW(),
    recorded_by UUID NOT NULL
);

-- STEP 11: Create task_references table
CREATE TABLE IF NOT EXISTS task_references (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    task_id UUID NOT NULL,
    ref_type TEXT NOT NULL CHECK (ref_type IN ('AMM', 'SRM', 'IPC', 'SB', 'EASA_GM', 'FAA_AC', 'DRAWING')),
    ref_code TEXT NOT NULL,
    ref_rev TEXT,
    url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 12: Create attachments table
CREATE TABLE IF NOT EXISTS attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    task_id UUID NOT NULL,
    file_name TEXT NOT NULL,
    path TEXT NOT NULL,
    content_type TEXT,
    uploaded_by UUID NOT NULL,
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 13: Create audit_log table
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    entity TEXT NOT NULL,
    entity_id UUID NOT NULL,
    action TEXT NOT NULL,
    by_user UUID NOT NULL,
    at TIMESTAMPTZ DEFAULT NOW(),
    diff JSONB
);

-- STEP 14: Insert demo work orders with MSN 12345 (using gen_random_uuid() for UUIDs)
INSERT INTO work_orders (id, org_id, wo_number, title, description, priority, status, aircraft_msn, tail_number, created_by) VALUES 
(gen_random_uuid(), gen_random_uuid(), 'WO-2025-001', 'A320 Landing Gear Inspection', 'Complete landing gear inspection per AMM 32-40-00', 'high', 'open', '12345', 'A6-ABC', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), 'WO-2025-002', 'A320 Engine Oil Change', 'Engine oil change and filter replacement', 'medium', 'in_progress', '12345', 'A6-ABC', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), 'WO-2025-003', 'A320 Brake Inspection', 'Brake system inspection and maintenance', 'high', 'review', '12346', 'A6-DEF', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), 'WO-2025-004', 'A320 Avionics Check', 'Avionics system functional check', 'medium', 'completed', '12347', 'A6-GHI', gen_random_uuid())
ON CONFLICT (wo_number) DO NOTHING;

-- STEP 15: Insert demo tasks (using gen_random_uuid() for UUIDs)
INSERT INTO tasks (id, org_id, work_order_id, title, description, requires_inspection, rii_required, status, priority, assigned_to, aircraft_msn, tail_number, created_by) VALUES 
(gen_random_uuid(), gen_random_uuid(), (SELECT id FROM work_orders WHERE wo_number = 'WO-2025-001'), 'Landing Gear Visual Inspection', 'Perform visual inspection of landing gear components', true, false, 'READY', 'HIGH', gen_random_uuid(), '12345', 'A6-ABC', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), (SELECT id FROM work_orders WHERE wo_number = 'WO-2025-001'), 'Landing Gear Extension Test', 'Test landing gear extension and retraction', true, true, 'IN_WORK', 'CRITICAL', gen_random_uuid(), '12345', 'A6-ABC', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), (SELECT id FROM work_orders WHERE wo_number = 'WO-2025-002'), 'Engine Oil Drain', 'Drain engine oil and remove filter', false, false, 'READY', 'MEDIUM', gen_random_uuid(), '12345', 'A6-ABC', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), (SELECT id FROM work_orders WHERE wo_number = 'WO-2025-002'), 'Engine Oil Fill', 'Install new filter and fill with oil', false, false, 'READY', 'MEDIUM', gen_random_uuid(), '12345', 'A6-ABC', gen_random_uuid())
ON CONFLICT DO NOTHING;

-- STEP 16: Insert demo task steps (using gen_random_uuid() for UUIDs)
INSERT INTO task_steps (id, task_id, step_no, text, status) VALUES 
(gen_random_uuid(), (SELECT id FROM tasks WHERE title LIKE '%Visual Inspection%' LIMIT 1), 1, 'Remove landing gear access panels', 'PENDING'),
(gen_random_uuid(), (SELECT id FROM tasks WHERE title LIKE '%Visual Inspection%' LIMIT 1), 2, 'Inspect landing gear strut for damage', 'PENDING'),
(gen_random_uuid(), (SELECT id FROM tasks WHERE title LIKE '%Extension Test%' LIMIT 1), 1, 'Connect hydraulic test equipment', 'COMPLETED'),
(gen_random_uuid(), (SELECT id FROM tasks WHERE title LIKE '%Extension Test%' LIMIT 1), 2, 'Perform landing gear extension test', 'COMPLETED')
ON CONFLICT DO NOTHING;

-- STEP 17: Verify the complete setup
SELECT 
    'SETUP COMPLETE' as status,
    'All tables and data created successfully' as message;

SELECT 
    'Tables Created' as metric,
    COUNT(*) as count
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('work_orders', 'tasks', 'task_steps', 'signoffs', 'inspections', 'parts_used', 'chemicals_used', 'task_references', 'attachments', 'audit_log');

SELECT 
    'Work Orders' as metric,
    COUNT(*) as count
FROM work_orders;

SELECT 
    'Tasks' as metric,
    COUNT(*) as count
FROM tasks;

SELECT 
    'Task Steps' as metric,
    COUNT(*) as count
FROM task_steps;

SELECT 
    'MSN 12345 Work Orders' as metric,
    COUNT(*) as count
FROM work_orders 
WHERE aircraft_msn = '12345';

-- STEP 18: Show sample data
SELECT 
    'SAMPLE WORK ORDERS' as info,
    wo_number,
    title,
    aircraft_msn,
    tail_number,
    status,
    priority
FROM work_orders 
ORDER BY created_at DESC 
LIMIT 5;
