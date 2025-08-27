-- Ensure leads table has the right structure for investor leads
-- Run this in your Supabase SQL Editor if the table doesn't exist or needs updating

-- Create leads table if it doesn't exist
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
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    org_id UUID REFERENCES public.organizations(id),
    created_by UUID REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own organization's leads" ON public.leads
    FOR SELECT TO authenticated
    USING (org_id IN (
        SELECT org_id FROM public.user_orgs 
        WHERE user_id = auth.uid()
    ));

CREATE POLICY "Users can insert leads for their organization" ON public.leads
    FOR INSERT TO authenticated
    WITH CHECK (org_id IN (
        SELECT org_id FROM public.user_orgs 
        WHERE user_id = auth.uid()
    ));

CREATE POLICY "Users can update their own organization's leads" ON public.leads
    FOR UPDATE TO authenticated
    USING (org_id IN (
        SELECT org_id FROM public.user_orgs 
        WHERE user_id = auth.uid()
    ));

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_leads_org_id ON public.leads(org_id);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_lead_type ON public.leads(lead_type);

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_leads_updated_at 
    BEFORE UPDATE ON public.leads 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
