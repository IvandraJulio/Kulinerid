import { sql } from '@/lib/db';
import { normalizePlaceRecord } from '@/lib/places';
import {
  DEFAULT_PLACE_IMAGE_URL,
  parsePriceRangeToBounds,
  slugifyText,
} from '@/lib/admin-places';

const VALID_SUBMISSION_STATUSES = new Set(['pending', 'approved', 'rejected']);

function normalizeOptionalText(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeSubmissionRecord(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    user_id: row.user_id || null,
    city_id: row.city_id,
    city_name: row.city_name || '',
    city_slug: row.city_slug || '',
    place_name: row.place_name,
    area: row.area,
    category: row.category,
    price_range: row.price_range,
    gmaps_url: row.gmaps_url,
    signature_menu: row.signature_menu,
    notes: row.notes || '',
    status: row.status,
    submitter_name: row.submitter_name || 'Tamu',
    submitter_email: row.submitter_email || null,
    created_at: row.created_at,
  };
}

export async function getAllPlacesForAdmin(filters = {}) {
  const citySlug = normalizeOptionalText(filters.city);
  const query = normalizeOptionalText(filters.q);
  const searchPattern = query ? `%${query}%` : null;

  const rows = await sql`
    SELECT
      p.id, p.city_id, p.name, p.slug, p.area, p.category, p.description,
      p.price_min, p.price_max, p.price_label, p.open_time, p.close_time,
      p.is_24_hours, p.address, p.gmaps_url, p.image_url, p.signature_menus,
      p.facilities, p.curated_tags, p.is_published, p.created_at, p.updated_at,
      c.name AS city_name, c.slug AS city_slug
    FROM places p
    INNER JOIN cities c ON c.id = p.city_id
    WHERE (${citySlug}::text IS NULL OR LOWER(c.slug) = LOWER(${citySlug}))
      AND (
        ${searchPattern}::text IS NULL
        OR p.name ILIKE ${searchPattern}
        OR p.area ILIKE ${searchPattern}
        OR p.category ILIKE ${searchPattern}
        OR c.name ILIKE ${searchPattern}
      )
    ORDER BY p.updated_at DESC, p.created_at DESC
  `;

  return rows.map(normalizePlaceRecord);
}

export async function getPlaceBySlugForAdmin(slug) {
  const normalizedSlug = normalizeOptionalText(slug);
  if (!normalizedSlug) {
    return null;
  }

  const rows = await sql`
    SELECT
      p.id, p.city_id, p.name, p.slug, p.area, p.category, p.description,
      p.price_min, p.price_max, p.price_label, p.open_time, p.close_time,
      p.is_24_hours, p.address, p.gmaps_url, p.image_url, p.signature_menus,
      p.facilities, p.curated_tags, p.is_published, p.created_at, p.updated_at,
      c.name AS city_name, c.slug AS city_slug
    FROM places p
    INNER JOIN cities c ON c.id = p.city_id
    WHERE LOWER(p.slug) = LOWER(${normalizedSlug})
    LIMIT 1
  `;

  return rows.length > 0 ? normalizePlaceRecord(rows[0]) : null;
}

