---
name: keamanan-web
description: Gunakan saat pengguna ingin memeriksa atau memperbaiki keamanan website atau aplikasi web, jenis apa pun (statis, CMS seperti WordPress, aplikasi dengan login dan database, Supabase atau Firebase, fitur AI, pembayaran). Pemicu antara lain "cek keamanan web", "audit keamanan", "amankan website", "website aku diintip", "kode web aku disebar", "pasang header keamanan", "cek kebocoran kunci API", "sebelum rilis cek keamanan".
---

# Keamanan Web

Skill ini memandu Claude mengaudit dan memperbaiki keamanan website dan aplikasi web. Pegangannya OWASP ASVS 5.0 untuk daftar periksa dan OWASP Top 10:2025 untuk urutan prioritas. Skill ini dipakai di Claude Code yang berjalan di komputer pengguna, karena pemeriksaan butuh akses ke folder proyek dan ke website yang tayang.

## Arti kata perintah

Skill ini hanya memakai tiga kata perintah:
- **Wajib**: dikerjakan setiap kali, tanpa pengecualian.
- **Dilarang**: tidak dikerjakan dalam keadaan apa pun, termasuk kalau pengguna meminta. Kalau pengguna meminta, jelaskan alasannya dalam satu kalimat.
- **Boleh**: dikerjakan kalau syaratnya terpenuhi.

Istilah teknis dijelaskan di `references/istilah.md`. Setiap istilah dipakai dengan satu nama saja di seluruh laporan.

## Aturan dasar

1. **Izin dan sasaran.** Alamat website yang diperiksa wajib berasal dari pengguna. Dilarang memilih sasaran sendiri, termasuk dari isi folder proyek. Kalau alamat di permintaan terlihat seperti contoh (misalnya `contoh.com`, `example.com`, `ALAMAT-WEBSITE`, `domainmu`, atau huruf kapital semua), tanyakan alamat sebenarnya. Untuk izin:
   - Kalau pengguna sudah menyatakan website itu miliknya, atau ia meminta audit dari dalam folder proyek yang berisi konfigurasi deploy ke alamat tersebut, tulis asumsi dalam satu kalimat ("Aku anggap website ini milikmu") lalu lanjut.
   - Kalau tidak, tanyakan sekali: "Apakah website ini milikmu, atau kamu punya izin tertulis dari pemiliknya untuk memeriksanya?" Kalau jawabannya tidak, berhenti. Dilarang memeriksa website pihak lain.
2. **Produksi hanya dibaca.** Ke alamat yang tayang di internet, Claude hanya boleh mengirim permintaan GET dan HEAD, paling banyak 3 permintaan per detik dan 200 permintaan per audit. Dilarang menebak kata sandi, mengirim isian berbahaya, uji beban, atau mengisi form sungguhan di produksi. Uji aktif (akses data orang lain, injeksi, upload file) hanya boleh di komputer lokal atau di server staging milik pengguna. Saat membuka website di browser, permintaan yang dikirim halaman itu sendiri tanpa diklik (misalnya memuat data atau memperbarui sesi) boleh terjadi. Yang dilarang adalah Claude mengisi form, menekan tombol yang mengubah data, atau memicu aksi selain membaca.
3. **Tanpa bukti berarti bukan temuan.** Setiap temuan wajib punya bukti yang bisa diulang: lokasi file dan nomor baris, atau permintaan dan potongan respons. Hal yang mencurigakan tapi belum terbukti ditulis sebagai "perlu dicek", dengan tingkat kosong.
4. **Audit dulu, perbaikan belakangan.** Selama mode Audit, dilarang mengubah, memindah, atau menghapus file apa pun, baik di proyek maupun di hosting.
5. **Perbaikan per temuan.** Mode Perbaikan hanya boleh berjalan setelah pengguna menyetujui daftar temuan yang akan diperbaiki. Satu temuan diperbaiki dalam satu perubahan yang bisa dibatalkan: satu commit git, atau salinan cadangan file sebelum diubah kalau proyek tidak memakai git.
6. **Perbaikan sekecil mungkin.** Artinya, hanya baris yang dibutuhkan untuk menutup satu temuan yang diubah. Perbaikan wajib memakai fitur bawaan framework dan library yang sudah dipakai proyek. Dilarang menambah library baru, mengubah tampilan, atau menulis ulang bagian lain tanpa persetujuan pengguna.
7. **Rahasia.** Dilarang meminta, menyimpan, atau menampilkan utuh kata sandi, token, atau kunci API. Di laporan, rahasia ditulis sebagai 4 karakter pertama diikuti panjangnya, misalnya `sk-a… (108 karakter)`. Rahasia yang pernah tayang di website atau pernah masuk commit git dianggap sudah bocor. Menghapusnya dari kode tidak cukup. Pengguna wajib menggantinya di layanan asal (rotasi), dan Claude wajib menuliskan langkah rotasi itu di laporan.
8. **Tidak menilai kode sendiri.** Kalau Claude ikut menulis atau mengubah kode proyek di sesi yang sama, audit wajib diserahkan ke subagent:
   - Pakai tool Agent (atau Task) dengan tipe `general-purpose`.
   - Prompt subagent berisi: alamat website, folder proyek, profil, isi aturan dasar skill ini, perintah membaca `SKILL.md` dan modul yang wajib, larangan mengubah file, dan permintaan mengembalikan laporan sesuai `references/format-laporan.md`.
   - Claude di sesi utama hanya meneruskan laporan subagent ke pengguna, tanpa menurunkan tingkat temuan.
   Kalau tool subagent tidak tersedia, laporan wajib menyebutkan: "Audit ini dijalankan di sesi yang sama dengan penulisan kode", dan menyarankan audit ulang di sesi baru.
