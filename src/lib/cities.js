export const DEFAULT_CITY_SLUG = 'semarang';
export const ACTIVE_CITY_STORAGE_KEY = 'kulinerid_active_city';

export const ACTIVE_CITIES = [
  {
    slug: 'semarang',
    name: 'Semarang',
    areas: ['Tembalang', 'Banyumanik', 'Simpang Lima', 'Kota Lama', 'Semarang Tengah'],
  },
  {
    slug: 'bandung',
    name: 'Bandung',
    areas: ['Braga', 'Dago', 'Cihampelas', 'Riau', 'Dipatiukur'],
  },
  {
    slug: 'jakarta',
    name: 'Jakarta',
    areas: ['Blok M', 'Kemang', 'PIK', 'Menteng', 'Tebet'],
  },
];

export function findCityBySlug(slug) {
  return (
    ACTIVE_CITIES.find((city) => city.slug === slug) ||
    ACTIVE_CITIES.find((city) => city.slug === DEFAULT_CITY_SLUG)
  );
}

export function isValidCitySlug(slug) {
  return ACTIVE_CITIES.some((city) => city.slug === slug);
}
