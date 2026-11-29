# Panduan Prompt Bertahap di Antigravity (Fase 1 - Fase 6)

Tips: Kerjakan 1 fase per chat Agent baru. Setiap satu fase selesai dan berjalan tanpa error (`npm run dev`), lakukan `git add . && git commit -m "feat: fase X"` sebelum lanjut ke fase berikutnya.

---

## Fase 1 — Fondasi DB, Helper WIB, & Layout Navigasi
Copy-paste prompt ini ke Agent Antigravity (lampirkan screenshot halaman Jelajah dari `docs/ui-ref/`):

```text
Baca @docs/PRD.md, @docs/TECH_STACK.md, dan @docs/schema.sql.
Gunakan @src/styles/variables.css dan screenshot UI di @docs/ui-ref/ sebagai acuan tema Dark Mode + aksen kuning (#EFE819).

Kerjakan Fase 1 saja:
1. Buat koneksi database Neon di src/lib/db.js dan helper status buka/tutup zona WIB di src/lib/time.js (mendukung jam buka melewati tengah malam).
2. Lengkapi src/styles/globals.css dengan gaya dasar yang bersih untuk Dark Mode.
3. Buat Context/State global sederhana untuk kota aktif (default 'semarang', tersimpan di localStorage) beserta komponen CitySwitcher (Semarang, Bandung, Jakarta + label kota lain segera hadir).
4. Buat layout navigasi responsif di src/app/layout.js: Floating Bottom Navigation Bar (5 tab: Jelajah, Acak, Favorit, Usulkan, Profil) untuk mobile, dan Sticky Top Navigation Bar untuk desktop.

Patuhi semua aturan di .agent/rules/kulinerid.md (pure JavaScript, Vanilla CSS Modules, Clean Code).
```

---

## Fase 2 — Halaman Jelajah (`/`) & Detail Tempat (`/tempat/[slug]`)
```text
Kerjakan Fase 2 sesuai @docs/PRD.md dan @docs/TECH_STACK.md:
1. Buat API routes: GET /api/cities, GET /api/places (dukung filter city, area, category, maxPrice, q, tag), dan GET /api/places/[slug].
2. Bangun halaman Jelajah (src/app/page.js) persis seperti referensi Figma Dark Mode: header sapaan, search bar + tombol filter kuning, horizontal area/category filter chips dinamis sesuai kota aktif, kartu Kurasi Pilihan bernuansa pastel (#D7EFE0 & #F3F4B8), dan feed kartu tempat kuliner dengan badge status Buka/Tutup otomatis serta tombol bookmark.
3. Bangun halaman Detail Tempat (src/app/tempat/[slug]/page.js): foto hero, tombol kembali/share/bookmark melayang, status jam operasional WIB, daftar Menu Andalan, grid Fasilitas, alamat, dan sticky bottom CTA "Buka di Google Maps".
```

---

## Fase 3 — Sistem Autentikasi, Profil (`/profil`), & Pop-up Guest Favorit
```text
Kerjakan Fase 3 sesuai @docs/PRD.md dan @docs/TECH_STACK.md:
1. Buat helper autentikasi di src/lib/auth.js (bcryptjs + jose JWT di httpOnly cookie kulinerid_token).
2. Buat API routes: POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, dan GET /api/auth/me (kembalikan profil user tanpa password_hash + jumlah favorit & usulan).
3. Buat komponen modal GuestAuthModal.jsx yang langsung muncul setiap kali Tamu (belum login) menekan ikon bookmark atau membuka tab Favorit.
4. Bangun halaman Profil (src/app/profil/page.js) yang mendukung 3 tampilan status: Tamu (tab Masuk & Daftar), User (statistik, kota default, keluar), dan Admin (badge Admin + tombol menuju /admin).
```

---

## Fase 4 — Favorit Offline (`/favorit`), Randomizer (`/acak`), & Usulkan (`/usulkan`)
```text
Kerjakan Fase 4 sesuai @docs/PRD.md dan @docs/TECH_STACK.md:
1. Buat API routes: GET/POST/DELETE /api/favorites (wajib login), GET /api/places/random, dan POST /api/submissions.
2. Bangun halaman Favorit (src/app/favorit/page.js): jika Tamu tampilkan GuestAuthModal; jika login tampilkan filter kota, daftar favorit, dan simpan salinan ke localStorage (kulinerid_offline_favorites) agar tetap tampil saat offline.
3. Bangun halaman Acak / Randomizer (src/app/acak/page.js) dengan filter Kota, Area, Budget Maksimal, spotlight card hasil acak, tombol kuning "Acak Lagi", dan tombol "Buka di Maps".
4. Bangun halaman Usulkan Tempat (src/app/usulkan/page.js) dengan form validasi bersih yang mengirim data ke /api/submissions.
```

---

## Fase 5 — Dashboard Admin (`/admin`)
```text
Kerjakan Fase 5 sesuai @docs/PRD.md dan @docs/TECH_STACK.md:
1. Tambahkan proteksi server-side (verifikasi user.role === 'admin') pada API admin: POST /api/places, PATCH/DELETE /api/places/[slug], GET /api/submissions, dan PATCH /api/submissions/[id] (approve/reject).
2. Bangun halaman Dashboard Admin (src/app/admin/page.js) yang hanya bisa diakses role admin (redirect atau tampilkan pesan akses ditolak bagi non-admin).
3. Sediakan ringkasan metrik (Total Tempat, Usulan Pending, Kota Aktif), tombol "+ Tambah Tempat Baru" beserta form modal CRUD, tab "Usulan Pending" (Setujui & Tolak), dan tab "Kelola Daftar Tempat" (cari, edit, hapus).
```

---

## Fase 6 — PWA Offline & Polish Akhir
```text
Kerjakan Fase 6 sesuai @docs/PRD.md:
1. Lengkapi public/manifest.json dan buat Service Worker di public/sw.js untuk caching aset statis dan fallback offline yang mulus.
2. Buat komponen SwRegister.jsx (registrasi SW) dan InstallPrompt.jsx (tombol install PWA di header yang muncul saat browser mendukung beforeinstallprompt).
3. Audit seluruh halaman untuk memastikan tidak ada dead code, responsif rapi di mobile 390px dan desktop 1440px, serta build sukses tanpa error lewat npm run build.
```
