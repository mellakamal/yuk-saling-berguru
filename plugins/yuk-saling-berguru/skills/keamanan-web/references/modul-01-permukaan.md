# Modul 01. Permukaan publik

Prinsip: semua yang bisa diminta browser bisa dibaca siapa saja. Modul ini memeriksa apa yang terlihat dari luar.

Rujukan: ASVS V13 (Configuration), ASVS V3 (Web Frontend Security). Top 10:2025 A02 (Security Misconfiguration).

Sebagian besar butir sudah dijalankan `scripts/cek-luar.mjs`. Hasil skrip wajib dicek ulang manual sebelum masuk laporan.

## PUB-01. File catatan dan konfigurasi tidak bisa dibuka
- **Cara:** minta setiap alamat ini dari produksi: `/README.md`, `/CLAUDE.md`, `/BLUEPRINT.md`, `/KEAMANAN.md`, `/AGENTS.md`, `/.env`, `/.env.local`, `/.env.production`, `/.git/HEAD`, `/.git/config`, `/.htaccess`, `/.user.ini`, `/php.ini`, `/.DS_Store`, `/package.json`, `/composer.json`, `/config.json`, `/docker-compose.yml`, `/wp-config.php.bak`. Tambahkan nama file `.md`, `.json`, `.sql`, dan `.env` yang ada di folder proyek.
- **Lulus jika:** setiap alamat menjawab 401, 403, 404, atau 410, atau menjawab 200 dengan isi halaman fallback yang sama dengan alamat acak yang pasti tidak ada.
- **Tingkat kalau gagal:** Kritis untuk `.env`, `.git`, dan file berisi rahasia. Sedang untuk file catatan tanpa rahasia. Kalau file catatan berisi rahasia, ikuti modul 03.

## PUB-02. Cadangan dan file lama tidak tersimpan di folder publik
- **Cara:** lihat folder yang diunggah ke hosting. Cari ekstensi `.zip`, `.tar`, `.gz`, `.sql`, `.bak`, `.old`, `.orig`, `.swp`, `.log`, dan nama berakhiran `-copy`, `-lama`, `-old`, `backup`. Kalau tidak ada akses ke folder hosting, minta alamat tebakan yang sesuai nama proyek (`/backup.zip`, `/<nama-domain>.zip`, `/index.html.bak`).
- **Lulus jika:** tidak ada file seperti itu di folder publik, kecuali file yang memang sengaja dibagikan dan pengguna sudah mengonfirmasinya.
- **Tingkat kalau gagal:** Kritis kalau berisi database atau rahasia. Sedang kalau hanya kode lama.
- **Perbaikan:** pindahkan ke folder di luar folder publik (misalnya dari `public_html/` ke folder arsip di atasnya). Dilarang langsung menghapus.

## PUB-03. Daftar isi folder tertutup
- **Cara:** minta folder yang ada di proyek tanpa nama file, misalnya `/js/`, `/css/`, `/assets/`, `/images/`, `/uploads/`, `/wp-content/uploads/`.
- **Lulus jika:** respons tidak berisi teks "Index of" atau daftar nama file.
- **Tingkat kalau gagal:** Sedang. Naik ke Tinggi kalau folder berisi file pelanggan.

## PUB-04. Kode yang dikirim ke browser bersih dari catatan internal
- **Cara:** unduh setiap halaman utama dan semua file JS dan CSS dari domain sendiri. Cari komentar HTML `<!--`, komentar `/* */` dan `//` yang berisi kalimat (bukan lisensi), `<meta name="generator"`, nama alat, nama folder kerja, nama orang atau tim, alamat email pribadi, nomor HP, alamat sistem internal (subdomain admin, halaman login aplikasi lain, alamat IP).
- **Lulus jika:** tidak ditemukan satu pun. Komentar lisensi (`/*! ... */`) dari library pihak ketiga boleh. Email contoh di atribut `placeholder` isian form (misalnya `nama@domain.com`) bukan temuan.
- **Tingkat kalau gagal:** Sedang. Naik ke Tinggi kalau menyebut alamat panel admin atau aplikasi internal yang bisa dibuka.

