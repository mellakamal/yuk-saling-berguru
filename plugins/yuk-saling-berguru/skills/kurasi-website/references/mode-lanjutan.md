# Mode Lanjutan

Enam pemeriksaan tambahan. Kapan masing-masing jalan diatur di SKILL.md bagian 2.

## A. Klien internasional
Jalankan kalau web punya teks bahasa Inggris, harga dalam USD, link Fiverr/Upwork/VGen/Ko-fi, atau pengguna menyebut target luar negeri.

- Versi bahasa Inggris lengkap, bukan hanya beranda; bahasa Inggrisnya natural (tidak terasa hasil terjemahan mesin).
- Harga dalam USD (atau mata uang target) dan jelas apakah sudah termasuk biaya platform/PayPal.
- Metode bayar internasional: PayPal, Wise, Stripe, Ko-fi, VGen; disebutkan siapa yang menanggung biaya transfer.
- Zona waktu dan perkiraan waktu balas disebut (misalnya "GMT+7, replies within 24 hours").
- Kontak yang dipakai orang luar: email atau Discord, bukan hanya WhatsApp.
- Kalau ada profil Fiverr/Upwork: harga, paket, dan portofolio di web selaras dengan profil itu, dan ada link dua arah.
- Kalau ada dua bahasa, ada tombol ganti bahasa yang jelas dan atribut `lang`/`hreflang` benar.

## B. Angka teknis terukur
Jalankan kalau bahan berupa link live atau kode.

- **PageSpeed**: buka `https://pagespeed.web.dev/analysis?url=<URL>` di browser dan tunggu hasil, atau pakai WebFetch ke `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=<URL>&strategy=mobile`. Catat skor Performance, Accessibility, Best Practices, SEO untuk HP, plus LCP, CLS, dan INP/TBT. Kalau dua cara gagal, tulis di Batas pemeriksaan.
- **Kontras warna**: ambil warna teks dan latar dari CSS atau lewat `getComputedStyle` di browser, lalu hitung dengan `scripts/kontras.py`:
  `python3 scripts/kontras.py "#777777" "#ffffff"`
  Batas lolos: 4,5:1 untuk teks biasa, 3:1 untuk teks besar (24px ke atas, atau 18,7px tebal) dan ikon/tombol.
- **Berat halaman**: dari request jaringan, catat total ukuran halaman dan tiga file terberat.

Tulis angka-angka ini sebagai Fakta di tabel perbaikan, lengkap dengan angkanya.

## C. Tracking dan legal
Jalankan kalau bahan berupa link live atau kode.

Cek kode sumber halaman (view source atau baca file) untuk:
- Google Analytics / Google Tag Manager (`gtag(`, `googletagmanager.com`), Meta Pixel (`fbq(`), TikTok Pixel.
- Verifikasi Google Search Console (`google-site-verification`), sitemap yang bisa didaftarkan.
- Kebijakan privasi kalau web mengumpulkan data (form, tracking, newsletter).
- Pernyataan hak cipta karya dan larangan pemakaian untuk pelatihan AI kalau relevan untuk artist.
- Syarat refund dan pembatalan yang terlihat sebelum pembeli membayar.

Tracking yang tidak ada bukan otomatis masalah. Jadikan Penting hanya kalau web dipakai untuk iklan atau pengguna ingin mengukur hasil.

## D. Bandingkan dengan pesaing
Jalankan hanya kalau pengguna meminta, menulis "kurasi lengkap", atau menyebut pesaing. Mode ini butuh pencarian dan waktu lebih lama.

- Pakai pesaing yang disebut pengguna. Kalau tidak ada, cari dua atau tiga web artist/studio dengan niche dan pasar yang sama lewat pencarian web. Sebutkan link sumbernya.
- Bandingkan per area dengan skor rubrik yang sama, dalam satu tabel:

| Area | Web ini | Pesaing A | Pesaing B | Yang bisa ditiru |
|---|---|---|---|---|

- Fokus ke pola yang bisa ditiru (struktur harga, cara menampilkan proses, CTA), bukan menyalin desain atau teks.

## E. Sapu halaman dan tautan
Jalankan kalau bahan berupa link live atau folder proyek. Tujuannya menemukan yang rusak di semua halaman, bukan hanya di beranda yang dibuka saat simulasi pembeli.

1. Jalankan skrip:
   `python3 -I scripts/sapu-tautan.py https://namaweb.com`
   Untuk folder proyek, jalankan web di lokal dulu (misalnya `python3 -m http.server 8000` di folder web), lalu `python3 -I scripts/sapu-tautan.py http://localhost:8000`. Untuk web yang besar, batasi dengan `--maks 80`.
