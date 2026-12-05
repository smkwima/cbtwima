# Asesmen: Nama → Paket Soal → Pengaturan

## File
- `kegiatan-tes-setup.sql` → jalankan sekali di Supabase → SQL Editor (membuat tabel `test_events` dan kolom `schedules.event_id`). Jika sudah pernah dijalankan, tidak perlu diulang; tidak ada perubahan SQL pada versi ini.
- `admin.html` dan `panitia.html` → ganti file lama.

## Alur (tab Penjadwalan Soal, satu formulir berurutan)
1. **Nama asesmen**: mis. "ASTS 1 Kelas X".
2. **Pilih paket soal**: pilih guru → centang satu atau beberapa paket berstatus **Siap**. Tombol "Lihat soal" membuka pratinjau isi paket. Paket dari guru lain bisa ditambahkan dengan mengganti guru lalu mencentang lagi; pilihan sebelumnya tetap tersimpan (tampil sebagai chip "Paket terpilih").
3. **Atur pelaksanaan**: tanggal, jam mulai, durasi, tingkat, kelas, peserta, token, serta pengaturan acak soal/opsi dan nilai langsung. Di panitia, jam ke dari Alokasi Waktu tetap bisa dipakai.

Langkah 3 terkunci sampai nama asesmen terisi dan minimal satu paket soal dipilih.

## Aturan
- Satu asesmen hanya untuk **satu tingkat**. Jika paket yang dipilih punya tingkat, tingkat di langkah 3 dikunci mengikutinya, dan paket dengan tingkat berbeda ditolak.
- Satu paket soal bisa dipakai di banyak asesmen.

## Perilaku
- Saat disimpan, dibuat satu asesmen (`test_events`) dan satu jadwal ujian (`schedules`) per paket soal, jadi halaman guru dan siswa tidak berubah. Jika pemasangan paket gagal, asesmen baru dibatalkan (tidak ada asesmen tanpa soal).
- Edit asesmen: semua isian termasuk paket soal terpasang dimuat ulang. Paket bisa ditambah atau dilepas; waktu, kelas, peserta, token, dan pengaturan diterapkan ke semua jadwal ujian dari asesmen itu.
- Melepas paket dari asesmen, atau menghapus asesmen, ikut menghapus jadwal ujian dan tokennya (ada konfirmasi). Paket soalnya sendiri tidak ikut terhapus.
- Tombol edit di daftar jadwal lama (dibuat sebelum fitur ini) menawarkan untuk menjadikannya asesmen dulu; jadwal ujiannya tidak berubah.
- Sebelum SQL dijalankan, halaman menampilkan peringatan dan tidak menyimpan apa pun.

## Guru juga bisa menjadwalkan
- Tab **Jadwal Soal** di `guru.html` memakai alur yang sama (Nama asesmen → paket soal Siap milik guru itu → pengaturan). Satu asesmen guru bisa memuat beberapa paket miliknya.
- **Wajib** menjalankan ulang `kegiatan-tes-setup.sql` (versi terbaru) di Supabase → SQL Editor. Bagian barunya menambah kolom `test_events.dibuat_oleh` dan izin untuk guru: guru boleh melihat semua asesmen, tetapi hanya boleh membuat/mengubah/menghapus asesmen miliknya sendiri. Aman dijalankan ulang.
- Sebelum SQL terbaru dijalankan, guru yang menyimpan asesmen akan mendapat pesan kesalahan izin dan tidak ada yang tersimpan.
- Asesmen buatan admin/panitia tidak bisa diedit dari akun guru (muncul pesan). Guru tetap bisa menghapus jadwal ujian paketnya dari daftar.
- Menghapus jadwal ujian terakhir dari asesmen milik guru ikut menghapus asesmen kosongnya.
- Asesmen yang dibuat sebelum kolom `dibuat_oleh` ada (nilai kosong) hanya bisa diubah oleh admin/panitia.
