const prefix = 'mathematica-factory-',
  cacheName = prefix + '6.3.19.1',
  // Bump only when audio assets themselves change, not on gameplay patches.
  audioCacheName = prefix + 'audio-v1';
const core = [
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
];
const audioURLs = ['title', 'factory', 'ambience', 'effects', 'recurrence', 'complex-orbit', 'matrix-horizon'].map(
  name => new URL('./audio/' + name + '.mp3', self.registration.scope).href,
);
const audioSet = new Set(audioURLs);
const downloads = new Map();

// Installation is atomic for the playable shell, not for optional music.
self.addEventListener('install', event =>
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(core.map(url => new Request(url, {cache: 'reload'}))),
  )),
);
self.addEventListener('activate', event =>
  event.waitUntil((async () => {
    const audioCache=await caches.open(audioCacheName).catch(()=>undefined);
    for (const key of await caches.keys()) {
      if (!key.startsWith(prefix) || key === cacheName || key === audioCacheName) continue;
      // Preserve the unchanged soundtrack downloads from the last two releases.
      // No network access is required and optional audio cannot block activation.
      if(audioCache && ['6.3.14','6.3.15'].some(v=>key===prefix+v)){
        try {
          const old=await caches.open(key);
          for(const url of audioURLs){
            try{
              const cached=await audioCache.match(url);if(cached&&validAudio(cached))continue;
              const response=await old.match(url);
              if(response&&validAudio(response)&&(await response.clone().arrayBuffer()).byteLength)
                await audioCache.put(url,response);
            }catch{}
          }
        }catch{}
      }
      await caches.delete(key);
    }
    await self.clients.claim();
  })()),
);

function validAudio(response) {
  const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  return response.status === 200 && (/^audio\//.test(type ?? '') || type === 'application/octet-stream');
}

// Keep concurrent playback / download requests from fetching the same track twice.
// Never cache an error response, a partial range response, or a fallback HTML page.
// Cache failures (e.g. quota) do not prevent online playback.
async function audioResponse(url) {
  const cache = await caches.open(audioCacheName).catch(() => undefined);
  const existing = await cache?.match(url).catch(() => undefined);
  if (existing && validAudio(existing)) return existing;
  let job = downloads.get(url);
  if (!job) {
    job = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(url, {cache: 'reload', signal: controller.signal});
        if (!validAudio(response)) return new Response(null, {status: 503, statusText: 'Audio unavailable'});
        // Read to completion before caching so that a stalled/truncated body cannot
        // tie up a download indefinitely. At most seven small MP3s are in flight.
        const bytes = await response.arrayBuffer();
        if (!bytes.byteLength) return new Response(null, {status: 503, statusText: 'Audio unavailable'});
        const full = new Response(bytes, {headers: {'content-type': response.headers.get('content-type')}});
        try { await cache?.put(url, full.clone()); } catch {}
        return full;
      } catch {
        return new Response(null, {status: 503, statusText: 'Audio unavailable'});
      } finally {
        clearTimeout(timeout);
      }
    })();
    downloads.set(url, job);
    // The job always settles, even when the network is unavailable.
    void job.finally(() => { if (downloads.get(url) === job) downloads.delete(url); });
  }
  return (await job).clone();
}
async function audioStatus() {
  const cache = await caches.open(audioCacheName).catch(() => undefined);
  const present = await Promise.all(audioURLs.map(async url => {
    try {const response = await cache?.match(url); return !!response && validAudio(response);}
    catch {return false;}
  }));
  return {type: 'offline-audio', stored: present.filter(Boolean).length, total: audioURLs.length};
}
self.addEventListener('message', event => {
  if (event.data === 'activate') {self.skipWaiting(); return;}
  if (!['audio-status', 'audio-download'].includes(event.data?.type) || !event.ports[0]) return;
  event.waitUntil((async () => {
    if (event.data.type === 'audio-download') await Promise.allSettled(audioURLs.map(audioResponse));
    event.ports[0].postMessage(await audioStatus());
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  const url = new URL(event.request.url);
  // Web Audio uses full GETs; leave HTTP range requests to the network.
  if (audioSet.has(url.origin + url.pathname)) {
    if (!event.request.headers.has('range')) event.respondWith(audioResponse(url.origin + url.pathname));
    return;
  }
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(event.request, {ignoreSearch: true})) || fetch(event.request),
  ));
});
