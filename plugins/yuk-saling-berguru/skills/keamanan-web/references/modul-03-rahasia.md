# Modul 03. Rahasia

Rujukan: ASVS V13 (Configuration, bagian pengelolaan rahasia), ASVS V11 (Cryptography). Top 10:2025 A02 dan A04.

Prinsip: rahasia yang pernah tayang di website atau pernah masuk commit git dianggap sudah bocor, walaupun sudah dihapus. Satu-satunya perbaikan yang sah adalah rotasi.

## RHS-01. Tidak ada rahasia di kode yang dikirim ke browser
- **Cara:** jalankan `cek-luar.mjs` (memindai halaman utama dan file JS dari domain sendiri), lalu periksa manual halaman lain yang memuat JS berbeda. Cari pola kunci (lihat daftar di bawah) dan kata `secret`, `password`, `private_key`, `service_role`.
- **Lulus jika:** hanya kunci yang memang dirancang publik yang tampil. Contoh yang boleh: kunci publik Stripe (`pk_live_`, `pk_test_`), anon key Supabase (selama RLS lulus AKS-07), konfigurasi web Firebase (selama aturan keamanan lulus AKS-07), Client ID PayPal, alamat Formspree, ID Google Analytics.
- **Tingkat kalau gagal:** Kritis.

## RHS-02. Tidak ada rahasia di folder proyek dan riwayat git
- **Cara:** jalankan `node scripts/cek-rahasia.mjs <folder-proyek>`. Skrip memeriksa file proyek dan seluruh riwayat git.
- **Lulus jika:** tidak ada rahasia di file yang dilacak git maupun di riwayat commit. File `.env` boleh ada di komputer selama tercantum di `.gitignore` dan tidak pernah masuk commit.
- **Tingkat kalau gagal:** Kritis kalau repositori publik atau pernah dibagikan. Tinggi kalau repositori privat.
- **Catatan:** menghapus file dari commit terakhir tidak menghapusnya dari riwayat. Tetap rotasi.

## RHS-03. Rahasia di server hanya lewat environment variable atau pengelola rahasia
- **Cara:** baca kode server. Cari string yang mirip rahasia langsung di kode.
- **Lulus jika:** kode membaca rahasia dari environment variable (`process.env`, `getenv`, `os.environ`) atau pengelola rahasia hosting.
- **Tingkat kalau gagal:** Tinggi.

## RHS-04. Variabel publik di framework tidak berisi rahasia
- **Cara:** cari variabel berawalan `NEXT_PUBLIC_`, `VITE_`, `PUBLIC_`, `REACT_APP_`, `NUXT_PUBLIC_`, `EXPO_PUBLIC_`. Semua variabel ini ikut terkirim ke browser.
- **Lulus jika:** tidak ada rahasia di variabel tersebut.
- **Tingkat kalau gagal:** Kritis.

## RHS-05. Kata sandi pengguna disimpan dengan benar (profil Aplikasi)
- **Cara:** baca kode pendaftaran dan login.
- **Lulus jika:** kata sandi disimpan dengan argon2id, bcrypt (cost minimal 10), atau scrypt. Dilarang menyimpan teks asli, MD5, SHA-1, atau SHA-256 tanpa algoritma khusus kata sandi.
- **Tingkat kalau gagal:** Kritis.

## Langkah rotasi (wajib ditulis di laporan untuk setiap rahasia yang bocor)
1. Buat rahasia baru di layanan asal.
2. Pasang rahasia baru di environment variable hosting.
3. Uji fitur yang memakainya.
4. Matikan atau hapus rahasia lama di layanan asal.
5. Periksa log penggunaan layanan sejak tanggal rahasia pertama kali tayang, cari pemakaian yang tidak dikenal.
6. Kalau rahasia itu kata sandi yang juga dipakai di akun lain, ganti di semua akun tersebut.

## Pola kunci yang dikenali
| Layanan | Pola awal |
|---|---|
| Anthropic | `sk-ant-` |
| OpenAI | `sk-proj-`, `sk-` diikuti 40 karakter atau lebih |
| Google API | `AIza` |
| AWS | `AKIA`, `ASIA` |
| GitHub | `ghp_`, `gho_`, `ghs_`, `github_pat_` |
| Stripe rahasia | `sk_live_`, `rk_live_` |
| Slack | `xoxb-`, `xoxp-` |
| Telegram bot | angka, titik dua, 35 karakter |
| Supabase service role | JWT dengan `"role":"service_role"` |
| Kunci privat | `-----BEGIN ... PRIVATE KEY-----` |
| Midtrans server key | `Mid-server-`, `SB-Mid-server-` |
| Xendit | `xnd_production_`, `xnd_development_` |
