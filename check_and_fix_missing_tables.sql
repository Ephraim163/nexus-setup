-- =====================================================
-- COMPREHENSIVE DATABASE CHECK AND FIX
-- This script checks what tables exist and creates missing ones
-- Run this in your Supabase SQL Editor
-- =====================================================

-- STEP 1: Check current database state
DO $$
DECLARE
    table_count INTEGER;
    missing_tables TEXT[] := ARRAY[
        'users', 'aircraft', 'work_orders', 'tools', 'leads',
        'crs_items', 'rii_items', 'tool_loans', 'calibration_records',
        'tasks', 'findings', 'audit_logs', 'safety_reports',
        'training_records', 'licenses', 'quality_audits', 'suppliers',
        'task_steps', 'signoffs', 'inspections', 'parts_used',
        'chemicals_used', 'task_references', 'attachments'
    ];
    missing_table TEXT;
    existing_tables TEXT[] := ARRAY[]::TEXT[];
BEGIN
    RAISE NOTICE '=== DATABASE STATUS CHECK ===';
    
    -- Count existing tables
    SELECT COUNT(*) INTO table_count
    FROM information_schema.tables 
    WHERE table_schema = 'public';
    
    RAISE NOTICE 'Total tables in public schema: %', table_count;
    
    -- Check which expected tables exist
    FOR missing_table IN SELECT unnest(missing_tables)
    LOOP
        IF EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = missing_table
        ) THEN
            existing_tables := array_append(existing_tables, missing_table);
            RAISE NOTICE '✓ Table % exists', missing_table;
        ELSE
            RAISE NOTICE '✗ Table % is MISSING', missing_table;
        END IF;
    END LOOP;
    
    RAISE NOTICE '=== SUMMARY ===';
    RAISE NOTICE 'Existing tables: %', array_length(existing_tables, 1);
    RAISE NOTICE 'Missing tables: %', array_length(missing_tables, 1) - array_length(existing_tables, 1);
END $$;

-- STEP 2: Show current table list
SELECT 
    'CURRENT TABLES' as info,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- STEP 3: Check RLS status on existing tables
SELECT 
    'RLS STATUS' as info,
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- STEP 4: Check if extensions are available
SELECT 
    'EXTENSIONS' as info,
    extname,
    extversion
FROM pg_extension 
WHERE extname IN ('uuid-ossp', 'pgcrypto');

-- STEP 5: Create missing extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- STEP 6: Create core tables if missing
-- Users table
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin','manager','technician','quality','hr','supplier','regulator')),
    employee_id VARCHAR(50) UNIQUE,
    department VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Aircraft table
CREATE TABLE IF NOT EXISTS public.aircraft (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tail_number VARCHAR(20) UNIQUE NOT NULL,
    aircraft_type VARCHAR(100) NOT NULL,
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    year_manufactured INTEGER,
    total_flight_hours INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','maintenance','inactive')),
    last_inspection_date DATE,
    next_inspection_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Work orders table
CREATE TABLE IF NOT EXISTS public.work_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wo_number VARCHAR(50) UNIQUE NOT NULL,
    aircraft_id UUID REFERENCES public.aircraft(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low','medium','high','critical')),
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open','in_progress','review','completed','cancelled')),
    assigned_technician_id UUID REFERENCES public.users(id),
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    scheduled_start_date TIMESTAMPTZ,
    scheduled_end_date TIMESTAMPTZ,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tools table
CREATE TABLE IF NOT EXISTS public.tools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tool_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    status VARCHAR(50) DEFAULT 'available' CHECK (status IN ('available','checked_out','maintenance','retired')),
    location VARCHAR(100),
    last_calibration_date DATE,
    next_calibration_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 7: Create compliance tables if missing
-- CRS Items
CREATE TABLE IF NOT EXISTS public.crs_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    crs_number VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending','in_review','approved','rejected')),
    aircraft_id UUID REFERENCES public.aircraft(id),
    work_order_id UUID REFERENCES public.work_orders(id),
    due_date DATE NOT NULL,
    compliance_impact TEXT,
    regulatory_clauses TEXT[],
    assigned_reviewer_id UUID REFERENCES public.users(id),
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RII Items
CREATE TABLE IF NOT EXISTS public.rii_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rii_number VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','failed')),
    aircraft_id UUID REFERENCES public.aircraft(id),
    work_order_id UUID REFERENCES public.work_orders(id),
    inspector_id UUID REFERENCES public.users(id),
    compliance_status VARCHAR(50) DEFAULT 'pending' CHECK (compliance_status IN ('pending','compliant','non_compliant')),
    regulatory_requirements TEXT[],
    inspection_date DATE,
    findings TEXT,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tasks table
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    work_order_id UUID REFERENCES public.work_orders(id) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','blocked')),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low','medium','high','critical')),
    assigned_technician_id UUID REFERENCES public.users(id),
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 8: Create work order system tables if missing
-- Task steps
CREATE TABLE IF NOT EXISTS public.task_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    step_no INTEGER NOT NULL,
    text TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'SKIPPED')),
    performed_by UUID REFERENCES public.users(id),
    performed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Signoffs
