-- =========================================================
-- KulinerID Database Schema for Neon (PostgreSQL)
-- Jalankan seluruh isi file ini di Neon SQL Editor
-- =========================================================

-- 1. Tabel Users (Mendukung role: 'user' dan 'admin')
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  default_city_slug VARCHAR(50) DEFAULT 'semarang',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Cities (Skala nasional; aktif awal: Semarang, Bandung, Jakarta)
CREATE TABLE IF NOT EXISTS cities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  slug VARCHAR(80) UNIQUE NOT NULL,
  areas TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Places (Daftar Tempat Kuliner)
CREATE TABLE IF NOT EXISTS places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id INTEGER NOT NULL REFERENCES cities(id) ON DELETE RESTRICT,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(180) UNIQUE NOT NULL,
  area VARCHAR(80) NOT NULL,
  category VARCHAR(60) NOT NULL,
  description TEXT NOT NULL,
  price_min INTEGER NOT NULL DEFAULT 0,
  price_max INTEGER NOT NULL DEFAULT 0,
  price_label VARCHAR(50) NOT NULL,
  open_time TIME NOT NULL DEFAULT '08:00',
  close_time TIME NOT NULL DEFAULT '22:00',
  is_24_hours BOOLEAN NOT NULL DEFAULT FALSE,
  address TEXT NOT NULL,
  gmaps_url TEXT NOT NULL,
  image_url TEXT NOT NULL,
  signature_menus JSONB NOT NULL DEFAULT '[]'::jsonb,
  facilities TEXT[] NOT NULL DEFAULT '{}',
  curated_tags TEXT[] NOT NULL DEFAULT '{}',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Favorites (Bookmark User — 1 user tidak bisa duplikat tempat sama)
CREATE TABLE IF NOT EXISTS favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  place_id UUID NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, place_id)
);

-- 5. Tabel Submissions (Usulan Tempat dari Tamu maupun User Terdaftar)
CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  city_id INTEGER NOT NULL REFERENCES cities(id) ON DELETE RESTRICT,
  place_name VARCHAR(150) NOT NULL,
  area VARCHAR(80) NOT NULL,
  category VARCHAR(60) NOT NULL,
  price_range VARCHAR(50) NOT NULL,
  gmaps_url TEXT NOT NULL,
  signature_menu VARCHAR(150) NOT NULL,
  notes TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes untuk mempercepat pencarian dan filter
CREATE INDEX IF NOT EXISTS idx_places_city_id ON places(city_id);
CREATE INDEX IF NOT EXISTS idx_places_area ON places(area);
CREATE INDEX IF NOT EXISTS idx_places_category ON places(category);
CREATE INDEX IF NOT EXISTS idx_places_price_max ON places(price_max);
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions(status);

-- =========================================================
-- SEED DATA AWAL (3 Kota Aktif + 6 Contoh Tempat Kuliner)
-- =========================================================

