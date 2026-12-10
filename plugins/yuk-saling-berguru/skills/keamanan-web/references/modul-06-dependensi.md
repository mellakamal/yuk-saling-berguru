# Modul 06. Dependensi dan pihak ketiga

Rujukan: ASVS V15 (Secure Coding and Architecture), ASVS V3 (Web Frontend Security) untuk skrip pihak ketiga. Top 10:2025 A03 (Software Supply Chain Failures) dan A08 (Software or Data Integrity Failures).

## DEP-01. Tidak ada celah yang diketahui di dependensi
- **Cara:** jalankan perintah audit sesuai proyek: `npm audit --omit=dev`, `pnpm audit --prod`, `yarn npm audit`, `composer audit`, `pip-audit`. Untuk WordPress, cek versi inti, tema, dan plugin di dasbor.
- **Lulus jika:** tidak ada celah tingkat critical atau high di dependensi yang ikut ke produksi.
- **Tingkat kalau gagal:** titik awalnya mengikuti hasil audit (critical menjadi Kritis, high menjadi Tinggi, moderate menjadi Sedang, low menjadi Rendah). Lalu cek apakah bagian library yang bercelah bisa dipicu orang luar di aplikasi ini. Kalau tidak bisa, turunkan satu tingkat dan tulis alasannya, sesuai aturan di bagian Tingkat temuan pada SKILL.md.
- **Perbaikan:** naikkan versi sekecil mungkin yang sudah memperbaiki celah. Kenaikan versi mayor wajib minta persetujuan pengguna dan diuji, karena bisa merusak fitur.

## DEP-02. Lockfile ada dan dipakai
- **Lulus jika:** lockfile ada di repositori, dan perintah build produksi memakai instalasi yang mengikuti lockfile (`npm ci`, `pnpm install --frozen-lockfile`, `composer install`).
- **Tingkat kalau gagal:** Sedang.

## DEP-03. Skrip pihak ketiga terkendali
- **Cara:** daftar semua `<script src>` dari domain lain.
- **Lulus jika:** setiap skrip berasal dari penyedia yang dikenal pengguna dan masih dipakai. Skrip dari CDN dengan versi tetap memakai atribut `integrity`. Skrip yang memang berubah-ubah (Google Analytics, Tag Manager, widget chat) boleh tanpa `integrity`, tapi wajib tercatat di CSP.
- **Tingkat kalau gagal:** Sedang untuk skrip yang tidak dikenal atau tidak dipakai lagi. Rendah untuk `integrity` yang belum ada.

## DEP-04. Tidak ada paket yang mencurigakan
- **Cara:** baca daftar dependensi langsung di `package.json` atau `composer.json`. Cek nama yang mirip paket populer dengan ejaan berbeda, dan paket dengan skrip `postinstall` yang tidak jelas.
- **Lulus jika:** semua paket langsung dikenali dan dipakai di kode.
- **Tingkat kalau gagal:** Tinggi untuk paket yang namanya meniru paket lain. Rendah untuk paket yang tidak dipakai.

## DEP-05. Runtime masih didukung
- **Lulus jika:** versi Node.js, PHP, Python, atau WordPress yang dipakai hosting masih menerima pembaruan keamanan dari pembuatnya. Cek tanggal akhir dukungan di situs resmi masing-masing, jangan dari ingatan.
- **Tingkat kalau gagal:** Sedang. Tinggi kalau dukungan sudah berakhir lebih dari 12 bulan.
- **Catatan:** butir ini sama dengan SRV-07 di modul 11. Kalau profil Server sendiri juga dipakai, tulis satu temuan saja dengan kode SRV-07.
