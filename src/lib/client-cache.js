const DEFAULT_TTL_MS = 120 * 1000;
const memoryCache = new Map();
const inflightRequests = new Map();

export const CITY_PLACES_TTL_MS = 120 * 1000;
export const CITIES_TTL_MS = 10 * 60 * 1000;

export function buildCityPlacesUrl(citySlug) {
  return `/api/places?city=${encodeURIComponent(citySlug)}`;
}

export function getClientCache(key) {
  const entry = memoryCache.get(key);
  if (!entry) {
    return null;
  }

  return {
    data: entry.data,
    isFresh: Date.now() < entry.expiresAt,
  };
}

export function setClientCache(key, data, ttlMs = DEFAULT_TTL_MS) {
  memoryCache.set(key, {
    data,
    expiresAt: Date.now() + ttlMs,
  });
}

export async function fetchJsonWithCache(url, options = {}) {
  const { ttlMs = DEFAULT_TTL_MS, forceRefresh = false } = options;

  if (!forceRefresh) {
    const cached = getClientCache(url);
    if (cached && cached.isFresh) {
      return cached.data;
    }
  }

  if (inflightRequests.has(url)) {
    return inflightRequests.get(url);
  }

  const requestPromise = fetch(url, {
    method: 'GET',
    cache: forceRefresh ? 'no-store' : 'default',
  })
    .then(async (response) => {
      const payload = await response.json();
      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || 'Gagal memuat data dari server.');
      }

      setClientCache(url, payload.data, ttlMs);
      return payload.data;
    })
    .finally(() => {
      inflightRequests.delete(url);
    });

  inflightRequests.set(url, requestPromise);
  return requestPromise;
}

export function invalidateClientCatalogCache() {
  memoryCache.clear();
  if (typeof navigator !== 'undefined' && navigator.serviceWorker?.controller) {
    navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CATALOG_CACHE' });
  }
}

export function filterPlacesLocally(places, filters = {}) {
  const list = Array.isArray(places) ? places : [];
  const area = String(filters.area || '').trim().toLowerCase();
  const category = String(filters.category || '').trim().toLowerCase();
  const query = String(filters.q || '').trim().toLowerCase();
  const tag = String(filters.tag || '').trim().toLowerCase();
  const rawMaxPrice = filters.maxPrice;
  const maxPrice =
    rawMaxPrice !== '' && rawMaxPrice !== null && rawMaxPrice !== undefined
      ? Number(rawMaxPrice)
      : null;

  return list.filter((place) => {
    if (area && String(place.area || '').toLowerCase() !== area) {
      return false;
    }

    if (category && String(place.category || '').toLowerCase() !== category) {
      return false;
    }

    if (maxPrice !== null && Number.isFinite(maxPrice) && Number(place.price_max || 0) > maxPrice) {
      return false;
    }

    if (query) {
      const haystack = `${place.name || ''} ${place.area || ''} ${place.category || ''} ${
        place.description || ''
      }`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    if (tag) {
      const tags = Array.isArray(place.curated_tags) ? place.curated_tags : [];
      const hasTag = tags.some((item) => String(item || '').toLowerCase() === tag);
      if (!hasTag) {
        return false;
      }
    }

    return true;
  });
}
