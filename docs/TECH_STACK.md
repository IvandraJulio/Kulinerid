# Tech Stack & Arsitektur — KulinerID

## 1. Stack Utama
- **Framework:** Next.js 15+ (App Router) — **JavaScript murni (`.js` / `.jsx`)**
- **Styling:** **Vanilla CSS** (CSS Variables + CSS Modules `*.module.css`) — *Tanpa Tailwind CSS*
- **Database:** Neon (Serverless PostgreSQL)
- **Database Driver:** `@neondatabase/serverless`
- **Autentikasi:** Custom Auth menggunakan `bcryptjs` (hash password) + `jose` (JWT di `httpOnly` Cookie)
- **Ikon:** `lucide-react`
- **Hosting:** Vercel (otomatis HTTPS untuk syarat PWA)

## 2. Struktur Folder Target
```text
kulinerid/
├── .agent/rules/kulinerid.md  # Aturan AI otomatis untuk Antigravity
├── docs/
│   ├── PRD.md
│   ├── TECH_STACK.md
│   ├── TASKS.md               # Daftar prompt bertahap Fase 1 - Fase 6
│   ├── schema.sql             # Skema & seed data untuk Neon SQL Editor
│   └── ui-ref/                # Screenshot desain dari Figma
├── public/
│   ├── manifest.json          # Konfigurasi PWA
│   ├── sw.js                  # Service Worker (Fase 6)
│   └── icons/                 # icon-192x192.png, icon-512x512.png
├── src/
│   ├── app/
│   │   ├── layout.js
│   │   ├── page.js
│   │   ├── tempat/[slug]/page.js
│   │   ├── acak/page.js
│   │   ├── favorit/page.js
│   │   ├── usulkan/page.js
│   │   ├── profil/page.js
│   │   ├── admin/page.js
│   │   └── api/
│   │       ├── auth/{register,login,logout,me}/route.js
│   │       ├── cities/route.js
│   │       ├── places/{route.js,[slug]/route.js,random/route.js}
│   │       ├── favorites/route.js
│   │       └── submissions/{route.js,[id]/route.js}
│   ├── components/
│   │   ├── layout/            # Navbar.jsx, BottomNav.jsx, CitySwitcher.jsx
│   │   ├── places/            # PlaceCard.jsx, FilterChips.jsx, CuratedSection.jsx
│   │   ├── modals/            # GuestAuthModal.jsx, AuthFormModal.jsx
│   │   └── pwa/               # InstallPrompt.jsx, SwRegister.jsx
│   ├── lib/
│   │   ├── db.js              # Koneksi Neon (@neondatabase/serverless)
│   │   ├── auth.js            # Helper JWT & getCurrentUser
│   │   └── time.js            # Helper status Buka/Tutup WIB (UTC+7)
│   └── styles/
│       ├── variables.css      # Design tokens Dark Mode + Electric Yellow
│       └── globals.css        # Base reset & layout utility
└── .env.local                 # Kredensial Neon & JWT (jangan di-commit)
```

## 3. Kontrak API Utama
| Method | Endpoint | Akses | Fungsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cities` | Publik | Ambil daftar kota aktif + daftar areanya |
| `GET` | `/api/places` | Publik | Filter berdasarkan `city`, `area`, `category`, `maxPrice`, `q`, `tag` |
| `GET` | `/api/places/[slug]` | Publik | Detail lengkap 1 tempat makan |
| `GET` | `/api/places/random` | Publik | Ambil 1 tempat acak berdasarkan `city`, `area`, `maxPrice` |
| `POST` | `/api/auth/register` | Publik | Daftar user baru (default role: `user`) |
| `POST` | `/api/auth/login` | Publik | Login & set `httpOnly` cookie JWT |
| `POST` | `/api/auth/logout` | Auth | Hapus cookie sesi |
| `GET` | `/api/auth/me` | Auth | Cek sesi aktif + jumlah favorit & usulan |
| `GET/POST/DELETE` | `/api/favorites` | Auth | Kelola daftar tempat favorit user |
| `POST` | `/api/submissions` | Publik | Kirim usulan tempat makan baru (`pending`) |
| `GET/PATCH` | `/api/submissions` | Admin | Lihat usulan pending & setujui/tolak |
| `POST/PATCH/DELETE` | `/api/places` | Admin | Tambah, ubah, dan hapus data tempat makan |
