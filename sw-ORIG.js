const staticCacheName = 'weather-v23';
const urls2ToCache = [
  './',
  './index.html',
  './images/PGSC.png',
  './images/webcam.png',
  './images/Animated-lightningT.gif',
  './images/Animated-Waves.gif',
  './images/boat-48.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(staticCacheName).then(cache => {
      return cache.addAll(urls2ToCache);
    })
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

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== staticCacheName)
          .map(key => caches.delete(key))
      )
    )
  );
});