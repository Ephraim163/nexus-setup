# 🗄️ Nexus Aviation Compliance Platform - Database Setup Guide

## 🎯 **Overview**
This guide will help you set up the comprehensive database schema for the Nexus aviation compliance platform. The schema is designed to handle multi-tenant organizations, regulatory compliance, aircraft management, and comprehensive audit trails.

## 🏗️ **Database Architecture**

### **Core Components:**
1. **Multi-tenant Organization Management** - MROs, Airlines, Regulators
2. **Regulatory Compliance Framework** - EASA, FAA, GCAA support
3. **Aircraft & Equipment Tracking** - Registration, maintenance, inspections
4. **Work Order Management** - Maintenance tasks and compliance
5. **Parts & Inventory** - Certification and compliance tracking
6. **Training & Competency** - Personnel qualification management
7. **Document Management** - Procedures, manuals, and forms
8. **Compliance Monitoring** - Real-time compliance tracking
9. **Audit Trail** - Complete change history and logging

## 🚀 **Quick Start Setup**

### **Option 1: Local Supabase Development**

1. **Start Local Supabase:**
```bash
# Navigate to your project directory
cd nexus-setup

# Start Supabase locally
supabase start

# This will start:
# - PostgreSQL database on port 54322
# - Supabase API on port 54321
# - Dashboard on port 54323
```

2. **Apply the Schema:**
```bash
# Apply the initial migration
supabase db reset

# Or apply specific migration
supabase db push
```

3. **Access Local Database:**
```bash
# Connect to database
supabase db connect

# Or use the connection string from supabase status
supabase status
```

### **Option 2: Cloud Supabase Setup**

1. **Create Supabase Project:**
   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Note your project URL and anon key

2. **Update Environment Variables:**
```bash
# Create .env.local file
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

3. **Apply Schema via Dashboard:**
   - Go to SQL Editor in Supabase Dashboard
   - Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
   - Execute the script

## 📊 **Schema Details**

### **1. Organization Management**
```sql
-- Multi-tenant organizations
organizations (id, name, type, country, compliance_rating)
users (id, email, organization_id, role, certifications)
user_sessions (id, user_id, session_token, expires_at)
```

**Key Features:**
- Multi-tenant isolation
- Role-based access control
- Compliance rating tracking
- Session management

### **2. Regulatory Framework**
```sql
-- Regulatory authorities
regulatory_authorities (id, code, name, country)
compliance_requirements (id, authority_id, requirement_code, title)
organization_compliance (id, organization_id, requirement_id, status)
```

**Supported Authorities:**
- EASA (European Union)
- FAA (United States)
- GCAA (UAE)
- CAA (United Kingdom)
- TC (Canada)

### **3. Aircraft Management**
```sql
-- Aircraft registry
aircraft (id, registration, type, manufacturer, status)
aircraft_maintenance (id, aircraft_id, maintenance_type, description)
inspections (id, aircraft_id, inspection_type, status)
```

**Aircraft Statuses:**
- `active` - Operational
- `maintenance` - Under maintenance
- `grounded` - Temporarily grounded
- `retired` - Out of service

### **4. Work Order System**
```sql
-- Work orders and tasks
work_orders (id, title, priority, status, assigned_to)
work_order_tasks (id, work_order_id, title, status, assigned_to)
```

**Work Order Priorities:**
- `low` - Routine maintenance
- `medium` - Scheduled maintenance
- `high` - Urgent repairs
- `critical` - Safety-critical issues

### **5. Parts & Inventory**
```sql
-- Parts management
parts (id, part_number, description, manufacturer, stock_level)
parts_compliance (id, part_id, certification_type, expiry_date)
```

**Part Types:**
- `consumable` - One-time use items
- `rotable` - Reusable components
- `expendable` - Limited life items

### **6. Compliance Monitoring**
```sql
-- Compliance tracking
compliance_events (id, event_type, severity, status, due_date)
compliance_metrics (id, metric_name, metric_value, status)
```

**Event Types:**
- `violation` - Regulatory violations
- `near_miss` - Close calls
- `incident` - Safety incidents
- `finding` - Audit findings
- `corrective_action` - Remedial actions

## 🔐 **Security Features**

### **Row Level Security (RLS)**
- All tables have RLS enabled
- Users can only access their organization's data
- Automatic data isolation between tenants

### **Audit Trail**
- Complete change history for all critical tables
- User action tracking with IP addresses
- Compliance audit trail for regulatory requirements

### **Data Validation**
- Check constraints on status fields
- Foreign key relationships
- Enum validation for critical fields

## 📈 **Performance Optimizations**

### **Indexes Created:**
- Organization-based queries
- User role and status filtering
- Aircraft registration lookups
- Work order status and due dates
- Compliance event severity and status
- Audit trail timestamp queries

### **Query Optimization:**
- Composite indexes for common queries
- Efficient foreign key relationships
- JSONB for flexible metadata storage

## 🧪 **Testing the Setup**

### **1. Verify Schema Creation:**
```sql
-- Check if tables were created
SELECT table_name, table_type 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Check table counts
SELECT 
    schemaname,
    tablename,
    n_tup_ins as inserts,
    n_tup_upd as updates,
    n_tup_del as deletes
