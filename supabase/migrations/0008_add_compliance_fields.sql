-- Migration: Add Missing Compliance Fields
-- Source: Adding compliance fields referenced in frontend components

-- Add compliance_status to work_orders table
ALTER TABLE public.work_orders 
ADD COLUMN IF NOT EXISTS compliance_status VARCHAR(50) DEFAULT 'pending' CHECK (compliance_status IN ('pending','compliant','non_compliant'));

-- Add regulatory_clauses to work_orders table
ALTER TABLE public.work_orders 
ADD COLUMN IF NOT EXISTS regulatory_clauses TEXT[];

-- Add calibration_due to tools table
ALTER TABLE public.tools 
ADD COLUMN IF NOT EXISTS calibration_due BOOLEAN DEFAULT false;

-- Add assigned_to to tools table for tracking who has the tool
ALTER TABLE public.tools 
ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES public.users(id);

-- Add assigned_date to tools table
ALTER TABLE public.tools 
ADD COLUMN IF NOT EXISTS assigned_date TIMESTAMPTZ;

-- Add return_date to tools table
ALTER TABLE public.tools 
ADD COLUMN IF NOT EXISTS return_date TIMESTAMPTZ;

-- Add notes to tools table
ALTER TABLE public.tools 
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Add aircraft_tail to work_orders for easier frontend display
ALTER TABLE public.work_orders 
ADD COLUMN IF NOT EXISTS aircraft_tail VARCHAR(20);

-- Add assigned_technician_name to work_orders for easier frontend display
ALTER TABLE public.work_orders 
ADD COLUMN IF NOT EXISTS assigned_technician_name VARCHAR(255);

-- Update existing work orders with aircraft tail numbers
UPDATE public.work_orders 
SET aircraft_tail = (
  SELECT tail_number FROM public.aircraft WHERE id = work_orders.aircraft_id
)
WHERE aircraft_id IS NOT NULL;

-- Update existing work orders with technician names
UPDATE public.work_orders 
SET assigned_technician_name = (
  SELECT full_name FROM public.users WHERE id = work_orders.assigned_technician_id
)
WHERE assigned_technician_id IS NOT NULL;

-- Add indices for new fields
CREATE INDEX IF NOT EXISTS idx_work_orders_compliance_status ON public.work_orders(compliance_status);
CREATE INDEX IF NOT EXISTS idx_tools_calibration_due ON public.tools(calibration_due);
CREATE INDEX IF NOT EXISTS idx_tools_assigned_to ON public.tools(assigned_to);

-- Add sample regulatory clauses to existing work orders
UPDATE public.work_orders 
SET regulatory_clauses = ARRAY['EASA Part M.A.301', 'FAA 14 CFR 43.13']
WHERE wo_number = 'WO-2024-001';

UPDATE public.work_orders 
SET regulatory_clauses = ARRAY['EASA Part M.A.301']
WHERE wo_number = 'WO-2024-002';

-- Update compliance status based on existing data
UPDATE public.work_orders 
SET compliance_status = 'compliant' 
WHERE status = 'completed';

UPDATE public.work_orders 
SET compliance_status = 'pending' 
WHERE status IN ('open', 'in_progress', 'review');