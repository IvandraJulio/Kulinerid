# PRD — KulinerID (Direktori Kuliner Nasional PWA)

## 1. Ringkasan Produk
**KulinerID** adalah aplikasi web progresif (PWA) direktori kuliner Indonesia berbasis *mobile-first* yang membantu pengguna menemukan tempat makan, kafe untuk nugas, dan kuliner legendaris secara cepat. Arsitektur dirancang untuk skala nasional, dengan peluncuran tahap awal mencakup **3 kota aktif: Semarang, Bandung, dan Jakarta**.

## 2. Target Pengguna & Hak Akses (Role)
1. **Tamu (Guest — Belum Login)**
   - Dapat menjelajah, mencari, memfilter tempat makan, melihat detail, menggunakan fitur Acak (*Randomizer*), dan mengusulkan tempat baru.
   - **Batasan Favorit:** Jika menekan tab `Favorit` atau ikon *bookmark* (hati) pada kartu tempat makan, sistem langsung memunculkan **Pop-up Modal Login/Daftar** ("Simpan Kuliner Favoritmu").
2. **Pengguna Terdaftar (`user`)**
   - Semua akses Tamu + menyimpan/menghapus daftar Favorit yang tersinkronisasi ke database Neon (serta *cached* di perangkat agar bisa dibuka saat *offline*).
   - Melihat statistik pribadi (jumlah favorit & usulan tempat) dan mengatur kota *default* di halaman Profil.
3. **Administrator (`admin`)**
   - Semua akses User + badge `Admin` dan akses ke **Panel Admin (`/admin`)** melalui halaman Profil.
   - Mengelola data tempat makan (Tambah, Edit, Hapus) serta menyetujui (*Approve*) atau menolak (*Reject*) usulan tempat dari pengguna.

## 3. Struktur Navigasi & Halaman
- **Mobile (<= 768px):** Floating Bottom Navigation Bar berbentuk pill gelap (`#1E1E1E`) dengan 5 tab: `Jelajah` (`/`), `Acak` (`/acak`), `Favorit` (`/favorit`), `Usulkan` (`/usulkan`), `Profil` (`/profil`). Tab aktif disorot dengan tombol lingkaran/pill kuning (`#EFE819`) dan ikon gelap.
- **Desktop (> 768px):** Sticky Top Navigation Bar gelap dengan logo `KulinerID`, *city switcher*, menu navigasi utama, dan tombol Profil/Login.

### Rincian Fitur per Halaman
1. **Jelajah (`/`)**
   - **Header & Sapaan:** Logo `KulinerID` (dengan aksen kuning pada `ID`), **City Switcher** dropdown pill (`Semarang`, `Bandung`, `Jakarta` + label non-aktif *"Kota lainnya segera hadir di seluruh Indonesia"*), tombol *Install PWA*, sapaan singkat + judul hero (*"Mau makan apa hari ini di [Kota]?"*).
   - **Search & Filter:** Kolom pencarian gelap berbentuk pill + tombol filter bulat warna kuning (`#EFE819`); *filter chips* dinamis menyesuaikan kota aktif (Area, Kategori, Rentang Harga).
   - **Kurasi Pilihan:** Kartu koleksi horizontal dengan warna pastel kontras (`#D7EFE0` mint dan `#F3F4B8` kuning lembut, teks gelap `#121212`) seperti *"Spot Nugas Wi-Fi Kencang"*, *"Kuliner Tengah Malam"*, dan *"Legendaris Lokal"*.
   - **Feed Tempat Makan:** Grid responsif (1 kolom mobile, 3-4 kolom desktop) berisi foto rasio 16:9, badge status otomatis **Buka/Tutup** (WIB), tombol *bookmark*, nama tempat, area & kategori, serta kisaran harga.
2. **Detail Tempat (`/tempat/[slug]`)**
   - Foto hero dengan tombol melayang (Kembali, Bagikan, Bookmark).
   - Status buka/tutup otomatis + jam operasional, deskripsi singkat, **Menu Andalan** (2-3 item unggulan dengan harga), grid **Fasilitas** (Wi-Fi Kencang, Banyak Colokan, Ber-AC, Parkir Luas), alamat lengkap, dan *sticky bottom bar* berisi tombol CTA kuning **Buka di Google Maps**.
