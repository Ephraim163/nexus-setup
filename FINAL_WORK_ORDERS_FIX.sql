-- =====================================================
-- FINAL WORK ORDERS FIX - COMPLETELY CLEAN VERSION
-- This script fixes the work orders system with proper UUIDs
-- =====================================================

-- STEP 1: Check current state
SELECT 'CURRENT STATE' as info;
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('work_orders', 'tasks', 'task_steps')
ORDER BY table_name;

-- STEP 2: Find and remove ALL foreign key constraints on work_orders
SELECT 'REMOVING FOREIGN KEY CONSTRAINTS' as info;

-- List all constraints on work_orders
SELECT 
    'CONSTRAINTS ON WORK_ORDERS' as info,
    constraint_name,
    constraint_type
FROM information_schema.table_constraints 
WHERE table_schema = 'public' 
AND table_name = 'work_orders'
AND constraint_type = 'FOREIGN KEY';

-- Remove all foreign key constraints
DO $$ 
DECLARE
    constraint_record RECORD;
BEGIN
    FOR constraint_record IN 
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_schema = 'public' 
        AND table_name = 'work_orders'
        AND constraint_type = 'FOREIGN KEY'
    LOOP
        EXECUTE 'ALTER TABLE work_orders DROP CONSTRAINT ' || constraint_record.constraint_name;
        RAISE NOTICE 'Dropped constraint: %', constraint_record.constraint_name;
    END LOOP;
END $$;

-- STEP 3: Add missing columns to work_orders (now without constraints)
SELECT 'ADDING COLUMNS TO WORK_ORDERS' as info;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS org_id UUID;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS aircraft_msn TEXT;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS tail_number TEXT;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS created_by UUID;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- STEP 4: Verify work_orders columns
SELECT 'WORK_ORDERS COLUMNS' as info;
SELECT 
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'work_orders'
ORDER BY ordinal_position;

-- STEP 5: Drop existing tasks table completely
SELECT 'DROPPING TASKS TABLE' as info;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS task_steps CASCADE;

-- STEP 6: Create tasks table with NO foreign key constraints
SELECT 'CREATING TASKS TABLE' as info;
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    work_order_id UUID,
    title TEXT NOT NULL,
    description TEXT,
    requires_inspection BOOLEAN DEFAULT false,
    rii_required BOOLEAN DEFAULT false,
    status TEXT NOT NULL DEFAULT 'READY',
    priority TEXT DEFAULT 'MEDIUM',
    assigned_to UUID,
    created_by UUID NOT NULL,
    aircraft_msn TEXT,
    tail_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 7: Verify tasks table structure
SELECT 'TASKS TABLE STRUCTURE' as info;
SELECT 
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'tasks'
ORDER BY ordinal_position;

-- STEP 8: Create task_steps table
SELECT 'CREATING TASK_STEPS TABLE' as info;
CREATE TABLE task_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL,
    step_no INTEGER NOT NULL,
    text TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING',
    performed_by UUID,
    performed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 9: Insert demo work orders with PROPER UUIDs
SELECT 'INSERTING DEMO WORK ORDERS' as info;
INSERT INTO work_orders (id, org_id, wo_number, title, description, priority, status, aircraft_msn, tail_number, created_by) VALUES 
(gen_random_uuid(), gen_random_uuid(), 'WO-2025-001', 'A320 Landing Gear Inspection', 'Complete landing gear inspection per AMM 32-40-00', 'high', 'open', '12345', 'A6-ABC', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), 'WO-2025-002', 'A320 Engine Oil Change', 'Engine oil change and filter replacement', 'medium', 'in_progress', '12345', 'A6-ABC', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), 'WO-2025-003', 'A320 Brake Inspection', 'Brake system inspection and maintenance', 'high', 'review', '12346', 'A6-DEF', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), 'WO-2025-004', 'A320 Avionics Check', 'Avionics system functional check', 'medium', 'completed', '12347', 'A6-GHI', gen_random_uuid())
ON CONFLICT (wo_number) DO NOTHING;

