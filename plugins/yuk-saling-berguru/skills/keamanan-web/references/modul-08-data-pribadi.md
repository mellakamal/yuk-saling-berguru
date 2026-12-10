# Modul 08. Data pribadi dan pembayaran

Rujukan: ASVS V14 (Data Protection), ASVS V11 (Cryptography). Top 10:2025 A01 dan A04. Untuk website yang melayani orang Indonesia, rujukan hukumnya UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Claude dilarang memberi kesimpulan hukum. Kalau ada pertanyaan kepatuhan hukum, sarankan pengguna bertanya ke konsultan hukum.

## DAT-01. Hanya data yang dibutuhkan yang dikumpulkan
- **Cara:** daftar setiap isian di form dan setiap kolom data pelanggan di database.
- **Lulus jika:** setiap isian punya alasan pakai yang jelas. Isian yang tidak dipakai dihapus dari form, dengan persetujuan pengguna.
- **Tingkat kalau gagal:** Rendah.

## DAT-02. Data pelanggan tidak tampil di halaman publik tanpa izin
- **Cara:** buka halaman publik yang menampilkan antrean, testimoni, galeri pesanan, atau daftar klien.
- **Lulus jika:** nama, email, nomor HP, dan detail pesanan hanya tampil dengan izin pelanggan yang tercatat. Tanpa izin, tampilkan sebagai "Private client" atau inisial.
- **Tingkat kalau gagal:** Tinggi.

## DAT-03. Data pribadi tidak ada di URL
- **Lulus jika:** email, nomor HP, token, dan ID dokumen tidak dikirim sebagai parameter di alamat, karena alamat tercatat di riwayat browser, log server, dan header Referer.
- **Tingkat kalau gagal:** Sedang.

## DAT-04. Ekspor dan unduhan data dibatasi
- **Lulus jika:** fitur ekspor (CSV, PDF, Excel) hanya untuk peran yang berhak (lulus AKS-02), dan file hasil ekspor tidak disimpan di folder publik.
- **Tingkat kalau gagal:** Tinggi.

## DAT-05. Cadangan berisi data pribadi terenkripsi
- **Lulus jika:** cadangan database atau hosting yang berisi data pelanggan disimpan terenkripsi (arsip berkata sandi, disk terenkripsi, atau penyimpanan cloud dengan 2FA), dan tidak dikirim lewat chat atau email biasa.
- **Tingkat kalau gagal:** Sedang.

## DAT-06. Ada cara menghapus data atas permintaan
- **Lulus jika:** pengguna tahu langkah menghapus data satu pelanggan dari database, cadangan berikutnya, dan layanan pihak ketiga (form, email marketing).
- **Tingkat kalau gagal:** Rendah.

## DAT-11. Data identitas dan keuangan dilindungi lebih ketat
- **Cara:** cari kolom database berisi nomor identitas (NIK, nomor paspor), nomor rekening, NPWP, tanggal lahir, atau dokumen identitas.
- **Lulus jika:** kolom itu dienkripsi di tingkat kolom atau di aplikasi, kuncinya disimpan terpisah dari database, dan hanya peran yang benar-benar butuh yang bisa membacanya. Di tampilan, nomor ditampilkan sebagian (misalnya 4 digit terakhir).
- **Tingkat kalau gagal:** Sedang. Tinggi kalau peran yang tidak butuh tetap bisa membacanya.

## Pembayaran

## DAT-07. Website tidak menyentuh data kartu
- **Lulus jika:** isian kartu hanya ada di halaman atau komponen resmi penyedia pembayaran (Stripe Checkout atau Elements, PayPal, Midtrans Snap, Xendit). Server sendiri tidak pernah menerima atau menyimpan nomor kartu.
- **Tingkat kalau gagal:** Kritis.

## DAT-08. Status bayar hanya dipercaya dari server ke server
- **Cara:** baca kode yang menandai pesanan sebagai lunas.
- **Lulus jika:** status lunas hanya diubah oleh webhook atau panggilan API dari penyedia pembayaran yang tanda tangannya diverifikasi. Dilarang menandai lunas dari halaman "terima kasih" atau dari parameter di alamat.
- **Tingkat kalau gagal:** Kritis.

## DAT-09. Harga dihitung di server
- **Lulus jika:** jumlah tagihan dihitung server dari data produk, bukan diambil dari isian browser.
- **Tingkat kalau gagal:** Kritis.

## DAT-10. Mode uji terpisah dari mode live
- **Cara:** cari fitur pembayaran dalam mode uji (sandbox) di produksi.
- **Lulus jika:** kunci uji dan kunci live disimpan terpisah di environment variable. Fitur pembayaran yang belum dipakai dimatikan atau dihapus dari produksi, bukan dibiarkan dalam mode uji.
- **Tingkat kalau gagal:** Sedang.
