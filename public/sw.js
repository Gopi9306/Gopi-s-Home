const CACHE_VERSION = 'gopis-home-v2';
const APP_SHELL_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

function isPublicSafePath(pathname) {
  return (
    pathname === '/' ||
    pathname === '/index.html' ||
    pathname === '/offline.html' ||
    pathname === '/manifest.webmanifest' ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/assets/')
  );
}

function isSensitiveOrApiRequest(url) {
  if (url.origin !== self.location.origin) {
    // Never cache Supabase or other third-party authenticated/API origins
    if (url.hostname.endsWith('.supabase.co') || url.hostname.endsWith('.supabase.in')) {
      return true;
    }
    return true;
  }

  return (
    url.pathname.startsWith('/api/') ||
    url.pathname === '/api' ||
    url.pathname.startsWith('/auth/') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/node_modules/')
  );
}

function isStaticAsset(url) {
  return (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest' ||
    /\.(js|css|png|jpg|jpeg|svg|webp|ico|woff2?)$/i.test(url.pathname)
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (event.data.type === 'CLEAR_USER_CACHES') {
    event.waitUntil(
      caches.keys().then(async (keys) => {
        for (const key of keys) {
          if (key !== CACHE_VERSION) {
            await caches.delete(key);
          } else {
            const cache = await caches.open(key);
            const requests = await cache.keys();
            await Promise.all(
              requests
                .filter((req) => !isPublicSafePath(new URL(req.url).pathname))
                .map((req) => cache.delete(req))
            );
          }
        }
      })
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Never cache requests carrying auth headers or API keys
  if (request.headers.has('Authorization') || request.headers.has('apikey')) {
    return;
  }

  const url = new URL(request.url);

  // Never cache API, auth, Supabase, or cross-origin requests
  if (isSensitiveOrApiRequest(url)) {
    return;
  }

  // Navigation requests: network-first with cached app shell / offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(async () => {
          const cachedShell = await caches.match('/index.html');
          if (cachedShell) {
            return cachedShell;
          }
          const offlinePage = await caches.match('/offline.html');
          return offlinePage || Response.error();
        })
    );
    return;
  }

  // Same-origin static assets: stale-while-revalidate
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === 'basic') {
              const copy = response.clone();
              caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});
