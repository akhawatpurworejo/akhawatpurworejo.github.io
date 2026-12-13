-- ============================================================
-- AKHAWAT: galeri testimoni (gambar yang Anda unggah sendiri dari admin)
-- Jalankan di Supabase > SQL Editor. Hanya MENAMBAH; aman dijalankan berulang.
-- ============================================================
begin;

create table if not exists public.site_gallery (
  id         uuid primary key default gen_random_uuid(),
  path       text not null,                       -- lokasi gambar di bucket testimonial-public
  caption    text,
  sort       integer not null default 0,
  visible    boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.site_gallery enable row level security;

drop policy if exists "akhawat_galeri_baca" on public.site_gallery;
create policy "akhawat_galeri_baca" on public.site_gallery for select to anon, authenticated
  using (visible is true or auth.role() = 'authenticated');

drop policy if exists "akhawat_galeri_admin" on public.site_gallery;
create policy "akhawat_galeri_admin" on public.site_gallery for all to authenticated
  using (true) with check (true);

grant select on public.site_gallery to anon;
grant select, insert, update, delete on public.site_gallery to authenticated;

-- Bucket publik untuk gambar galeri (sama dengan migrasi testimoni; aman diulang)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('testimonial-public', 'testimonial-public', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types, public = excluded.public;

drop policy if exists "akhawat_testimoni_admin" on storage.objects;
create policy "akhawat_testimoni_admin" on storage.objects for all to authenticated
  using (bucket_id in ('testimonial-private','testimonial-public'))
  with check (bucket_id in ('testimonial-private','testimonial-public'));

commit;
