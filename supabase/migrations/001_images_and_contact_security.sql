-- CampusFind Migration 001: Optional Image Uploads & Secure Poster Contact Email
-- Run this script once in the Supabase Dashboard SQL Editor after supabase/schema.sql.

-- 1. Add optional image path columns (existing rows remain valid with NULL)
alter table public.reports
  add column if not exists image_path text;

alter table public.claims
  add column if not exists image_path text;

-- Validate image_path format when provided (must stay within expected private folders)
alter table public.reports
  drop constraint if exists reports_image_path_check;

alter table public.reports
  add constraint reports_image_path_check
  check (
    image_path is null
    or image_path ~ '^reports/[0-9a-fA-F-]+/[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp)$'
  );

alter table public.claims
  drop constraint if exists claims_image_path_check;

alter table public.claims
  add constraint claims_image_path_check
  check (
    image_path is null
    or image_path ~ '^claims/[0-9a-fA-F-]+/[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp)$'
  );

-- 2. Create private Storage bucket for report and claim images (5 MB limit)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'campusfind-images',
  'campusfind-images',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 3. Storage RLS policies (no UPDATE policy: prevents overwriting existing files)
drop policy if exists "campusfind_reports_images_select" on storage.objects;
create policy "campusfind_reports_images_select"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'campusfind-images'
    and (storage.foldername(name))[1] = 'reports'
  );

drop policy if exists "campusfind_reports_images_insert" on storage.objects;
create policy "campusfind_reports_images_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'campusfind-images'
    and (storage.foldername(name))[1] = 'reports'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "campusfind_reports_images_delete" on storage.objects;
create policy "campusfind_reports_images_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'campusfind-images'
    and (storage.foldername(name))[1] = 'reports'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "campusfind_claims_images_select" on storage.objects;
create policy "campusfind_claims_images_select"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'campusfind-images'
    and (storage.foldername(name))[1] = 'claims'
    and (
      (storage.foldername(name))[2] = auth.uid()::text
      or exists (
        select 1
        from public.claims c
        where c.image_path = storage.objects.name
          and c.report_owner_id = auth.uid()
      )
    )
  );

drop policy if exists "campusfind_claims_images_insert" on storage.objects;
create policy "campusfind_claims_images_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'campusfind-images'
    and (storage.foldername(name))[1] = 'claims'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "campusfind_claims_images_delete" on storage.objects;
create policy "campusfind_claims_images_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'campusfind-images'
    and (storage.foldername(name))[1] = 'claims'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

-- 4. Hide owner_email from general report queries while preserving safe columns
revoke select on table public.reports from authenticated;
revoke select on table public.reports from anon;

grant select (
  id,
  user_id,
  owner_name,
  name,
  description,
  category,
  location,
  type,
  report_date,
  status,
  image_path,
  created_at
) on table public.reports to authenticated;

-- 5. Secure RPC: reveal Found report poster email ONLY to the owner or a claimant
create or replace function public.get_report_owner_contact(p_report_id uuid)
returns table (
  report_id uuid,
  owner_name text,
  owner_email text
)
language sql
security definer
set search_path = public
as $$
  select r.id, r.owner_name, r.owner_email
  from public.reports r
  where r.id = p_report_id
    and auth.uid() is not null
    and (
      r.user_id = auth.uid()
      or (
        r.type = 'Found'
        and exists (
          select 1
          from public.claims c
          where c.report_id = r.id
            and c.report_owner_id = r.user_id
            and c.claimant_id = auth.uid()
        )
      )
    );
$$;

revoke all on function public.get_report_owner_contact(uuid) from public;
revoke all on function public.get_report_owner_contact(uuid) from anon;
grant execute on function public.get_report_owner_contact(uuid) to authenticated;
