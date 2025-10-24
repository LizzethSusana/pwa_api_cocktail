const CACHE_NAME = 'cocktail-appshell-v3';
const ASSETS = [
  './',
  './index.html',
  './main.js',
  './img/img_offline.jpg',
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js'
];

// INSTALAR — precachear App Shell
self.addEventListener('install', event => {
  console.log('[SW] Instalando...');
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => console.log('[SW] AppShell cacheado'))
      .catch(err => console.error('[SW] Error cacheando:', err))
  );
});

// ACTIVAR — limpiar versiones antiguas
self.addEventListener('activate', event => {
  console.log('[SW] Activando...');
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(key => key !== CACHE_NAME && caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

// FETCH — API y App Shell
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  // API: intenta red, si falla, devuelve un mock offline
  if (url.origin.includes('thecocktaildb.com')) {
    event.respondWith(
      fetch(req).catch(() => {
        const offlineMock = {
          error: 'offline',
          drinks: [
            {
              strDrink: "Modo Offline Activo",
              strDrinkThumb: "./img/img_offline.jpg",
              strCategory: "Sin conexión",
              strAlcoholic: "Desconocido",
              strGlass: "N/A"
            }
          ]
        };
        return new Response(JSON.stringify(offlineMock), {
          headers: { 'Content-Type': 'application/json' },
          status: 200
        });
      })
    );
    return;
  }

  // APP SHELL: busca en cache o red
  event.respondWith(
    caches.match(req).then(cached => cached || fetch(req))
  );
});
