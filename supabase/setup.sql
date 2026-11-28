-- =============================================================
-- Propertiku — Full Setup SQL
-- Paste this entire file into:
-- https://supabase.com/dashboard/project/azxtsgocaknizaojotya/sql/new
-- Then click RUN
-- =============================================================

-- ─── Extensions ───────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── ENUM types ───────────────────────────────────────────────
create type property_status      as enum ('AVAILABLE','OCCUPIED','MAINTENANCE');
create type property_type        as enum ('APARTMENT','HOUSE','CONDO','COMMERCIAL');
create type tenant_status        as enum ('ACTIVE','INACTIVE','PENDING');
create type maintenance_priority as enum ('LOW','MEDIUM','HIGH','URGENT');
create type maintenance_status   as enum ('OPEN','IN_PROGRESS','COMPLETED','CANCELLED');
create type maintenance_category as enum ('PLUMBING','ELECTRICAL','HVAC','APPLIANCE','STRUCTURAL','PEST_CONTROL','OTHER');
create type payment_status       as enum ('PENDING','PAID','OVERDUE','PARTIAL','CANCELLED');
create type payment_type         as enum ('RENT','SECURITY_DEPOSIT','LATE_FEE','MAINTENANCE','UTILITY','OTHER');
create type payment_method       as enum ('BANK_TRANSFER','CREDIT_CARD','CASH','CHECK','ONLINE');
create type user_role            as enum ('ADMIN','OWNER','TENANT');

-- ─── PROFILES ─────────────────────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  phone       text,
  avatar_url  text,
  role        user_role not null default 'TENANT',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─── PROPERTIES ───────────────────────────────────────────────
