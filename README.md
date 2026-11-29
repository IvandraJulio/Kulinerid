# KulinerID

**Direktori Kuliner Indonesia berbasis Progressive Web App (PWA)** — bantu kamu menemukan tempat makan, kafe untuk nugas, dan kuliner legendaris dengan cepat.

Dirancang *mobile-first* dengan tampilan Dark Mode beraksen Electric Yellow (`#EFE819`), mendukung eksplorasi multi-kota (**Semarang**, **Bandung**, dan **Jakarta**), simpan favorit yang tetap bisa dibuka saat **offline**, serta panel moderasi Admin.

---

## Fitur Utama

- **Jelajah Kuliner (`/`)** — Pencarian cepat, *city switcher*, filter dinamis (area, kategori, rentang harga), koleksi *Kurasi Pilihan*, dan badge status **Buka/Tutup otomatis** berbasis waktu WIB (`UTC+7`) termasuk jam buka lewat tengah malam.
- **Detail Tempat (`/tempat/[slug]`)** — Foto hero, jam operasional WIB, daftar *Menu Andalan*, fasilitas (Wi-Fi Kencang, Banyak Colokan, Ber-AC, Parkir Luas), alamat lengkap, tombol bagikan, bookmark, serta CTA langsung ke Google Maps.
- **Acak / Randomizer (`/acak`)** — Rekomendasi tempat makan acak berdasarkan kota, area, dan batas budget (`< 25rb`, `25rb - 50rb`, `Bebas`).
- **Favorit Offline (`/favorit`)** — Simpan tempat incaran lintas perangkat yang disinkronkan ke database sekaligus di-cache secara lokal agar tetap dapat diakses saat koneksi internet terputus.
- **Usulkan Tempat (`/usulkan`)** — Formulir kontribusi publik untuk mengusulkan kuliner baru ke antrean moderasi.
- **Autentikasi & Profil (`/profil`)** — Registrasi & login dengan `bcryptjs` + JWT (`httpOnly` cookie), statistik pribadi, pengaturan kota default, dan akses cepat Dashboard Admin.
- **Dashboard Admin (`/admin`)** — Rute terproteksi role `admin` untuk ringkasan metrik, CRUD data tempat makan, serta moderasi (*Setujui / Tolak*) usulan pengguna.
- **PWA & Dukungan Offline** — Dilengkapi `manifest.json`, ikon aplikasi (`192px`, `512px`, `maskable`), Service Worker (`public/sw.js`) untuk caching aset/halaman + fallback `offline.html`, serta tombol **Install App** otomatis di header.

---

## Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router, JavaScript murni) |
| **Styling** | Vanilla CSS + CSS Modules & CSS Custom Properties |
| **Database** | Neon Serverless PostgreSQL (`@neondatabase/serverless`) |
| **Autentikasi** | `bcryptjs` + `jose` (JWT `httpOnly` Cookie) |
| **Ikon & Font** | `lucide-react` & `Plus Jakarta Sans` |
| **PWA** | Web App Manifest + Custom Service Worker (`public/sw.js`) |
| **Deployment** | Vercel |

---

## Struktur Proyek

```text
kulinerid/
├── public/
│   ├── icons/              # Ikon PWA (192x192, 512x512, maskable, apple-touch)
│   ├── manifest.json       # Konfigurasi Web App Manifest
│   ├── offline.html        # Halaman fallback saat offline
│   └── sw.js               # Service Worker caching & offline fallback
├── src/
│   ├── app/                # Halaman App Router & API Route Handlers
│   ├── components/         # Komponen UI (layout, places, favorites, randomizer, submissions, profile, admin, modals, pwa)
│   ├── context/            # State global (CityContext, AuthContext, FavoritesContext)
│   ├── hooks/              # Custom hooks
│   ├── lib/                # Koneksi DB, helper Auth JWT, helper waktu WIB, & validasi
│   └── styles/             # Design tokens (variables.css) & base styles (globals.css)
├── next.config.mjs
└── package.json
```

---

## Menjalankan Secara Lokal

### 1. Clone & Instal Dependensi
```bash
git clone https://github.com/IvandraJulio/Kulinerid.git
cd Kulinerid
npm install
```

### 2. Konfigurasi Environment Variables
Buat file `.env.local` di root proyek:
```env
DATABASE_URL="postgresql://user:password@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="isi-dengan-string-acak-minimal-32-karakter"
```

### 3. Jalankan Server
```bash
# Mode development
npm run dev

# Atau mode production (disarankan untuk uji PWA & Service Worker)
npm run build
npm run start
```
Buka http://localhost:3000 di browser.

---

## Deploy ke Vercel

1. Import repository ini di [Vercel](https://vercel.com/new).
2. Tambahkan Environment Variables `DATABASE_URL` dan `JWT_SECRET` pada pengaturan proyek Vercel.
3. Klik **Deploy** — Next.js dan PWA (HTTPS otomatis) siap digunakan.
