# GitHub Pages

GitHub Pages tidak bisa memasang header sendiri. Yang bisa dilakukan:

1. **HTTPS:** aktifkan "Enforce HTTPS" di Settings, lalu Pages.
2. **CSP terbatas lewat tag meta:** tambahkan di `<head>` setiap halaman:
   `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'self'; object-src 'none'">`
   Tag meta tidak mendukung `frame-ancestors` dan tidak punya mode Report-Only. Uji setiap halaman di browser dengan console terbuka sebelum diunggah.
3. **Referrer-Policy lewat tag meta:** `<meta name="referrer" content="strict-origin-when-cross-origin">`.
4. **Header lain (HSTS, X-Frame-Options, Permissions-Policy):** tidak bisa dipasang. Tulis di laporan sebagai "Tidak bisa diperiksa di GitHub Pages". Kalau pengguna membutuhkannya, sarankan pindah ke Cloudflare Pages atau Netlify, atau menaruh Cloudflare di depan domain.
5. **Repositori publik:** semua isi repositori bisa dibaca siapa pun, termasuk riwayat commit. Jalankan `cek-rahasia.mjs` sebelum repositori dibuat publik.
