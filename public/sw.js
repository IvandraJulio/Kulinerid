const CACHE_VERSION = 'v2';
const STATIC_CACHE = `kulinerid-static-${CACHE_VERSION}`;
const PAGES_CACHE = `kulinerid-pages-${CACHE_VERSION}`;
const CATALOG_API_CACHE = `kulinerid-catalog-api-${CACHE_VERSION}`;
const USER_API_CACHE = `kulinerid-user-api-${CACHE_VERSION}`;
const IMAGES_CACHE = `kulinerid-images-${CACHE_VERSION}`;

const ACTIVE_CACHES = [
  STATIC_CACHE,
  PAGES_CACHE,
  CATALOG_API_CACHE,
  USER_API_CACHE,
  IMAGES_CACHE,
];
const MAX_IMAGE_CACHE_ENTRIES = 60;

const PRECACHE_STATIC_ASSETS = [
  '/offline.html',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-maskable-512x512.png',
];

const WARM_APP_ROUTES = ['/', '/favorit'];

function isCacheableStaticAsset(url) {
  return (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.json' ||
    url.pathname === '/offline.html'
  );
}

function isPublicCatalogApiRequest(url) {
  if (url.pathname === '/api/cities') {
    return true;
  }

  if (url.pathname === '/api/places' || url.pathname.startsWith('/api/places/')) {
    if (url.pathname === '/api/places/random') {
      return false;
    }
    return url.searchParams.get('includeUnpublished') !== 'true';
  }

  return false;
}

function isDevHotReloadRequest(url) {
  return (
    url.pathname.includes('webpack-hmr') ||
    url.pathname.includes('hot-update') ||
    url.pathname.startsWith('/__nextjs')
  );
}

function buildOfflineJsonResponse() {
  return new Response(
    JSON.stringify({
      ok: false,
      error: 'Koneksi terputus. Periksa jaringan internetmu lalu coba lagi.',
    }),
    {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    }
  );
}

async function trimCacheEntries(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length <= maxEntries) {
      return;
    }

    const overflowCount = keys.length - maxEntries;
    await Promise.all(keys.slice(0, overflowCount).map((key) => cache.delete(key)));
  } catch {
    // Abaikan kegagalan pembersihan cache minor.
  }
}

async function handleCacheFirst(request, cacheName) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  const networkResponse = await fetch(request);
  if (networkResponse && networkResponse.ok) {
    const cache = await caches.open(cacheName);
    cache.put(request, networkResponse.clone());
  }

  return networkResponse;
}

// Stale-While-Revalidate untuk API katalog publik agar respons instan tanpa menunggu round-trip DB.
async function handleCatalogApiSwr(request) {
  const cache = await caches.open(CATALOG_API_CACHE);
  const cachedResponse = await cache.match(request);

  const networkPromise = fetch(request)
    .then((networkResponse) => {
      if (networkResponse && networkResponse.ok) {
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    })
    .catch(() => null);

  if (cachedResponse) {
    return cachedResponse;
  }

  const freshResponse = await networkPromise;
  if (freshResponse) {
    return freshResponse;
  }

  return buildOfflineJsonResponse();
}

async function handleUserApiNetworkFirst(request) {
  const cache = await caches.open(USER_API_CACHE);

  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }

    return buildOfflineJsonResponse();
  }
}

async function handleImageStaleWhileRevalidate(request) {
  const cache = await caches.open(IMAGES_CACHE);
  const cachedResponse = await cache.match(request);

  const networkPromise = fetch(request)
    .then((networkResponse) => {
      if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
        cache.put(request, networkResponse.clone());
        trimCacheEntries(IMAGES_CACHE, MAX_IMAGE_CACHE_ENTRIES);
      }
      return networkResponse;
    })
    .catch(() => null);

  if (cachedResponse) {
    return cachedResponse;
  }

  const freshResponse = await networkPromise;
  if (freshResponse) {
    return freshResponse;
  }

  return new Response('', { status: 504, statusText: 'Offline' });
}

async function handleNavigationRequest(request, url) {
  const cache = await caches.open(PAGES_CACHE);

  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok && !url.pathname.startsWith('/admin')) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    const exactMatch = await cache.match(request);
    if (exactMatch) {
      return exactMatch;
    }

    const pathnameMatch = await cache.match(url.pathname);
    if (pathnameMatch) {
      return pathnameMatch;
    }

    const offlineFallback = await caches.match('/offline.html');
    if (offlineFallback) {
      return offlineFallback;
    }

    return new Response('Sedang offline. Silakan periksa koneksi internetmu.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const staticCache = await caches.open(STATIC_CACHE);
      await staticCache.addAll(PRECACHE_STATIC_ASSETS);

      const pagesCache = await caches.open(PAGES_CACHE);
      await Promise.allSettled(
        WARM_APP_ROUTES.map(async (route) => {
          const response = await fetch(route, { cache: 'reload' });
          if (response && response.ok) {
            await pagesCache.put(route, response);
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheKeys = await caches.keys();
      await Promise.all(
        cacheKeys
          .filter((key) => !ACTIVE_CACHES.includes(key))
          .map((key) => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (!event.data || typeof event.data !== 'object') {
    return;
  }

  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (event.data.type === 'CLEAR_USER_CACHE') {
    event.waitUntil(caches.delete(USER_API_CACHE));
    return;
  }

  if (event.data.type === 'CLEAR_CATALOG_CACHE') {
    event.waitUntil(caches.delete(CATALOG_API_CACHE));
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return;
  }

  if (isDevHotReloadRequest(url)) {
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;

  if (request.mode === 'navigate' && isSameOrigin) {
    event.respondWith(handleNavigationRequest(request, url));
    return;
  }

  if (isSameOrigin && url.pathname.startsWith('/api/')) {
    if (isPublicCatalogApiRequest(url)) {
      event.respondWith(handleCatalogApiSwr(request));
      return;
    }

    if (url.pathname === '/api/favorites') {
      event.respondWith(handleUserApiNetworkFirst(request));
    }
    return;
  }

  if (isSameOrigin && isCacheableStaticAsset(url)) {
    event.respondWith(handleCacheFirst(request, STATIC_CACHE));
    return;
  }

  if (request.destination === 'image') {
    event.respondWith(handleImageStaleWhileRevalidate(request));
  }
});
