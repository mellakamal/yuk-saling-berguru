# Daftar istilah

Setiap istilah dipakai dengan nama yang sama di seluruh laporan. Penjelasan di kolom kanan boleh disalin ke laporan untuk pengguna yang tidak menulis kode.

| Istilah | Arti dalam bahasa sehari-hari |
|---|---|
| Temuan | Satu masalah keamanan yang sudah ada buktinya. |
| Perlu dicek | Hal yang mencurigakan tapi belum terbukti. Bukan temuan. |
| Rahasia | Kata sandi, token, atau kunci API. Siapa pun yang memegangnya bisa masuk atau memakai layanan atas nama pemiliknya. |
| Rotasi | Mengganti rahasia lama dengan yang baru di layanan asalnya, lalu mematikan yang lama. Seperti mengganti kunci rumah setelah kunci lama hilang. |
| Produksi | Website yang sedang tayang dan dipakai pengunjung sungguhan. |
| Staging | Salinan website untuk uji coba, tidak dipakai pengunjung. |
| Header | Pesan pendek dari server ke browser yang ikut terkirim bersama halaman. Pengguna tidak melihatnya, tapi browser mengikutinya. |
| HTTPS | Koneksi terkunci antara browser dan server, ditandai ikon gembok. |
| HSTS | Header yang menyuruh browser selalu memakai HTTPS untuk website ini. |
| CSP | Header berisi daftar sumber yang boleh dimuat halaman (skrip, font, gambar). Seperti daftar tamu: yang tidak ada di daftar tidak boleh masuk. |
| Report-Only | Mode percobaan CSP. Browser hanya melapor di console, tidak memblokir. |
| Kontrol akses | Aturan di server tentang siapa boleh melihat atau mengubah data apa. |
| IDOR | Celah ketika orang bisa membuka data orang lain hanya dengan mengganti angka atau ID di alamat. Seperti loker yang bisa dibuka dengan mengganti nomor loker. |
| Injeksi | Celah ketika isian dari pengunjung ikut dijalankan sebagai perintah, misalnya ke database. |
| XSS | Celah ketika isian dari pengunjung ikut tampil sebagai kode di halaman orang lain. |
| SSRF | Celah ketika server bisa disuruh mengambil alamat yang dipilih penyerang, termasuk alamat internal. |
| Sesi | Tanda di browser bahwa seseorang sudah login. |
| Cookie | Data kecil yang disimpan browser untuk website tertentu, sering berisi sesi. |
| 2FA | Verifikasi dua langkah: setelah kata sandi, ada kode dari aplikasi atau HP. |
| Dependensi | Paket kode buatan orang lain yang dipakai proyek. |
| Lockfile | File yang mengunci versi persis setiap dependensi (`package-lock.json`, `pnpm-lock.yaml`, `composer.lock`). |
| Source map | File `.map` yang membuka kode asli sebelum dirapatkan. Berguna saat membangun, berbahaya kalau ikut tayang. |
| Daftar isi folder | Halaman otomatis dari server yang menampilkan semua file di satu folder. |
| Subdomain menggantung | Subdomain yang masih mengarah ke layanan yang sudah tidak dipakai, sehingga orang lain bisa mengklaimnya. |
| Cadangan | Salinan lengkap file dan database untuk dipulihkan kalau ada masalah. |
| Batas permintaan | Batas jumlah permintaan per pengunjung dalam waktu tertentu, untuk menahan spam dan tebak kata sandi. |
| Prompt injection | Teks yang diselipkan ke fitur AI agar AI mengabaikan aturannya. |
