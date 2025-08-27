-- =====================================================
-- CloudHangar - Link Auth Users to public.users
-- Purpose: Map auth.users to app roles and IDs for RLS
-- Behavior: Non-destructive upsert; safe to re-run
-- =====================================================

-- 1) Ensure users table exists
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin','manager','technician','quality','hr','supplier','regulator')),
  employee_id VARCHAR(50),
  department VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2) Upsert from auth.users for known test accounts (adjust emails as needed)
--    You can run this after creating users in Supabase Auth
INSERT INTO public.users (id, email, full_name, role)
SELECT au.id, au.email, COALESCE(au.raw_user_meta_data->>'full_name', split_part(au.email,'@',1)),
       CASE au.email
         WHEN 'admin@cloudhangar.com' THEN 'admin'
         WHEN 'manager@cloudhangar.com' THEN 'manager'
         WHEN 'tech1@cloudhangar.com' THEN 'technician'
         WHEN 'tech2@cloudhangar.com' THEN 'technician'
         WHEN 'quality@cloudhangar.com' THEN 'quality'
         WHEN 'hr@cloudhangar.com' THEN 'hr'
         WHEN 'supplier@aero.com' THEN 'supplier'
         WHEN 'regulator@faa.gov' THEN 'regulator'
         ELSE 'technician'
       END AS role
FROM auth.users au
ON CONFLICT (id) DO UPDATE
SET email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role,
    updated_at = NOW();

-- 3) Verification
-- SELECT u.id, u.email, u.role FROM public.users u WHERE u.email IN (
--   'admin@cloudhangar.com','manager@cloudhangar.com','tech1@cloudhangar.com','tech2@cloudhangar.com',
--   'quality@cloudhangar.com','hr@cloudhangar.com','supplier@aero.com','regulator@faa.gov'
-- ) ORDER BY email;