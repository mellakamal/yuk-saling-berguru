#!/usr/bin/env node
// Cek keamanan website dari luar, seperti orang asing.
// Hanya mengirim permintaan GET dan HEAD, paling banyak 3 per detik dan 200 per jalan.
// Pakai:   node cek-luar.mjs https://contoh.com [--path /a,/b] [--json]
// Butuh Node.js 18 atau lebih baru.

import tls from "node:tls";
import crypto from "node:crypto";
import { pindai, samarkan } from "./pola-rahasia.mjs";

const args = process.argv.slice(2);
const modeJson = args.includes("--json");
const iPath = args.indexOf("--path");
const pathTambahan = iPath >= 0 && args[iPath + 1] ? args[iPath + 1].split(",").map((p) => p.trim()).filter(Boolean) : [];
let alamat = args.find((a, i) => !a.startsWith("--") && !(iPath >= 0 && i === iPath + 1));

if (!alamat) {
  console.log("Pakai: node cek-luar.mjs https://contoh.com [--path /a,/b] [--json]");
  process.exit(1);
}
if (!/^https?:\/\//i.test(alamat)) alamat = "https://" + alamat;
const BASE = new URL(alamat);
const ORIGIN = BASE.origin;

const JEDA_MS = 350;
const BATAS_PERMINTAAN = 200;
const BATAS_BODY = 2 * 1024 * 1024;
const UA = "Mozilla/5.0 (compatible; cek-keamanan-web/1.0)";

let jumlahPermintaan = 0;
let terakhir = 0;
const hasil = [];

function catat(kode, label, pesan, bukti = "") {
  hasil.push({ kode, label, pesan, bukti });
}

const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

async function minta(url, { method = "GET", ikutiPengalihan = false } = {}) {
  if (jumlahPermintaan >= BATAS_PERMINTAAN) return { status: 0, headers: new Headers(), body: "", error: "batas permintaan tercapai" };
  const tunggu = terakhir + JEDA_MS - Date.now();
  if (tunggu > 0) await tidur(tunggu);
  terakhir = Date.now();
  jumlahPermintaan++;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, {
      method,
      redirect: ikutiPengalihan ? "follow" : "manual",
      headers: { "User-Agent": UA, Accept: "*/*" },
      signal: ctrl.signal,
    });
    let body = "";
    if (method === "GET" && res.body) {
      const reader = res.body.getReader();
      const chunks = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.length;
        chunks.push(value);
        if (total >= BATAS_BODY) { await reader.cancel(); break; }
      }
      body = Buffer.concat(chunks).toString("utf8");
    }
    return { status: res.status, headers: res.headers, body, url: res.url };
  } catch (e) {
    return { status: 0, headers: new Headers(), body: "", error: e.name === "AbortError" ? "waktu habis" : e.message };
  } finally {
    clearTimeout(t);
  }
}

const sidik = (s) => crypto.createHash("sha256").update(s).digest("hex");
const isHtml = (r) => /text\/html/i.test(r.headers.get("content-type") || "") || /^\s*<(!doctype|html)/i.test(r.body.slice(0, 200));
const potong = (s, n = 90) => s.replace(/\s+/g, " ").trim().slice(0, n);

// Halaman fallback: beberapa hosting menjawab alamat yang tidak ada dengan index.html dan status 200.
let fallback = null;
function samaDenganFallback(r) {
  if (!fallback || fallback.status !== 200 || r.status !== 200) return false;
  if (sidik(r.body) === fallback.sidik) return true;
  const a = r.body.length, b = fallback.panjang;
  return isHtml(r) && b > 0 && Math.abs(a - b) / b < 0.02;
}

