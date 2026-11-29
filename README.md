# KulinerID — Starter Vibecoding Kit

Paket starter proyek **KulinerID** (Next.js App Router JavaScript + Vanilla CSS + Neon PostgreSQL + PWA) yang sudah dilengkapi aturan Agent untuk **Antigravity**.

## Cara Pakai Cepat
1. **Ekstrak** folder `kulinerid` ini, lalu buka foldernya di **Antigravity**.
2. Buka **Terminal** di Antigravity dan instal dependensi:
   ```bash
   npm install
   ```
3. Inisialisasi Git untuk *checkpoint* vibecoding:
   ```bash
   git init && git add . && git commit -m "chore: initial starter kit"
   ```
4. **Setup Database Neon:**
   - Buka dashboard [Neon](https://neon.tech) -> tab **SQL Editor**.
   - Salin dan jalankan seluruh isi file `docs/schema.sql`.
5. **Setup `.env.local`:**
   - Duplikat file `.env.example` menjadi `.env.local`.
   - Isi `DATABASE_URL` dengan connection string dari Neon dan ganti `JWT_SECRET`.
6. **Taruh Referensi Figma:**
   - Simpan screenshot tampilan tiap halaman dari Figma ke folder `docs/ui-ref/`.
7. **Mulai Vibecoding:**
   - Buka `docs/TASKS.md`, salin prompt **Fase 1** ke panel Agent Antigravity (aturan di `.agent/rules/kulinerid.md` otomatis aktif).
   - Jalankan `npm run dev` untuk melihat hasilnya di `http://localhost:3000`.