create table public.properties (
  id            uuid primary key default uuid_generate_v4(),
  owner_id      uuid references public.profiles(id) on delete set null,
  name          text not null,
  address       text not null,
  city          text not null,
  state         text not null,
  zip_code      text not null,
  type          property_type not null,
  status        property_status not null default 'AVAILABLE',
  bedrooms      int not null default 0,
  bathrooms     numeric(3,1) not null default 0,
  square_feet   int not null default 0,
  monthly_rent  numeric(12,2) not null,
  description   text default '',
  year_built    int,
  image_url     text default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ─── TENANTS ──────────────────────────────────────────────────
create table public.tenants (
  id                      uuid primary key default uuid_generate_v4(),
  user_id                 uuid references public.profiles(id) on delete set null,
  property_id             uuid not null references public.properties(id) on delete cascade,
  first_name              text not null,
  last_name               text not null,
  email                   text not null,
  phone                   text not null,
  unit_number             text default '',
  lease_start             date not null,
  lease_end               date not null,
  monthly_rent            numeric(12,2) not null,
  security_deposit        numeric(12,2) not null default 0,
  status                  tenant_status not null default 'PENDING',
  avatar_url              text default '',
  emergency_contact_name  text default '',
  emergency_contact_phone text default '',
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- ─── MAINTENANCE REQUESTS ─────────────────────────────────────
create table public.maintenance_requests (
  id              uuid primary key default uuid_generate_v4(),
  property_id     uuid not null references public.properties(id) on delete cascade,
  tenant_id       uuid references public.tenants(id) on delete set null,
  title           text not null,
  description     text not null,
  category        maintenance_category not null,
  priority        maintenance_priority not null default 'MEDIUM',
  status          maintenance_status not null default 'OPEN',
  scheduled_date  date,
  completed_date  date,
  assigned_to     text,
  estimated_cost  numeric(12,2),
  actual_cost     numeric(12,2),
  image_urls      text[] default '{}',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ─── PAYMENTS ─────────────────────────────────────────────────
create table public.payments (
  id              uuid primary key default uuid_generate_v4(),
  tenant_id       uuid not null references public.tenants(id) on delete cascade,
  property_id     uuid not null references public.properties(id) on delete cascade,
  type            payment_type not null,
  amount          numeric(12,2) not null,
  due_date        date not null,
  paid_date       date,
  status          payment_status not null default 'PENDING',
  method          payment_method,
  notes           text default '',
  receipt_url     text,
  transaction_id  text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ─── updated_at trigger ───────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger trg_profiles_updated_at    before update on public.profiles           for each row execute procedure public.set_updated_at();
create trigger trg_properties_updated_at  before update on public.properties         for each row execute procedure public.set_updated_at();
create trigger trg_tenants_updated_at     before update on public.tenants            for each row execute procedure public.set_updated_at();
create trigger trg_maintenance_updated_at before update on public.maintenance_requests for each row execute procedure public.set_updated_at();
create trigger trg_payments_updated_at    before update on public.payments           for each row execute procedure public.set_updated_at();

-- ─── Auto-create profile on sign up ──────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── ROW LEVEL SECURITY ───────────────────────────────────────
alter table public.profiles             enable row level security;
alter table public.properties           enable row level security;
alter table public.tenants              enable row level security;
alter table public.maintenance_requests enable row level security;
alter table public.payments             enable row level security;

create or replace function public.is_admin()
returns boolean language sql security definer as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'ADMIN');
$$;

create or replace function public.owns_property(prop_id uuid)
returns boolean language sql security definer as $$
  select exists (select 1 from public.properties where id = prop_id and owner_id = auth.uid());
$$;

-- Profiles policies
create policy "Users can view own profile"   on public.profiles for select using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles for select using (public.is_admin());
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Properties policies
create policy "Admins can do everything on properties" on public.properties for all using (public.is_admin());
create policy "Owners can view their properties"       on public.properties for select using (owner_id = auth.uid());
create policy "Tenants can view their leased property" on public.properties for select using (
  exists (select 1 from public.tenants where property_id = properties.id and user_id = auth.uid() and status = 'ACTIVE')
);

-- Tenants policies
create policy "Admins can do everything on tenants"         on public.tenants for all using (public.is_admin());
create policy "Owners can view tenants in their properties" on public.tenants for select using (public.owns_property(property_id));
create policy "Tenants can view own record"                 on public.tenants for select using (user_id = auth.uid());

-- Maintenance policies
create policy "Admins can do everything on maintenance"              on public.maintenance_requests for all using (public.is_admin());
create policy "Owners can view maintenance for their properties"     on public.maintenance_requests for select using (public.owns_property(property_id));
create policy "Tenants can view maintenance for their property"      on public.maintenance_requests for select using (
  exists (select 1 from public.tenants where id = maintenance_requests.tenant_id and user_id = auth.uid())
);
create policy "Tenants can insert maintenance requests"              on public.maintenance_requests for insert with check (
  exists (select 1 from public.tenants where id = tenant_id and user_id = auth.uid() and status = 'ACTIVE')
);

-- Payments policies
create policy "Admins can do everything on payments"           on public.payments for all using (public.is_admin());
create policy "Owners can view payments for their properties"  on public.payments for select using (public.owns_property(property_id));
create policy "Tenants can view own payments"                  on public.payments for select using (
  exists (select 1 from public.tenants where id = payments.tenant_id and user_id = auth.uid())
);

-- ─── SEED: 5 sample properties ────────────────────────────────
insert into public.properties (name, address, city, state, zip_code, type, status, bedrooms, bathrooms, square_feet, monthly_rent, description, year_built) values
  ('Sunset Villa',        '123 Sunset Blvd',        'Los Angeles',   'CA', '90028', 'HOUSE',      'OCCUPIED',    4, 3.0, 2400, 4500, 'Spacious villa with stunning sunset views.', 2015),
  ('Downtown Loft 4B',    '456 Main St, Unit 4B',   'San Francisco', 'CA', '94105', 'APARTMENT',  'AVAILABLE',   2, 2.0, 1100, 3200, 'Modern loft in the heart of downtown.',       2018),
  ('Garden Condo 12',     '789 Park Ave, Unit 12',  'San Diego',     'CA', '92101', 'CONDO',      'OCCUPIED',    3, 2.0, 1600, 2800, 'Beautiful condo with private garden.',        2010),
  ('Harbor View Suite',   '321 Harbor Dr, Suite 5', 'Long Beach',    'CA', '90802', 'APARTMENT',  'MAINTENANCE', 1, 1.0,  750, 1900, 'Cozy studio with harbor views.',              2005),
  ('Wilshire Commercial', '1000 Wilshire Blvd',     'Los Angeles',   'CA', '90017', 'COMMERCIAL', 'OCCUPIED',    0, 2.0, 3500, 8500, 'Prime commercial space on Wilshire.',         2000);

-- ─── ADMIN USER SETUP ─────────────────────────────────────────
-- The admin@propertiku.com account was already created via API.
-- This creates their profile row and sets the ADMIN role.

-- 1. Confirm email (skip email verification)
update auth.users
set email_confirmed_at = now()
where email = 'admin@propertiku.com';

-- 2. Create profile (in case trigger didn't fire before schema existed)
insert into public.profiles (id, full_name, role)
select id, 'Admin', 'ADMIN'
from auth.users
where email = 'admin@propertiku.com'
on conflict (id) do update set role = 'ADMIN', full_name = 'Admin';
