const staticCacheName = 'weather-v24';
const urls2ToCache = [
  './',
  './index.html',
  './manifestweather.json',
  './css/maincommon.min.css',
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
  if (event.request.mode === 'navigate' || event.request.url.endsWith('index.html')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const copy = response.clone();
          caches.open(staticCacheName).then(cache => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match(event.request).then(res => res || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});