-- STEP 10: Verify work orders were inserted
SELECT 'WORK ORDERS INSERTED' as info;
SELECT COUNT(*) as work_orders_count FROM work_orders;
SELECT COUNT(*) as msn_12345_count FROM work_orders WHERE aircraft_msn = '12345';

-- STEP 11: Insert demo tasks with PROPER UUIDs
SELECT 'INSERTING DEMO TASKS' as info;
INSERT INTO tasks (id, org_id, work_order_id, title, description, requires_inspection, rii_required, status, priority, assigned_to, aircraft_msn, tail_number, created_by) VALUES 
(gen_random_uuid(), gen_random_uuid(), (SELECT id FROM work_orders WHERE wo_number = 'WO-2025-001'), 'Landing Gear Visual Inspection', 'Perform visual inspection of landing gear components', true, false, 'READY', 'HIGH', gen_random_uuid(), '12345', 'A6-ABC', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), (SELECT id FROM work_orders WHERE wo_number = 'WO-2025-001'), 'Landing Gear Extension Test', 'Test landing gear extension and retraction', true, true, 'IN_WORK', 'CRITICAL', gen_random_uuid(), '12345', 'A6-ABC', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), (SELECT id FROM work_orders WHERE wo_number = 'WO-2025-002'), 'Engine Oil Drain', 'Drain engine oil and remove filter', false, false, 'READY', 'MEDIUM', gen_random_uuid(), '12345', 'A6-ABC', gen_random_uuid()),
(gen_random_uuid(), gen_random_uuid(), (SELECT id FROM work_orders WHERE wo_number = 'WO-2025-002'), 'Engine Oil Fill', 'Install new filter and fill with oil', false, false, 'READY', 'MEDIUM', gen_random_uuid(), '12345', 'A6-ABC', gen_random_uuid());

-- STEP 12: Verify tasks were inserted
SELECT 'TASKS INSERTED' as info;
SELECT COUNT(*) as tasks_count FROM tasks;

-- STEP 13: Insert demo task steps with PROPER UUIDs
SELECT 'INSERTING DEMO TASK STEPS' as info;
INSERT INTO task_steps (id, task_id, step_no, text, status) VALUES 
(gen_random_uuid(), (SELECT id FROM tasks WHERE title LIKE '%Visual Inspection%' LIMIT 1), 1, 'Remove landing gear access panels', 'PENDING'),
(gen_random_uuid(), (SELECT id FROM tasks WHERE title LIKE '%Visual Inspection%' LIMIT 1), 2, 'Inspect landing gear strut for damage', 'PENDING'),
(gen_random_uuid(), (SELECT id FROM tasks WHERE title LIKE '%Extension Test%' LIMIT 1), 1, 'Connect hydraulic test equipment', 'COMPLETED'),
(gen_random_uuid(), (SELECT id FROM tasks WHERE title LIKE '%Extension Test%' LIMIT 1), 2, 'Perform landing gear extension test', 'COMPLETED');

-- STEP 14: Verify task steps were inserted
SELECT 'TASK STEPS INSERTED' as info;
SELECT COUNT(*) as task_steps_count FROM task_steps;

-- STEP 15: Final verification
SELECT 'FINAL VERIFICATION' as info;
SELECT 
    'WORK ORDERS' as table_name,
    COUNT(*) as record_count
FROM work_orders
UNION ALL
SELECT 
    'TASKS' as table_name,
    COUNT(*) as record_count
FROM tasks
UNION ALL
SELECT 
    'TASK STEPS' as table_name,
    COUNT(*) as record_count
FROM task_steps;

-- STEP 16: Show sample data
SELECT 'SAMPLE DATA' as info;
SELECT 
    wo_number,
    title,
    aircraft_msn,
    tail_number,
    status,
    priority
FROM work_orders 
ORDER BY created_at DESC 
LIMIT 5;
