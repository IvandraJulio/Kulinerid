export const CURATED_COLLECTIONS = [
  {
    tag: 'Spot Nugas Wi-Fi Kencang',
    titleLine1: 'Spot Nugas',
    titleLine2: 'Wi-Fi Kencang',
    variant: 'mint',
    iconKey: 'wifi',
  },
  {
    tag: 'Kuliner Tengah Malam',
    titleLine1: 'Kuliner',
    titleLine2: 'Tengah Malam',
    variant: 'cream',
    iconKey: 'moon',
  },
  {
    tag: 'Legendaris Lokal',
    titleLine1: 'Kuliner',
    titleLine2: 'Legendaris Lokal',
    variant: 'mint',
    iconKey: 'award',
  },
];

export const DEFAULT_CATEGORIES = [
  'Legendaris',
  'Kopi & Nugas',
  'Makanan Berat',
  'Jajanan',
];

export const PRICE_FILTER_OPTIONS = [
  { label: 'Bebas', value: '' },
  { label: '≤ Rp 25rb', value: '25000' },
  { label: '≤ Rp 40rb', value: '40000' },
  { label: '≤ Rp 50rb', value: '50000' },
  { label: '≤ Rp 75rb', value: '75000' },
];

export function normalizeSignatureMenus(rawMenus) {
  if (Array.isArray(rawMenus)) {
    return rawMenus;
  }

  if (typeof rawMenus === 'string') {
    try {
      const parsed = JSON.parse(rawMenus);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

export function normalizePlaceRecord(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    city_id: row.city_id,
    city_name: row.city_name ?? '',
    city_slug: row.city_slug ?? '',
    name: row.name,
    slug: row.slug,
    area: row.area,
    category: row.category,
    description: row.description,
    price_min: Number(row.price_min ?? 0),
    price_max: Number(row.price_max ?? 0),
    price_label: row.price_label,
    open_time: row.open_time,
    close_time: row.close_time,
    is_24_hours: Boolean(row.is_24_hours),
    address: row.address,
    gmaps_url: row.gmaps_url,
    image_url: row.image_url,
    signature_menus: normalizeSignatureMenus(row.signature_menus),
    facilities: Array.isArray(row.facilities) ? row.facilities : [],
    curated_tags: Array.isArray(row.curated_tags) ? row.curated_tags : [],
    is_published: Boolean(row.is_published),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function buildPlacesQueryString(filters) {
  const params = new URLSearchParams();
  const keys = ['city', 'area', 'category', 'maxPrice', 'q', 'tag'];

  for (const key of keys) {
    const value = filters?.[key];
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params.set(key, String(value).trim());
    }
  }

  return params.toString();
}

export function getFacilityIconKey(facilityName) {
  const normalized = String(facilityName || '').toLowerCase();

  if (normalized.includes('wi-fi') || normalized.includes('wifi')) {
    return 'wifi';
  }
  if (normalized.includes('colokan') || normalized.includes('listrik')) {
    return 'plug';
  }
  if (normalized.includes('ac') || normalized.includes('dingin')) {
    return 'wind';
  }
  if (normalized.includes('parkir')) {
    return 'car';
  }
  if (normalized.includes('takeaway') || normalized.includes('bungkus')) {
    return 'bag';
  }
  if (normalized.includes('mushola') || normalized.includes('ibadah')) {
    return 'sparkles';
  }

  return 'check';
}
