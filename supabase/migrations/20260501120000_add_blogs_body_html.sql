-- Rich HTML body for blog posts (TipTap / admin editor). Legacy image/description columns remain for older rows.
alter table public.blogs add column if not exists body_html text;
