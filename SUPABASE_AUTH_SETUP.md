# 🚀 CloudHangar Supabase Authentication Setup Guide

## 📋 Overview
This guide will help you create authentication users in Supabase that can test all the functionality across different roles in the CloudHangar system.

## 🔧 Prerequisites
1. ✅ Supabase project created and running
2. ✅ Database structure set up (from `setup_dev_environment.sql`)
3. ✅ Supabase Auth enabled
4. ✅ Access to Supabase Dashboard

---

## 🎯 Step 1: Access Supabase Auth Dashboard

1. **Go to your Supabase project dashboard**
2. **Navigate to Authentication → Users**
3. **Click "Add User" to create each test account**

---

## 👥 Step 2: Create Test Users

### **🔐 Admin User**
- **Email**: `admin@cloudhangar.com`
- **Password**: `Admin123!`
- **Role**: System Administrator
- **Permissions**: Full access to everything

### **👨‍💼 Manager User**
- **Email**: `manager@cloudhangar.com`
- **Password**: `Manager123!`
- **Role**: Operations Manager
- **Permissions**: Can manage work orders, assign technicians, view reports

### **🛠️ Technician 1**
- **Email**: `tech1@cloudhangar.com`
- **Password**: `Tech123!`
- **Role**: Maintenance Technician
- **Permissions**: Can manage assigned work orders, check out tools, sign CRS/RII

### **🛠️ Technician 2**
- **Email**: `tech2@cloudhangar.com`
- **Password**: `Tech123!`
- **Role**: Maintenance Technician
- **Permissions**: Same as Technician 1

### **🏢 Quality Inspector**
- **Email**: `quality@cloudhangar.com`
- **Password**: `Quality123!`
- **Role**: Quality Assurance
- **Permissions**: Can manage audits, NCRs, CAPAs, compliance checks

### **👥 HR Manager**
- **Email**: `hr@cloudhangar.com`
- **Password**: `HR123!`
- **Role**: Human Resources
- **Permissions**: Can manage training records, qualifications, personnel

### **🤝 Supplier User**
- **Email**: `supplier@aero.com`
- **Password**: `Supplier123!`
- **Role**: External Supplier
- **Permissions**: Can view and manage assigned tasks

### **📊 Regulator User**
- **Email**: `regulator@faa.gov`
- **Password**: `Regulator123!`
- **Role**: FAA Inspector
- **Permissions**: Read-only access to compliance data

---

## 🔗 Step 3: Link Auth Users to Database Users

After creating the authentication users, you need to link them to the database users. Run this SQL in the Supabase SQL Editor:

```sql
-- Update the users table to link with auth.users
UPDATE users 
SET id = auth.users.id 
FROM auth.users 
WHERE users.email = auth.users.email;

-- Verify the linking worked
SELECT u.email, u.full_name, u.role, au.id as auth_id
FROM users u
JOIN auth.users au ON u.email = au.email;
```

---

## 🧪 Step 4: Test Authentication & Roles

### **Test Login Flow**
1. **Go to your signin page**: `/auth/signin`
2. **Try logging in with each user**
3. **Verify they can access the system**

### **Test Role-Based Access**
1. **Login as Admin** - Should have access to everything
2. **Login as Technician** - Should only see assigned work orders and tools
3. **Login as Quality** - Should see audits, NCRs, and CAPAs
4. **Login as HR** - Should see training and qualification records

---

## 🔒 Step 5: Verify RLS Policies

Test that Row Level Security is working correctly:

```sql
-- Test as different users (run in SQL Editor)
-- Switch to auth context for each user

-- Test as Technician
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" TO 'tech1-user-id-here';

-- Should only see assigned work orders
SELECT * FROM work_orders;

-- Test as Quality
SET LOCAL "request.jwt.claim.sub" TO 'quality-user-id-here';

-- Should see all audits
SELECT * FROM audits;
```

---

## 🚨 Troubleshooting Common Issues

### **Issue: User can't log in**
- **Check**: User exists in Supabase Auth
- **Check**: Email is verified (if email confirmation is enabled)
- **Check**: Password meets complexity requirements

### **Issue: User can't access data**
- **Check**: User exists in the `users` table
- **Check**: RLS policies are correctly set up
- **Check**: User role matches policy requirements

### **Issue: RLS policies not working**
- **Check**: Tables have RLS enabled
- **Check**: Policies are correctly created
- **Check**: User authentication context is set

---

## 📱 Step 6: Test Frontend Integration

### **Update Your Signin Component**
Make sure your signin form can handle the new users:

```typescript
// Test credentials for development
const testUsers = {
  admin: { email: 'admin@cloudhangar.com', password: 'Admin123!' },
  technician: { email: 'tech1@cloudhangar.com', password: 'Tech123!' },
  quality: { email: 'quality@cloudhangar.com', password: 'Quality123!' },
  hr: { email: 'hr@cloudhangar.com', password: 'HR123!' }
};
```

### **Test Role-Based UI**
1. **Login as different users**
2. **Verify they see appropriate navigation**
3. **Verify they can access appropriate features**

---

## 🎯 Step 7: Test All Functionality

### **Work Order Management**
- ✅ Create new work order
- ✅ Assign to technician
- ✅ Update status
- ✅ Add tasks
- ✅ Sign CRS/RII

### **Tool Management**
- ✅ Check out tools
- ✅ Return tools
- ✅ View calibration status
- ✅ Manage tool inventory

### **Quality & Compliance**
- ✅ Create audit
- ✅ Report NCR
- ✅ Create CAPA
- ✅ Monitor compliance

### **HR & Training**
- ✅ Add training record
- ✅ Track qualifications
- ✅ Monitor expiry dates

### **Supplier Management**
- ✅ Assign tasks to suppliers
- ✅ Track supplier performance
- ✅ Manage contracts

---

## 🔍 Step 8: Monitor & Debug

### **Check Activity Logs**
```sql
-- View all user activities
SELECT 
    al.action,
    al.table_name,
    u.full_name,
    al.created_at
FROM activity_log al
JOIN users u ON al.user_id = u.id
ORDER BY al.created_at DESC;
```

### **Check RLS Policy Violations**
```sql
-- Look for access denied errors in logs
-- Monitor Supabase logs for RLS policy violations
```

---

## ✅ Completion Checklist

- [ ] All 8 test users created in Supabase Auth
- [ ] Database users linked to auth users
- [ ] RLS policies verified and working
- [ ] All roles can log in successfully
- [ ] Role-based access control working
- [ ] All functionality tested across roles
- [ ] Activity logging working
- [ ] Frontend integration tested

---

## 🎉 You're Ready!

With this setup, you now have a complete dev environment where you can:

1. **Test all user roles** with real authentication
2. **Verify security** with RLS policies
3. **Test all functionality** across the entire system
4. **Develop features** with proper user context
5. **Debug issues** with comprehensive logging

## 🆘 Need Help?

If you encounter any issues:
1. Check the Supabase logs
2. Verify RLS policies are correct
3. Ensure users are properly linked
4. Test with the provided SQL queries

Happy testing! 🚀✈️
