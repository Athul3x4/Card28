// Network first, so a new version shows up on the next visit; the cache covers offline play.
const CACHE = 'card28-v2';
const FILES = ['./', 'index.html', 'style.css', 'shop.css', 'js/app.js', 'js/lang.js', 'js/shop.js', 'js/engine.js', 'js/ai.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/manjari-malayalam-400-normal.woff2', 'fonts/manjari-malayalam-700-normal.woff2', 'fonts/manjari-latin-400-normal.woff2',
  'fonts/manjari-latin-700-normal.woff2', 'fonts/baloo-chettan-2-malayalam-700-normal.woff2', 'fonts/baloo-chettan-2-latin-700-normal.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('card28-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()),
));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});