FROM pg_stat_user_tables
ORDER BY tablename;
```

### **2. Test Data Insertion:**
```sql
-- Insert test organization
INSERT INTO organizations (name, type, country, status) 
VALUES ('Test MRO', 'mro', 'United States', 'active');

-- Insert test user
INSERT INTO users (email, organization_id, role, first_name, last_name)
SELECT 'test@example.com', id, 'admin', 'Test', 'User'
FROM organizations WHERE name = 'Test MRO';

-- Insert test aircraft
INSERT INTO aircraft (organization_id, registration, type, manufacturer, status)
SELECT id, 'N12345', 'Boeing 737', 'Boeing', 'active'
FROM organizations WHERE name = 'Test MRO';
```

### **3. Test RLS Policies:**
```sql
-- Switch to authenticated user context
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" TO 'test-user-id';

-- Test data access
SELECT * FROM organizations;
SELECT * FROM users;
```

## 🔧 **Configuration Options**

### **Environment Variables:**
```bash
# Database connection
DATABASE_URL=postgresql://postgres:postgres@localhost:54322/postgres

# Supabase configuration
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_local_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_local_service_role_key

# Application settings
NODE_ENV=development
NEXTAUTH_SECRET=your_secret_key
NEXTAUTH_URL=http://localhost:3000
```

### **Database Configuration:**
```toml
# supabase/config.toml
[db]
major_version = 15
port = 54322
shadow_port = 54320

[api]
enabled = true
port = 54321
schemas = ["public", "storage", "graphql_public"]
extra_search_path = ["public", "extensions"]
max_rows = 1000
```

## 🚨 **Troubleshooting**

### **Common Issues:**

1. **Port Conflicts:**
```bash
# Check if ports are in use
netstat -an | grep :5432
netstat -an | grep :54321

# Kill processes if needed
lsof -ti:5432 | xargs kill -9
```

2. **Database Connection Issues:**
```bash
# Reset local Supabase
supabase stop
supabase start

# Check status
supabase status
```

3. **Migration Errors:**
```bash
# Reset database
supabase db reset

# Check logs
supabase logs
```

### **Performance Issues:**
```sql
-- Check slow queries
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## 📚 **Next Steps**

### **1. Data Population:**
- Create sample organizations and users
- Add regulatory requirements
- Populate aircraft and parts data
- Set up compliance workflows

### **2. Application Integration:**
- Update TypeScript types
- Implement data access layers
- Add real-time subscriptions
- Set up authentication flows

### **3. Testing & Validation:**
- Unit tests for data models
- Integration tests for workflows
- Performance testing
- Security testing

## 🎉 **Success Indicators**

Your database is successfully set up when:
- ✅ All tables are created without errors
- ✅ RLS policies are active
- ✅ Indexes are created
- ✅ Sample data can be inserted
- ✅ Queries return expected results
- ✅ RLS policies restrict data access appropriately

## 📞 **Support**

If you encounter issues:
1. Check the Supabase logs: `supabase logs`
2. Verify your environment variables
3. Check the troubleshooting section above
4. Review the schema file for syntax errors

---

**🎯 Ready to build the future of aviation compliance! 🛩️**
