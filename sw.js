const CACHE_VERSION = 'circuit-static-v1.2.2';
const ASSETS = [
  './', './index.html', './gear.js', './bloc.js', './diagrams.js', './app.css', './app.js', './data.js', './profiles.js', './db.js',
  './circuit.js', './session.js', './workout.js', './audio.js', './generator.js', './transfer.js', './shared-library.js', './manifest.webmanifest', './assets/icon-192.png', './assets/icon-512.png',
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(ASSETS.map(asset=>new Request(asset,{cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('circuit-static-') && k !== CACHE_VERSION).map(k => caches.delete(k)))),
    self.clients.claim(),
  ]));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Shared catalogue always goes to the network, never to the offline cache.
  if(new URL(req.url).pathname===new URL('./shared/catalog.json',self.registration.scope).pathname){event.respondWith(fetch(req,{cache:'no-store'}));return;}
  // Ressources mises en cache à l'installation. Aucune donnée utilisateur ne transite par le SW.
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(response => {
    if (response.ok && response.type === 'basic') {
      const clone = response.clone();
      event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.put(req, clone)));
    }
    return response;
  }).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