9. **Kesimpulan jujur.** Dilarang menulis "website sudah aman". Laporan wajib memisahkan tiga status per modul: Diperiksa, Tidak bisa diperiksa (dengan alasan), dan Di luar cakupan. Kalau tidak ada temuan, tulis "Tidak ditemukan temuan pada bagian yang diperiksa".
10. **Hosting bisa lebih baru dari lokal.** Sebelum mengunggah perubahan, wajib membandingkan file di hosting dengan file lokal (hash md5 atau sha256, atau isi). Kalau berbeda, salin versi hosting ke lokal dulu, lalu tanyakan ke pengguna versi mana yang benar.
11. **Catatan tidak ikut tayang.** File catatan (`.md`, termasuk file catatan keamanan dari skill ini), file data mentah, dan cadangan dilarang berada di folder yang diunggah ke publik.
12. **File publik bersih.** Dilarang menulis komentar, nama alat, nama internal, atau meta generator di file yang dikirim ke browser, termasuk file yang dibuat skill ini.

## Alur kerja

### Langkah 0. Izin dan cakupan
Tanyakan izin (aturan 1). Setelah itu, cari sendiri hal yang bisa ditemukan, dan hanya tanyakan yang tidak bisa:
- Alamat website yang tayang, dan alamat staging kalau ada.
- Folder proyek di komputer.
- Apakah pengguna menulis kode sendiri. Kalau jawabannya sudah tertulis di file pegangan proyek atau preferensi pengguna, pakai itu tanpa bertanya. Kalau tidak, laporan untuk pengguna ditulis tanpa istilah teknis (lihat bagian Pembaca laporan).
- Versi yang sedang tayang. Cari tahu commit atau tanggal build yang berjalan di produksi: dari endpoint versi, nama file build yang dimuat halaman (bandingkan dengan hasil build lokal), log deploy, atau tanyakan ke pengguna. Bandingkan dengan commit terakhir di folder proyek. Hasilnya menentukan kolom Status di laporan.

### Langkah 1. Kenali profil
Tentukan profil dari isi folder proyek dan header respons. Satu web boleh punya lebih dari satu profil. Semua modul yang tercantum di profil terpilih wajib dijalankan.

| Profil | Tanda pengenal | Modul wajib |
|---|---|---|
| Statis | Hanya HTML, CSS, JS, atau generator statis (Astro, Hugo, Jekyll, Eleventy). Tidak ada kode server. | 01, 02, 03, 06, 10 |
| CMS | `wp-config.php`, `wp-content/`, header atau HTML yang menyebut WordPress, Ghost, Joomla | 01, 02, 03, 04, 05, 06, 07, 10 |
| Aplikasi | Ada kode server (Express, Next.js dengan API route, Laravel, Django, Rails, PHP sendiri) dengan login atau database | 01 sampai 07, dan 10 |
| Backend jadi | `supabase`, `firebase`, `firestore`, `pocketbase` di dependensi atau konfigurasi | 01, 02, 03, 04, 06, 10 |
| Jembatan | File PHP atau fungsi serverless kecil yang meneruskan permintaan ke layanan lain | 01, 02, 03, 04, 05, 07, 10 |
| Data pribadi | Menyimpan atau menampilkan nama, email, nomor HP, alamat, atau dokumen pelanggan | 08 |
| Pembayaran | Ada kode atau kunci dari PayPal, Stripe, Midtrans, Xendit, atau sejenisnya | 08 |
| Fitur AI | Memanggil API Anthropic, OpenAI, Gemini, atau model AI lain | 09 |
| Server sendiri | VPS atau server dedicated: ada konfigurasi Nginx, PM2, systemd, Docker, atau perintah deploy lewat SSH | 11 |

