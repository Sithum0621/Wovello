-- Admin dashboard v2: site settings used by dashboard cards and owner settings.
-- Apply after the inquiry pipeline migration, and only after approval.

begin;

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  contact_email text,
  social_facebook text,
  social_instagram text,
  facebook_followers integer,
  instagram_followers integer,
  facebook_last_post_date date,
  instagram_last_post_date date,
  logo_url text,
  cover_url text,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

grant select on public.site_settings to authenticated;
grant insert, update on public.site_settings to authenticated;
grant select, insert, update, delete on public.site_settings to service_role;

alter table public.site_settings enable row level security;

drop policy if exists "Staff can view site_settings" on public.site_settings;
drop policy if exists "Owner can insert site_settings" on public.site_settings;
drop policy if exists "Owner can update site_settings" on public.site_settings;

create policy "Staff can view site_settings"
on public.site_settings
for select
to authenticated
using (public.is_admin_staff());

create policy "Owner can insert site_settings"
on public.site_settings
for insert
to authenticated
with check (public.is_admin_owner());

create policy "Owner can update site_settings"
on public.site_settings
for update
to authenticated
using (public.is_admin_owner())
with check (public.is_admin_owner());

drop trigger if exists audit_site_settings_changes on public.site_settings;
create trigger audit_site_settings_changes
after insert or update or delete on public.site_settings
for each row execute procedure public.write_audit_log();

commit;
