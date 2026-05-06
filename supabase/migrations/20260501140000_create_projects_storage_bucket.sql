-- Public cover images for portfolio projects (see src/lib/storageProjects.js, bucket id `projects`).
insert into storage.buckets (id, name, public)
values ('projects', 'projects', true)
on conflict (id) do nothing;

drop policy if exists "Public can read project images" on storage.objects;
create policy "Public can read project images"
on storage.objects
for select
to public
using (bucket_id = 'projects');

drop policy if exists "Authenticated can upload project images" on storage.objects;
create policy "Authenticated can upload project images"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'projects');

drop policy if exists "Authenticated can update project images" on storage.objects;
create policy "Authenticated can update project images"
on storage.objects
for update
to authenticated
using (bucket_id = 'projects')
with check (bucket_id = 'projects');

drop policy if exists "Authenticated can delete project images" on storage.objects;
create policy "Authenticated can delete project images"
on storage.objects
for delete
to authenticated
using (bucket_id = 'projects');