export async function generateUniquePlaceSlug(baseName, excludePlaceId = null) {
  const baseSlug = slugifyText(baseName);
  let candidate = baseSlug;
  let suffix = 2;

  while (suffix <= 50) {
    const existing = excludePlaceId
      ? await sql`
          SELECT id FROM places
          WHERE LOWER(slug) = LOWER(${candidate}) AND id <> ${excludePlaceId}
          LIMIT 1
        `
      : await sql`
          SELECT id FROM places
          WHERE LOWER(slug) = LOWER(${candidate})
          LIMIT 1
        `;

    if (existing.length === 0) {
      return candidate;
    }

    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return `${baseSlug}-${Date.now().toString(36)}`;
}

export async function createPlaceRecord(cityRecord, data) {
  const slug = await generateUniquePlaceSlug(data.name);
  const menusJson = JSON.stringify(data.signatureMenus || []);

  const rows = await sql`
    INSERT INTO places (
      city_id, name, slug, area, category, description,
      price_min, price_max, price_label, open_time, close_time, is_24_hours,
      address, gmaps_url, image_url, signature_menus, facilities, curated_tags, is_published
    ) VALUES (
      ${cityRecord.id},
      ${data.name},
      ${slug},
      ${data.area},
      ${data.category},
      ${data.description},
      ${data.priceMin},
      ${data.priceMax},
      ${data.priceLabel},
      ${data.openTime},
      ${data.closeTime},
      ${data.is24Hours},
      ${data.address},
      ${data.gmapsUrl},
      ${data.imageUrl},
      ${menusJson}::jsonb,
      ${data.facilities},
      ${data.curatedTags},
      ${data.isPublished}
    )
    RETURNING *
  `;

  return normalizePlaceRecord({
    ...rows[0],
    city_name: cityRecord.name,
    city_slug: cityRecord.slug,
  });
}

export async function updatePlaceRecord(existingPlace, cityRecord, data) {
  const shouldRegenerateSlug =
    existingPlace.name.trim().toLowerCase() !== data.name.trim().toLowerCase();
  const nextSlug = shouldRegenerateSlug
    ? await generateUniquePlaceSlug(data.name, existingPlace.id)
    : existingPlace.slug;
  const menusJson = JSON.stringify(data.signatureMenus || []);

  const rows = await sql`
    UPDATE places
    SET
      city_id = ${cityRecord.id},
      name = ${data.name},
      slug = ${nextSlug},
      area = ${data.area},
      category = ${data.category},
      description = ${data.description},
      price_min = ${data.priceMin},
      price_max = ${data.priceMax},
      price_label = ${data.priceLabel},
      open_time = ${data.openTime},
      close_time = ${data.closeTime},
      is_24_hours = ${data.is24Hours},
      address = ${data.address},
      gmaps_url = ${data.gmapsUrl},
      image_url = ${data.imageUrl},
      signature_menus = ${menusJson}::jsonb,
      facilities = ${data.facilities},
      curated_tags = ${data.curatedTags},
      is_published = ${data.isPublished},
      updated_at = NOW()
    WHERE id = ${existingPlace.id}
    RETURNING *
  `;

  return normalizePlaceRecord({
    ...rows[0],
    city_name: cityRecord.name,
    city_slug: cityRecord.slug,
  });
}

export async function deletePlaceBySlug(slug) {
  const normalizedSlug = normalizeOptionalText(slug);
  if (!normalizedSlug) {
    return null;
  }

  const rows = await sql`
    DELETE FROM places
    WHERE LOWER(slug) = LOWER(${normalizedSlug})
    RETURNING id, name, slug
  `;

  return rows[0] || null;
}

export async function getSubmissionsForAdmin(status = 'pending') {
  const normalizedStatus = normalizeOptionalText(status)?.toLowerCase() || 'pending';
  const filterStatus =
    normalizedStatus === 'all'
      ? null
      : VALID_SUBMISSION_STATUSES.has(normalizedStatus)
        ? normalizedStatus
        : 'pending';

  const rows = await sql`
    SELECT
      s.id, s.user_id, s.city_id, s.place_name, s.area, s.category,
      s.price_range, s.gmaps_url, s.signature_menu, s.notes, s.status, s.created_at,
      c.name AS city_name, c.slug AS city_slug,
      u.name AS submitter_name, u.email AS submitter_email
    FROM submissions s
    INNER JOIN cities c ON c.id = s.city_id
    LEFT JOIN users u ON u.id = s.user_id
    WHERE (${filterStatus}::text IS NULL OR s.status = ${filterStatus})
    ORDER BY s.created_at DESC
  `;

  return rows.map(normalizeSubmissionRecord);
}

export async function getSubmissionById(submissionId) {
  const rows = await sql`
    SELECT
      s.id, s.user_id, s.city_id, s.place_name, s.area, s.category,
      s.price_range, s.gmaps_url, s.signature_menu, s.notes, s.status, s.created_at,
      c.name AS city_name, c.slug AS city_slug,
      u.name AS submitter_name, u.email AS submitter_email
    FROM submissions s
    INNER JOIN cities c ON c.id = s.city_id
    LEFT JOIN users u ON u.id = s.user_id
    WHERE s.id = ${submissionId}
    LIMIT 1
  `;

  return rows.length > 0 ? normalizeSubmissionRecord(rows[0]) : null;
}

function buildPlaceFromSubmission(submission) {
  const { priceMin, priceMax, priceLabel } = parsePriceRangeToBounds(
    submission.price_range
  );
  const parsedMenus = String(submission.signature_menu || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3)
    .map((menuName, index) => ({
      name: menuName,
      price: priceLabel,
      tag: index === 0 ? 'Wajib Coba' : 'Favorit',
    }));

  const defaultDescription = `Rekomendasi ${submission.category.toLowerCase()} di kawasan ${submission.area}, ${submission.city_name}. Menu andalan: ${submission.signature_menu}.`;

  return {
    name: submission.place_name,
    area: submission.area,
    category: submission.category,
    description:
      submission.notes && submission.notes.trim().length >= 10
        ? submission.notes.trim()
        : defaultDescription,
    priceMin,
    priceMax,
    priceLabel,
    openTime: '08:00',
    closeTime: '22:00',
    is24Hours: false,
    address: `Kawasan ${submission.area}, ${submission.city_name}`,
    gmapsUrl: submission.gmaps_url,
    imageUrl: DEFAULT_PLACE_IMAGE_URL,
    signatureMenus: parsedMenus,
    facilities: [],
    curatedTags: [],
    isPublished: true,
  };
}

export async function moderateSubmissionRecord(submission, nextStatus) {
  let createdPlace = null;

  if (nextStatus === 'approved') {
    const cityRecord = {
      id: submission.city_id,
      name: submission.city_name,
      slug: submission.city_slug,
    };
    const placeData = buildPlaceFromSubmission(submission);
    createdPlace = await createPlaceRecord(cityRecord, placeData);
  }

  const updatedRows = await sql`
    UPDATE submissions
    SET status = ${nextStatus}
    WHERE id = ${submission.id}
    RETURNING id, status
  `;

  return {
    submission: {
      ...submission,
      status: updatedRows[0]?.status || nextStatus,
    },
    createdPlace,
  };
}