CREATE TABLE IF NOT EXISTS public.signoffs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES public.tasks(id),
    step_id UUID REFERENCES public.task_steps(id),
    role TEXT NOT NULL CHECK (role IN ('TECH', 'INSP', 'RII')),
    signed_by UUID NOT NULL REFERENCES public.users(id),
    signed_at TIMESTAMPTZ DEFAULT NOW(),
    signature_hash TEXT,
    remarks TEXT
);

-- Inspections
CREATE TABLE IF NOT EXISTS public.inspections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES public.tasks(id),
    inspector_id UUID NOT NULL REFERENCES public.users(id),
    rii_id UUID REFERENCES public.rii_items(id),
    result TEXT NOT NULL CHECK (result IN ('PASS', 'FAIL')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Parts used
CREATE TABLE IF NOT EXISTS public.parts_used (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES public.tasks(id),
    part_no TEXT NOT NULL,
    serial_no TEXT,
    qty INTEGER NOT NULL DEFAULT 1,
    batch_lot TEXT,
    issued_at TIMESTAMPTZ DEFAULT NOW(),
    issued_by UUID NOT NULL REFERENCES public.users(id)
);

-- Chemicals used
CREATE TABLE IF NOT EXISTS public.chemicals_used (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES public.tasks(id),
    chemical_name TEXT NOT NULL,
    spec_ref TEXT,
    qty DECIMAL(10,2) NOT NULL,
    unit TEXT NOT NULL,
    batch_lot TEXT,
    expiry DATE,
    used_at TIMESTAMPTZ DEFAULT NOW(),
    recorded_by UUID NOT NULL REFERENCES public.users(id)
);

-- STEP 9: Create updated_at function and triggers
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for all tables with updated_at
DO $$
DECLARE
    table_name TEXT;
    tables_with_updated_at TEXT[] := ARRAY[
        'users', 'aircraft', 'work_orders', 'tools', 'crs_items', 
        'rii_items', 'tasks'
    ];
BEGIN
    FOREACH table_name IN ARRAY tables_with_updated_at
    LOOP
        IF EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = table_name
        ) THEN
            EXECUTE format('
                DROP TRIGGER IF EXISTS update_%s_updated_at ON public.%s;
                CREATE TRIGGER update_%s_updated_at
                    BEFORE UPDATE ON public.%s
                    FOR EACH ROW
                    EXECUTE FUNCTION public.update_updated_at_column();
            ', table_name, table_name, table_name, table_name);
        END IF;
    END LOOP;
END $$;

-- STEP 10: Create basic indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_work_orders_aircraft ON public.work_orders(aircraft_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_status ON public.work_orders(status);
CREATE INDEX IF NOT EXISTS idx_tasks_work_order ON public.tasks(work_order_id);
CREATE INDEX IF NOT EXISTS idx_task_steps_task ON public.task_steps(task_id);

-- STEP 11: Final verification
DO $$
DECLARE
    final_table_count INTEGER;
    expected_tables TEXT[] := ARRAY[
        'users', 'aircraft', 'work_orders', 'tools', 'crs_items', 
        'rii_items', 'tasks', 'task_steps', 'signoffs', 'inspections', 
        'parts_used', 'chemicals_used'
    ];
    table_name TEXT;
    missing_count INTEGER := 0;
BEGIN
    RAISE NOTICE '=== FINAL VERIFICATION ===';
    
    SELECT COUNT(*) INTO final_table_count
    FROM information_schema.tables 
    WHERE table_schema = 'public';
    
    RAISE NOTICE 'Total tables after setup: %', final_table_count;
    
    -- Check each expected table
    FOREACH table_name IN ARRAY expected_tables
    LOOP
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = table_name
        ) THEN
            missing_count := missing_count + 1;
            RAISE NOTICE '✗ Still missing: %', table_name;
        ELSE
            RAISE NOTICE '✓ Confirmed: %', table_name;
        END IF;
    END LOOP;
    
    IF missing_count = 0 THEN
        RAISE NOTICE '=== SUCCESS: All expected tables created ===';
    ELSE
        RAISE NOTICE '=== WARNING: % tables still missing ===', missing_count;
    END IF;
END $$;

-- STEP 12: Show final table list
SELECT 
    'FINAL TABLE LIST' as info,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;