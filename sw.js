const CACHE_NAME = 'ledger-cache-v3'; /* v1.2: Daily Ledger rename + new logo — bump so phones drop the old cached index.html/icons */
const urlsToCache = ['./', './index.html'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(names =>
      Promise.all(names.map(n => { if(n !== CACHE_NAME) return caches.delete(n); }))
    )
  );
  self.clients.claim();
});

// Network-first so future updates deploy immediately; falls back to cache when offline.
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        let clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
