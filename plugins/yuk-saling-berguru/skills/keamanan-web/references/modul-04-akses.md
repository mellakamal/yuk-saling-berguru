# Modul 04. Akses dan login

Rujukan: ASVS V6 (Authentication), ASVS V7 (Session Management), ASVS V8 (Authorization), ASVS V4 (API and Web Service). Top 10:2025 A01 (Broken Access Control) dan A07 (Authentication Failures).

Modul ini berisi uji aktif. Uji aktif (AKS-02, AKS-03, AKS-05) hanya boleh dijalankan di lokal atau staging (aturan 2). Di produksi, cukup baca kode dan konfigurasi.

## AKS-01. Daftar semua pintu masuk
- **Cara:** buat daftar semua endpoint API, route halaman, fungsi serverless, dan file PHP yang menerima permintaan. Untuk setiap pintu, catat: perlu login atau tidak, peran yang boleh (tamu, pengguna, admin), dan data milik siapa yang disentuh.
- **Lulus jika:** daftar lengkap dan ditulis di laporan. Butir AKS lain memakai daftar ini.

## AKS-02. Kontrol akses diperiksa di server untuk setiap pintu
- **Cara:** untuk setiap pintu yang perlu login, baca kodenya dan pastikan ada pemeriksaan login dan peran di sisi server. Lalu uji di lokal atau staging: panggil pintu itu tanpa login, dan dengan akun berperan lebih rendah.
- **Lulus jika:** setiap panggilan tanpa hak dijawab 401 atau 403, tanpa data.
- **Tingkat kalau gagal:** Kritis kalau tanpa login. Tinggi kalau butuh akun biasa.
- **Catatan:** menyembunyikan tombol atau menu di tampilan bukan kontrol akses.

## AKS-03. Tidak ada IDOR
- **Cara:** di lokal atau staging, buat dua akun (A dan B). Login sebagai A, buka data milik B dengan mengganti ID di alamat, parameter, atau isi permintaan.
- **Lulus jika:** server menolak, atau menjawab 404.
- **Tingkat kalau gagal:** Tinggi. Kritis kalau datanya data pribadi atau keuangan.
- **Perbaikan:** setiap kueri data milik pengguna wajib menyaring berdasarkan ID pengguna dari sesi, bukan dari isian permintaan.

## AKS-04. Peran tidak bisa dinaikkan sendiri
- **Cara:** cari endpoint ubah profil atau daftar akun. Periksa apakah isian `role`, `is_admin`, `level`, atau sejenisnya diterima dari permintaan.
- **Lulus jika:** server mengabaikan atau menolak isian peran dari pengguna biasa.
- **Tingkat kalau gagal:** Kritis.

## AKS-05. Batas percobaan login
- **Cara:** baca kode login. Di lokal atau staging, kirim 10 percobaan login gagal berturut-turut.
- **Lulus jika:** ada batas permintaan per akun dan per alamat IP, misalnya paling banyak 10 percobaan gagal per 15 menit, lalu diperlambat atau ditahan sementara.
- **Tingkat kalau gagal:** Tinggi.

## AKS-06. Sesi
- **Lulus jika:** semua syarat ini terpenuhi.
  - ID sesi baru dibuat setiap kali login.
  - Logout menghapus sesi di server, bukan hanya di browser.
  - Sesi tidak aktif berakhir paling lama 24 jam untuk aplikasi biasa, 30 menit untuk panel admin atau keuangan.
  - Token tidak disimpan di `localStorage` kalau bisa memakai cookie `HttpOnly`.
- **Tingkat kalau gagal:** Sedang. Tinggi untuk panel admin.

## AKS-07. Aturan akses backend jadi (Supabase, Firebase, PocketBase)
- **Cara:** Supabase: cek setiap tabel di skema `public` punya Row Level Security aktif dan policy yang menyaring berdasarkan `auth.uid()`. Firebase: baca `firestore.rules` dan `storage.rules`. PocketBase: baca API rules setiap koleksi.
- **Lulus jika:** tidak ada tabel atau koleksi yang bisa dibaca atau ditulis semua orang, kecuali data yang memang publik dan pengguna sudah mengonfirmasinya. Aturan `allow read, write: if true` dilarang.
- **Tingkat kalau gagal:** Kritis.

## AKS-08. 2FA untuk akun admin
- **Lulus jika:** akun admin aplikasi dan CMS wajib memakai 2FA.
- **Tingkat kalau gagal:** Sedang.

## AKS-09. Reset kata sandi
- **Lulus jika:** tautan reset sekali pakai, kedaluwarsa paling lama 60 menit, dan pesan di layar sama untuk email terdaftar maupun tidak terdaftar.
- **Tingkat kalau gagal:** Tinggi kalau tautan bisa dipakai ulang atau tidak kedaluwarsa. Rendah untuk pesan yang berbeda.

## AKS-10. Jembatan hanya meneruskan tujuan terdaftar (profil Jembatan)
- **Cara:** baca kode jembatan PHP atau fungsi serverless.
- **Lulus jika:** tujuan diambil dari daftar tetap di kode, bukan dari isian permintaan. Jembatan punya batas permintaan per pengunjung, dan pesan error dari layanan tujuan tidak diteruskan mentah ke browser.
- **Tingkat kalau gagal:** Tinggi kalau tujuan bisa diatur dari luar (lihat juga INP-05).

## AKS-11. Halaman admin CMS (profil CMS)
- **Lulus jika:** nama login admin bukan `admin`, plugin pembatas percobaan login aktif atau hosting sudah membatasinya, dan pengguna tidak dikenal tidak bisa mendaftar sebagai Editor atau Administrator.
- **Tingkat kalau gagal:** Sedang.
