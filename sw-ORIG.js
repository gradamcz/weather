const staticCacheName = 'weather-v29';
const urls2ToCache = [
  './',
  './index.html',
  './manifestweather.json',
  './css/weather.css',
  './js/weather.js',
  './images/webcam.png',
  './images/noaa_logo.png',
  './images/small/Coast_Guard.png',
  './images/bridge-48.png',
  './images/boat-48.png',
  './images/Animated-lightningT.gif',
  './images/Animated-rainT.gif',
  './images/Animated-Waves.gif',
  './Gratech-192.png'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(staticCacheName).then(cache =>
      Promise.all(
        urls2ToCache.map(url =>
          cache.add(url).catch(() => console.warn('Skipped missing cache file:', url))
        )
      )
    )
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== staticCacheName)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const isAppShell =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('index.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css');

  // Network-First for HTML, JS, and CSS (falls back to cache when offline)
  if (isAppShell && url.origin === self.location.origin) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const copy = response.clone();
          caches.open(staticCacheName).then(cache => cache.put(event.request, copy));
          return response;
        })
        .catch(() =>
          caches.match(event.request).then(res => res || caches.match('./index.html'))
        )
    );
    return;
  }

  // Cache-First for static icons and GIFs
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});
