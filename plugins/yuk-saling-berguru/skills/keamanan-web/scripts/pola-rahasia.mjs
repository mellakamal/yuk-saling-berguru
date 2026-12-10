// Pola rahasia yang dipakai bersama oleh cek-luar.mjs dan cek-rahasia.mjs.
// "publik: true" berarti kunci itu memang dirancang tampil di browser, jadi tidak dilaporkan sebagai temuan.

export const POLA = [
  { nama: "Kunci API Anthropic", re: /sk-ant-[A-Za-z0-9_\-]{20,}/g },
  { nama: "Kunci API OpenAI", re: /sk-(?!ant-)(?:proj-|svcacct-|admin-)?[A-Za-z0-9_\-]{40,}/g },
  { nama: "Kunci API Google", re: /AIza[0-9A-Za-z_\-]{35}/g },
  { nama: "Kunci akses AWS", re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { nama: "Token GitHub", re: /\b(?:ghp|gho|ghs|ghu|ghr)_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{50,}\b/g },
  { nama: "Kunci rahasia Stripe", re: /\b(?:sk|rk)_live_[A-Za-z0-9]{20,}\b/g },
  { nama: "Kunci uji Stripe", re: /\b(?:sk|rk)_test_[A-Za-z0-9]{20,}\b/g },
  { nama: "Token Slack", re: /\bxox[bpasr]-[A-Za-z0-9-]{10,}\b/g },
  { nama: "Token bot Telegram", re: /\b\d{8,10}:[A-Za-z0-9_\-]{35}\b/g },
  { nama: "Kunci privat", re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY-----/g },
  { nama: "Server key Midtrans", re: /\b(?:SB-)?Mid-server-[A-Za-z0-9_\-]{10,}\b/g },
  { nama: "Kunci rahasia Xendit", re: /\bxnd_(?:production|development)_[A-Za-z0-9]{20,}\b/g },
  { nama: "Kunci SendGrid", re: /\bSG\.[A-Za-z0-9_\-]{22}\.[A-Za-z0-9_\-]{43}\b/g },
  { nama: "Kunci publik Stripe", re: /\bpk_(?:live|test)_[A-Za-z0-9]{20,}\b/g, publik: true },
];

// JWT dicek terpisah: anon key Supabase boleh publik, service_role tidak.
export const POLA_JWT = /\beyJ[A-Za-z0-9_\-]{10,}\.eyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}\b/g;

// Penugasan rahasia yang ditulis langsung, misalnya password = "abc12345".
export const POLA_PENUGASAN = /\b(?:password|passwd|pwd|secret|client_secret|api_?key|apikey|access_?token|auth_?token|private_?key)\b["']?\s*[:=]\s*["']([^"'\s]{8,})["']/gi;

const KATA_CONTOH = /^(?:x+|\*+|\.+|changeme|change_me|your[_-]?.*|example.*|contoh.*|placeholder.*|dummy.*|test.*|xxx.*|<.*>|\$\{.*\}|process\.env.*|null|undefined|true|false)$/i;

export function samarkan(s) {
  return `${s.slice(0, 4)}… (${s.length} karakter)`;
}

export function cekJwt(token) {
  try {
    const bagian = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const isi = JSON.parse(Buffer.from(bagian, "base64").toString("utf8"));
    if (isi.role === "service_role") return { nama: "JWT service_role Supabase", rahasia: true };
    if (isi.role === "anon") return { nama: "JWT anon Supabase", rahasia: false };
    return { nama: "JWT", rahasia: null };
  } catch {
    return null;
  }
}

// Mengembalikan daftar { nama, nilai, status } dengan status "rahasia", "publik", atau "perlu-dicek".
export function pindai(teks) {
  const hasil = [];
  const sudah = new Set();
  const tambah = (nama, nilai, status) => {
    const k = nama + nilai;
    if (sudah.has(k)) return;
    sudah.add(k);
    hasil.push({ nama, nilai, status });
  };
  for (const p of POLA) {
    for (const m of teks.matchAll(p.re)) tambah(p.nama, m[0], p.publik ? "publik" : "rahasia");
  }
  for (const m of teks.matchAll(POLA_JWT)) {
    const j = cekJwt(m[0]);
    if (!j) continue;
    tambah(j.nama, m[0], j.rahasia === true ? "rahasia" : j.rahasia === false ? "publik" : "perlu-dicek");
  }
  for (const m of teks.matchAll(POLA_PENUGASAN)) {
    if (KATA_CONTOH.test(m[1])) continue;
    tambah("Nilai rahasia ditulis langsung", m[1], "perlu-dicek");
  }
  return hasil;
}
