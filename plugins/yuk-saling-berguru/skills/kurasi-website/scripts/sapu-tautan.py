#!/usr/bin/env python3
"""Sapu halaman dan tautan: jelajahi semua halaman internal sebuah web, lalu cek setiap
halaman, gambar/file, dan tautan keluar. Hanya membaca (GET/HEAD), tidak mengisi form.

Pemakaian:
  python3 -I sapu-tautan.py https://namaweb.com
  python3 -I sapu-tautan.py https://namaweb.com --maks 80 --tanpa-keluar
  python3 -I sapu-tautan.py http://localhost:8000          (folder proyek yang dijalankan lokal)

Hasil: ringkasan + tabel temuan (Markdown) di layar. Kode keluar 1 kalau ada yang rusak.
Batas: halaman yang dibuat JavaScript (React/Vue tanpa HTML awal) tidak terbaca isinya.
Galat console tidak terlihat di sini, cek lewat browser.
"""
import argparse
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser

AGEN = "Mozilla/5.0 (cek-tautan kurasi-website)"
BATAS_BESAR = 500 * 1024  # file di atas sekitar 500 KB dicatat sebagai berat
TAUTAN_SOSIAL = ("instagram.com", "tiktok.com", "x.com", "twitter.com", "facebook.com", "youtube.com",
                 "fiverr.com", "vgen.co", "ko-fi.com", "linktr.ee", "etsy.com", "upwork.com",
                 "discord.gg", "discord.com", "artstation.com", "behance.net", "trakteer.id", "saweria.co")


