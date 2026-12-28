const prefix = 'mathematica-factory-',
  cacheName = prefix + '6.3.2';
const files = [
  './',
  './index.html',
  './ui.css',
  './app.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './space.woff2',
  './mono.woff2',
  './audio/title.mp3',
  './audio/factory.mp3',
  './audio/ambience.mp3',
  './audio/effects.mp3',
];
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.addAll(files.map((url) => new Request(url, { cache: 'reload' })))),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('message', (e) => {
  if (e.data === 'activate') self.skipWaiting();
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    caches
      .open(cacheName)
      .then(
        async (cache) => (await cache.match(event.request, { ignoreSearch: true })) || fetch(event.request),
      ),
  );
});
