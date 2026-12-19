-- Run this once in Supabase Dashboard → SQL Editor for the GGG project.
-- Creates a public-read photo bucket and an admin-managed catalogue table.
-- Only users for whom public.is_ggg_admin() returns true can upload, edit or delete.

create extension if not exists pgcrypto;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalogue-photos', 'catalogue-photos', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.catalogue_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  image_url text not null,
  storage_path text not null unique,
  description text,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.catalogue_products enable row level security;
grant select on public.catalogue_products to anon, authenticated;
grant insert, update, delete on public.catalogue_products to authenticated;

drop policy if exists "Public can view GGG catalogue photos" on public.catalogue_products;
create policy "Public can view GGG catalogue photos" on public.catalogue_products
  for select to anon, authenticated using (true);

drop policy if exists "GGG admins can insert catalogue photos" on public.catalogue_products;
create policy "GGG admins can insert catalogue photos" on public.catalogue_products
  for insert to authenticated with check ((select public.is_ggg_admin()));

drop policy if exists "GGG admins can update catalogue photos" on public.catalogue_products;
create policy "GGG admins can update catalogue photos" on public.catalogue_products
  for update to authenticated using ((select public.is_ggg_admin())) with check ((select public.is_ggg_admin()));

drop policy if exists "GGG admins can delete catalogue photos" on public.catalogue_products;
create policy "GGG admins can delete catalogue photos" on public.catalogue_products
  for delete to authenticated using ((select public.is_ggg_admin()));

drop policy if exists "Public can view GGG catalogue image files" on storage.objects;
create policy "Public can view GGG catalogue image files" on storage.objects
  for select to anon, authenticated using (bucket_id = 'catalogue-photos');

drop policy if exists "GGG admins can upload catalogue image files" on storage.objects;
create policy "GGG admins can upload catalogue image files" on storage.objects
  for insert to authenticated with check (bucket_id = 'catalogue-photos' and (select public.is_ggg_admin()));

drop policy if exists "GGG admins can update catalogue image files" on storage.objects;
create policy "GGG admins can update catalogue image files" on storage.objects
  for update to authenticated using (bucket_id = 'catalogue-photos' and (select public.is_ggg_admin()))
  with check (bucket_id = 'catalogue-photos' and (select public.is_ggg_admin()));

drop policy if exists "GGG admins can delete catalogue image files" on storage.objects;
create policy "GGG admins can delete catalogue image files" on storage.objects
  for delete to authenticated using (bucket_id = 'catalogue-photos' and (select public.is_ggg_admin()));

notify pgrst, 'reload schema';
