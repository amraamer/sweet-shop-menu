-- Create storage bucket menu-images if it does not exist
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do update set public = true;

-- Allow public read access to uploaded menu images
create policy "Public Access menu-images"
  on storage.objects for select
  using ( bucket_id = 'menu-images' );

-- Allow authenticated users (admin) to upload images to menu-images
create policy "Authenticated Upload menu-images"
  on storage.objects for insert
  to authenticated
  with check ( bucket_id = 'menu-images' );

-- Allow authenticated users to update images in menu-images
create policy "Authenticated Update menu-images"
  on storage.objects for update
  to authenticated
  using ( bucket_id = 'menu-images' );

-- Allow authenticated users to delete images in menu-images
create policy "Authenticated Delete menu-images"
  on storage.objects for delete
  to authenticated
  using ( bucket_id = 'menu-images' );
