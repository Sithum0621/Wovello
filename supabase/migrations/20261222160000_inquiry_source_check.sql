-- Inquiry source values for the admin dashboard.
-- The source column already exists with default 'website'.
-- Show this SQL before applying. Do not apply until approved.

begin;

update public.contact_submissions
set source = 'website'
where source is null
   or btrim(source) = ''
   or lower(source) not in ('website', 'facebook', 'instagram', 'email', 'other');

alter table public.contact_submissions
  alter column source set default 'website';

alter table public.contact_submissions
  alter column source set not null;

alter table public.contact_submissions
  drop constraint if exists contact_submissions_source_check;

alter table public.contact_submissions
  add constraint contact_submissions_source_check
  check (source in ('website', 'facebook', 'instagram', 'email', 'other'));

commit;
