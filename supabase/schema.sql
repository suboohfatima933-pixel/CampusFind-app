
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  owner_name text not null,
  owner_email text not null,
  name text not null check (char_length(trim(name)) > 0),
  description text not null check (char_length(trim(description)) > 0),
  category text not null check (category in ('ID Card', 'Wallet', 'Keys', 'Phone', 'Bag', 'Other')),
  location text not null check (location in ('Library', 'Cafeteria', 'Main Gate', 'Classrooms', 'Other')),
  type text not null check (type in ('Lost', 'Found')),
  report_date date not null,
  status text not null default 'Open' check (status in ('Open', 'Returned')),
  created_at timestamptz not null default now()
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  report_owner_id uuid not null references auth.users (id) on delete cascade,
  claimant_id uuid not null references auth.users (id) on delete cascade,
  claimant_name text not null,
  claimant_email text not null,
  description text not null check (char_length(trim(description)) > 0),
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  created_at timestamptz not null default now(),
  constraint claims_unique_report_claimant unique (report_id, claimant_id)
);

create index if not exists idx_reports_created_at on public.reports (created_at desc);
create index if not exists idx_reports_user_id on public.reports (user_id);
create index if not exists idx_claims_report_id on public.claims (report_id);
create index if not exists idx_claims_report_owner_id on public.claims (report_owner_id);
create index if not exists idx_claims_claimant_id on public.claims (claimant_id);

alter table public.reports enable row level security;
alter table public.claims enable row level security;

drop policy if exists "reports_select_authenticated" on public.reports;
create policy "reports_select_authenticated"
  on public.reports
  for select
  to authenticated
  using (true);

drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own"
  on public.reports
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "reports_update_own" on public.reports;
create policy "reports_update_own"
  on public.reports
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "reports_delete_own" on public.reports;
create policy "reports_delete_own"
  on public.reports
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "claims_select_involved" on public.claims;
create policy "claims_select_involved"
  on public.claims
  for select
  to authenticated
  using (auth.uid() = claimant_id or auth.uid() = report_owner_id);

drop policy if exists "claims_insert_eligible" on public.claims;
create policy "claims_insert_eligible"
  on public.claims
  for insert
  to authenticated
  with check (
    auth.uid() = claimant_id
    and claimant_id <> report_owner_id
    and status = 'Pending'
    and exists (
      select 1
      from public.reports r
      where r.id = report_id
        and r.user_id = report_owner_id
        and r.type = 'Found'
        and r.status = 'Open'
    )
  );

drop policy if exists "claims_update_owner" on public.claims;
create policy "claims_update_owner"
  on public.claims
  for update
  to authenticated
  using (auth.uid() = report_owner_id)
  with check (
    auth.uid() = report_owner_id
    and status in ('Approved', 'Rejected')
  );

revoke update on table public.claims from authenticated;

grant update (status) on table public.claims to authenticated;
