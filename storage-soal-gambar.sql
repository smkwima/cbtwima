-- =====================================================================
-- Bucket gambar soal: batas ukuran + izin upload
-- Jalankan di Supabase -> SQL Editor. Aman dijalankan ulang.
-- =====================================================================

-- 0) LIHAT dulu policy yang sudah ada (4 buah). Hapus yang mengizinkan
--    'anon' / 'public' untuk INSERT/UPDATE/DELETE bila ada.
-- select policyname, cmd, roles, qual, with_check
-- from pg_policies where schemaname = 'storage' and tablename = 'objects';

-- 1) Batas 20 KB terlalu kecil -> naikkan ke 300 KB (kode mengompres ke <= 250 KB)
update storage.buckets
   set file_size_limit    = 307200,
       allowed_mime_types = array['image/webp','image/png','image/jpeg'],
       public             = true          -- siswa membaca lewat URL publik
 where id = 'soal-gambar';

-- 2) Upload hanya untuk guru/admin yang login.
--    Membaca lewat URL publik tidak butuh policy. Ubah/hapus file tidak
--    diberikan: gambar bernama dari isi (hash) dan bisa dipakai banyak paket.
drop policy if exists "soal_gambar_insert_staf" on storage.objects;
create policy "soal_gambar_insert_staf" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'soal-gambar'
    and exists (select 1 from public.profiles p
                where p.id = auth.uid() and p.role::text in ('guru','admin'))
  );
