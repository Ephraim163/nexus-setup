-- =====================================================
-- WORK ORDERS FIX WITH PROPER UUIDs
-- Run this in Supabase SQL Editor
-- =====================================================

-- STEP 1: Check what columns currently exist
SELECT 
    'CURRENT COLUMNS' as info,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'work_orders'
ORDER BY ordinal_position;

-- STEP 2: Add missing columns one by one
-- Add org_id column
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS org_id UUID;

-- Add aircraft_msn column  
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS aircraft_msn TEXT;

-- Add tail_number column
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS tail_number TEXT;

-- Add created_by column
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS created_by UUID;

-- Add updated_at column
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- STEP 3: Verify columns were added
SELECT 
    'UPDATED COLUMNS' as info,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'work_orders'
ORDER BY ordinal_position;

-- STEP 4: Insert demo data with MSN 12345 (using gen_random_uuid() for IDs)
INSERT INTO work_orders (id, org_id, wo_number, title, description, priority, status, aircraft_msn, tail_number, created_by) VALUES 
(gen_random_uuid(), 'demo-org-001', 'WO-2025-001', 'A320 Landing Gear Inspection', 'Complete landing gear inspection per AMM 32-40-00', 'high', 'open', '12345', 'A6-ABC', 'eng-001'),
(gen_random_uuid(), 'demo-org-001', 'WO-2025-002', 'A320 Engine Oil Change', 'Engine oil change and filter replacement', 'medium', 'in_progress', '12345', 'A6-ABC', 'eng-001'),
(gen_random_uuid(), 'demo-org-001', 'WO-2025-003', 'A320 Brake Inspection', 'Brake system inspection and maintenance', 'high', 'review', '12346', 'A6-DEF', 'eng-001'),
(gen_random_uuid(), 'demo-org-001', 'WO-2025-004', 'A320 Avionics Check', 'Avionics system functional check', 'medium', 'completed', '12347', 'A6-GHI', 'eng-001')
ON CONFLICT (wo_number) DO NOTHING;

-- STEP 5: Verify data was inserted
SELECT 
    'DEMO DATA INSERTED' as status,
    COUNT(*) as work_orders_count
FROM work_orders 
WHERE aircraft_msn = '12345';

-- STEP 6: Show the MSN 12345 work orders
SELECT 
    wo_number,
    title,
    aircraft_msn,
    tail_number,
    status,
    priority
FROM work_orders 
WHERE aircraft_msn = '12345';

-- STEP 7: Show all work orders for verification
SELECT 
    'ALL WORK ORDERS' as info,
    wo_number,
    title,
    aircraft_msn,
    tail_number,
    status,
    priority
FROM work_orders 
ORDER BY created_at DESC;
