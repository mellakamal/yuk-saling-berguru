# Modul 02. Transport dan header

Rujukan: ASVS V12 (Secure Communication), ASVS V3 (Web Frontend Security), ASVS V7 (Session Management) untuk cookie. Top 10:2025 A02 dan A04.

Header diperiksa pada respons akhir halaman utama, setelah semua pengalihan. Templat per hosting ada di `templat-header/`.

## HDR-01. HTTPS wajib
- **Cara:** minta `http://<domain>/` tanpa mengikuti pengalihan.
- **Lulus jika:** jawaban 301 atau 308 ke alamat `https://` yang sama. Sertifikat valid dan tidak kedaluwarsa dalam 14 hari ke depan.
- **Tingkat kalau gagal:** Tinggi kalau ada login atau form. Sedang kalau tidak ada.

## HDR-02. Strict-Transport-Security (HSTS)
- **Lulus jika:** header ada dengan `max-age` minimal 31536000.
- **Syarat pasang:** semua halaman dan subdomain yang dipakai sudah HTTPS. `includeSubDomains` hanya boleh ditambah kalau semua subdomain sudah HTTPS. `preload` dilarang ditambah tanpa persetujuan pengguna, karena sulit dibatalkan.
- **Tingkat kalau gagal:** Sedang.

## HDR-03. X-Content-Type-Options
- **Lulus jika:** `nosniff`.
- **Tingkat kalau gagal:** Rendah.

## HDR-04. Perlindungan dari ditempel di situs lain
- **Lulus jika:** `X-Frame-Options: DENY` atau `SAMEORIGIN`, atau CSP berisi `frame-ancestors`.
- **Tingkat kalau gagal:** Sedang kalau ada login atau tombol aksi. Rendah kalau tidak ada.
- **Catatan:** kalau website memang ditempel di situs lain milik pengguna (misalnya widget), daftarkan domain itu di `frame-ancestors` dan hapus X-Frame-Options.

## HDR-05. Referrer-Policy
- **Lulus jika:** `strict-origin-when-cross-origin`, `same-origin`, atau `no-referrer`.
- **Tingkat kalau gagal:** Rendah.

## HDR-06. Permissions-Policy
- **Lulus jika:** fitur yang tidak dipakai dimatikan, minimal `camera=(), microphone=(), geolocation=()`. Fitur yang dipakai website tetap diizinkan.
- **Tingkat kalau gagal:** Rendah.

## HDR-07. Content-Security-Policy (CSP)
- **Cara memeriksa:** selain header di respons, baca tempat header dipasang di proyek: `helmet(...)`, `next.config`, `vercel.json`, `_headers`, `.htaccess`, atau konfigurasi Nginx. Cari pengaturan yang mematikan CSP, misalnya `contentSecurityPolicy: false`, dan tulis lokasinya sebagai bukti.
- **Cara menyusun:** daftar domain diambil dari tiga sumber: kode proyek, daftar jaringan di browser, dan hasil `cek-luar.mjs`. Dilarang menebak domain.
- **Pemasangan bertahap:**
  1. Pasang sebagai `Content-Security-Policy-Report-Only`.
  2. Buka setiap halaman dan jalankan setiap fitur (form, video, chat, pembayaran) di browser dengan console terbuka. Catat setiap pesan pelanggaran CSP.
  3. Tambahkan domain yang sah ke CSP. Ulangi langkah 2 sampai tidak ada pelanggaran.
  4. Ganti nama header menjadi `Content-Security-Policy`. Ulangi langkah 2 sekali lagi.
  Mode Report-Only tanpa alamat laporan (`report-to`) hanya terlihat di console. Jadi pemeriksaan di langkah 2 wajib dikerjakan, menunggu beberapa hari tanpa melihat console tidak membuktikan apa-apa.
- **Lulus jika:** `Content-Security-Policy` penuh aktif dengan `default-src`, `object-src 'none'`, `base-uri 'self'`, dan `frame-ancestors`.
- **`'unsafe-inline'` di `script-src`:** boleh dipakai sementara kalau website punya skrip inline. Catat di file catatan sebagai risiko yang diterima, dengan rencana memindahkan skrip inline ke file atau memakai nonce.
- **Tingkat kalau gagal:** Sedang kalau tidak ada CSP sama sekali. Rendah kalau hanya Report-Only.

## HDR-08. Cookie sesi
- **Cara:** lihat setiap header `Set-Cookie` setelah login (di staging atau lokal) dan di halaman publik.
- **Lulus jika:** cookie sesi dan cookie login punya `Secure`, `HttpOnly`, dan `SameSite=Lax` atau `Strict`. Nama cookie sesi boleh memakai awalan `__Host-`.
- **Tingkat kalau gagal:** Tinggi kalau `HttpOnly` tidak ada pada cookie sesi. Sedang untuk yang lain.

## HDR-09. CORS
- **Cara:** cari `Access-Control-Allow-Origin` di respons API.
- **Lulus jika:** tidak ada, atau berisi daftar domain tertentu. Nilai `*` dilarang dipakai bersama `Access-Control-Allow-Credentials: true`, dan dilarang dipakai di API yang memerlukan login.
- **Tingkat kalau gagal:** Tinggi kalau API dengan login menerima semua domain. Rendah untuk API publik tanpa login.

## HDR-10. Tidak ada konten campuran
- **Cara:** cari `src="http://` dan `href="http://` untuk skrip, CSS, gambar, dan iframe di halaman HTTPS.
- **Lulus jika:** tidak ada.
- **Tingkat kalau gagal:** Sedang untuk skrip dan CSS. Rendah untuk gambar.

## HDR-11. security.txt
- **Lulus jika:** `/.well-known/security.txt` ada, berisi `Contact:` dan `Expires:`.
- **Berlaku untuk:** profil Aplikasi, CMS, dan Backend jadi. Untuk profil lain, butir ini dilewati.
- **Tingkat kalau gagal:** Rendah.
