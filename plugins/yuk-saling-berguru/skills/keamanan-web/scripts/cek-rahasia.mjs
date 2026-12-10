#!/usr/bin/env node
// Cari rahasia di folder proyek dan di seluruh riwayat git. Hanya membaca, tidak mengubah file apa pun.
// Pakai:   node cek-rahasia.mjs <folder-proyek> [--json]
// Butuh Node.js 18 atau lebih baru. Riwayat git hanya diperiksa kalau perintah git tersedia.

import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import readline from "node:readline";
import { pindai, samarkan } from "./pola-rahasia.mjs";

const args = process.argv.slice(2);
const modeJson = args.includes("--json");
const folder = path.resolve(args.find((a) => !a.startsWith("--")) || ".");
if (!fs.existsSync(folder) || !fs.statSync(folder).isDirectory()) {
  console.log("Pakai: node cek-rahasia.mjs <folder-proyek> [--json]");
  process.exit(1);
}

const LEWATI = new Set(["node_modules", ".git", "vendor", ".venv", "venv", "__pycache__", ".next", ".nuxt", ".svelte-kit", ".turbo", ".cache", "coverage"]);
const BATAS_UKURAN = 2 * 1024 * 1024;
const hasil = [];
const catat = (kode, label, pesan, bukti = "") => hasil.push({ kode, label, pesan, bukti });

function git(...a) {
  const r = spawnSync("git", ["-C", folder, ...a], { encoding: "utf8" });
  return r.status === 0 ? r.stdout : null;
}
const adaGit = git("rev-parse", "--is-inside-work-tree")?.trim() === "true";

// 1. File di folder proyek.
const fileEnv = [];
let jumlahFile = 0;
function jelajah(dir) {
  let isi;
  try { isi = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of isi) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!LEWATI.has(e.name)) jelajah(p); continue; }
    if (!e.isFile()) continue;
    const rel = path.relative(folder, p);
    if (/^\.env(\.|$)/.test(e.name) && !/\.(example|sample|template)$/.test(e.name)) fileEnv.push(rel);
    let st;
    try { st = fs.statSync(p); } catch { continue; }
    if (st.size > BATAS_UKURAN) continue;
    const buf = fs.readFileSync(p);
    if (buf.subarray(0, 8000).includes(0)) continue;
    jumlahFile++;
    const teks = buf.toString("utf8");
    for (const x of pindai(teks)) {
      if (x.status === "publik") continue;
      const baris = teks.slice(0, teks.indexOf(x.nilai)).split("\n").length;
      const diEnv = /^\.env/.test(e.name);
      catat("RHS-02", x.status === "rahasia" && !diEnv ? "TEMUAN" : "PERLU DICEK", `${x.nama} di ${rel}:${baris}`, samarkan(x.nilai));
    }
    if (/^\.env/.test(e.name)) {
      for (const m of teks.matchAll(/^\s*((?:NEXT_PUBLIC|VITE|PUBLIC|REACT_APP|NUXT_PUBLIC|EXPO_PUBLIC)_[A-Z0-9_]*(?:SECRET|PRIVATE|PASSWORD|SERVICE_ROLE|TOKEN)[A-Z0-9_]*)\s*=/gm)) {
        catat("RHS-04", "TEMUAN", `Variabel ${m[1]} di ${rel} ikut terkirim ke browser tapi namanya menunjukkan rahasia`);
      }
    }
  }
}
jelajah(folder);

// 2. File .env dan git.
if (adaGit) {
  for (const f of fileEnv) {
    const dilacak = spawnSync("git", ["-C", folder, "ls-files", "--error-unmatch", f]).status === 0;
    const diabaikan = spawnSync("git", ["-C", folder, "check-ignore", "-q", f]).status === 0;
    if (dilacak) catat("RHS-02", "TEMUAN", `${f} dilacak git, jadi ikut ke repositori`);
    else if (!diabaikan) catat("RHS-02", "TEMUAN", `${f} belum tercantum di .gitignore`);
  }
  for (const f of fileEnv) {
    if (!hasil.some((h) => h.pesan.includes(f))) catat("RHS-02", "INFO", `${f} ditemukan, tidak dilacak git, dan tidak berisi pola kunci yang dikenali. Isinya tetap rahasia, jangan ikut diunggah.`);
  }
} else if (fileEnv.length) {
  catat("RHS-02", "INFO", `Folder ini bukan repositori git. Pastikan ${fileEnv.join(", ")} tidak ikut diunggah ke hosting.`);
}

// 3. Riwayat git: baris yang pernah ditambahkan di semua commit.
async function pindaiRiwayat() {
  if (!adaGit) { catat("RHS-02", "INFO", "Riwayat git tidak diperiksa karena folder ini bukan repositori git"); return; }
  const proses = spawn("git", ["-C", folder, "log", "--all", "-p", "--no-color", "-U0", "--no-ext-diff", "--format=@@COMMIT %h %ad", "--date=short"], { stdio: ["ignore", "pipe", "ignore"] });
  const rl = readline.createInterface({ input: proses.stdout, crlfDelay: Infinity });
  let commit = "", file = "";
  const sudah = new Set();
  let jumlahCommit = 0;
  for await (const baris of rl) {
    if (baris.startsWith("@@COMMIT ")) { commit = baris.slice(9); jumlahCommit++; continue; }
    if (baris.startsWith("+++ b/")) { file = baris.slice(6); continue; }
    if (!baris.startsWith("+") || baris.startsWith("+++")) continue;
    for (const x of pindai(baris.slice(1))) {
      if (x.status !== "rahasia") continue;
      if (sudah.has(x.nilai)) continue;
      sudah.add(x.nilai);
      const masihAda = hasil.some((h) => h.bukti === samarkan(x.nilai) && h.kode === "RHS-02" && !h.pesan.startsWith("Riwayat"));
      catat("RHS-02", "TEMUAN", `Riwayat git: ${x.nama} pernah masuk di commit ${commit}, file ${file}${masihAda ? "" : " (sudah tidak ada di file sekarang, tetap wajib rotasi)"}`, samarkan(x.nilai));
    }
  }
  catat("RHS-02", "INFO", `Riwayat git diperiksa: ${jumlahCommit} commit`);
}

await pindaiRiwayat();

const urut = { TEMUAN: 0, "PERLU DICEK": 1, LULUS: 2, INFO: 3 };
if (!hasil.some((x) => x.label === "TEMUAN" || x.label === "PERLU DICEK")) catat("RHS-02", "LULUS", `Tidak ditemukan rahasia di ${jumlahFile} file${adaGit ? " dan riwayat git" : ""}`);
hasil.sort((a, b) => urut[a.label] - urut[b.label]);

if (modeJson) {
  console.log(JSON.stringify({ folder, tanggal: new Date().toISOString(), file: jumlahFile, hasil }, null, 2));
} else {
  console.log(`Cek rahasia: ${folder}`);
  console.log(`${jumlahFile} file teks diperiksa. Folder ${[...LEWATI].join(", ")} dilewati.`);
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
  console.log("Kunci yang dikenali di file .env ditandai PERLU DICEK karena .env memang tempatnya, selama file itu tidak ikut ke git dan hosting.");
  console.log("Setiap rahasia berlabel TEMUAN wajib dirotasi di layanan asalnya. Menghapusnya dari kode tidak cukup.");
}
