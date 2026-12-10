# Modul 05. Input dan output

Rujukan: ASVS V1 (Encoding and Sanitization), ASVS V2 (Validation and Business Logic), ASVS V5 (File Handling). Top 10:2025 A05 (Injection).

Uji aktif di modul ini hanya boleh di lokal atau staging (aturan 2). Di produksi, cukup baca kode.

## INP-01. Kueri database memakai parameter
- **Cara:** cari kueri SQL atau NoSQL yang dibentuk dengan menyambung teks dari isian pengguna (`"... WHERE id=" + req.query.id`, template string berisi isian, `$_GET` langsung di kueri).
- **Lulus jika:** semua kueri memakai parameter (`?`, `$1`, `:nama`) atau fungsi ORM yang aman. Fungsi mentah ORM (`raw`, `$queryRawUnsafe`, `whereRaw`) hanya boleh dengan parameter.
- **Tingkat kalau gagal:** Kritis.

## INP-02. Tidak ada XSS
- **Cara:** cari tempat isian pengguna ditampilkan tanpa disaring: `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{!! !!}` di Blade, `|safe` di template, `echo` tanpa `htmlspecialchars`. Di lokal atau staging, isi form dengan `<img src=x onerror=alert(1)>` lalu buka halaman yang menampilkannya.
- **Lulus jika:** isian tampil sebagai teks biasa, tidak dijalankan. Kalau HTML memang dibutuhkan, dibersihkan dengan library sanitizer (misalnya DOMPurify) sebelum ditampilkan.
- **Tingkat kalau gagal:** Tinggi. Kritis kalau isian satu pengguna tampil ke admin atau ke pengguna lain.

## INP-03. Validasi isian di server
- **Lulus jika:** setiap isian divalidasi di server: jenis, panjang maksimal, dan format (email, angka, tanggal). Validasi di browser saja tidak cukup.
- **Tingkat kalau gagal:** Sedang.

## INP-04. Upload file
- **Lulus jika:** semua syarat ini terpenuhi.
  - Jenis file dicek dari isinya, bukan hanya dari ekstensi.
  - Ukuran dibatasi.
  - Nama file diganti oleh server.
  - File disimpan di luar folder yang bisa menjalankan kode, atau di layanan penyimpanan terpisah.
  - Ekstensi `.php`, `.phtml`, `.html`, `.svg`, `.js` ditolak kecuali memang dibutuhkan dan disajikan sebagai unduhan.
- **Tingkat kalau gagal:**
  - Kritis kalau file yang diunggah bisa dijalankan di server.
  - Tinggi kalau orang tanpa login bisa mengunggah, atau file disajikan dari domain utama tanpa jenis file tetap dan tanpa `nosniff`.
  - Rendah kalau yang kurang hanya pengecekan isi file, sedangkan unggahan butuh login, nama file diacak, ukuran dibatasi, dan file disajikan dengan jenis tetap dan `nosniff`.

## INP-05. Tidak ada SSRF
- **Cara:** cari fitur yang mengambil alamat dari isian pengguna (pratinjau tautan, impor dari URL, webhook, jembatan).
- **Lulus jika:** alamat dibatasi ke daftar domain tetap, dan alamat internal (`localhost`, `127.0.0.1`, `169.254.169.254`, `10.x`, `192.168.x`, `172.16.x` sampai `172.31.x`) ditolak.
- **Tingkat kalau gagal:** Tinggi.

## INP-06. Form publik terlindung dari spam
- **Lulus jika:** ada salah satu: batas permintaan per pengunjung, isian jebakan tersembunyi (honeypot), atau captcha. Captcha hanya dipasang dengan persetujuan pengguna karena mengubah tampilan.
- **Tingkat kalau gagal:** Rendah. Sedang kalau form mengirim email atau membuat data di database.

## INP-07. Pengalihan tidak bisa diatur dari luar
- **Cara:** cari parameter seperti `redirect`, `next`, `returnUrl`, `url`.
- **Lulus jika:** tujuan pengalihan hanya alamat di domain sendiri atau daftar tetap.
- **Tingkat kalau gagal:** Sedang.

## INP-08. Perintah sistem tidak memakai isian pengguna
- **Cara:** cari `exec`, `system`, `shell_exec`, `child_process`, `eval`, `Function(`, `unserialize` yang menerima isian pengguna.
- **Lulus jika:** tidak ada, atau isian dilewatkan sebagai argumen terpisah tanpa shell.
- **Tingkat kalau gagal:** Kritis.
