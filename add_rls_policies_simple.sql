-- =====================================================
-- ADD RLS POLICIES TO CLOUDHANGAR DEV ENVIRONMENT - SIMPLIFIED
-- Run this AFTER setup_step_by_step.sql
-- Only covers tables that were actually created
-- =====================================================

-- =====================================================
-- 1. ENABLE ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on the tables we actually created
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE aircraft ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 2. CREATE RLS POLICIES
-- =====================================================

-- Admin can do everything
CREATE POLICY "Admin full access" ON users FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON aircraft FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON work_orders FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON tools FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

-- Users can read their own data
CREATE POLICY "Users can read own data" ON users FOR SELECT USING (id = auth.uid());

-- Technicians can manage work orders and tools
CREATE POLICY "Technicians can manage work orders" ON work_orders FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'technician' OR assigned_technician_id = auth.uid());
CREATE POLICY "Technicians can manage tools" ON tools FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'technician');

-- Managers can manage work orders and aircraft
CREATE POLICY "Managers can manage work orders" ON work_orders FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'manager');
CREATE POLICY "Managers can manage aircraft" ON aircraft FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'manager');

-- Quality can read work orders and tools for inspection purposes
CREATE POLICY "Quality can read work orders" ON work_orders FOR SELECT USING ((SELECT role FROM users WHERE id = auth.uid()) = 'quality');
CREATE POLICY "Quality can read tools" ON tools FOR SELECT USING ((SELECT role FROM users WHERE id = auth.uid()) = 'quality');

-- =====================================================
-- 3. CREATE FUNCTIONS FOR AUTOMATION
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_aircraft_updated_at BEFORE UPDATE ON aircraft FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_work_orders_updated_at BEFORE UPDATE ON work_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tools_updated_at BEFORE UPDATE ON tools FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 4. VERIFY SETUP
-- =====================================================

-- Check which tables have RLS enabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'aircraft', 'work_orders', 'tools')
ORDER BY tablename;

-- Check which policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'aircraft', 'work_orders', 'tools')
ORDER BY tablename, policyname;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

-- This script adds RLS policies and automation to the dev environment:
-- ✅ RLS enabled on core tables (users, aircraft, work_orders, tools)
-- ✅ Role-based access control policies
-- ✅ Automated timestamp updates
-- ✅ Basic security for different user roles

-- Next steps:
-- 1. Create authentication users in Supabase Auth
-- 2. Link auth users to database users
-- 3. Test role-based access with different accounts
-- 4. Verify RLS policies are working correctly

-- IMPORTANT: This covers only the core tables created in setup_step_by_step.sql
