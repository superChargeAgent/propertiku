-- =============================================================
-- Propertiku — Migration: Add 4-role user system
-- Run in: https://supabase.com/dashboard/project/azxtsgocaknizaojotya/sql/new
-- =============================================================

-- ─── 1. Add OTHER to user_role enum ──────────────────────────
-- Postgres requires adding enum values via ALTER TYPE
alter type user_role add value if not exists 'OTHER';

-- ─── 2. Drop old RLS policies that need to be replaced ────────
drop policy if exists "Admins can view all profiles"              on public.profiles;
drop policy if exists "Admins can do everything on properties"    on public.properties;
drop policy if exists "Owners can view their properties"          on public.properties;
drop policy if exists "Tenants can view their leased property"    on public.properties;
drop policy if exists "Admins can do everything on tenants"       on public.tenants;
drop policy if exists "Owners can view tenants in their properties" on public.tenants;
drop policy if exists "Tenants can view own record"               on public.tenants;
drop policy if exists "Admins can do everything on maintenance"              on public.maintenance_requests;
drop policy if exists "Owners can view maintenance for their properties"     on public.maintenance_requests;
drop policy if exists "Tenants can view and create maintenance for their property" on public.maintenance_requests;
drop policy if exists "Tenants can view maintenance for their property"      on public.maintenance_requests;
drop policy if exists "Tenants can insert maintenance requests"              on public.maintenance_requests;
drop policy if exists "Admins can do everything on payments"           on public.payments;
drop policy if exists "Owners can view payments for their properties"  on public.payments;
drop policy if exists "Tenants can view own payments"                  on public.payments;

-- ─── 3. Helper: is current user an owner? ────────────────────
create or replace function public.is_owner()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'OWNER'
  );
$$;

-- ─── 4. PROFILES policies ─────────────────────────────────────
-- Admin sees all profiles
create policy "Admins can view all profiles"
  on public.profiles for select using (public.is_admin());
-- Admin can update any profile (e.g. change roles)
create policy "Admins can update all profiles"
  on public.profiles for update using (public.is_admin());

-- ─── 5. PROPERTIES policies ───────────────────────────────────
-- Admin: full access
create policy "Admins can do everything on properties"
  on public.properties for all using (public.is_admin());

-- Owner: full CRUD on their own properties
create policy "Owners can manage their properties"
  on public.properties for all using (owner_id = auth.uid());

-- Tenant: view the property they're leasing
create policy "Tenants can view their leased property"
  on public.properties for select using (
    exists (
      select 1 from public.tenants
      where property_id = properties.id
        and user_id = auth.uid()
        and status = 'ACTIVE'
    )
  );

-- Other (public): view only AVAILABLE properties
create policy "Others can view available properties"
  on public.properties for select using (
    status = 'AVAILABLE'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'OTHER'
    )
  );

-- ─── 6. TENANTS policies ──────────────────────────────────────
-- Admin: full access
create policy "Admins can do everything on tenants"
  on public.tenants for all using (public.is_admin());

-- Owner: full CRUD on tenants in their properties
create policy "Owners can manage tenants in their properties"
  on public.tenants for all using (
    exists (
      select 1 from public.properties
      where id = tenants.property_id and owner_id = auth.uid()
    )
  );

-- Tenant: view and update own record
create policy "Tenants can view own record"
  on public.tenants for select using (user_id = auth.uid());
create policy "Tenants can update own record"
  on public.tenants for update using (user_id = auth.uid());

-- ─── 7. MAINTENANCE REQUESTS policies ────────────────────────
-- Admin: full access
create policy "Admins can do everything on maintenance"
  on public.maintenance_requests for all using (public.is_admin());

-- Owner: full CRUD on maintenance for their properties
create policy "Owners can manage maintenance for their properties"
  on public.maintenance_requests for all using (
    exists (
      select 1 from public.properties
      where id = maintenance_requests.property_id and owner_id = auth.uid()
    )
  );

-- Tenant: view and create their own requests
create policy "Tenants can view their maintenance requests"
  on public.maintenance_requests for select using (
    exists (
      select 1 from public.tenants
      where id = maintenance_requests.tenant_id and user_id = auth.uid()
    )
  );
create policy "Tenants can submit maintenance requests"
  on public.maintenance_requests for insert with check (
    exists (
      select 1 from public.tenants
      where id = tenant_id and user_id = auth.uid() and status = 'ACTIVE'
    )
  );

-- ─── 8. PAYMENTS policies ────────────────────────────────────
-- Admin: full access
create policy "Admins can do everything on payments"
  on public.payments for all using (public.is_admin());

-- Owner: full CRUD on payments for their properties
create policy "Owners can manage payments for their properties"
  on public.payments for all using (
    exists (
      select 1 from public.properties
      where id = payments.property_id and owner_id = auth.uid()
    )
  );

-- Tenant: view own payments
create policy "Tenants can view own payments"
  on public.payments for select using (
    exists (
      select 1 from public.tenants
      where id = payments.tenant_id and user_id = auth.uid()
    )
  );
