# Templat untuk aplikasi Node.js

## Express

Kalau proyek sudah memakai `helmet`, cukup atur konfigurasinya. Kalau belum, menambah `helmet` adalah penambahan library baru, jadi wajib minta persetujuan pengguna (aturan 6). Tanpa `helmet`, pakai middleware kecil di bawahnya.

Dengan helmet:

```js
import helmet from "helmet";

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    reportOnly: true,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      frameAncestors: ["'self'"],
      baseUri: ["'self'"],
      objectSrc: ["'none'"],
    },
  },
  strictTransportSecurity: { maxAge: 31536000, includeSubDomains: false },
  frameguard: { action: "sameorigin" },
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
}));
app.use((req, res, next) => {
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});
```

Tanpa helmet:

```js
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("Strict-Transport-Security", "max-age=31536000");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Content-Security-Policy-Report-Only", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; object-src 'none'");
  next();
});
```

Cookie sesi (HDR-08), contoh untuk `express-session`:

```js
app.set("trust proxy", 1);
app.use(session({
  secret: process.env.SESSION_SECRET,
  name: "__Host-sid",
  resave: false,
  saveUninitialized: false,
  cookie: { secure: true, httpOnly: true, sameSite: "lax", path: "/", maxAge: 1000 * 60 * 60 * 24 },
}));
```

`trust proxy` hanya dipasang kalau aplikasi berjalan di belakang proxy atau hosting yang meneruskan HTTPS (Nginx, Railway, Render, Fly). Tanpa itu, cookie `secure` tidak terkirim.

## Next.js

Di `next.config.js` atau `next.config.mjs`:

```js
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
```

CSP di Next.js butuh nonce untuk skrip inline bawaan framework. Ikuti panduan CSP resmi Next.js untuk versi yang dipakai proyek, dan cek versinya di `package.json` dulu.