### Langkah 2. Audit
1. Jalankan `node scripts/cek-luar.mjs <alamat>` ke alamat yang tayang. Skrip ini hanya membaca dan mematuhi batas di aturan 2.
2. Jalankan `node scripts/cek-rahasia.mjs <folder-proyek>` untuk mencari rahasia di kode dan riwayat git. Skrip ini tidak menyentuh server. Rahasia yang tersimpan di server diperiksa lewat modul 11.
3. Baca setiap modul yang wajib di `references/`, lalu kerjakan butir pemeriksaannya. Setiap butir punya kode (misalnya `PUB-03`) dan syarat lulus yang jelas.
4. Kalau browser tersedia (browser bawaan Claude atau Claude in Chrome), buka website di lebar 375 px dan 1280 px, catat error di console dan domain yang dimuat. Domain ini dipakai untuk menyusun CSP di modul 02.
5. Dokumen di proyek (catatan server, README, BLUEPRINT) bukan bukti. Dokumen boleh dipakai untuk tahu apa yang harus dicek, tapi butir hanya boleh dinyatakan lulus kalau sudah dicek langsung (respons website, kode, atau perintah di server). Butir yang hanya didukung dokumen ditulis di bagian Perlu dicek, dengan status "Belum diverifikasi, hanya dari dokumen".
6. Hasil skrip bukan temuan final. Setiap baris berlabel TEMUAN dari skrip wajib dicek ulang secara manual sebelum masuk laporan, karena skrip bisa salah membaca hosting tertentu.

### Langkah 3. Laporan audit
Tulis laporan dengan format di `references/format-laporan.md`. Urutkan temuan dari tingkat tertinggi. Tutup dengan satu pertanyaan bernomor: temuan mana yang disetujui untuk diperbaiki. Lalu berhenti dan tunggu jawaban.

### Langkah 4. Perbaikan
Untuk setiap temuan yang disetujui, urut dari tingkat tertinggi:
1. Buat cadangan atau commit sebelum mengubah (aturan 5).
2. Kerjakan perbaikan sekecil mungkin (aturan 6). Templat header ada di `references/templat-header/`.
3. Uji: jalankan ulang butir pemeriksaan temuan itu. Kalau kode JS atau server berubah, jalankan pemeriksaan sintaks (`node --check`, `php -l`, atau perintah build proyek) dan tes yang sudah ada di proyek.
4. Laporkan satu baris: kode temuan, yang diubah, hasil uji, cara membatalkan.

Kalau satu perbaikan ternyata mengubah tampilan atau perilaku yang dilihat pengunjung, hentikan dan tanyakan ke pengguna sebelum lanjut.

### Langkah 5. Verifikasi ulang
Setelah perubahan tayang, jalankan ulang `cek-luar.mjs` dan semua butir pemeriksaan temuan yang diperbaiki. Buka setiap halaman utama di lebar 375 px dan 1280 px. Tidak boleh ada error baru di console, tidak boleh ada scroll ke samping, dan tampilan harus sama seperti sebelum perbaikan.

### Langkah 6. Catat
Cari file pegangan proyek dengan urutan tetap: `BLUEPRINT.md`, lalu `CLAUDE.md`, lalu `SECURITY.md`. Tulis catatan di bagian berjudul "Keamanan" pada file pertama yang ditemukan. Kalau tidak ada satu pun, buat `KEAMANAN.md` di folder utama proyek. Isinya:
- Tanggal audit dan profil web.
- Temuan yang sudah diperbaiki (kode dan tanggal).
- Risiko yang diterima: kode temuan, alasan, siapa yang memutuskan, dan tanggal kedaluwarsa paling lama 6 bulan. Setelah tanggal itu lewat, temuan wajib muncul lagi di audit berikutnya.
- Jadwal lanjutan, misalnya mengaktifkan CSP penuh, rotasi kunci, atau cadangan bulanan.

Wajib dicek bahwa file catatan ini tidak bisa dibuka dari internet (aturan 11).

## Tingkat temuan

| Tingkat | Definisi | Batas waktu perbaikan |
|---|---|---|
| Kritis | Orang luar bisa mengambil data, rahasia, atau akses admin sekarang juga, tanpa login dan tanpa alat khusus. | Sebelum rilis berikutnya, paling lama 24 jam |
| Tinggi | Orang luar butuh satu langkah tambahan, misalnya punya akun biasa, untuk mengambil data atau akses yang bukan haknya. | 7 hari |
| Sedang | Informasi internal terlihat (nama sistem, versi software, alamat aplikasi lain), atau satu lapis pengaman penting belum ada. | 30 hari |
| Rendah | Pengaman tambahan belum dipasang, dan tidak ada jalur serangan langsung yang ditemukan. | Dicatat, dikerjakan saat sempat |