## PUB-05. Source map tidak ikut tayang
- **Cara:** cari `sourceMappingURL` di file JS dan CSS produksi, lalu minta file `.map` yang disebut. Coba juga `<nama-file>.js.map` untuk setiap file JS.
- **Lulus jika:** tidak ada `sourceMappingURL`, atau file `.map` menjawab 403 atau 404.
- **Tingkat kalau gagal:** Sedang. Naik ke Kritis kalau kode asli di dalamnya berisi rahasia.

## PUB-06. robots.txt dan sitemap tidak membocorkan alamat rahasia
- **Cara:** baca `/robots.txt` dan `/sitemap.xml`.
- **Lulus jika:** tidak ada baris yang menyebut alamat admin, staging, atau halaman internal. Halaman yang tidak boleh diindeks dilindungi login, bukan disembunyikan lewat robots.txt.
- **Tingkat kalau gagal:** Sedang.

## PUB-07. Versi software server tidak tampil
- **Cara:** lihat header `Server`, `X-Powered-By`, `X-AspNet-Version`, `X-Generator`.
- **Lulus jika:** tidak ada nomor versi. Nama server tanpa versi (`Server: nginx`, `Server: cloudflare`) boleh.
- **Tingkat kalau gagal:** Rendah.

## PUB-08. Subdomain tidak menggantung
- **Cara:** minta daftar subdomain dari pengguna, atau lihat pengaturan DNS kalau pengguna membagikan tangkapan layarnya. Untuk setiap subdomain, buka alamatnya.
- **Lulus jika:** setiap subdomain mengarah ke layanan yang masih dipakai. Halaman seperti "There isn't a GitHub Pages site here", "NoSuchBucket", atau "Domain not configured" berarti menggantung.
- **Tingkat kalau gagal:** Tinggi, karena orang lain bisa mengklaim subdomain itu dan memasang halaman palsu atas nama pemilik.

## PUB-09. Gambar karya terlindungi (hanya kalau website menjual atau memajang karya visual)
- **Cara:** unduh gambar terbesar di galeri, cek ukuran pikselnya.
- **Lulus jika:** sisi terpanjang gambar publik paling besar 1600 piksel, atau pengguna sengaja memilih ukuran lain. Watermark sesuai keputusan pengguna.
- **Tingkat kalau gagal:** Rendah. Ini perlindungan karya, bukan celah keamanan.
- **Catatan:** pemblokiran robot AI lewat `robots.txt` atau nama browser hanya menahan robot yang patuh. Robot yang memalsukan nama tetap lolos. Tulis keterbatasan ini di laporan.

## PUB-10. Halaman login dan panel admin tidak diiklankan
- **Cara:** cari tautan ke halaman login aplikasi internal di halaman publik, `robots.txt`, dan JS.
- **Lulus jika:** halaman publik hanya menaut ke login yang memang untuk pengunjung (misalnya login pelanggan).
- **Tingkat kalau gagal:** Sedang.
- **Catatan:** menyembunyikan alamat bukan pengaman. Halaman login yang ketahuan tetap wajib lulus modul 04.

## Khusus profil CMS (WordPress)
- **PUB-11.** `/wp-json/wp/v2/users` dan `/?author=1` tidak menampilkan nama login admin. Tingkat kalau gagal: Sedang.
- **PUB-12.** `/xmlrpc.php` menjawab 403 atau 404, kecuali pengguna memakai aplikasi yang membutuhkannya. Tingkat kalau gagal: Sedang.
- **PUB-13.** `/readme.html` dan `/wp-content/debug.log` menjawab 403 atau 404. Tingkat kalau gagal: Rendah untuk readme, Tinggi untuk debug.log.
