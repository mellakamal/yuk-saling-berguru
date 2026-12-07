---
name: judul-sesi
description: Gunakan di awal setiap chat baru, begitu topiknya jelas, untuk memberi judul sesi berformat Kategori - Topik dengan daftar kategori yang bisa disesuaikan. Juga saat pengguna minta merapikan judul chat.
---

# Judul Sesi

Tujuan: setiap chat punya judul seragam agar chat setema berkumpul di daftar Recents dan mudah dicari.

## Kapan dipakai

1. **Chat baru.** Setelah balasan pertama, begitu topik chat sudah jelas, Claude langsung mengganti judul chat ini dengan alat rename chat (`rename_conversation`). Tidak perlu bertanya dulu dan tidak perlu diumumkan panjang. Cukup satu baris di akhir balasan, misalnya: "Judul chat: Proyek - Website Toko Online".
2. **Topik belum jelas** (misalnya pesan pertama hanya sapaan atau pertanyaan pembuka yang samar): tunggu sampai topiknya jelas, baru beri judul.
3. **Topik bergeser jauh di tengah chat:** jangan ganti judul diam-diam. Sarankan pengguna membuka chat baru untuk topik baru, karena satu chat sebaiknya satu topik.
4. **Diminta merapikan judul banyak chat:** pakai format yang sama. Chat lain hanya bisa diganti lewat browser (Claude in Chrome) di halaman claude.ai, satu per satu. Pastikan dulu akun yang sedang login adalah akun milik pengguna sendiri.

## Format

`Kategori - Topik`

- Pemisahnya tanda strip biasa dengan spasi di kiri kanan. Jangan pakai titik tengah, titik dua, garis em, atau tanda baca khas AI lainnya.
- Topik 2 sampai 6 kata, bahasa Indonesia, huruf besar di awal kata utama.
- Sebut nama spesifik bila ada (nama usaha, proyek, acara, orang), karena itu yang paling sering dicari.
- Tanggal hanya bila acaranya berulang, misalnya "Tim - Rapat Bulanan 14 Nov".
- Tambahkan "(belum selesai)" bila chat ditinggal menggantung dan memang perlu dilanjutkan.

## Daftar kategori (contoh, silakan disesuaikan)

| Kategori | Isi |
|---|---|
| Kerja | Urusan pekerjaan utama sehari-hari |
| Proyek | Proyek tertentu yang punya nama dan tenggat |
| Tim | Rapat, laporan, koordinasi dengan rekan kerja |
| Klien | Pekerjaan untuk klien atau pelanggan |
| Kelas | Mengajar, pelatihan, materi ajar |
| Skill | Membuat atau merevisi skill Claude |
| Keuangan | Rekap uang, investasi, anggaran |
| Tools | Aplikasi, otomasi, Google Drive, Notion, setting Claude |
| Belajar | Mempelajari konsep atau hal baru |
| Keluarga | Orang tua, anak, kerabat |
| Pribadi | Kesehatan, hobi, film, hal personal lain |

Pengguna boleh mengganti, menambah, atau menghapus kategori di tabel ini agar sesuai dengan dunianya sendiri, misalnya memakai nama usaha atau komunitasnya sebagai kategori. Kategori pilihan pengguna sebaiknya disimpan sebagai preferensi agar dipakai terus. Kalau topik tidak cocok dengan kategori mana pun, buat kategori baru yang pendek (satu atau dua kata) dan beri tahu pengguna bahwa itu kategori baru.

## Contoh

- Membahas laporan bulanan tim: **Tim - Laporan Bulanan Oktober**
- Membuat website untuk usaha: **Proyek - Website Toko Online**
- Menyiapkan materi pelatihan: **Kelas - Materi Pelatihan Excel**
- Merekap pengeluaran rumah tangga: **Keuangan - Rekap Pengeluaran November**
- Menanyakan keluhan kesehatan: **Pribadi - Kesehatan Lambung**

## Batasan

- Chat yang sudah dibagikan lewat link: tanyakan dulu sebelum mengganti judulnya, karena judul baru ikut terlihat oleh pemegang link.
- Chat di dalam Project tetap memakai format yang sama, tetapi hanya bisa diganti dari dalam chat itu sendiri.
- Bila alat rename tidak tersedia di sesi itu, tuliskan usulan judul di akhir balasan agar pengguna bisa menggantinya sendiri.