async function cekTls() {
  if (BASE.protocol !== "https:") return;
  jumlahPermintaan++;
  await new Promise((selesai) => {
    const s = tls.connect({ host: BASE.hostname, port: Number(BASE.port) || 443, servername: BASE.hostname, timeout: 10000 }, () => {
      const cert = s.getPeerCertificate();
      const sisa = Math.floor((new Date(cert.valid_to) - Date.now()) / 86400000);
      if (!s.authorized) catat("HDR-01", "TEMUAN", "Sertifikat SSL tidak valid", String(s.authorizationError));
      else if (sisa < 14) catat("HDR-01", "TEMUAN", `Sertifikat SSL kedaluwarsa dalam ${sisa} hari`, cert.valid_to);
      else catat("HDR-01", "LULUS", `Sertifikat SSL valid, sisa ${sisa} hari`);
      s.end();
      selesai();
    });
    s.on("error", (e) => { catat("HDR-01", "TEMUAN", "Koneksi HTTPS gagal", e.message); selesai(); });
    s.on("timeout", () => { catat("HDR-01", "PERLU DICEK", "Koneksi HTTPS terlalu lama"); s.destroy(); selesai(); });
  });
}

async function main() {
  // 1. Halaman utama, ikuti pengalihan manual supaya header akhir yang dibaca.
  let url = BASE.href;
  let halaman = null;
  const rantai = [];
  for (let i = 0; i < 6; i++) {
    const r = await minta(url);
    rantai.push(`${r.status} ${url}`);
    if ([301, 302, 303, 307, 308].includes(r.status) && r.headers.get("location")) {
      url = new URL(r.headers.get("location"), url).href;
      continue;
    }
    halaman = r;
    break;
  }
  if (!halaman || halaman.status === 0) {
    console.log(`Website tidak bisa dihubungi: ${halaman?.error || "terlalu banyak pengalihan"}`);
    process.exit(1);
  }
  const akhir = new URL(url);
  const H = halaman.headers;

  // Patokan halaman fallback.
  const acak = crypto.randomBytes(6).toString("hex");
  const rf = await minta(`${akhir.origin}/cek-${acak}.txt`);
  fallback = { status: rf.status, sidik: sidik(rf.body), panjang: rf.body.length };
  if (rf.status === 200) catat("INFO", "INFO", "Hosting menjawab alamat yang tidak ada dengan status 200 (halaman fallback). Hasil file terbuka sudah memperhitungkan ini.");

  // 2. HTTPS dan pengalihan.
  await cekTls();
  if (akhir.protocol === "https:") {
    const rh = await minta(`http://${akhir.host}/`);
    const loc = rh.headers.get("location") || "";
    if ([301, 308].includes(rh.status) && loc.startsWith("https://")) catat("HDR-01", "LULUS", `http:// dialihkan permanen ke https (${rh.status})`);
    else if ([302, 307].includes(rh.status) && loc.startsWith("https://")) catat("HDR-01", "PERLU DICEK", `http:// dialihkan ke https tapi sementara (${rh.status}). Ubah ke 301 atau 308.`);
    else if (rh.status === 0) catat("HDR-01", "INFO", "Port http tidak menjawab", rh.error);
    else catat("HDR-01", "TEMUAN", `http:// tidak dialihkan ke https (status ${rh.status})`);
  } else {
    catat("HDR-01", "TEMUAN", "Website berakhir di http://, bukan https://", rantai.join(" -> "));
  }

  // 3. Header pengaman.
  const hsts = H.get("strict-transport-security");
  const maxAge = Number((hsts || "").match(/max-age=(\d+)/i)?.[1] || 0);
  if (!hsts) catat("HDR-02", "TEMUAN", "Header Strict-Transport-Security belum ada");
  else if (maxAge < 31536000) catat("HDR-02", "TEMUAN", `HSTS max-age ${maxAge} detik, kurang dari 31536000`, hsts);
  else catat("HDR-02", "LULUS", "HSTS aktif", hsts);

  (H.get("x-content-type-options") || "").toLowerCase() === "nosniff"
    ? catat("HDR-03", "LULUS", "X-Content-Type-Options nosniff")
    : catat("HDR-03", "TEMUAN", "X-Content-Type-Options nosniff belum ada");

  const csp = H.get("content-security-policy") || "";
  const cspRo = H.get("content-security-policy-report-only") || "";
  const xfo = (H.get("x-frame-options") || "").toUpperCase();
  if (["DENY", "SAMEORIGIN"].includes(xfo) || /frame-ancestors/i.test(csp)) catat("HDR-04", "LULUS", "Perlindungan dari ditempel di situs lain ada");
  else catat("HDR-04", "TEMUAN", "X-Frame-Options atau CSP frame-ancestors belum ada");

  const rp = (H.get("referrer-policy") || "").toLowerCase();
  ["strict-origin-when-cross-origin", "same-origin", "no-referrer", "strict-origin"].some((v) => rp.includes(v))
    ? catat("HDR-05", "LULUS", `Referrer-Policy ${rp}`)
    : catat("HDR-05", "TEMUAN", rp ? `Referrer-Policy terlalu longgar: ${rp}` : "Referrer-Policy belum ada");

  H.get("permissions-policy")
    ? catat("HDR-06", "LULUS", "Permissions-Policy ada", H.get("permissions-policy"))
    : catat("HDR-06", "TEMUAN", "Permissions-Policy belum ada");

  if (csp) {
    catat("HDR-07", "LULUS", "CSP penuh aktif", potong(csp, 160));
    if (/script-src[^;]*'unsafe-inline'/i.test(csp)) catat("HDR-07", "PERLU DICEK", "CSP mengizinkan 'unsafe-inline' di script-src. Catat sebagai risiko yang diterima atau pindahkan skrip inline.");
  } else if (cspRo) catat("HDR-07", "TEMUAN", "CSP masih mode percobaan (Report-Only)", potong(cspRo, 160));
  else catat("HDR-07", "TEMUAN", "CSP belum ada");

  const acao = H.get("access-control-allow-origin");
  if (acao === "*" && /true/i.test(H.get("access-control-allow-credentials") || "")) catat("HDR-09", "TEMUAN", "CORS menerima semua domain bersama credentials");
  else if (acao === "*") catat("HDR-09", "INFO", "CORS menerima semua domain di halaman utama. Pastikan API dengan login tidak begitu.");

  const cookies = typeof H.getSetCookie === "function" ? H.getSetCookie() : [];
  for (const c of cookies) {
    const nama = c.split("=")[0];
    const kurang = [];
    if (!/;\s*secure/i.test(c)) kurang.push("Secure");
    if (!/;\s*httponly/i.test(c)) kurang.push("HttpOnly");
    if (!/;\s*samesite=(lax|strict)/i.test(c)) kurang.push("SameSite=Lax atau Strict");
    if (kurang.length) catat("HDR-08", "PERLU DICEK", `Cookie ${nama} tanpa ${kurang.join(", ")}. Wajib diperbaiki kalau ini cookie sesi.`);
  }

  // 4. Versi software.
  for (const h of ["server", "x-powered-by", "x-aspnet-version", "x-generator"]) {
    const v = H.get(h);
    if (!v) continue;
    if (h !== "server" || /\d/.test(v)) catat("PUB-07", "TEMUAN", `Header ${h} menampilkan software atau versi`, `${h}: ${v}`);
  }

  // 5. File yang harus tertutup.
  const dasar = [
    "/.env", "/.env.local", "/.env.production", "/.git/HEAD", "/.git/config", "/.htaccess", "/.user.ini", "/php.ini", "/.DS_Store",
    "/README.md", "/CLAUDE.md", "/BLUEPRINT.md", "/KEAMANAN.md", "/AGENTS.md", "/SECURITY.md",
    "/package.json", "/composer.json", "/config.json", "/docker-compose.yml",
    "/backup.zip", "/site.zip", "/backup.sql", "/database.sql", "/index.html.bak", "/index.php.bak", "/wp-config.php.bak",
    `/${akhir.hostname}.zip`, `/${akhir.hostname.split(".")[0]}.zip`,
  ];
  for (const p of [...dasar, ...pathTambahan]) {
    const r = await minta(akhir.origin + p);
    if ([401, 403, 404, 410].includes(r.status)) continue;
    if (r.status === 0) { catat("PUB-01", "PERLU DICEK", `${p} tidak menjawab`, r.error); continue; }
    if ([301, 302, 303, 307, 308].includes(r.status)) {
      catat("PUB-01", "PERLU DICEK", `${p} dialihkan (${r.status}). Buka manual untuk memastikan.`, r.headers.get("location") || "");
      continue;
    }
    if (r.status !== 200) { catat("PUB-01", "PERLU DICEK", `${p} menjawab status ${r.status}`); continue; }
    if (samaDenganFallback(r)) continue;
    const kuat =
      (p === "/.git/HEAD" && /^ref:|^[0-9a-f]{40}/.test(r.body)) ||
      (p.startsWith("/.env") && /^[A-Z0-9_]+\s*=/m.test(r.body)) ||
      (p === "/.git/config" && /\[core\]/.test(r.body)) ||
      !isHtml(r);
    if (kuat) {
      const rahasia = pindai(r.body).filter((x) => x.status === "rahasia");
      catat("PUB-01", p === "/SECURITY.md" && !rahasia.length ? "PERLU DICEK" : "TEMUAN",
        `${p} bisa dibuka dari internet (${r.body.length} byte)${rahasia.length ? `, berisi ${rahasia.length} rahasia` : ""}`,
        rahasia.map((x) => `${x.nama}: ${samarkan(x.nilai)}`).join("; "));
    } else {
      catat("PUB-01", "PERLU DICEK", `${p} menjawab halaman HTML berstatus 200 yang berbeda dari halaman fallback. Buka manual.`);
    }
  }
  if (!hasil.some((x) => x.kode === "PUB-01" && x.label !== "INFO")) catat("PUB-01", "LULUS", `${dasar.length + pathTambahan.length} alamat file sensitif tertutup`);

  // 6. Daftar isi folder.
  let adaListing = false;
  for (const d of ["/js/", "/css/", "/assets/", "/images/", "/img/", "/uploads/", "/files/", "/wp-content/uploads/"]) {
    const r = await minta(akhir.origin + d);
    if (r.status === 200 && /<title>\s*Index of|Directory listing for|<h1>Index of/i.test(r.body)) {
      catat("PUB-03", "TEMUAN", `Daftar isi folder ${d} terbuka`);
      adaListing = true;
    }
  }
  if (!adaListing) catat("PUB-03", "LULUS", "Tidak ada daftar isi folder yang terbuka di folder umum");

  // 7. Isi halaman utama dan aset dari domain sendiri.
  const html = halaman.body;
  const komentar = [...html.matchAll(/<!--(?!\[if|<!\[endif)([\s\S]*?)-->/g)].map((m) => m[1]).filter((k) => k.trim());
  if (komentar.length) catat("PUB-04", "TEMUAN", `Ada ${komentar.length} komentar HTML di halaman utama`, komentar.slice(0, 3).map((k) => `"${potong(k, 70)}"`).join(" | "));
  else catat("PUB-04", "LULUS", "Tidak ada komentar HTML di halaman utama");
  const gen = html.match(/<meta[^>]+name=["']generator["'][^>]*>/i);
  if (gen) catat("PUB-04", "TEMUAN", "Ada meta generator", potong(gen[0], 120));

  const aset = new Set();
  const domainLuar = new Set();
  const skripLuarTanpaIntegrity = [];
  const campuran = [];
  for (const m of html.matchAll(/<(script|link|img|iframe|source|video|audio|form)\b[^>]*>/gi)) {
    const tag = m[0];
    const nilai = tag.match(/\b(?:src|href|action)\s*=\s*["']([^"']+)["']/i)?.[1];
    if (!nilai || nilai.startsWith("data:") || nilai.startsWith("#") || nilai.startsWith("mailto:")) continue;
    let u;
    try { u = new URL(nilai, akhir.href); } catch { continue; }
    if (akhir.protocol === "https:" && u.protocol === "http:" && !/^<a\b/i.test(tag)) campuran.push(u.href);
    if (u.origin === akhir.origin) {
      if (/\.(m?js|css)(\?|$)/i.test(u.pathname + u.search) || /^<script/i.test(tag)) aset.add(u.href);
    } else {
      domainLuar.add(u.origin);
      if (/^<script/i.test(tag) && !/\bintegrity\s*=/i.test(tag)) skripLuarTanpaIntegrity.push(u.href);
    }
  }
  if (campuran.length) catat("HDR-10", "TEMUAN", `Ada ${campuran.length} sumber http:// di halaman https`, campuran.slice(0, 3).join(" | "));
  if (domainLuar.size) catat("HDR-07", "INFO", "Domain luar yang dimuat halaman utama (bahan CSP)", [...domainLuar].join(" "));
  if (skripLuarTanpaIntegrity.length) catat("DEP-03", "PERLU DICEK", `${skripLuarTanpaIntegrity.length} skrip dari domain lain tanpa atribut integrity`, skripLuarTanpaIntegrity.slice(0, 5).join(" | "));

  let semuaTeks = html;
  const daftarAset = [...aset].slice(0, 30);
  for (const a of daftarAset) {
    const r = await minta(a);
    if (r.status !== 200) continue;
    semuaTeks += "\n" + r.body;
    const sm = r.body.match(/[#@]\s*sourceMappingURL\s*=\s*(\S+?)(?:\s*\*\/)?\s*$/m);
    const kandidat = sm && !sm[1].startsWith("data:") ? new URL(sm[1], a).href : a.split("?")[0] + ".map";
    const rm = await minta(kandidat);
    if (rm.status === 200 && /"mappings"\s*:/.test(rm.body)) catat("PUB-05", "TEMUAN", "Source map bisa diunduh", kandidat);
    else if (sm && !sm[1].startsWith("data:")) catat("PUB-05", "PERLU DICEK", "File menyebut sourceMappingURL tapi file map tidak terbuka. Hapus barisnya agar bersih.", a);
    else if (sm) catat("PUB-05", "TEMUAN", "Source map tertanam langsung di file (data:)", a);
  }
  if (!hasil.some((x) => x.kode === "PUB-05")) catat("PUB-05", "LULUS", `Tidak ada source map terbuka dari ${daftarAset.length} file JS dan CSS`);

  // 8. Rahasia di kode.
  const temuanRahasia = pindai(semuaTeks);
  const rahasia = temuanRahasia.filter((x) => x.status === "rahasia");
  const ragu = temuanRahasia.filter((x) => x.status === "perlu-dicek");
  for (const x of rahasia) catat("RHS-01", "TEMUAN", `${x.nama} tampil di kode yang dikirim ke browser`, samarkan(x.nilai));
  for (const x of ragu) catat("RHS-01", "PERLU DICEK", x.nama, samarkan(x.nilai));
  if (!rahasia.length && !ragu.length) catat("RHS-01", "LULUS", "Tidak terlihat rahasia di halaman utama dan file JS dari domain sendiri");

  const emailSemua = new Set();
  const emailContoh = new Set();
  for (const m of semuaTeks.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)) {
    const e = m[0];
    if (/\.(png|jpe?g|gif|webp|svg|css|js)$/i.test(e) || /example|sentry|w3\.org/i.test(e)) continue;
    if (/placeholder\s*[:=]\s*["'`]?$/i.test(semuaTeks.slice(Math.max(0, m.index - 30), m.index))) emailContoh.add(e);
    else emailSemua.add(e);
  }
  const email = [...emailSemua].filter((e) => !emailContoh.has(e));
  if (email.length) catat("PUB-04", "PERLU DICEK", "Alamat email di kode. Pastikan memang untuk publik.", email.slice(0, 8).join(" "));
  const internal = [...new Set(semuaTeks.match(/https?:\/\/(?:localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|[a-z0-9-]+\.(?:local|internal|lan))(?::\d+)?[^\s"'<>)]*/gi) || [])];
  if (internal.length) catat("PUB-04", "TEMUAN", "Alamat internal atau lokal ikut di kode", internal.slice(0, 5).join(" "));

  // 9. robots.txt dan security.txt.
  const rr = await minta(akhir.origin + "/robots.txt");
  if (rr.status === 200 && !samaDenganFallback(rr) && !isHtml(rr)) {
    const baris = rr.body.split(/\r?\n/).filter((b) => /^\s*disallow\s*:/i.test(b)).map((b) => b.trim());
    const sensitif = baris.filter((b) => /admin|login|panel|staging|dev|private|internal|backup|secret|dashboard|wp-admin/i.test(b));
    if (sensitif.length) catat("PUB-06", "PERLU DICEK", "robots.txt menyebut alamat yang terdengar internal", sensitif.slice(0, 5).join(" | "));
    else catat("PUB-06", "LULUS", "robots.txt tidak menyebut alamat internal");
  }
  const rs = await minta(akhir.origin + "/.well-known/security.txt");
  if (rs.status === 200 && /contact\s*:/i.test(rs.body)) catat("HDR-11", "LULUS", "security.txt ada");
  else catat("HDR-11", "PERLU DICEK", "security.txt belum ada. Jadi temuan Rendah untuk profil Aplikasi, CMS, dan Backend jadi. Untuk profil lain, abaikan.");

  // 10. Khusus WordPress.
  if (/wp-content|wp-includes/i.test(html)) {
    catat("INFO", "INFO", "Terdeteksi WordPress. Jalankan juga butir CMS di modul 01, 04, dan 06.");
    const ru = await minta(akhir.origin + "/wp-json/wp/v2/users");
    if (ru.status === 200 && /"slug"\s*:/.test(ru.body)) catat("PUB-11", "TEMUAN", "Daftar pengguna WordPress terbuka di /wp-json/wp/v2/users");
    const ra = await minta(akhir.origin + "/?author=1");
    if ([301, 302].includes(ra.status) && /\/author\//.test(ra.headers.get("location") || "")) catat("PUB-11", "TEMUAN", "Nama login penulis terbuka lewat /?author=1", ra.headers.get("location"));
    const rx = await minta(akhir.origin + "/xmlrpc.php");
    if (rx.status === 405 || /XML-RPC server accepts POST/i.test(rx.body)) catat("PUB-12", "TEMUAN", "/xmlrpc.php aktif");
    const rme = await minta(akhir.origin + "/readme.html");
    if (rme.status === 200 && /wordpress/i.test(rme.body)) catat("PUB-13", "TEMUAN", "/readme.html WordPress terbuka");
    const rd = await minta(akhir.origin + "/wp-content/debug.log");
    if (rd.status === 200 && !isHtml(rd)) catat("PUB-13", "TEMUAN", "/wp-content/debug.log terbuka");
  }

  // Keluaran.
  const urut = { TEMUAN: 0, "PERLU DICEK": 1, LULUS: 2, INFO: 3 };
  hasil.sort((a, b) => urut[a.label] - urut[b.label] || a.kode.localeCompare(b.kode));
  if (modeJson) {
    console.log(JSON.stringify({ alamat: akhir.href, tanggal: new Date().toISOString(), permintaan: jumlahPermintaan, hasil }, null, 2));
    return;
  }
  console.log(`Cek dari luar: ${akhir.href}`);
  console.log(`Pengalihan: ${rantai.join(" -> ")}`);
  console.log("");
  for (const label of ["TEMUAN", "PERLU DICEK", "LULUS", "INFO"]) {
    const grup = hasil.filter((x) => x.label === label);
    if (!grup.length) continue;
    console.log(`== ${label} (${grup.length})`);
    for (const x of grup) {
      console.log(`  [${x.kode}] ${x.pesan}`);
      if (x.bukti) console.log(`           bukti: ${x.bukti}`);
    }
    console.log("");
  }
  console.log(`Selesai. ${jumlahPermintaan} permintaan. Label TEMUAN dari skrip wajib dicek ulang manual sebelum masuk laporan.`);
  console.log("Skrip ini hanya memeriksa halaman utama dan alamat umum. Halaman lain, kode server, dan akun diperiksa lewat modul.");
}

main().catch((e) => {
  console.error("Skrip berhenti karena error:", e.message);
  process.exit(1);
});
