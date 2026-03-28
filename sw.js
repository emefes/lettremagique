// LettreMagique — Service Worker
// Met en cache tous les fichiers pour un fonctionnement 100 % hors-ligne

const CACHE_NAME = 'lettremagique-v1';

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
];

// ── Installation : mise en cache des ressources ──────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())   // activation immédiate
  );
});

// ── Activation : suppression des anciens caches ──────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())  // prend le contrôle immédiatement
  );
});

// ── Fetch : cache-first, réseau en secours ───────────────────
self.addEventListener('fetch', event => {
  // Ignorer les requêtes non-GET et les extensions Chrome
  if (event.request.method !== 'GET') return;
  if (event.request.url.startsWith('chrome-extension://')) return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      // Pas en cache : aller chercher sur le réseau et mettre à jour le cache
      return fetch(event.request).then(response => {
        if (!response || response.status !== 200 || response.type === 'opaque')
          return response;

        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      });
    }).catch(() => {
      // Hors-ligne et non en cache → retourner index.html (navigation)
      if (event.request.destination === 'document')
        return caches.match('./index.html');
    })
  );
});
