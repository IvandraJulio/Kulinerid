export const SUBMISSION_CATEGORIES = [
  'Legendaris',
  'Kopi & Nugas',
  'Makanan Berat',
  'Jajanan',
  'Nasi & Lauk',
  'Soto & Sup',
  'Seafood & Bakaran',
  'Lainnya',
];

export const SUBMISSION_PRICE_RANGES = [
  { label: '< 25rb', value: '< Rp 25rb' },
  { label: '25rb - 50rb', value: 'Rp 25rb - 50rb' },
  { label: '> 50rb', value: '> Rp 50rb' },
];

export const RANDOMIZER_BUDGET_OPTIONS = [
  { id: 'under25', label: '< 25rb', maxPrice: '25000' },
  { id: 'mid50', label: '25rb - 50rb', maxPrice: '50000' },
  { id: 'any', label: 'Bebas', maxPrice: '' },
];

const MAX_LENGTHS = {
  placeName: 150,
  area: 80,
  category: 60,
  priceRange: 50,
  signatureMenu: 150,
  notes: 500,
};

export function isValidHttpUrl(rawUrl) {
  if (typeof rawUrl !== 'string') {
    return false;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateSubmissionInput(input) {
  const errors = {};
  const placeName = String(input?.placeName ?? '').trim();
  const citySlug = String(input?.citySlug ?? '').trim();
  const area = String(input?.area ?? '').trim();
  const category = String(input?.category ?? '').trim();
  const priceRange = String(input?.priceRange ?? '').trim();
  const gmapsUrl = String(input?.gmapsUrl ?? '').trim();
  const signatureMenu = String(input?.signatureMenu ?? '').trim();
  const notes = String(input?.notes ?? '').trim();

  if (placeName.length < 2 || placeName.length > MAX_LENGTHS.placeName) {
    errors.placeName = 'Nama tempat wajib diisi (2–150 karakter).';
  }

  if (!citySlug) {
    errors.citySlug = 'Pilih kota tempat kuliner berada.';
  }

  if (area.length < 2 || area.length > MAX_LENGTHS.area) {
    errors.area = 'Area atau kecamatan wajib diisi (2–80 karakter).';
  }

  if (category.length < 2 || category.length > MAX_LENGTHS.category) {
    errors.category = 'Pilih kategori tempat kuliner.';
  }

  if (priceRange.length < 2 || priceRange.length > MAX_LENGTHS.priceRange) {
    errors.priceRange = 'Pilih kisaran harga terlebih dahulu.';
  }

  if (!isValidHttpUrl(gmapsUrl)) {
    errors.gmapsUrl = 'Masukkan tautan Google Maps yang valid (diawali https://).';
  }

  if (signatureMenu.length < 2 || signatureMenu.length > MAX_LENGTHS.signatureMenu) {
    errors.signatureMenu = 'Sebutkan minimal satu menu andalan (2–150 karakter).';
  }

  if (notes.length > MAX_LENGTHS.notes) {
    errors.notes = 'Catatan tambahan maksimal 500 karakter.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      placeName,
      citySlug,
      area,
      category,
      priceRange,
      gmapsUrl,
      signatureMenu,
      notes: notes || null,
    },
  };
}
