-- =====================================================
-- CloudHangar - Core RLS (Minimal, Dev)
-- Purpose: Enable RLS with simple role-based rules; dev-permissive
-- NOTE: Tighten for production later
-- =====================================================

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aircraft ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;

-- Avoid duplicate policies
DO $$
BEGIN
  -- Admin full access
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='users' AND policyname='Admin full access'
  ) THEN
    CREATE POLICY "Admin full access" ON public.users FOR ALL USING ((SELECT role FROM public.users WHERE id = auth.uid()) = 'admin');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='aircraft' AND policyname='Admin full access'
  ) THEN
    CREATE POLICY "Admin full access" ON public.aircraft FOR ALL USING ((SELECT role FROM public.users WHERE id = auth.uid()) = 'admin');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='work_orders' AND policyname='Admin full access'
  ) THEN
    CREATE POLICY "Admin full access" ON public.work_orders FOR ALL USING ((SELECT role FROM public.users WHERE id = auth.uid()) = 'admin');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='tools' AND policyname='Admin full access'
  ) THEN
    CREATE POLICY "Admin full access" ON public.tools FOR ALL USING ((SELECT role FROM public.users WHERE id = auth.uid()) = 'admin');
  END IF;

  -- Users can read own user row
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='users' AND policyname='Users can read own data'
  ) THEN
    CREATE POLICY "Users can read own data" ON public.users FOR SELECT USING (id = auth.uid());
  END IF;

  -- Technicians: manage own assigned work orders; managers/admins broader access
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='work_orders' AND policyname='Technicians can manage work orders'
  ) THEN
    CREATE POLICY "Technicians can manage work orders" ON public.work_orders FOR ALL
      USING ((SELECT role FROM public.users WHERE id = auth.uid()) = 'technician' OR assigned_technician_id = auth.uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='work_orders' AND policyname='Managers can manage work orders'
  ) THEN
    CREATE POLICY "Managers can manage work orders" ON public.work_orders FOR ALL
      USING ((SELECT role FROM public.users WHERE id = auth.uid()) IN ('manager','admin'));
  END IF;

  -- Tools access by role (dev-permissive read)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='tools' AND policyname='Dev: read tools'
  ) THEN
    CREATE POLICY "Dev: read tools" ON public.tools FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='tools' AND policyname='Technicians can manage tools'
  ) THEN
    CREATE POLICY "Technicians can manage tools" ON public.tools FOR ALL
      USING ((SELECT role FROM public.users WHERE id = auth.uid()) IN ('technician','manager','admin'));
  END IF;
END$$;

-- Verification helpers
-- SELECT schemaname, tablename, rowsecurity FROM pg_tables WHERE schemaname='public' AND tablename IN ('users','aircraft','work_orders','tools');
-- SELECT schemaname, tablename, policyname, roles, cmd FROM pg_policies WHERE schemaname='public' AND tablename IN ('users','aircraft','work_orders','tools') ORDER BY tablename, policyname;