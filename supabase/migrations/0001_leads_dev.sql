-- Migration: Leads table (Dev)
-- Source: sql/01_leads_dev.sql

-- =====================================================
-- CloudHangar - Leads Table (Dev Setup)
-- Purpose: Get the investor/demo form working immediately
-- Environment: Development only (permits anon inserts)
-- =====================================================

-- 0) Extensions required for UUID generation (gen_random_uuid)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1) Create leads table if missing (non-destructive)
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    investor_name TEXT NOT NULL,
    company TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    investment_interest TEXT DEFAULT 'general',
    message TEXT,
    lead_type TEXT DEFAULT 'investor',
    source TEXT DEFAULT 'website',
    status TEXT DEFAULT 'new',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2) Enable RLS
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- 3) Development policies (permits anon and authenticated)
-- NOTE: For production, tighten these policies to authenticated users only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'leads' AND policyname = 'Dev: allow read (anon, authenticated)'
  ) THEN
    CREATE POLICY "Dev: allow read (anon, authenticated)" ON public.leads
      FOR SELECT TO anon, authenticated
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'leads' AND policyname = 'Dev: allow insert (anon, authenticated)'
  ) THEN
    CREATE POLICY "Dev: allow insert (anon, authenticated)" ON public.leads
      FOR INSERT TO anon, authenticated
      WITH CHECK (true);
  END IF;
END$$;

-- 4) Helpful indexes
CREATE INDEX IF NOT EXISTS idx_leads_email ON public.leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_type ON public.leads(lead_type);

-- 5) updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_leads_updated_at'
  ) THEN
    CREATE TRIGGER update_leads_updated_at
      BEFORE UPDATE ON public.leads
      FOR EACH ROW
      EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END$$;

-- 6) Verification queries (safe to run)
-- SELECT column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_schema='public' AND table_name='leads' ORDER BY ordinal_position;
-- SELECT schemaname, tablename, policyname, roles, cmd FROM pg_policies WHERE schemaname='public' AND tablename='leads' ORDER BY policyname;
