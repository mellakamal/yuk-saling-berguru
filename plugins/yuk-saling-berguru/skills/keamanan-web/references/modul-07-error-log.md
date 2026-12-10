# Modul 07. Error dan log

Rujukan: ASVS V16 (Security Logging and Error Handling). Top 10:2025 A09 (Security Logging and Alerting Failures) dan A10 (Mishandling of Exceptional Conditions).

## ERR-01. Pesan error tidak membuka detail teknis
- **Cara:** di lokal atau staging dengan pengaturan produksi, picu error: alamat yang tidak ada, isian dengan format salah, permintaan tanpa isian wajib. Di produksi, cukup minta alamat yang tidak ada.
- **Lulus jika:** pengunjung hanya melihat pesan umum. Tidak ada stack trace, kueri SQL, lokasi file di server, atau versi software. Halaman bawaan framework yang hanya menampilkan alamat yang diminta (misalnya "Cannot GET /alamat" dari Express) lulus. Kalau halaman bawaan menyebut nama atau versi framework, tulis sebagai PUB-07 tingkat Rendah.
- **Tingkat kalau gagal:** Sedang. Tinggi kalau pesan berisi kueri, rahasia, atau data pengguna lain.

## ERR-02. Mode debug mati di produksi
- **Cara:** cek pengaturan: `APP_DEBUG=false` (Laravel), `DEBUG=False` (Django), `NODE_ENV=production`, `WP_DEBUG` false atau `WP_DEBUG_DISPLAY` false (WordPress), `display_errors=Off` (PHP).
- **Lulus jika:** semua mode debug mati.
- **Tingkat kalau gagal:** Tinggi.

## ERR-03. Gagal berarti menolak
- **Cara:** baca kode pemeriksaan login, peran, dan pembayaran. Cari blok `try` atau `catch` yang tetap melanjutkan proses saat pemeriksaan gagal.
- **Lulus jika:** setiap kegagalan di pemeriksaan keamanan berakhir dengan penolakan.
- **Tingkat kalau gagal:** Tinggi.

## ERR-04. Kejadian penting tercatat
- **Lulus jika:** aplikasi mencatat login berhasil dan gagal, perubahan peran, perubahan data keuangan, dan penolakan akses, lengkap dengan waktu, ID pengguna, dan alamat IP.
- **Tingkat kalau gagal:** Sedang.

## ERR-05. Log tidak berisi rahasia
- **Cara:** cari perintah log yang mencetak seluruh isi permintaan, header `Authorization`, kata sandi, token, atau nomor kartu.
- **Lulus jika:** tidak ada.
- **Tingkat kalau gagal:** Tinggi.

## ERR-06. Ada yang membaca log
- **Lulus jika:** ada pemberitahuan (email, Telegram, atau layanan pemantauan) untuk lonjakan login gagal atau error server, atau pengguna punya jadwal membaca log minimal seminggu sekali.
- **Tingkat kalau gagal:** Rendah.
