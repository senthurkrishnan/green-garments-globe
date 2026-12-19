-- Run once in Supabase Dashboard > SQL Editor for the GGG project.
-- Creates the private administrator allow-list and the check used by the portal/admin workspace.
-- This does not grant administrator access to anyone by itself.

create table if not exists public.ggg_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.ggg_admins enable row level security;
revoke all on table public.ggg_admins from anon, authenticated;

create or replace function public.is_ggg_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.ggg_admins a
    where a.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_ggg_admin() from public, anon;
grant execute on function public.is_ggg_admin() to authenticated;

notify pgrst, 'reload schema';

-- AFTER the administrator has created and confirmed their account in /portal/,
-- run this separate statement to grant access to the intended GGG admin email:
--
-- insert into public.ggg_admins (user_id)
-- select id from auth.users
-- where lower(email) = lower('sentur@greengarmentsglobe.co.in')
-- on conflict (user_id) do nothing;
