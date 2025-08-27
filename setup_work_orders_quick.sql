-- =====================================================
-- QUICK WORK ORDERS SETUP
-- Run this in Supabase SQL Editor to create missing tables
-- =====================================================

-- Create work_orders table if it doesn't exist
CREATE TABLE IF NOT EXISTS work_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    wo_number TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status TEXT DEFAULT 'open' CHECK (status IN ('draft', 'open', 'in_progress', 'review', 'completed', 'cancelled')),
    estimated_hours INTEGER,
    actual_hours INTEGER,
    scheduled_start_date TIMESTAMPTZ,
    scheduled_end_date TIMESTAMPTZ,
    aircraft_msn TEXT,
    tail_number TEXT,
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create tasks table if it doesn't exist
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

-- Insert demo data
INSERT INTO work_orders (id, org_id, wo_number, title, description, priority, status, aircraft_msn, tail_number, created_by) VALUES 
('wo-demo-001', 'demo-org-001', 'WO-2025-001', 'A320 Landing Gear Inspection', 'Complete landing gear inspection per AMM 32-40-00', 'high', 'open', '12345', 'A6-ABC', 'eng-001'),
('wo-demo-002', 'demo-org-001', 'WO-2025-002', 'A320 Engine Oil Change', 'Engine oil change and filter replacement', 'medium', 'in_progress', '12345', 'A6-ABC', 'eng-001')
ON CONFLICT (wo_number) DO NOTHING;

-- Verify the setup
SELECT 
    'Tables Created' as status,
    COUNT(*) as count
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('work_orders', 'tasks')

UNION ALL

SELECT 
    'Work Orders Data' as status,
    COUNT(*) as count
FROM work_orders;
