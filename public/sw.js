// RS Home Stay Admin & Guest PWA Service Worker (Bandwidth Optimized Cache)
const CACHE_NAME = 'rs-static-v2';
const STATIC_ASSETS = [
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/apple-touch-icon.png',
  '/logo.png',
  '/hero-mobile.webp',
  '/hero-pc.webp',
  '/about-building.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Never cache dynamic API routes or auth
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Cache-First for immutable static assets & images (Saves 95%+ Vercel CDN bandwidth!)
  const isStaticMedia =
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/_next/static/') ||
      url.pathname.startsWith('/icons/') ||
      url.pathname.startsWith('/rooms/') ||
      /\.(png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname));

  if (isStaticMedia) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Network-first for HTML pages so live prices & booked dates are always fresh
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