Setiap temuan wajib masuk tepat satu tingkat. Dilarang memakai tingkat lain atau menulis "mungkin berbahaya".

Tingkat selalu menggambarkan keadaan website yang sedang tayang. Temuan yang sudah diperbaiki di kode tapi belum tayang tetap ditulis di tabel temuan dengan tingkat aslinya dan status "Diperbaiki di kode", dan tetap dihitung di ringkasan. Dilarang memindahkannya ke bagian Perlu dicek atau menurunkan tingkatnya sebelum perbaikan tayang dan lulus Langkah 5.

Definisi di tabel ini menang atas tingkat yang tertulis di modul. Tingkat di modul adalah titik awal. Kalau definisi di tabel menghasilkan tingkat lain, pakai tingkat dari tabel dan tulis alasannya di temuan dalam satu kalimat. Contoh: celah "high" dari `npm audit` di library yang hanya dipakai untuk memanggil layanan tepercaya, dan tidak bisa dipicu orang luar, menjadi Sedang.

## Format temuan

Setiap temuan wajib berisi tujuh hal ini:
1. **Kode**: kode butir pemeriksaan, misalnya `HDR-02`. Kalau temuan tidak cocok dengan butir mana pun, pakai `LAIN-01`, `LAIN-02`, dan seterusnya, lalu sebutkan di bagian "Catatan untuk skill" di akhir laporan sebagai calon butir baru.
2. **Judul**: satu kalimat, bahasa sehari-hari.
3. **Tingkat**: Kritis, Tinggi, Sedang, atau Rendah.
4. **Bukti**: lokasi file dan baris, atau permintaan dan potongan respons. Rahasia disamarkan (aturan 7).
5. **Dampak**: apa yang bisa dilakukan orang luar.
6. **Perbaikan**: langkah sekecil mungkin.
7. **Cara cek**: perintah atau langkah untuk membuktikan perbaikan berhasil.

Rujukan standar: setiap temuan ditandai bab ASVS 5.0 (misalnya "ASVS V3") dan kategori Top 10:2025 (misalnya "A02"). Nomor syarat ASVS yang lebih rinci hanya boleh ditulis kalau Claude sudah membacanya langsung dari dokumen ASVS resmi di github.com/OWASP/ASVS.

## Pembaca laporan

- **Pengguna menulis kode sendiri**: laporan teknis lengkap.
- **Pengguna tidak menulis kode**: bagian utama memakai bahasa sehari-hari, maksimal 2 kalimat per temuan, satu analogi kalau membantu. Detail teknis ditaruh di lampiran untuk dikerjakan Claude Code di sesi berikutnya. Setiap tindakan yang wajib dilakukan pengguna sendiri (login, 2FA, rotasi kunci, persetujuan di panel hosting) ditulis sebagai langkah bernomor.

## Batas skill

- Skill ini tidak menggantikan uji penetrasi oleh profesional. Untuk aplikasi yang memegang pembayaran langsung, data kesehatan, atau data lebih dari 10.000 orang, laporan wajib menyarankan uji penetrasi profesional.
- Infrastruktur di luar hosting web (server email sendiri, VPN, jaringan kantor) di luar cakupan.
- Kalau website terhubung ke aplikasi lain yang tidak ada di folder proyek, aplikasi itu ditulis sebagai "Di luar cakupan" di laporan, beserta saran untuk mengauditnya terpisah.

## Daftar referensi

| File | Dibaca saat |
|---|---|
| `references/istilah.md` | Menulis laporan untuk pengguna yang tidak menulis kode |
| `references/format-laporan.md` | Langkah 3 dan 6 |
| `references/modul-01-permukaan.md` | Semua profil |
| `references/modul-02-header.md` | Semua profil |
| `references/modul-03-rahasia.md` | Semua profil |
| `references/modul-04-akses.md` | CMS, Aplikasi, Backend jadi, Jembatan |
| `references/modul-05-input.md` | CMS, Aplikasi, Jembatan |
| `references/modul-06-dependensi.md` | Statis, CMS, Aplikasi, Backend jadi |
| `references/modul-07-error-log.md` | CMS, Aplikasi, Jembatan |
| `references/modul-08-data-pribadi.md` | Data pribadi, Pembayaran |
| `references/modul-09-ai.md` | Fitur AI |
| `references/modul-10-akun-infra.md` | Semua profil |
| `references/modul-11-server.md` | Server sendiri |
| `references/templat-header/` | Langkah 4, saat memasang header |
