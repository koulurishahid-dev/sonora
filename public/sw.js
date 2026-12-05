const SHELL_CACHE = 'naa-paatalu-shell-v4';
const AUDIO_CACHE = 'naa-paatalu-audio-v1';
const MAX_CACHED_AUDIO = 15;

const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== SHELL_CACHE && k !== AUDIO_CACHE)
          .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

function isAudioRequest(request) {
  return (
    request.destination === 'audio' ||
    /\.(mp3|m4a|mp4|wav|ogg|flac|aac)(\?.*)?$/i.test(request.url)
  );
}

async function trimAudioCache() {
  const cache = await caches.open(AUDIO_CACHE);
  const keys = await cache.keys();
  if (keys.length > MAX_CACHED_AUDIO) {
    const excess = keys.length - MAX_CACHED_AUDIO;
    for (let i = 0; i < excess; i++) {
      await cache.delete(keys[i]);
    }
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (
    request.method !== 'GET' ||
    request.url.startsWith('blob:') ||
    request.url.startsWith('chrome-extension:')
  ) {
    return;
  }

  // Cache recently played non-range audio streams for offline playback
  if (isAudioRequest(request)) {
    if (request.headers.has('range')) {
      // Serve from full cached audio if offline, otherwise let browser handle range streaming
      event.respondWith(
        fetch(request).catch(() => caches.match(request.url, { ignoreSearch: true }))
      );
      return;
    }

    event.respondWith(
      caches.open(AUDIO_CACHE).then(async cache => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && response.status === 200) {
            cache.put(request, response.clone()).then(trimAudioCache).catch(() => {});
          }
          return response;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // Network-first for app shell & assets, fallback to cache offline
  event.respondWith(
    fetch(request)
      .then(response => {
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(SHELL_CACHE).then(cache => {
            cache.put(request, responseToCache);
          });
        }
        return response;
      })
      .catch(async () => {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) return cachedResponse;
        if (request.mode === 'navigate') {
          return caches.match('/');
        }
        return Response.error();
      })
  );
});
