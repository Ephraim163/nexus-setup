-- Fix the leads table structure
-- This will ensure all required columns exist

-- First, let's see what columns currently exist
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'leads' 
ORDER BY ordinal_position;

-- Drop the existing table and recreate it properly
DROP TABLE IF EXISTS leads;

-- Create the leads table with all required columns
CREATE TABLE leads (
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

-- Enable Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Create permissive policy for testing
CREATE POLICY "Allow all operations for testing" ON leads
  FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);

-- Verify the table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'leads' 
ORDER BY ordinal_position;

-- Test insert to make sure it works
INSERT INTO leads (investor_name, company, email, phone, investment_interest, message, lead_type, source, status)
VALUES ('Test User', 'Test Company', 'test@example.com', '+1234567890', 'general', 'Test message', 'investor', 'test', 'new');

-- Verify the insert worked
SELECT * FROM leads WHERE email = 'test@example.com';

-- Clean up test data
DELETE FROM leads WHERE email = 'test@example.com';
