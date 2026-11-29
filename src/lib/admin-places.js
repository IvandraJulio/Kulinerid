import { CURATED_COLLECTIONS } from '@/lib/places';
import { isValidHttpUrl, SUBMISSION_CATEGORIES } from '@/lib/submissions';

export const ADMIN_PLACE_CATEGORIES = SUBMISSION_CATEGORIES;

export const FACILITY_OPTIONS = [
  'Wi-Fi Kencang',
  'Banyak Colokan',
  'Ber-AC',
  'Parkir Luas',
  'Takeaway Cepat',
  'Mushola',
];

export const CURATED_TAG_OPTIONS = CURATED_COLLECTIONS.map((item) => item.tag);

export const DEFAULT_PLACE_IMAGE_URL =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value) {
  return typeof value === 'string' && UUID_PATTERN.test(value.trim());
}

export function slugifyText(value) {
  const base = String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 150);

  return base || 'tempat-kuliner';
}

export function formatShortRupiah(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return '0';
  }

  if (numeric >= 1000 && numeric % 1000 === 0) {
    return `${numeric / 1000}rb`;
  }

  return numeric.toLocaleString('id-ID');
}

export function formatPriceLabel(priceMin, priceMax) {
  const minVal = Math.max(0, Math.round(Number(priceMin) || 0));
  const maxVal = Math.max(minVal, Math.round(Number(priceMax) || 0));

  if (maxVal === 0) {
    return 'Gratis / Variatif';
  }

  if (minVal === 0 || minVal === maxVal) {
    return `Rp ${formatShortRupiah(maxVal)}`;
  }

  return `Rp ${formatShortRupiah(minVal)} - ${formatShortRupiah(maxVal)}`;
}

export function parsePriceRangeToBounds(priceRange) {
  const raw = String(priceRange || '').toLowerCase();

  if (raw.includes('<') && raw.includes('25')) {
    return { priceMin: 10000, priceMax: 25000, priceLabel: 'Rp 10rb - 25rb' };
  }

  if (raw.includes('25') && raw.includes('50')) {
    return { priceMin: 25000, priceMax: 50000, priceLabel: 'Rp 25rb - 50rb' };
  }

  if (raw.includes('>') && raw.includes('50')) {
    return { priceMin: 50000, priceMax: 100000, priceLabel: 'Rp 50rb - 100rb' };
  }

  const numbers = raw.match(/\d+/g)?.map(Number) || [];
  if (numbers.length >= 2) {
    const scale = raw.includes('rb') ? 1000 : 1;
    const minVal = numbers[0] * scale;
    const maxVal = Math.max(minVal, numbers[1] * scale);
    return {
      priceMin: minVal,
      priceMax: maxVal,
      priceLabel: String(priceRange).trim() || formatPriceLabel(minVal, maxVal),
    };
  }

  return {
    priceMin: 15000,
    priceMax: 40000,
    priceLabel: String(priceRange || '').trim() || 'Rp 15rb - 40rb',
  };
}

export function normalizeTimeString(value, fallback = '08:00') {
  const trimmed = String(value ?? '').trim();
  if (!trimmed || !TIME_PATTERN.test(trimmed)) {
    return fallback;
  }

  return trimmed.slice(0, 5);
}

function sanitizeStringArray(values, maxItems = 12) {
  if (!Array.isArray(values)) {
    return [];
  }

  const unique = new Set();
  for (const item of values) {
    const trimmed = String(item ?? '').trim();
    if (trimmed) {
      unique.add(trimmed.slice(0, 80));
    }
    if (unique.size >= maxItems) {
      break;
    }
  }

  return Array.from(unique);
}

function sanitizeSignatureMenus(rawMenus) {
  if (!Array.isArray(rawMenus)) {
    return [];
  }

  return rawMenus
    .map((menu) => ({
      name: String(menu?.name ?? '').trim().slice(0, 100),
      price: String(menu?.price ?? '').trim().slice(0, 40) || 'Variatif',
      tag: String(menu?.tag ?? '').trim().slice(0, 30) || 'Andalan',
    }))
    .filter((menu) => menu.name.length > 0)
    .slice(0, 6);
}

