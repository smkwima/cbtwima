# Kegiatan Tes → Pilih Soal

## File
- `kegiatan-tes-setup.sql` → jalankan sekali di Supabase → SQL Editor (membuat tabel `test_events` dan kolom `schedules.event_id`).
- `admin.html` dan `panitia.html` → ganti file lama.

## Alur baru (tab Penjadwalan Soal)
1. **Input kegiatan tes**: nama kegiatan (mis. "ASTS 1 Kelas X"), tanggal, jam mulai, durasi, tingkat, kelas, peserta, token, dan pengaturan acak/nilai. Di panitia, jam ke dari Alokasi Waktu tetap bisa dipakai.
2. **Pilih paket soal untuk kegiatan**: pilih guru → pilih paket soal berstatus Siap → centang satu atau beberapa kegiatan → "Pasang soal ke kegiatan terpilih".

Satu paket soal bisa dipasang ke banyak kegiatan. Kegiatan yang sudah dipasangi paket yang sama (atau berbeda tingkat dengan paket) tidak bisa dicentang.

## Perilaku
- Setiap pemasangan membuat satu jadwal ujian (`schedules`), sehingga halaman guru dan siswa tidak berubah.
- Mengedit kegiatan ikut memperbarui semua jadwal ujian dari kegiatan itu (waktu, kelas, peserta, token, pengaturan).
- Menghapus kegiatan juga menghapus jadwal ujian dari kegiatan itu (token ikut terhapus). Paket soal tidak ikut terhapus.
- Tombol edit di daftar jadwal lama (dibuat sebelum fitur ini) menawarkan untuk menjadikannya kegiatan dulu; jadwal ujiannya tidak berubah.
- Sebelum SQL dijalankan, halaman menampilkan peringatan dan tidak menyimpan apa pun.
