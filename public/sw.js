const CACHE_NAME = 'warkop-rum-cache-v1';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/logo.png'
];

// Install Event: Pre-cache standard items
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate Event: Clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event: Network-first with cache fallback for HTML, Cache-first for static assets
self.addEventListener('fetch', (event) => {
  // Only handle GET requests and skip API requests (like Google Apps Script)
  if (event.request.method !== 'GET' || event.request.url.includes('script.google.com')) {
    return;
  }

  const url = new URL(event.request.url);

  // For HTML pages / root path, use Network-First
  if (event.request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Cache the latest version of the page
          const responseCopy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseCopy));
          return response;
        })
        .catch(() => {
          // If offline, return the cached page
          return caches.match(event.request);
        })
    );
  } else {
    // For static files (JS, CSS, images, fonts), use Cache-First, fallback to Network
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          // Fetch from network in background to update cache silently
          fetch(event.request).then((networkResponse) => {
            if (networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
            }
          }).catch(() => {/* Ignore network errors offline */});
          return cachedResponse;
        }

        return fetch(event.request).then((networkResponse) => {
          if (networkResponse.status === 200) {
            const responseCopy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseCopy));
          }
          return networkResponse;
        });
      })
    );
  }
});
