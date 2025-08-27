-- =====================================================
-- ADD RLS POLICIES TO CLOUDHANGAR DEV ENVIRONMENT
-- Run this AFTER setup_dev_environment_simple.sql
-- =====================================================

-- =====================================================
-- 1. ENABLE ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE aircraft ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_order_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE crs_rii_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE tool_checkouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE ncr_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE capa_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE qualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 2. CREATE RLS POLICIES
-- =====================================================

-- Admin can do everything
CREATE POLICY "Admin full access" ON users FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON user_profiles FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON aircraft FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON work_orders FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON work_order_tasks FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON crs_rii_signatures FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON tools FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON tool_checkouts FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON audits FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON ncr_reports FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON capa_actions FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON training_records FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON qualifications FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON suppliers FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON supplier_tasks FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON compliance_checks FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON compliance_alerts FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin full access" ON activity_log FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

-- Users can read their own data
CREATE POLICY "Users can read own data" ON users FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can read own profile" ON user_profiles FOR SELECT USING (user_id = auth.uid());

-- Technicians can manage work orders and tools
CREATE POLICY "Technicians can manage work orders" ON work_orders FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'technician' OR assigned_technician_id = auth.uid());
CREATE POLICY "Technicians can manage tools" ON tools FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'technician');
CREATE POLICY "Technicians can checkout tools" ON tool_checkouts FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'technician');

-- Quality can manage audits, NCRs, and CAPAs
CREATE POLICY "Quality can manage audits" ON audits FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'quality');
CREATE POLICY "Quality can manage NCRs" ON ncr_reports FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'quality');
CREATE POLICY "Quality can manage CAPAs" ON capa_actions FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'quality');

-- HR can manage training and qualifications
CREATE POLICY "HR can manage training" ON training_records FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'hr');
CREATE POLICY "HR can manage qualifications" ON qualifications FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'hr');

-- Suppliers can manage their tasks
CREATE POLICY "Suppliers can manage own tasks" ON supplier_tasks FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'supplier');

-- Regulators can read compliance data
CREATE POLICY "Regulators can read compliance" ON compliance_checks FOR SELECT USING ((SELECT role FROM users WHERE id = auth.uid()) = 'regulator');
CREATE POLICY "Regulators can read alerts" ON compliance_alerts FOR SELECT USING ((SELECT role FROM users WHERE id = auth.uid()) = 'regulator');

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

-- Function to log activities
CREATE OR REPLACE FUNCTION log_activity()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO activity_log (user_id, action, table_name, record_id, new_values)
        VALUES (auth.uid(), 'INSERT', TG_TABLE_NAME, NEW.id, to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO activity_log (user_id, action, table_name, record_id, old_values, new_values)
        VALUES (auth.uid(), 'UPDATE', TG_TABLE_NAME, NEW.id, to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO activity_log (user_id, action, table_name, record_id, old_values)
        VALUES (auth.uid(), 'DELETE', TG_TABLE_NAME, OLD.id, to_jsonb(OLD));
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

-- Create triggers for activity logging
CREATE TRIGGER log_work_orders_activity AFTER INSERT OR UPDATE OR DELETE ON work_orders FOR EACH ROW EXECUTE FUNCTION log_activity();
CREATE TRIGGER log_tools_activity AFTER INSERT OR UPDATE OR DELETE ON tools FOR EACH ROW EXECUTE FUNCTION log_activity();

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

-- This script adds RLS policies and automation to the dev environment:
-- ✅ RLS enabled on all tables
-- ✅ Role-based access control policies
-- ✅ Automated timestamp updates
-- ✅ Activity logging triggers

-- Next steps:
-- 1. Create authentication users in Supabase Auth
-- 2. Link auth users to database users
-- 3. Test all functionality with different roles
-- 4. Verify RLS policies are working correctly

-- IMPORTANT: Make sure setup_dev_environment_simple.sql has been run first!
