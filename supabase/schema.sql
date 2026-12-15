-- =============================================================
-- ClearLine SaaS — Supabase PostgreSQL Schema
-- Run this in the Supabase SQL Editor
-- =============================================================

-- ---- Enable UUID extension ----
create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES — one row per Clerk user
-- ============================================================
create table if not exists profiles (
  id                      uuid primary key,          -- Clerk userId (not FK to auth.users since we use Clerk, not Supabase Auth)
  email                   text        not null,
  inbound_alias           text        unique not null, -- e.g. "workspace-892" → workspace-892@inbound.clearline.app
  plan_tier               text        not null default 'free'
                          check (plan_tier in ('free', 'pro')),
  stripe_customer_id      text,
  stripe_subscription_id  text,
  audits_used_this_month  integer     not null default 0,
  billing_cycle_start     date        not null default current_date,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on profiles
  for each row execute function update_updated_at();

-- ============================================================
-- AUDITS — reconciliation results
-- ============================================================
create table if not exists audits (
  id                uuid        primary key default gen_random_uuid(),
  user_id           uuid        references profiles(id) on delete cascade,
  source            text        not null default 'web'
                    check (source in ('web', 'email', 'sample')),
  invoice_number    text,
  supplier_name     text,
  total_amount      numeric(14,2),
  currency          text        not null default 'USD',
  critical_count    integer     not null default 0,
  warning_count     integer     not null default 0,
  status            text        not null default 'DISCREPANCIES_FOUND'
                    check (status in (
                      'VERIFIED_MATCH',
                      'WARNINGS_ONLY',
                      'DISCREPANCIES_FOUND',
                      'PROCESSING'
                    )),
  invoice_file_url  text,
  packing_file_url  text,
  bol_file_url      text,
  audit_payload     jsonb       not null,
  created_at        timestamptz not null default now()
);

-- Index for history page (user + date)
create index if not exists audits_user_created
  on audits (user_id, created_at desc);

-- ============================================================
-- RLS POLICIES (enable after testing)
-- ============================================================

-- Profiles: users read/write only their own row
alter table profiles enable row level security;

create policy "profiles: own row" on profiles
  for all using (id = auth.uid()::uuid);

-- Audits: users read/write only their own rows
alter table audits enable row level security;

create policy "audits: own rows" on audits
  for all using (user_id = auth.uid()::uuid);

-- Service role (API) bypasses RLS automatically.

-- ============================================================
-- HELPERS
-- ============================================================

-- Increment audit counter, resetting at billing cycle start
create or replace function increment_audit_count(user_id uuid)
returns void language plpgsql security definer as $$
declare
  cycle_start date;
begin
  select billing_cycle_start into cycle_start
    from profiles where id = user_id;

  -- Reset counter if a new billing month started
  if date_trunc('month', current_date) > date_trunc('month', cycle_start) then
    update profiles
    set audits_used_this_month = 1,
        billing_cycle_start    = current_date
    where id = user_id;
  else
    update profiles
    set audits_used_this_month = audits_used_this_month + 1
    where id = user_id;
  end if;
end;
$$;

-- Generate a unique inbound alias
create or replace function generate_inbound_alias()
returns text language plpgsql as $$
declare
  alias text;
begin
  loop
    alias := 'workspace-' || floor(random() * 900000 + 100000)::text;
    exit when not exists (select 1 from profiles where inbound_alias = alias);
  end loop;
  return alias;
end;
$$;

-- ============================================================
-- STORAGE BUCKET (run in Supabase dashboard or via CLI)
-- ============================================================
-- insert into storage.buckets (id, name, public)
--   values ('audit-files', 'audit-files', false);
--
-- -- RLS: authenticated users access their own prefix
-- create policy "audit-files: own prefix" on storage.objects
--   for all using (
--     bucket_id = 'audit-files'
--     and auth.uid()::text = split_part(name, '/', 1)
--   );
