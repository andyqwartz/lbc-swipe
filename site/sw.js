// Service worker : l'app marche hors ligne ; les annonces passent par le réseau d'abord.
const VERSION = 'v1';
const CACHE = `lbc-swipe-${VERSION}`;
const COQUE = ['./', 'index.html', 'css/app.css', 'manifest.webmanifest',
  'js/app.js', 'js/carte.js', 'js/chargement.js', 'js/crypto.js', 'js/ecran-phrase.js', 'js/format.js',
  'js/gardees-ui.js', 'js/pile-ui.js', 'js/pile.js', 'js/stockage.js',
  'fonts/YoungSerif-Regular.ttf', 'fonts/HankenGrotesk-Variable.ttf',
  'icons/icone-192.png', 'icons/icone-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(COQUE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (ev) => {
  ev.waitUntil(caches.keys().then((noms) => Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // images Leboncoin : jamais en cache
  if (url.pathname.endsWith('/annonces.enc.json')) {
    ev.respondWith(fetch(req).then((rep) => {
      if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(req, copie)); }
      return rep;
    }).catch(() => caches.match(req).then((m) => m ?? Response.error())));
    return;
  }
  ev.respondWith(caches.match(req, { ignoreSearch: true }).then((m) => m ?? fetch(req)));
});
