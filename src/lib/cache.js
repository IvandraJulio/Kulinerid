import { revalidatePath, revalidateTag } from 'next/cache';

export const CACHE_TAGS = {
  CITIES: 'cities',
  PLACES: 'places',
  placeBySlug(slug) {
    return `place:${String(slug || '').trim().toLowerCase()}`;
  },
};

export const CACHE_TTL_SECONDS = {
  CITIES: 3600,
  PLACES: 120,
  PLACE_DETAIL: 180,
};

export const HTTP_CACHE_CONTROL = {
  CITIES: 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
  PLACES: 'public, max-age=30, s-maxage=120, stale-while-revalidate=600',
  PLACE_DETAIL: 'public, max-age=60, s-maxage=180, stale-while-revalidate=600',
  NO_STORE: 'private, no-store, max-age=0',
};

export function invalidateCatalogCache(slugs = []) {
  revalidateTag(CACHE_TAGS.PLACES);
  revalidatePath('/');
  revalidatePath('/acak');

  const slugList = Array.isArray(slugs) ? slugs : [slugs];
  for (const rawSlug of slugList) {
    const slug = typeof rawSlug === 'string' ? rawSlug.trim() : '';
    if (!slug) {
      continue;
    }
    revalidateTag(CACHE_TAGS.placeBySlug(slug));
    revalidatePath(`/tempat/${slug}`);
  }
}
