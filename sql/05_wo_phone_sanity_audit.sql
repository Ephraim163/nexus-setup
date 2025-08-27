-- Audit logging for wo_phone_sanity
-- Idempotent: safe to run multiple times

-- Ensure required extension is available for UUID generation (Supabase uses schema "extensions")
create extension if not exists pgcrypto with schema extensions;

-- Create audit_log table (minimal fields per requirements)
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  occurred_at timestamptz not null default now(),
  actor_user_id uuid,
  org_id uuid,
  table_name text not null,
  action text not null check (action in ('insert','update','delete')),
  row_id uuid,
  details jsonb not null default '{}'::jsonb
);

-- Enable RLS but allow inserts from any session to avoid trigger failures
alter table public.audit_log enable row level security;
create policy if not exists "audit inserts allowed" on public.audit_log
  for insert with check (true);

-- Create trigger function to log changes on wo_phone_sanity
create or replace function public.log_wo_phone_sanity_audit() returns trigger
language plpgsql as $$
begin
  if (TG_OP = 'INSERT') then
    insert into public.audit_log (actor_user_id, org_id, table_name, action, row_id, details)
    values (auth.uid(), NEW.org_id, TG_TABLE_NAME, 'insert', NEW.id,
            jsonb_build_object('title', NEW.title));
    return NEW;
  elsif (TG_OP = 'UPDATE') then
    insert into public.audit_log (actor_user_id, org_id, table_name, action, row_id, details)
    values (auth.uid(), coalesce(NEW.org_id, OLD.org_id), TG_TABLE_NAME, 'update', coalesce(NEW.id, OLD.id),
            jsonb_build_object('old_title', OLD.title, 'new_title', NEW.title));
    return NEW;
  elsif (TG_OP = 'DELETE') then
    insert into public.audit_log (actor_user_id, org_id, table_name, action, row_id, details)
    values (auth.uid(), OLD.org_id, TG_TABLE_NAME, 'delete', OLD.id,
            jsonb_build_object('title', OLD.title));
    return OLD;
  end if;
  return null;
end;
$$;

-- Attach trigger to wo_phone_sanity (create only if missing)
do $$
begin
  if not exists (
    select 1 from pg_trigger t
    join pg_class c on c.oid = t.tgrelid
    where t.tgname = 'tr_wo_phone_sanity_audit'
      and c.relname = 'wo_phone_sanity'
  ) then
    create trigger tr_wo_phone_sanity_audit
      after insert or update or delete on public.wo_phone_sanity
      for each row execute function public.log_wo_phone_sanity_audit();
  end if;
end $$;

-- Notes:
-- - This logs: timestamp, auth.uid() as actor, org_id, action, table, row id, and small details.
-- - Policy allows inserts into audit_log from any session, so the trigger won't be blocked by RLS.
-- - Adjust policies later to restrict reads to admins as needed.