2. Skrip menjelajahi semua halaman internal yang terhubung dari beranda, lalu mencatat:
   - halaman yang tidak terbuka (404, 500, atau putus),
   - gambar, CSS, skrip, video, dan PDF yang gagal dimuat,
   - gambar atau video di atas sekitar 500 KB (sepuluh yang terberat),
   - tautan keluar yang mati, misalnya Fiverr, VGen, Ko-fi, Linktree, Etsy, Trakteer, Saweria, dan media sosial,
   - tautan media sosial yang berakhir di beranda atau halaman login platform, tanda nama akunnya salah atau akunnya sudah tidak ada.
3. Galat console tidak terbaca oleh skrip. Kalau ada browser, buka tiap halaman utama dan catat pesan merah di console beserta halamannya.
4. Cek manual yang tidak bisa dilakukan skrip:
   - tautan keluar benar-benar ke akun milik brand ini, bukan akun lama, akun pribadi, atau akun orang lain dengan nama mirip,
   - link WhatsApp membuka nomor yang benar dengan pesan pembuka terisi (cukup buka, jangan kirim),
   - halaman yang dibuat JavaScript (React, Vue, builder tertentu) dibuka di browser, karena skrip hanya membaca HTML awal.

Platform seperti Instagram dan LinkedIn sering membalas 403, 429, atau 999 untuk cek otomatis. Itu bukan tautan mati. Buka manual sebelum memasukkannya ke Daftar perbaikan.

Semua temuan dari skrip ditulis sebagai Fakta, lengkap dengan alamat halaman tempat tautan itu berada. Halaman atau file yang gagal dimuat masuk Wajib. Tautan media sosial atau toko yang mati juga Wajib, karena pembeli yang mengecek akun itu akan berhenti di sana. Simpan tabel hasil skrip di file `KURASI-YYYY-MM-DD.md` supaya kurasi ulang bisa membandingkan.

## F. Uji jalur order sampai ujung
Jalankan **hanya kalau pemilik web memintanya** dengan jelas, misalnya "uji form order", "coba kirim order", atau "cek order sampai masuk". Tanpa permintaan itu, ikuti aturan simulasi pembeli: buka form dan link, tetapi jangan kirim apa pun.

Tujuannya memastikan pesan calon pembeli benar-benar sampai. Form yang tampil rapi bisa saja tidak mengirim ke mana pun, misalnya karena alamat email penerima salah, Google Apps Script kedaluwarsa, kuota Formspree habis, atau notifikasi masuk ke spam.

1. Tanyakan satu kali ke pemilik web: pesan order seharusnya masuk ke mana (email, Google Sheet, WhatsApp, Discord, dashboard toko), dan siapa yang akan mengecek.
2. Isi form dengan data uji yang jelas bukan pembeli sungguhan:
   - nama `UJI KURASI`, email milik pemilik web atau alamat yang ia sebutkan, catatan `Uji form oleh kurasi website, abaikan`,
   - jangan pakai data orang lain, jangan isi data kartu atau pembayaran, dan berhenti sebelum langkah bayar.
3. Kirim satu kali saja. Catat jam kirim dan pesan yang muncul di layar (halaman terima kasih, pesan galat, atau tidak ada tanggapan).
4. Minta pemilik web mengecek tujuannya: pesan masuk atau tidak, berapa lama, isinya lengkap atau ada kolom yang hilang, dan apakah masuk ke folder spam.
5. Cek juga balasan otomatis ke pembeli kalau web menjanjikannya, misalnya email konfirmasi atau nomor order.
6. Setelah selesai, minta pemilik web menghapus pesan uji dari Sheet atau kotak masuknya supaya tidak tercampur dengan order sungguhan.

Hasilnya masuk tabel "Uji jalur order":

| Langkah | Hasil | Catatan |
|---|---|---|
| Form terkirim | Ya atau Tidak | pesan di layar |
| Pesan sampai di tujuan | Ya, Tidak, atau Masuk spam | waktu sampai |
| Isi lengkap | Ya atau Tidak | kolom yang hilang |
| Balasan otomatis ke pembeli | Ya, Tidak, atau Tidak dijanjikan | |

Pesan yang tidak sampai, masuk spam, atau kehilangan kolom penting adalah temuan Wajib, karena itu berarti order hilang tanpa ketahuan.

