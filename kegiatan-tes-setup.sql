-- =====================================================================
-- Setup KEGIATAN TES — jalankan di Supabase → SQL Editor (sekali saja).
-- Aman dijalankan ulang.
--
-- Alur baru penjadwalan: input kegiatan tes dulu (nama, waktu, kelas,
-- peserta), baru pilih paket soal. Satu paket soal bisa dipasang ke
-- beberapa kegiatan. Setiap pemasangan tetap menjadi satu baris di tabel
-- schedules, jadi halaman guru dan siswa tidak berubah.
-- =====================================================================

create table if not exists public.test_events (
  id              uuid primary key default gen_random_uuid(),
  nama            text not null,
  tanggal         date not null,
  jam_mulai       time not null,
  durasi_menit    integer not null check (durasi_menit >= 5),
  tanggal_selesai date,
  jam_selesai     time,
  tingkat         text,
  kelas           text[] not null default '{}',
  peserta         text[] not null default '{}',
  token           text,
  acak_soal       boolean not null default false,
  acak_opsi       boolean not null default false,
  tampilkan_nilai boolean not null default false,
  created_at      timestamptz not null default now()
);

-- Tautan jadwal (schedules) ke kegiatan asalnya. Jadwal lama dibiarkan kosong (null).
alter table public.schedules
  add column if not exists event_id uuid references public.test_events(id) on delete set null;

create index if not exists schedules_event_id_idx on public.schedules (event_id);

alter table public.test_events enable row level security;

-- Hanya admin dan panitia yang boleh membaca/menulis kegiatan tes.
drop policy if exists "admin_all_test_events" on public.test_events;
create policy "admin_all_test_events" on public.test_events
  for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role::text = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role::text = 'admin'));

drop policy if exists "panitia_all_test_events" on public.test_events;
create policy "panitia_all_test_events" on public.test_events
  for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role::text = 'panitia'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role::text = 'panitia'));

-- =====================================================================
-- Akses GURU ke asesmen (guru juga bisa menjadwalkan sendiri).
-- Guru boleh MELIHAT semua asesmen, tetapi hanya boleh membuat/mengubah/
-- menghapus asesmen miliknya sendiri (kolom dibuat_oleh = akun yang login).
-- Asesmen buatan admin/panitia tidak bisa diubah guru.
-- =====================================================================
alter table public.test_events
  add column if not exists dibuat_oleh uuid default auth.uid();

drop policy if exists "guru_select_test_events" on public.test_events;
create policy "guru_select_test_events" on public.test_events
  for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role::text = 'guru'));

drop policy if exists "guru_write_test_events" on public.test_events;
create policy "guru_write_test_events" on public.test_events
  for all to authenticated
  using (
    dibuat_oleh = auth.uid()
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role::text = 'guru')
  )
  with check (
    dibuat_oleh = auth.uid()
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role::text = 'guru')
  );
