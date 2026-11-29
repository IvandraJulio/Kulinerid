import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { sql } from '@/lib/db';
import { CACHE_TAGS, CACHE_TTL_SECONDS } from '@/lib/cache';
import { normalizePlaceRecord } from '@/lib/places';

function normalizeOptionalText(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

const getCachedActiveCities = unstable_cache(
  async () => {
    const rows = await sql`
      SELECT id, name, slug, areas, is_active
      FROM cities
      WHERE is_active = TRUE
      ORDER BY id ASC
    `;

    return rows.map((city) => ({
      id: city.id,
      name: city.name,
      slug: city.slug,
      areas: Array.isArray(city.areas) ? city.areas : [],
      is_active: Boolean(city.is_active),
    }));
  },
  ['kulinerid:active-cities'],
  {
    revalidate: CACHE_TTL_SECONDS.CITIES,
    tags: [CACHE_TAGS.CITIES],
  }
);

export const getActiveCities = cache(async () => {
  return getCachedActiveCities();
});

const getCachedFilteredPlaces = unstable_cache(
  async (citySlug, area, category, maxPrice, query, tag) => {
    const searchPattern = query ? `%${query}%` : null;

    const rows = await sql`
      SELECT
        p.id,
        p.city_id,
        p.name,
        p.slug,
        p.area,
        p.category,
        p.description,
        p.price_min,
        p.price_max,
        p.price_label,
        p.open_time,
        p.close_time,
        p.is_24_hours,
        p.address,
        p.gmaps_url,
        p.image_url,
        p.signature_menus,
        p.facilities,
        p.curated_tags,
        p.is_published,
        p.created_at,
        p.updated_at,
        c.name AS city_name,
        c.slug AS city_slug
      FROM places p
      INNER JOIN cities c ON c.id = p.city_id
      WHERE p.is_published = TRUE
        AND (${citySlug}::text IS NULL OR LOWER(c.slug) = LOWER(${citySlug}))
        AND (${area}::text IS NULL OR LOWER(p.area) = LOWER(${area}))
        AND (${category}::text IS NULL OR LOWER(p.category) = LOWER(${category}))
        AND (${maxPrice}::int IS NULL OR p.price_max <= ${maxPrice})
        AND (
          ${searchPattern}::text IS NULL
          OR p.name ILIKE ${searchPattern}
          OR p.area ILIKE ${searchPattern}
          OR p.category ILIKE ${searchPattern}
          OR p.description ILIKE ${searchPattern}
        )
        AND (
          ${tag}::text IS NULL
          OR EXISTS (
            SELECT 1
            FROM unnest(p.curated_tags) AS curated_item
            WHERE LOWER(curated_item) = LOWER(${tag})
          )
        )
      ORDER BY p.created_at DESC, p.name ASC
    `;

    return rows.map(normalizePlaceRecord);
  },
  ['kulinerid:filtered-places'],
  {
    revalidate: CACHE_TTL_SECONDS.PLACES,
    tags: [CACHE_TAGS.PLACES],
  }
);

export async function getFilteredPlaces(filters = {}) {
  const citySlug = normalizeOptionalText(filters.city)?.toLowerCase() ?? null;
  const area = normalizeOptionalText(filters.area)?.toLowerCase() ?? null;
  const category = normalizeOptionalText(filters.category)?.toLowerCase() ?? null;
  const query = normalizeOptionalText(filters.q)?.toLowerCase() ?? null;
  const tag = normalizeOptionalText(filters.tag)?.toLowerCase() ?? null;
  const maxPrice = typeof filters.maxPrice === 'number' ? filters.maxPrice : null;

  return getCachedFilteredPlaces(citySlug, area, category, maxPrice, query, tag);
}

async function fetchPlaceBySlugCached(normalizedSlug) {
  const queryFn = unstable_cache(
    async () => {
      const rows = await sql`
        SELECT
          p.id,
          p.city_id,
          p.name,
          p.slug,
          p.area,
          p.category,
          p.description,
          p.price_min,
          p.price_max,
          p.price_label,
          p.open_time,
          p.close_time,
          p.is_24_hours,
          p.address,
          p.gmaps_url,
          p.image_url,
          p.signature_menus,
          p.facilities,
          p.curated_tags,
          p.is_published,
          p.created_at,
          p.updated_at,
          c.name AS city_name,
          c.slug AS city_slug
        FROM places p
        INNER JOIN cities c ON c.id = p.city_id
        WHERE p.is_published = TRUE
          AND LOWER(p.slug) = LOWER(${normalizedSlug})
        LIMIT 1
      `;

      if (rows.length === 0) {
        return null;
      }

      return normalizePlaceRecord(rows[0]);
    },
    ['kulinerid:place-by-slug', normalizedSlug],
    {
      revalidate: CACHE_TTL_SECONDS.PLACE_DETAIL,
      tags: [CACHE_TAGS.PLACES, CACHE_TAGS.placeBySlug(normalizedSlug)],
    }
  );

  return queryFn();
}

// React cache() mencegah query ganda antara generateMetadata dan komponen halaman detail.
export const getPlaceBySlug = cache(async (slug) => {
  const normalizedSlug = normalizeOptionalText(slug)?.toLowerCase();
  if (!normalizedSlug) {
    return null;
  }

  return fetchPlaceBySlugCached(normalizedSlug);
});

export async function getCityBySlug(citySlug) {
  const normalizedSlug = normalizeOptionalText(citySlug)?.toLowerCase();
  if (!normalizedSlug) {
    return null;
  }

  const activeCities = await getActiveCities();
  return activeCities.find((city) => city.slug.toLowerCase() === normalizedSlug) || null;
}

export async function getRandomPlace(filters = {}) {
  const excludeId = normalizeOptionalText(filters.excludeId);
  const candidates = await getFilteredPlaces({
    city: filters.city,
    area: filters.area,
    maxPrice: filters.maxPrice,
  });

  if (candidates.length === 0) {
    return { place: null, totalMatches: 0 };
  }

  const eligiblePool =
    candidates.length > 1 && excludeId
      ? candidates.filter((item) => String(item.id) !== excludeId)
      : candidates;

  const pool = eligiblePool.length > 0 ? eligiblePool : candidates;
  const randomIndex = Math.floor(Math.random() * pool.length);

  return {
    place: pool[randomIndex],
    totalMatches: candidates.length,
  };
}

export async function getUserFavoritePlaces(userId) {
  const rows = await sql`
    SELECT
      p.id,
      p.city_id,
      p.name,
      p.slug,
      p.area,
      p.category,
      p.description,
      p.price_min,
      p.price_max,
      p.price_label,
      p.open_time,
      p.close_time,
      p.is_24_hours,
      p.address,
      p.gmaps_url,
      p.image_url,
      p.signature_menus,
      p.facilities,
      p.curated_tags,
      p.is_published,
      p.created_at,
      p.updated_at,
      c.name AS city_name,
      c.slug AS city_slug,
      f.created_at AS favorited_at
    FROM favorites f
    INNER JOIN places p ON p.id = f.place_id
    INNER JOIN cities c ON c.id = p.city_id
    WHERE f.user_id = ${userId}
      AND p.is_published = TRUE
    ORDER BY f.created_at DESC
  `;

  return rows.map((row) => ({
    ...normalizePlaceRecord(row),
    favorited_at: row.favorited_at,
  }));
}