3. **Acak / Randomizer (`/acak`)**
   - Filter cepat: Kota, Area (menyesuaikan kota), dan Budget Maksimal (`< 25rb`, `25rb - 50rb`, `Bebas`).
   - Menampilkan 1 kartu rekomendasi secara acak dengan animasi ringan, tombol kuning **"Acak Lagi"**, tautan **"Lihat Detail"**, dan **"Buka di Maps"**.
4. **Favorit (`/favorit`)**
   - Untuk Tamu: Menampilkan *empty state* dengan Pop-up Modal ajakan Login/Daftar.
   - Untuk User/Admin: Filter tab per kota (`Semua`, `Semarang`, `Bandung`, `Jakarta`), daftar tempat tersimpan, indikator *"Tersimpan di perangkat • Bisa dibuka offline"*, dan aksi hapus cepat.
5. **Usulkan Tempat (`/usulkan`)**
   - Form: Nama Tempat, Kota, Area/Kecamatan, Kategori, Kisaran Harga, Link Google Maps, Menu Andalan, dan catatan opsional. Data masuk ke tabel `submissions` berstatus `pending`.
6. **Profil & Auth (`/profil`)**
   - **Status Tamu:** Kartu sambutan + form/tab **Masuk** dan **Daftar Akun Baru** (Nama, Email, Password).
   - **Status User:** Info akun, statistik favorit & usulan, pilihan Kota Default, dan tombol Keluar.
   - **Status Admin:** Info akun dengan badge Admin kuning + kartu pintasan **"Buka Dashboard Admin ->"**.
7. **Dashboard Admin (`/admin`) — Protected Route**
   - Ringkasan metrik: Total Tempat, Usulan Pending, Kota Aktif.
   - Tombol **"+ Tambah Tempat Baru"** (modal/halaman form CRUD).
   - Tab **"Usulan Pending"** (tombol Setujui & Tolak) dan Tab **"Kelola Daftar Tempat"** (cari, edit, hapus).

## 4. Sistem Desain (Dark Mode + Electric Yellow — Sesuai Referensi Figma)
- **Theme:** Dark Mode modern, kontras tinggi, sudut membulat (`20px` untuk kartu, `9999px` untuk tombol/pill/navigasi bawah).
- **Font:** `Plus Jakarta Sans` (Google Fonts).
- **Warna Utama (tersimpan di `src/styles/variables.css`):**
  - Background utama: `#121212`
  - Permukaan kartu / input / floating nav: `#1E1E1E` (border `#2E2E2E`)
  - Aksen utama (tombol CTA, ikon aktif, badge highlight): `#EFE819` dengan teks gelap `#121212`
  - Kartu Kurasi Pilihan: variasi pastel `#D7EFE0` (mint) dan `#F3F4B8` (kuning lembut) dengan teks `#121212`
  - Teks utama: `#FFFFFF`, teks sekunder: `#9CA3AF`
  - Status Buka: `#22C55E`, Status Tutup: `#EF4444`

## 5. Kebutuhan PWA
- Dapat diinstal ke *Home Screen* (`manifest.json` + ikon 192px & 512px + tombol/banner install).
- *Service Worker* (`sw.js`) untuk *caching* aset statis dan menyimpan salinan JSON daftar favorit di `localStorage`/Cache API agar tetap bisa dibaca saat koneksi terputus.

## 6. Fase Pengerjaan
- **Fase 1:** Fondasi (`src/lib/db.js`, `src/lib/time.js`, `globals.css`) & Layout Navigasi (Mobile Floating Bottom Nav + Desktop Top Nav + City Switcher).
- **Fase 2:** Halaman Jelajah (`/`) + API `/api/cities` & `/api/places`, serta Halaman Detail (`/tempat/[slug]`).
- **Fase 3:** Sistem Autentikasi (`register`, `login`, `logout`, `me`), Halaman Profil (`/profil`), dan Pop-up Modal Guest untuk Favorit.
- **Fase 4:** Fitur Favorit (`/favorit` + *offline cache*), Randomizer (`/acak`), dan Usulkan Tempat (`/usulkan`).
- **Fase 5:** Dashboard Admin (`/admin`) dengan proteksi server role `admin`, CRUD tempat, dan moderasi usulan.
- **Fase 6:** Konfigurasi PWA (`sw.js`, *install prompt*, ikon) & polish responsif.
