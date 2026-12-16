const CACHE_VERSION = 'litetv-v1';
const STATIC_CACHE = `litetv-static-${CACHE_VERSION}`;

const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/app.js',
  './js/parsers.js',
  './js/guide.js',
  './js/hls.min.js',
  './logos/litetv-logo.svg',
  './logos/litetv-192.png',
  './logos/litetv-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

function isBypassRequest(request, url) {
  if (request.method !== 'GET') return true;
  if (url.origin !== self.location.origin) return true;
  if (request.cache === 'no-store') return true;

  // Non intercettare playlist, segmenti video/audio o guide EPG
  const bypassExt = /\.(m3u8?|ts|m4s|mp4|aac|mp3|xml|gz)(\?|$)/i;
  if (bypassExt.test(url.pathname)) return true;

  return false;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (isBypassRequest(request, url)) {
    return;
  }

  // Navigazione HTML: network-first con fallback sulla cache locale
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('./index.html', clone));
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match(request)))
    );
    return;
  }

  // Asset statici locali: cache-first con aggiornamento in background
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => null);

      return cached || networkFetch;
    })
  );
});
