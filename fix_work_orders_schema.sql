-- =====================================================
-- FIX WORK ORDERS SCHEMA
-- This script checks existing schema and adds missing columns
-- =====================================================

-- Step 1: Check current work_orders table structure
SELECT 
    'CURRENT SCHEMA' as info,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'work_orders'
ORDER BY ordinal_position;

-- Step 2: Add missing columns if they don't exist
DO $$
BEGIN
    -- Add org_id column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'work_orders' 
        AND column_name = 'org_id'
    ) THEN
        ALTER TABLE work_orders ADD COLUMN org_id UUID;
        RAISE NOTICE 'Added org_id column';
    END IF;

    -- Add aircraft_msn column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'work_orders' 
        AND column_name = 'aircraft_msn'
    ) THEN
        ALTER TABLE work_orders ADD COLUMN aircraft_msn TEXT;
        RAISE NOTICE 'Added aircraft_msn column';
    END IF;

    -- Add tail_number column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'work_orders' 
        AND column_name = 'tail_number'
    ) THEN
        ALTER TABLE work_orders ADD COLUMN tail_number TEXT;
        RAISE NOTICE 'Added tail_number column';
    END IF;

    -- Add created_by column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'work_orders' 
        AND column_name = 'created_by'
    ) THEN
        ALTER TABLE work_orders ADD COLUMN created_by UUID;
        RAISE NOTICE 'Added created_by column';
    END IF;

    -- Add updated_at column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'work_orders' 
        AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE work_orders ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
        RAISE NOTICE 'Added updated_at column';
    END IF;
END $$;

-- Step 3: Show updated schema
SELECT 
    'UPDATED SCHEMA' as info,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'work_orders'
ORDER BY ordinal_position;

-- Step 4: Insert demo data with MSN 12345
INSERT INTO work_orders (id, org_id, wo_number, title, description, priority, status, aircraft_msn, tail_number, created_by) VALUES 
('wo-demo-001', 'demo-org-001', 'WO-2025-001', 'A320 Landing Gear Inspection', 'Complete landing gear inspection per AMM 32-40-00', 'high', 'open', '12345', 'A6-ABC', 'eng-001'),
('wo-demo-002', 'demo-org-001', 'WO-2025-002', 'A320 Engine Oil Change', 'Engine oil change and filter replacement', 'medium', 'in_progress', '12345', 'A6-ABC', 'eng-001'),
('wo-demo-003', 'demo-org-001', 'WO-2025-003', 'A320 Brake Inspection', 'Brake system inspection and maintenance', 'high', 'review', '12346', 'A6-DEF', 'eng-001'),
('wo-demo-004', 'demo-org-001', 'WO-2025-004', 'A320 Avionics Check', 'Avionics system functional check', 'medium', 'completed', '12347', 'A6-GHI', 'eng-001')
ON CONFLICT (wo_number) DO NOTHING;

-- Step 5: Create tasks table if it doesn't exist
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    work_order_id UUID REFERENCES work_orders(id),
    title TEXT NOT NULL,
    description TEXT,
    requires_inspection BOOLEAN DEFAULT false,
    rii_required BOOLEAN DEFAULT false,
    status TEXT DEFAULT 'READY' CHECK (status IN ('READY', 'IN_WORK', 'AWAITING_INSPECTION', 'BLOCKED', 'CLOSED')),
    priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    assigned_to UUID,
    created_by UUID NOT NULL,
    aircraft_msn TEXT,
    tail_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 6: Insert corresponding tasks
INSERT INTO tasks (id, org_id, work_order_id, title, description, requires_inspection, rii_required, status, priority, assigned_to, aircraft_msn, tail_number, created_by) VALUES 
('task-demo-001', 'demo-org-001', 'wo-demo-001', 'Landing Gear Visual Inspection', 'Perform visual inspection of landing gear components', true, false, 'READY', 'HIGH', 'tech-001', '12345', 'A6-ABC', 'eng-001'),
('task-demo-002', 'demo-org-001', 'wo-demo-001', 'Landing Gear Extension Test', 'Test landing gear extension and retraction', true, true, 'IN_WORK', 'CRITICAL', 'tech-002', '12345', 'A6-ABC', 'eng-001'),
('task-demo-003', 'demo-org-001', 'wo-demo-002', 'Engine Oil Drain', 'Drain engine oil and remove filter', false, false, 'READY', 'MEDIUM', 'tech-001', '12345', 'A6-ABC', 'eng-001'),
('task-demo-004', 'demo-org-001', 'wo-demo-002', 'Engine Oil Fill', 'Install new filter and fill with oil', false, false, 'READY', 'MEDIUM', 'tech-001', '12345', 'A6-ABC', 'eng-001')
ON CONFLICT (id) DO NOTHING;

-- Step 7: Verify the setup
SELECT 
    'SETUP COMPLETE' as status,
    'Tables and data created successfully' as message;

SELECT 
    'Work Orders Count' as metric,
    COUNT(*) as count
FROM work_orders;

SELECT 
    'Tasks Count' as metric,
    COUNT(*) as count
FROM tasks;

SELECT 
    'MSN 12345 Work Orders' as metric,
    COUNT(*) as count
FROM work_orders 
WHERE aircraft_msn = '12345';

-- Step 8: Show sample data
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
