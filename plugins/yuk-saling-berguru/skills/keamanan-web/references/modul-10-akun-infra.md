# Modul 10. Akun dan infrastruktur

Rujukan: ASVS V13 (Configuration), ASVS V6 (Authentication) untuk akun. Top 10:2025 A02 dan A07.

Hampir semua butir di modul ini dikerjakan pengguna sendiri, karena menyangkut login ke akun. Claude cukup memberi daftar dan langkahnya. Claude dilarang login ke akun pengguna atau meminta kata sandinya.

Untuk butir yang hanya bisa dijawab pengguna, tanyakan sekaligus dalam satu daftar bernomor. Jawaban "tidak tahu" dicatat sebagai "Tidak bisa diperiksa".

## INF-01. 2FA di semua akun penting
- **Akun yang wajib dicek:** hosting, registrar domain, DNS (misalnya Cloudflare), email domain, GitHub atau GitLab, penyedia pembayaran, penyedia AI, database cloud.
- **Lulus jika:** 2FA aktif di semua akun tersebut, dengan aplikasi autentikator atau kunci keamanan. SMS hanya boleh kalau layanan tidak menyediakan cara lain.
- **Tingkat kalau gagal:** Tinggi untuk hosting, domain, dan email. Sedang untuk yang lain.

## INF-02. Kata sandi unik
- **Lulus jika:** setiap akun memakai kata sandi berbeda, minimal 14 karakter, disimpan di pengelola kata sandi.
- **Tingkat kalau gagal:** Tinggi.

## INF-03. Akses akun dibagi per orang
- **Lulus jika:** setiap orang yang mengelola web punya akun sendiri (anggota tim di hosting, kolaborator di GitHub), bukan berbagi satu login. Akses orang yang sudah tidak terlibat dicabut.
- **Tingkat kalau gagal:** Sedang.

## INF-04. Domain terkunci
- **Lulus jika:** status kunci transfer (registrar lock) aktif, perpanjangan otomatis aktif, dan email kontak registrar masih bisa diakses pengguna.
- **Tingkat kalau gagal:** Sedang.

## INF-05. Email domain tidak bisa dipalsukan
- **Cara:** cek catatan DNS TXT untuk SPF, DKIM, dan `_dmarc`.
- **Lulus jika:** SPF ada dan diakhiri `-all` atau `~all`. DKIM aktif untuk layanan pengirim email. DMARC ada, dimulai dari `p=none` dan dinaikkan ke `p=quarantine` setelah laporan DMARC menunjukkan semua email resmi lolos.
- **Tingkat kalau gagal:** Sedang kalau domain dipakai mengirim email. Rendah kalau tidak.
- **Catatan:** domain yang tidak pernah mengirim email tetap boleh dipasangi `v=spf1 -all` dan `p=reject` agar tidak bisa dipakai untuk email palsu.

## INF-06. Cadangan ada dan pernah dipulihkan
- **Lulus jika:** semua syarat ini terpenuhi.
  - Ada cadangan otomatis dari hosting, atau cadangan manual minimal sebulan sekali.
  - Satu salinan disimpan di luar hosting.
  - Cadangan berisi data pribadi lulus DAT-05.
  - Pemulihan dari cadangan pernah dicoba minimal sekali (ke folder uji atau staging).
- **Tingkat kalau gagal:** Sedang. Tinggi untuk aplikasi dengan database pelanggan.

## INF-07. Versi lama dan salinan publik
- **Cara:** cek `web.archive.org/web/*/<domain>/*` untuk file yang pernah bocor, dan cari di mesin pencari dengan `site:<domain>` ditambah nama file sensitif.
- **Lulus jika:** tidak ada salinan file sensitif. Kalau ada, rahasia di dalamnya wajib dirotasi (modul 03). Pengguna boleh meminta penghapusan ke Internet Archive dan Google, tapi rotasi tetap wajib.
- **Tingkat kalau gagal:** ikuti tingkat isi file yang tersalin.

## INF-08. Rencana kalau terjadi insiden
- **Lulus jika:** file catatan keamanan berisi: siapa yang dihubungi, langkah pertama (ganti kata sandi, rotasi kunci, matikan fitur), dan lokasi cadangan terakhir.
- **Tingkat kalau gagal:** Rendah.
