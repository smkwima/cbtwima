# Masuk Otomatis Guru/Staf dari PDP ke Asesmen

Dari menu **Asesmen** di PDP muncul 3 pilihan:

| Pilihan | Cara masuk |
|---|---|
| Guru / Staf | Otomatis, tanpa login (memakai sesi PDP) |
| Panitia | Login dengan akun panitia |
| Admin | Login dengan akun admin |

Siswa tidak berubah: buka alamat Asesmen langsung, login seperti biasa.

## Cara kerja
1. Klik **Asesmen** di PDP -> token sesi PDP dikirim lewat bagian `#` URL (tidak sampai ke server hosting, langsung dihapus dari alamat).
2. Guru/Staf -> edge function `login-sso` memverifikasi token ke PDP, mencari akun Asesmen dengan **email yang sama**, lalu membuat sesi.
3. Panitia/Admin -> form login biasa. Akun yang bukan peran terpilih ditolak.

Keamanan: jalur otomatis **hanya** untuk akun Asesmen ber-role `guru`. Panitia/admin/siswa tidak bisa masuk lewat jalur ini walau emailnya sama.

## Deploy
1. **Asesmen (project ujianwima)** -> Edge Functions -> buat function `login-sso`, tempel isi `login-sso.ts`.
   - **Matikan "Verify JWT"** (atau deploy dengan `--no-verify-jwt`).
   - Secret `RAPOR_URL` dan `RAPOR_SERVICE_KEY` sudah ada dari `sync-rapor`, tidak perlu tambahan.
2. Upload `index.html` Asesmen yang baru.
3. **PDP**: ganti `rpp-launcher.js`, `app-switcher.js`, `portal.html`.
   - Di `rpp-launcher.js` pastikan `window.UJIAN_URL` = alamat hosting Asesmen (akhiri dengan `/`).
4. Jalankan **Sinkron Rapor -> Guru** di admin Asesmen supaya semua guru/staf punya akun (dicocokkan lewat email).

## Catatan
- Guru/staf yang belum tersinkron melihat pesan "Akun belum ada di aplikasi Asesmen".
- Staf hanya bisa masuk otomatis bila di `sync-rapor.ts` `UJIAN_ROLE_STAFF` = `"guru"` (default). Bila diubah ke `"panitia"`, staf harus login manual lewat pilihan Panitia.
- Jika PDP dipakai di aplikasi desktop (Electron), tambahkan host Asesmen ke `HOST_DALAM_APP` di `desktop/main.js` bila ingin dibuka di jendela yang sama.

## Sembunyikan / kunci Asesmen (Developer)
1. Di Supabase **PDP** jalankan `migrasi_asesmen_akses.sql` (menambah baris `asesmen` di `akses_aplikasi`).
2. Ganti `akses-guard.js` dan `rpp-launcher.js` di PDP.
3. Login developer -> kartu **Asesmen** muncul di daftar aplikasi:
   - **Kunci** -> kartu tampil bergembok di portal, klik ditolak dengan keterangan.
   - **Kunci + sembunyikan** -> kartu hilang dari portal, menu bawah, dan menu "Aplikasi".
   - Buka kembali -> muncul normal.
Catatan: ini hanya mengatur pintu masuk dari PDP. Alamat Asesmen yang dibuka langsung (siswa, panitia, admin) tidak ikut terkunci.
