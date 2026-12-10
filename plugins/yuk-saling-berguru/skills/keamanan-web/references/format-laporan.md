# Format laporan

## Laporan audit (Langkah 3)

Struktur wajib, berurutan:

### 1. Ringkasan
- Alamat website, tanggal audit, profil web.
- Jumlah temuan per tingkat, dalam satu baris. Contoh: "Kritis 1, Tinggi 0, Sedang 3, Rendah 2."
- Satu kalimat tentang hal paling mendesak, atau "Tidak ditemukan temuan pada bagian yang diperiksa."
- Kalau audit dijalankan di sesi yang sama dengan penulisan kode, sebutkan di sini (aturan 8).

### 2. Tindakan yang wajib dikerjakan pengguna sendiri
Langkah bernomor, hanya kalau ada. Contoh: rotasi kunci, menyalakan 2FA, persetujuan di panel hosting. Bagian ini ditaruh di atas karena tindakannya tidak bisa dikerjakan Claude.

### 3. Tabel temuan
| Kode | Judul | Tingkat | Rujukan |
|---|---|---|---|
| RHS-01 | Kunci API tertulis di file JS publik | Kritis | ASVS V13, A02 |

### 4. Rincian temuan
Satu blok per temuan, tujuh hal sesuai "Format temuan" di SKILL.md.

### 5. Perlu dicek
Hal yang belum terbukti, masing-masing dengan alasan kenapa mencurigakan dan cara membuktikannya.

### 6. Cakupan
| Modul | Status | Catatan |
|---|---|---|
| 01 Permukaan publik | Diperiksa | |
| 04 Akses dan login | Tidak bisa diperiksa | Tidak ada akses ke staging |
| Aplikasi tim di app.contoh.com | Di luar cakupan | Kode tidak ada di folder proyek |

### 7. Pertanyaan
Satu pertanyaan bernomor dengan instruksi jawaban yang jelas. Contoh:
"1. Temuan mana yang boleh diperbaiki sekarang? Jawab dengan kode temuan, misalnya `RHS-01, HDR-02`, atau tulis `semua`."

## Laporan perbaikan (Langkah 4 dan 5)

Satu tabel:

| Kode | Yang diubah | Hasil uji | Cara membatalkan |
|---|---|---|---|
| HDR-02 | Menambah header X-Content-Type-Options di `.htaccess` | `cek-luar.mjs` LULUS | `git revert a1b2c3d` |

Lalu daftar temuan yang belum diperbaiki beserta alasannya, dan hasil verifikasi ulang di lebar 375 px dan 1280 px.

## Bahasa laporan

- Dilarang menulis "aman", "100% aman", atau "terlindungi sepenuhnya". Pakai "lulus pemeriksaan [kode]" atau "tidak ditemukan temuan pada bagian yang diperiksa".
- Angka ditulis lengkap. Contoh: "max-age 31536000 detik (1 tahun)".
- Untuk pengguna yang tidak menulis kode, istilah teknis yang muncul pertama kali wajib diikuti arti dari `istilah.md`.