export function validatePlaceInput(rawInput) {
  const errors = {};
  const name = String(rawInput?.name ?? '').trim();
  const citySlug = String(rawInput?.city_slug ?? rawInput?.citySlug ?? '').trim();
  const area = String(rawInput?.area ?? '').trim();
  const category = String(rawInput?.category ?? '').trim();
  const description = String(rawInput?.description ?? '').trim();
  const address = String(rawInput?.address ?? '').trim();
  const gmapsUrl = String(rawInput?.gmaps_url ?? rawInput?.gmapsUrl ?? '').trim();
  const imageUrl = String(rawInput?.image_url ?? rawInput?.imageUrl ?? '').trim();
  const is24Hours = Boolean(rawInput?.is_24_hours ?? rawInput?.is24Hours ?? false);
  const isPublished =
    rawInput?.is_published === undefined && rawInput?.isPublished === undefined
      ? true
      : Boolean(rawInput?.is_published ?? rawInput?.isPublished);

  const priceMin = Number(rawInput?.price_min ?? rawInput?.priceMin ?? 0);
  const priceMax = Number(rawInput?.price_max ?? rawInput?.priceMax ?? 0);
  const rawPriceLabel = String(rawInput?.price_label ?? rawInput?.priceLabel ?? '').trim();
  const rawOpenTime = String(rawInput?.open_time ?? rawInput?.openTime ?? '08:00').trim();
  const rawCloseTime = String(rawInput?.close_time ?? rawInput?.closeTime ?? '22:00').trim();

  if (name.length < 2 || name.length > 150) {
    errors.name = 'Nama tempat wajib diisi (2–150 karakter).';
  }
  if (!citySlug) {
    errors.citySlug = 'Pilih kota tempat kuliner berada.';
  }
  if (area.length < 2 || area.length > 80) {
    errors.area = 'Area atau kecamatan wajib diisi (2–80 karakter).';
  }
  if (category.length < 2 || category.length > 60) {
    errors.category = 'Kategori wajib diisi.';
  }
  if (description.length < 10 || description.length > 1000) {
    errors.description = 'Deskripsi wajib diisi (minimal 10 karakter).';
  }
  if (!Number.isInteger(priceMin) || priceMin < 0) {
    errors.priceMin = 'Harga minimum harus berupa angka bulat non-negatif.';
  }
  if (!Number.isInteger(priceMax) || priceMax < 0 || priceMax < priceMin) {
    errors.priceMax = 'Harga maksimum harus lebih besar atau sama dengan harga minimum.';
  }
  if (!is24Hours && (!TIME_PATTERN.test(rawOpenTime) || !TIME_PATTERN.test(rawCloseTime))) {
    errors.hours = 'Format jam buka dan tutup harus HH:MM (contoh 08:00).';
  }
  if (address.length < 5 || address.length > 400) {
    errors.address = 'Alamat lengkap wajib diisi (minimal 5 karakter).';
  }
  if (!isValidHttpUrl(gmapsUrl)) {
    errors.gmapsUrl = 'Link Google Maps harus berupa URL valid (http/https).';
  }
  if (!isValidHttpUrl(imageUrl)) {
    errors.imageUrl = 'URL foto tempat harus berupa URL valid (http/https).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name,
      citySlug,
      area,
      category,
      description,
      priceMin: Number.isFinite(priceMin) ? Math.max(0, Math.round(priceMin)) : 0,
      priceMax: Number.isFinite(priceMax) ? Math.max(0, Math.round(priceMax)) : 0,
      priceLabel: rawPriceLabel || formatPriceLabel(priceMin, priceMax),
      openTime: is24Hours ? '00:00' : normalizeTimeString(rawOpenTime, '08:00'),
      closeTime: is24Hours ? '23:59' : normalizeTimeString(rawCloseTime, '22:00'),
      is24Hours,
      address,
      gmapsUrl,
      imageUrl,
      signatureMenus: sanitizeSignatureMenus(
        rawInput?.signature_menus ?? rawInput?.signatureMenus
      ),
      facilities: sanitizeStringArray(rawInput?.facilities),
      curatedTags: sanitizeStringArray(
        rawInput?.curated_tags ?? rawInput?.curatedTags
      ),
      isPublished,
    },
  };
}

export function formatRelativeTimeId(dateValue) {
  if (!dateValue) {
    return 'Baru saja';
  }

  const timestamp = new Date(dateValue).getTime();
  if (Number.isNaN(timestamp)) {
    return 'Baru saja';
  }

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) {
    return 'Baru saja';
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} menit lalu`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} jam lalu`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) {
    return 'Kemarin';
  }

  if (diffDays < 30) {
    return `${diffDays} hari lalu`;
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(timestamp));
}
