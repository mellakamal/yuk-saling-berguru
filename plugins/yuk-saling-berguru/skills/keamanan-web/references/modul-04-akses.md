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
- **Lulus jika:** semua syarat ini terpenuhi.
  - Ada batas per alamat IP: paling banyak 30 percobaan gagal per 15 menit. Angka 30 memberi ruang untuk kantor atau studio yang banyak penggunanya memakai satu IP.
  - Ada batas per akun, karena penyerang bisa berganti IP: jeda dimulai paling lambat setelah 10 percobaan gagal. Batas per akun wajib berupa jeda yang makin lama (misalnya 1 menit, lalu 5 menit, lalu 15 menit), bukan kunci permanen, supaya orang luar tidak bisa mengunci pemilik akun dengan sengaja.
  - Login berhasil setelah jeda tetap bisa dilakukan pemilik akun, dan admin punya cara membuka jeda.
  - Kalau aplikasi mengirim email, pemilik akun diberi tahu setelah 10 percobaan gagal.
- **Tingkat kalau gagal:** Tinggi kalau tidak ada batas sama sekali. Sedang kalau hanya ada salah satu (per IP atau per akun).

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

## AKS-12. Setiap peran hanya melihat data dalam lingkupnya
- **Cara:**
  1. Cari aturan bisnis tentang siapa boleh melihat apa di file pegangan proyek (`BLUEPRINT.md`, `CLAUDE.md`, `README.md`) atau tanyakan ke pengguna. Contoh aturan: koordinator hanya melihat unitnya sendiri, mentor hanya melihat anak didiknya.
  2. Tulis matriks: peran di baris, jenis data di kolom, isinya "semua", "hanya miliknya", "hanya unitnya", atau "tidak boleh".
  3. Untuk setiap pintu di daftar AKS-01, cek bahwa kueri datanya menyaring sesuai matriks.
  4. Beri perhatian khusus ke pintu yang menggabungkan banyak data sekaligus: laporan, ekspor, pencarian, dasbor ringkasan, dan fitur AI yang diberi konteks dari database.
- **Lulus jika:** tidak ada pintu yang mengembalikan data di luar lingkup peran pemanggil.
- **Tingkat kalau gagal:** Tinggi. Kritis kalau datanya keuangan atau data pribadi dan bisa diambil oleh akun biasa.

## AKS-13. File unggahan pribadi hanya bisa dibuka yang berhak
- **Cara:** cari folder unggahan yang disajikan langsung (misalnya `express.static('uploads')`, folder `public/uploads`, bucket penyimpanan publik). Cek jenis file yang ada di sana.
- **Lulus jika:** file yang berisi data pribadi atau dokumen internal (surat, slip, identitas, kontrak) disajikan lewat route yang memeriksa login dan wewenang, atau lewat tautan bertanda tangan yang kedaluwarsa. Nama file acak saja tidak cukup, karena tautan yang pernah dibagikan bisa dibuka siapa saja selamanya.
- **Tingkat kalau gagal:** Sedang kalau file berisi data pribadi. Rendah kalau isinya memang untuk publik (gambar profil, gambar produk).
