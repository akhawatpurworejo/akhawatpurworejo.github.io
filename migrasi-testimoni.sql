-- ============================================================
-- AKHAWAT: migrasi sistem testimoni (foto, persetujuan, moderasi)
-- Jalankan SEKALI di Supabase > SQL Editor, SEBELUM mengunggah file website baru.
-- Aman dijalankan berulang. Hanya MENAMBAH; tidak ada data yang dihapus.
-- ============================================================
begin;

-- 1. Kolom baru pada tabel yang sudah ada (data lama tetap utuh)
alter table public.site_testimonials
  add column if not exists full_name      text,                       -- nama asli, hanya untuk admin
  add column if not exists status         text    not null default 'pending',
  add column if not exists consent_web    boolean,                    -- izin tampil di website
  add column if not exists consent_social boolean,                    -- izin dipakai di media sosial/poster
  add column if not exists consent_photo  boolean,                    -- izin foto dipublikasikan
  add column if not exists consent_at     timestamptz,
  add column if not exists photos         text[]  not null default '{}',  -- foto di bucket PRIVAT
  add column if not exists photos_pub     text[]  not null default '{}';  -- salinan foto yang boleh publik

-- Testimoni lama yang sudah tampil tetap berstatus disetujui
update public.site_testimonials set status = 'approved' where approved is true and status = 'pending';

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'site_testimonials_status_chk') then
    alter table public.site_testimonials
      add constraint site_testimonials_status_chk check (status in ('pending','approved','rejected'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'site_testimonials_photos_chk') then
    alter table public.site_testimonials
      add constraint site_testimonials_photos_chk check (cardinality(photos) <= 3 and cardinality(photos_pub) <= 3);
  end if;
end $$;

-- 2. Penjaga di sisi server (tidak bisa dilewati dari browser)
create or replace function public.site_testimonials_guard() returns trigger
language plpgsql as $$
declare is_admin boolean := coalesce(auth.role(), '') <> 'anon';   -- hanya pengunjung (anon) yang dibatasi; admin login dan SQL Editor bebas
begin
  if tg_op = 'INSERT' then
    if not is_admin then               -- kiriman publik selalu menunggu persetujuan
      new.status := 'pending'; new.approved := false; new.photos_pub := '{}';
    end if;
    new.consent_photo := coalesce(new.consent_photo, false) and cardinality(new.photos) > 0;
    if new.consent_web is not null or new.consent_social is not null then
      new.consent_at := coalesce(new.consent_at, now());
    end if;
  else
    if new.status is distinct from old.status then      -- status dan kolom approved lama selalu sejalan
      new.approved := (new.status = 'approved');
    elsif new.approved is distinct from old.approved then
      new.status := case when new.approved then 'approved' else 'pending' end;
    end if;
    if not is_admin then
      new.status := old.status; new.approved := old.approved; new.photos_pub := old.photos_pub;
    end if;
  end if;
  if new.status = 'approved' and new.consent_web is false then
    raise exception 'Pelanggan tidak mengizinkan publikasi di website.';
  end if;
  if not (new.status = 'approved' and new.consent_photo is true) then
    new.photos_pub := '{}';             -- foto tanpa izin / belum disetujui tidak pernah publik
  end if;
  return new;
end $$;

drop trigger if exists site_testimonials_guard_trg on public.site_testimonials;
create trigger site_testimonials_guard_trg before insert or update on public.site_testimonials
  for each row execute function public.site_testimonials_guard();

-- 3. Nama asli tidak boleh terbaca publik: pengunjung hanya boleh membaca kolom tampilan
revoke select on public.site_testimonials from anon;
grant select (id, name, show_name, service, message, rating, approved, created_at, photos_pub, consent_web)
  on public.site_testimonials to anon;
-- (untuk membatalkan: grant select on public.site_testimonials to anon;)

-- 4. Penyimpanan foto: bucket privat (kiriman) + bucket publik (hanya foto yang disetujui)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('testimonial-private', 'testimonial-private', false, 5242880, array['image/jpeg','image/png','image/webp']),
  ('testimonial-public',  'testimonial-public',  true,  5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types, public = excluded.public;

drop policy if exists "akhawat_testimoni_upload_publik" on storage.objects;
create policy "akhawat_testimoni_upload_publik" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'testimonial-private' and (storage.foldername(name))[1] = 'submissions');

drop policy if exists "akhawat_testimoni_admin" on storage.objects;
create policy "akhawat_testimoni_admin" on storage.objects for all to authenticated
  using (bucket_id in ('testimonial-private','testimonial-public'))
  with check (bucket_id in ('testimonial-private','testimonial-public'));

commit;
