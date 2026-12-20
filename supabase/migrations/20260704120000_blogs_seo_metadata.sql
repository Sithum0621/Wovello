-- SEO metadata fields for blog posts (admin-editable).
alter table public.blogs add column if not exists meta_title text;
alter table public.blogs add column if not exists meta_description text;
alter table public.blogs add column if not exists meta_keywords text;
alter table public.blogs add column if not exists og_image_url text;

comment on column public.blogs.meta_title is 'SEO / Open Graph title; falls back to title when empty';
comment on column public.blogs.meta_description is 'SEO / Open Graph description';
comment on column public.blogs.meta_keywords is 'Comma-separated SEO keywords';
comment on column public.blogs.og_image_url is 'Open Graph / social share image URL';
