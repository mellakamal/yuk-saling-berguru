# Modul 11. Server sendiri (VPS)

Rujukan: ASVS V13 (Configuration), ASVS V15 (Secure Coding and Architecture). Top 10:2025 A02 dan A03.

Modul ini dipakai kalau website atau aplikasi berjalan di VPS atau server yang dikelola sendiri. Pemeriksaan dijalankan lewat SSH dengan perintah yang hanya membaca. Login SSH dikerjakan pengguna sendiri, atau memakai kunci SSH yang sudah ada di komputernya. Dilarang meminta kata sandi server.

Kalau tidak ada akses SSH saat audit, semua butir SRV ditulis di bagian Perlu dicek dengan status "Belum diverifikasi". Dokumen server di proyek hanya dipakai sebagai petunjuk, bukan bukti (lihat Langkah 2 di SKILL.md). Butir yang bisa dicek dari luar (SRV-08 lewat header, port terbuka lewat permintaan ke port umum) tetap dicek.

Semua perubahan di server termasuk mode Perbaikan (aturan 4 dan 5). Perubahan yang bisa memutus akses (SSH, firewall) wajib dikerjakan dengan urutan aman di SRV-01 dan SRV-02, dan wajib disetujui pengguna per paket kerja.

## SRV-01. Login SSH hanya dengan kunci
- **Cara:** `sudo sshd -T | grep -Ei '^(passwordauthentication|permitrootlogin|pubkeyauthentication)'`
- **Lulus jika:** `passwordauthentication no`, `permitrootlogin no` atau `prohibit-password`, dan `pubkeyauthentication yes`.
- **Tingkat kalau gagal:** Tinggi untuk login kata sandi yang masih aktif. Sedang untuk login root dengan kunci.
- **Urutan aman:** buat pengguna biasa dengan kunci SSH, coba login dengan pengguna itu di jendela terminal kedua, baru matikan login kata sandi. Jendela pertama dibiarkan terbuka sampai jendela kedua berhasil.

## SRV-02. Firewall aktif
- **Cara:** `sudo ufw status verbose`, atau `sudo nft list ruleset` kalau tidak memakai UFW. Bandingkan dengan `sudo ss -tlnp`.
- **Lulus jika:** firewall aktif, port yang terbuka ke internet hanya 22 (atau port SSH lain yang dipakai), 80, dan 443. Database (5432, 3306, 27017, 6379) hanya mendengarkan di `127.0.0.1` atau jaringan privat.
- **Tingkat kalau gagal:** Kritis kalau database terbuka ke internet. Tinggi kalau firewall mati.
- **Urutan aman:** izinkan port SSH dulu (`sudo ufw allow OpenSSH`), baru aktifkan firewall.

## SRV-03. Penahan tebak kata sandi
- **Cara:** `sudo systemctl is-active fail2ban` dan `sudo fail2ban-client status`.
- **Lulus jika:** aktif dengan minimal jail `sshd`. Alamat IP pengguna boleh dimasukkan ke daftar aman.
- **Tingkat kalau gagal:** Sedang. Rendah kalau SRV-01 sudah lulus.

## SRV-04. Pembaruan keamanan otomatis dan reboot
- **Cara:** cek `unattended-upgrades` aktif (`systemctl is-active unattended-upgrades`), lalu cek `/var/run/reboot-required`.
- **Lulus jika:** pembaruan keamanan otomatis aktif, dan file `reboot-required` tidak ada atau umurnya kurang dari 7 hari.
- **Tingkat kalau gagal:** Sedang.
- **Catatan:** reboot membuat web mati beberapa menit. Jadwalnya diputuskan pengguna, statusnya "Perlu keputusan".

## SRV-05. Aplikasi tidak berjalan sebagai root
- **Cara:** `ps -eo user,comm,args | grep -Ei 'node|php-fpm|python|gunicorn|pm2' | grep -v grep`
- **Lulus jika:** proses aplikasi berjalan sebagai pengguna khusus tanpa hak root. Hanya proses master Nginx yang boleh root.
- **Tingkat kalau gagal:** Sedang. Naik ke Tinggi hanya kalau di audit yang sama ada temuan lain yang membuka jalan menjalankan kode di server (misalnya INP-04 tingkat Kritis atau INP-08). Adanya fitur upload saja tidak menaikkan tingkat.

## SRV-06. Rahasia di server terlindungi
- **Cara:** cari file rahasia aplikasi (`.env`, file konfigurasi, file kunci). Cek izin dan pemiliknya dengan `stat -c '%a %U %n' <file>`. Cek file itu tidak berada di dalam folder yang disajikan web.
- **Lulus jika:** izin file `600` atau `640`, pemiliknya pengguna aplikasi, berada di luar folder publik, dan tidak ikut dalam cadangan yang disimpan di tempat publik.
- **Tingkat kalau gagal:** Kritis kalau file bisa dibuka lewat web. Sedang kalau izin file terlalu longgar.
- **Catatan:** isi file rahasia dilarang ditampilkan. Cukup sebutkan nama variabel yang ada, dan samarkan nilainya sesuai aturan 7.

## SRV-07. Versi runtime dan server web masih didukung
- **Cara:** `node -v`, `php -v`, `python3 --version`, `nginx -v`, `lsb_release -a`. Bandingkan dengan jadwal dukungan resmi masing-masing, dibaca langsung dari situs pembuatnya pada hari audit.
- **Lulus jika:** semua versi masih menerima pembaruan keamanan.
- **Tingkat kalau gagal:** Sedang. Tinggi kalau dukungan sudah berakhir lebih dari 12 bulan.
- **Catatan:** upgrade runtime membuat aplikasi mati sebentar dan bisa merusak fitur. Statusnya "Perlu keputusan" sampai pengguna menentukan jadwal dan cara uji.

## SRV-08. Versi Nginx atau Apache tidak tampil
- **Cara:** lihat header `Server`. Cek `server_tokens` di Nginx atau `ServerTokens` di Apache.
- **Lulus jika:** `server_tokens off` (Nginx) atau `ServerTokens Prod` dan `ServerSignature Off` (Apache).
- **Tingkat kalau gagal:** Rendah. Butir ini sama dengan PUB-07, jadi tulis satu temuan saja.

## SRV-09. Deploy memakai versi persis
- **Cara:** baca perintah deploy di skrip, file pegangan proyek, atau riwayat perintah yang dipakai pengguna.
- **Lulus jika:** instalasi dependensi di server memakai lockfile (`npm ci`, `pnpm install --frozen-lockfile`, `composer install --no-dev`), dan aplikasi dijalankan ulang lewat pengelola proses (PM2, systemd).
- **Tingkat kalau gagal:** Sedang. Butir ini sama dengan DEP-02, jadi tulis satu temuan saja.

## SRV-10. Cadangan server dan panel penyedia
- **Lulus jika:** ada snapshot atau cadangan otomatis di panel VPS, satu salinan cadangan database di luar server, dan panel penyedia VPS memakai 2FA. Panel penyedia bisa mereset server dan membaca disk, jadi aksesnya setara akses root.
- **Tingkat kalau gagal:** Tinggi untuk panel tanpa 2FA. Sedang untuk cadangan.
