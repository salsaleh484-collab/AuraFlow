const CACHE_NAME = 'auraflow-cache-v64-C';
const STATIC_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './sync.js',
  './spiritual-data.js',
  './js/core.js',
  './js/planner-spiritual.js',
  './js/home-finance.js',
  './js/kitchen-coffee.js',
  './js/health-lifestyle.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-light.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (
    event.request.url.includes('supabase.co') ||
    event.request.url.includes('aladhan.com') ||
    event.request.url.includes('open-meteo.com')
  ) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