class Pembaca(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tautan, self.aset = [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "a" and a.get("href"):
            self.tautan.append(a["href"])
        elif tag in ("img", "script", "source", "video", "audio", "iframe") and a.get("src"):
            self.aset.append(a["src"])
        elif tag == "img" and a.get("srcset"):
            self.aset += [s.strip().split(" ")[0] for s in a["srcset"].split(",") if s.strip()]
        elif tag == "link" and a.get("href") and (a.get("rel") or "").lower() in ("stylesheet", "icon", "preload", "manifest", "apple-touch-icon"):
            self.aset.append(a["href"])


def ambil(url, metode="GET", batas=2_000_000):
    """Hasil: (status, url_akhir, jenis, ukuran, isi_teks atau None, galat atau None)"""
    req = urllib.request.Request(url, method=metode, headers={"User-Agent": AGEN, "Accept": "*/*"})
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            jenis = r.headers.get("Content-Type", "")
            ukuran = int(r.headers.get("Content-Length") or 0)
            isi = None
            if metode == "GET":
                data = r.read(batas)
                ukuran = ukuran or len(data)
                if "html" in jenis:
                    isi = data.decode(r.headers.get_content_charset() or "utf-8", "replace")
            return r.status, r.geturl(), jenis, ukuran, isi, None
    except urllib.error.HTTPError as e:
        return e.code, url, "", 0, None, None
    except Exception as e:  # noqa: BLE001, semua galat jaringan dilaporkan apa adanya
        return None, url, "", 0, None, type(e).__name__


def bersih(url):
    p = urllib.parse.urlsplit(url)
    jalur = re.sub(r"(^|/)index\.html?$", r"\1", p.path or "/") or "/"  # /index.html = / (satu halaman)
    return urllib.parse.urlunsplit((p.scheme, p.netloc.lower(), jalur, p.query, ""))


def main():
    ap = argparse.ArgumentParser(description="Sapu halaman dan tautan untuk kurasi website")
    ap.add_argument("url")
    ap.add_argument("--maks", type=int, default=50, help="batas jumlah halaman internal (bawaan 50)")
    ap.add_argument("--tanpa-keluar", action="store_true", help="lewati cek tautan ke web lain")
    arg = ap.parse_args()

    awal = bersih(arg.url if "://" in arg.url else "https://" + arg.url)
    domain = urllib.parse.urlsplit(awal).netloc
    antre, dilihat, halaman = [awal], set(), []
    aset, keluar = {}, {}          # url ke daftar halaman asal
    temuan = []                     # (tingkat, masalah, lokasi)

    while antre and len(dilihat) < arg.maks:
        url = antre.pop(0)
        if url in dilihat:
            continue
        dilihat.add(url)
        status, akhir, jenis, ukuran, isi, galat = ambil(url)
        halaman.append((url, status))
        if galat or status is None or status >= 400:
            temuan.append(("Wajib", f"Halaman tidak terbuka ({status or galat})", url))
            continue
        if bersih(akhir) != url and urllib.parse.urlsplit(akhir).netloc != domain:
            continue  # dialihkan ke web lain, bukan halaman internal
        if not isi:
            continue
        b = Pembaca()
        b.feed(isi)
        for h in b.tautan:
            if h.startswith(("#", "javascript:", "data:")):
                continue
            if h.startswith(("mailto:", "tel:")):
                continue
            u = bersih(urllib.parse.urljoin(url, h))
            if urllib.parse.urlsplit(u).netloc == domain:
                if not re.search(r"\.(pdf|zip|png|jpe?g|webp|gif|svg|mp4)$", u.lower()) and u not in dilihat and u not in antre:
                    antre.append(u)
                elif re.search(r"\.(pdf|zip|png|jpe?g|webp|gif|svg|mp4)$", u.lower()):
                    aset.setdefault(u, set()).add(url)
            elif u.startswith("http"):
                keluar.setdefault(u, set()).add(url)
        for s in b.aset:
            if s.startswith("data:"):
                continue
            aset.setdefault(bersih(urllib.parse.urljoin(url, s)), set()).add(url)
        time.sleep(0.2)

    terberat = []
    for u, asal in aset.items():
        status, _, jenis, ukuran, _, galat = ambil(u, "HEAD")
        if status in (403, 405, None) and not galat:
            status, _, jenis, ukuran, _, galat = ambil(u, "GET", batas=4_000_000)
        lokasi = f"{u} (di {sorted(asal)[0]}{' +' + str(len(asal) - 1) if len(asal) > 1 else ''})"
        if galat or status is None or status >= 400:
            temuan.append(("Wajib", f"File gagal dimuat ({status or galat})", lokasi))
        elif ukuran > BATAS_BESAR and ("image" in jenis or "video" in jenis):
            terberat.append((ukuran, u))
        time.sleep(0.1)
    for ukuran, u in sorted(terberat, reverse=True)[:10]:
        temuan.append(("Penting", f"File berat {ukuran / 1024 / 1024:.1f} MB".replace(".", ","), u))

    if not arg.tanpa_keluar:
        for u, asal in keluar.items():
            status, akhir, _, _, _, galat = ambil(u, "HEAD")
            if status in (403, 405, 429, None) and not galat:
                status, akhir, _, _, _, galat = ambil(u, "GET", batas=200_000)
            lokasi = f"{u} (di {sorted(asal)[0]})"
            host = urllib.parse.urlsplit(u).netloc.lower()
            sosial = any(s in host for s in TAUTAN_SOSIAL)
            if status == 404 or status == 410:
                temuan.append(("Wajib" if sosial else "Penting", f"Tautan keluar mati ({status})", lokasi))
            elif galat:
                temuan.append(("Penting", f"Tautan keluar tidak bisa dibuka ({galat})", lokasi))
            elif status and status >= 400 and status not in (401, 403, 429, 999):
                temuan.append(("Penting", f"Tautan keluar membalas {status}", lokasi))
            elif sosial and akhir and urllib.parse.urlsplit(akhir).path.rstrip("/") in ("", "/login", "/accounts/login", "/i/flow/login"):
                temuan.append(("Penting", "Tautan sosial berakhir di beranda atau halaman login platform, bukan di profil. Cek nama akunnya", lokasi))
            time.sleep(0.2)

    rusak = sum(1 for t in temuan if t[0] == "Wajib")
    print(f"## Sapu halaman dan tautan: {awal}\n")
    print(f"- Halaman internal dicek: {len(halaman)}{' (batas --maks tercapai, sebagian belum dicek)' if antre else ''}")
    print(f"- Gambar dan file dicek: {len(aset)}. Tautan keluar dicek: {0 if arg.tanpa_keluar else len(keluar)}")
    print(f"- Temuan: {len(temuan)} ({rusak} Wajib)\n")
    if temuan:
        print("| No | Tingkat | Masalah | Lokasi |\n|---|---|---|---|")
        urut = {"Wajib": 0, "Penting": 1, "Tambahan": 2}
        for i, (t, m, l) in enumerate(sorted(temuan, key=lambda x: urut[x[0]]), 1):
            print(f"| {i} | {t} | {m} | {l} |")
    else:
        print("Tidak ada halaman, file, atau tautan yang rusak.")
    print("\nCatatan: 403/429/999 dari Instagram, LinkedIn, dan sejenisnya biasanya karena platform menolak cek otomatis, bukan tautan mati. Buka manual kalau ragu.")
    sys.exit(1 if rusak else 0)


if __name__ == "__main__":
    main()
