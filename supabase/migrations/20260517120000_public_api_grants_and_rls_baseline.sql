-- Supabase Data API: explicit role grants + RLS for all public tables used by Wovello.
-- Safe to re-run (idempotent grants; policies use drop/create).

begin;

-- ---------------------------------------------------------------------------
-- Helper: standard API grants per table (anon read; authenticated + service CRUD)
-- ---------------------------------------------------------------------------
create or replace function public.wovello_grant_table_api_access(p_table_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from information_schema.tables t
    where t.table_schema = 'public'
      and t.table_name = p_table_name
  ) then
    return;
  end if;

  execute format('grant select on public.%I to anon', p_table_name);
  execute format(
    'grant select, insert, update, delete on public.%I to authenticated',
    p_table_name
  );
  execute format(
    'grant select, insert, update, delete on public.%I to service_role',
    p_table_name
  );
  execute format('alter table public.%I enable row level security', p_table_name);
end;
$$;

do $$
declare
  t text;
  tables text[] := array[
    'blogs',
    'blog_posts',
    'blog_sections',
    'technologies',
    'project_technologies',
    'projects',
    'project_categories',
    'contact_submissions',
    'admin_profiles',
    'profiles'
  ];
begin
  foreach t in array tables loop
    perform public.wovello_grant_table_api_access(t);
  end loop;
end $$;

grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- RLS policies for tables created outside earlier migrations (if missing)
-- ---------------------------------------------------------------------------

-- projects
drop policy if exists "Public can view projects" on public.projects;
create policy "Public can view projects"
on public.projects
for select
to anon, authenticated
using (true);

drop policy if exists "Authenticated can manage projects" on public.projects;
create policy "Authenticated can manage projects"
on public.projects
for all
to authenticated
using (true)
with check (true);

-- project_categories
drop policy if exists "Public can view project_categories" on public.project_categories;
create policy "Public can view project_categories"
on public.project_categories
for select
to anon, authenticated
using (true);

drop policy if exists "Authenticated can manage project_categories" on public.project_categories;
create policy "Authenticated can manage project_categories"
on public.project_categories
for all
to authenticated
using (true)
with check (true);

-- contact_submissions: RLS on, no anon/authenticated policies — client access denied; Edge Functions use service_role.

-- admin_profiles: authenticated users can read rows (admin gate in app + inbox function)
drop policy if exists "Authenticated can view admin_profiles" on public.admin_profiles;
create policy "Authenticated can view admin_profiles"
on public.admin_profiles
for select
to authenticated
using (true);

-- profiles (legacy / optional)
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

commit;