INSERT INTO cities (name, slug, areas, is_active) VALUES
  ('Semarang', 'semarang', ARRAY['Tembalang', 'Banyumanik', 'Simpang Lima', 'Kota Lama', 'Semarang Tengah'], TRUE),
  ('Bandung', 'bandung', ARRAY['Braga', 'Dago', 'Cihampelas', 'Riau', 'Dipatiukur'], TRUE),
  ('Jakarta', 'jakarta', ARRAY['Blok M', 'Kemang', 'PIK', 'Menteng', 'Tebet'], TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO places (
  city_id, name, slug, area, category, description,
  price_min, price_max, price_label, open_time, close_time, is_24_hours,
  address, gmaps_url, image_url, signature_menus, facilities, curated_tags
) VALUES
(
  (SELECT id FROM cities WHERE slug = 'semarang'),
  'Nasi Goreng Babat Pak Karmin',
  'nasi-goreng-babat-pak-karmin',
  'Kota Lama',
  'Legendaris',
  'Kuliner legendaris Semarang dekat Jembatan Mberok dengan babat gongso empuk dan bumbu manis gurih khas.',
  20000, 40000, 'Rp 20rb - 40rb', '08:00', '22:30', FALSE,
  'Jl. Pemuda No.2, Dadapsari, Kec. Semarang Utara, Kota Semarang',
  'https://maps.google.com/?q=Nasi+Goreng+Babat+Pak+Karmin+Semarang',
  'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800',
  '[{"name":"Nasi Goreng Babat","price":"Rp 25.000","tag":"Wajib Coba"},{"name":"Babat Gongso","price":"Rp 35.000","tag":"Favorit"}]'::jsonb,
  ARRAY['Parkir Luas'],
  ARRAY['Legendaris Lokal', 'Kuliner Tengah Malam']
),
(
  (SELECT id FROM cities WHERE slug = 'semarang'),
  'Lumpia Gang Lombok',
  'lumpia-gang-lombok',
  'Kota Lama',
  'Legendaris',
  'Pelopor lumpia Semarang dengan isian rebung lembut, udang, dan telur yang gurih tanpa bau menyengat.',
  20000, 25000, 'Rp 20rb - 25rb', '08:00', '17:00', FALSE,
  'Gg. Lombok No.11, Purwodinatan, Kec. Semarang Tengah, Kota Semarang',
  'https://maps.google.com/?q=Lumpia+Gang+Lombok+Semarang',
  'https://images.unsplash.com/photo-1544025162-d76694265947?w=800',
  '[{"name":"Lumpia Goreng","price":"Rp 22.000","tag":"Wajib Coba"},{"name":"Lumpia Basah","price":"Rp 22.000","tag":"Klasik"}]'::jsonb,
  ARRAY['Takeaway Cepat'],
  ARRAY['Legendaris Lokal']
),
(
  (SELECT id FROM cities WHERE slug = 'bandung'),
  'Kopi Toko Djawa Braga',
  'kopi-toko-djawa-braga',
  'Braga',
  'Kopi & Nugas',
  'Kedai kopi bernuansa retro di kawasan ikonik Braga, cocok untuk santai sore maupun kerja dengan laptop.',
  20000, 45000, 'Rp 20rb - 45rb', '08:00', '22:00', FALSE,
  'Jl. Braga No.81, Braga, Kec. Sumur Bandung, Kota Bandung',
  'https://maps.google.com/?q=Kopi+Toko+Djawa+Braga+Bandung',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800',
  '[{"name":"Es Kopi Awan","price":"Rp 28.000","tag":"Wajib Coba"},{"name":"Es Kopi Toko Djawa","price":"Rp 24.000","tag":"Favorit"}]'::jsonb,
  ARRAY['Wi-Fi Kencang', 'Banyak Colokan', 'Ber-AC'],
  ARRAY['Spot Nugas Wi-Fi Kencang']
),
(
  (SELECT id FROM cities WHERE slug = 'bandung'),
  'Batagor Kingsley',
  'batagor-kingsley',
  'Riau',
  'Legendaris',
  'Batagor ikan tenggiri renyah legendaris Bandung dengan bumbu kacang kental yang gurih manis.',
  25000, 50000, 'Rp 25rb - 50rb', '08:30', '20:30', FALSE,
  'Jl. Veteran No.25, Kb. Pisang, Kec. Sumur Bandung, Kota Bandung',
  'https://maps.google.com/?q=Batagor+Kingsley+Bandung',
  'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800',
  '[{"name":"Batagor Campur","price":"Rp 36.000","tag":"Wajib Coba"},{"name":"Siomay Kuah","price":"Rp 36.000","tag":"Favorit"}]'::jsonb,
  ARRAY['Ber-AC', 'Parkir Luas'],
  ARRAY['Legendaris Lokal']
),
(
  (SELECT id FROM cities WHERE slug = 'jakarta'),
  'Gultik Blok M Plaza',
  'gultik-blok-m',
  'Blok M',
  'Makanan Berat',
  'Gulai tikungan porsi pas dan kuah santan gurih hangat, pilihan andalan kuliner malam di Jakarta Selatan.',
  15000, 30000, 'Rp 15rb - 30rb', '17:00', '03:00', FALSE,
  'Jl. Mahakam, Kramat Pela, Kec. Kby. Baru, Jakarta Selatan',
  'https://maps.google.com/?q=Gultik+Blok+M+Jakarta',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800',
  '[{"name":"Nasi Gulai Sapi","price":"Rp 15.000","tag":"Wajib Coba"},{"name":"Sate Usus & Telur Puyuh","price":"Rp 5.000","tag":"Pelengkap"}]'::jsonb,
  ARRAY['Parkir Luas'],
  ARRAY['Kuliner Tengah Malam', 'Legendaris Lokal']
),
(
  (SELECT id FROM cities WHERE slug = 'jakarta'),
  'Bakmi Gang Kelinci',
  'bakmi-gang-kelinci',
  'Menteng',
  'Legendaris',
  'Restoran bakmi klasik Jakarta sejak 1957 dengan mie kenyal, potongan ayam melimpah, dan pangsit rebus gurih.',
  30000, 55000, 'Rp 30rb - 55rb', '07:00', '21:00', FALSE,
  'Jl. Kelinci Raya No.1-3, Pasar Baru, Sawah Besar, Jakarta Pusat',
  'https://maps.google.com/?q=Bakmi+Gang+Kelinci+Jakarta',
  'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800',
  '[{"name":"Bakmi Ayam Spesial","price":"Rp 38.000","tag":"Wajib Coba"},{"name":"Pangsit Rebus","price":"Rp 25.000","tag":"Favorit"}]'::jsonb,
  ARRAY['Ber-AC', 'Parkir Luas'],
  ARRAY['Legendaris Lokal']
)
ON CONFLICT (slug) DO NOTHING;

-- =========================================================
-- CARA MEMBUAT AKUN ADMIN PERTAMA:
-- 1. Daftar akun biasa dulu lewat form Register di aplikasi.
-- 2. Jalankan query di bawah ini di Neon SQL Editor:
--    UPDATE users SET role = 'admin' WHERE email = 'emailkamu@example.com';
-- =========================================================
