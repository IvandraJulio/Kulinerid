import { sql } from '@/lib/db';
import { normalizePlaceRecord } from '@/lib/places';

function normalizeOptionalText(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function getActiveCities() {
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
}

export async function getFilteredPlaces(filters = {}) {
  const citySlug = normalizeOptionalText(filters.city);
  const area = normalizeOptionalText(filters.area);
  const category = normalizeOptionalText(filters.category);
  const query = normalizeOptionalText(filters.q);
  const tag = normalizeOptionalText(filters.tag);
  const maxPrice = typeof filters.maxPrice === 'number' ? filters.maxPrice : null;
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
}

export async function getPlaceBySlug(slug) {
  const normalizedSlug = normalizeOptionalText(slug);
  if (!normalizedSlug) {
    return null;
  }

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
}

export async function getCityBySlug(citySlug) {
  const normalizedSlug = normalizeOptionalText(citySlug);
  if (!normalizedSlug) {
    return null;
  }

  const rows = await sql`
    SELECT id, name, slug, areas, is_active
    FROM cities
    WHERE is_active = TRUE
      AND LOWER(slug) = LOWER(${normalizedSlug})
    LIMIT 1
  `;

  if (rows.length === 0) {
    return null;
  }

  return rows[0];
}

export async function getRandomPlace(filters = {}) {
  const citySlug = normalizeOptionalText(filters.city);
  const area = normalizeOptionalText(filters.area);
  const excludeId = normalizeOptionalText(filters.excludeId);
  const maxPrice = typeof filters.maxPrice === 'number' ? filters.maxPrice : null;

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
      AND (${maxPrice}::int IS NULL OR p.price_max <= ${maxPrice})
    ORDER BY RANDOM()
  `;

  if (rows.length === 0) {
    return { place: null, totalMatches: 0 };
  }

  // Hindari mengulang tempat yang sama berturut-turut saat pilihan tersedia lebih dari satu.
  const pickedRow =
    rows.length > 1 && excludeId
      ? rows.find((row) => String(row.id) !== excludeId) || rows[0]
      : rows[0];

  return {
    place: normalizePlaceRecord(pickedRow),
    totalMatches: rows.length,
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
