-- Fix RLS Policies for leads table
-- This makes the table accessible for testing

-- First, let's see what policies exist
SELECT * FROM pg_policies WHERE tablename = 'leads';

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow inserts from authenticated users" ON leads;
DROP POLICY IF EXISTS "Allow users to view their own leads" ON leads;

-- Create more permissive policies for testing
CREATE POLICY "Allow all operations for testing" ON leads
  FOR ALL USING (true) WITH CHECK (true);

-- Alternative: If you want to be more specific
-- CREATE POLICY "Allow inserts for all" ON leads
--   FOR INSERT WITH CHECK (true);
-- 
-- CREATE POLICY "Allow selects for all" ON leads
--   FOR SELECT USING (true);

-- Verify the policies
SELECT * FROM pg_policies WHERE tablename = 'leads';

-- Test if we can insert data
INSERT INTO leads (investor_name, company, email, phone, investment_interest, message, lead_type, source, status)
VALUES ('Test User', 'Test Company', 'test@example.com', '+1234567890', 'general', 'Test message', 'investor', 'test', 'new');

-- Check if the insert worked
SELECT * FROM leads WHERE email = 'test@example.com';

-- Clean up test data
DELETE FROM leads WHERE email = 'test@example.com';
