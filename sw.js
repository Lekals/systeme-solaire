/* Hors ligne.
   Le code passe d'abord par le réseau, pour toujours avoir la dernière version ; la copie locale sert de secours.
   Images, police et moteur 3D changent rarement : copie locale d'abord. Changer STATIC si l'un d'eux est modifié. */
const CODE = 'code', STATIC = 'fichiers-1';
const PAGE = ['./', 'app.js', 'worlds.js', 'messier.js', 'scenes.js', 'glass.js', 'installer.js', 'manifest.webmanifest'];
const FILES = ['vendor/three.min.js', 'fonts/jost.woff2', 'icons/icone.svg', 'tex/anneaux.png',
  ...['soleil', 'mercure', 'venus', 'terre', 'nuit', 'mer', 'nuages', 'lune', 'mars', 'jupiter', 'saturne', 'uranus', 'neptune'].map(n => `tex/${n}.jpg`)];
const fresh = urls => urls.map(u => new Request(u, { cache: 'reload' }));

self.addEventListener('install', e => e.waitUntil((async () => {
  await (await caches.open(STATIC)).addAll(FILES);
  await (await caches.open(CODE)).addAll(fresh(PAGE));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('fichiers-') && k !== STATIC) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const lasting = /^(tex|vendor|fonts|icons)\//.test(url.pathname.slice(scope.pathname.length));
  e.respondWith(lasting ? local(e.request) : network(e.request));
});
async function local(request) {
  const box = await caches.open(STATIC), kept = await box.match(request); if (kept) return kept;
  const got = await fetch(request); if (got.ok) await box.put(request, got.clone()); return got;
}
async function network(request) {
  const box = await caches.open(CODE), key = request.mode === 'navigate' ? './' : request;
  try { const got = await fetch(request, request.mode === 'navigate' ? {} : { cache: 'no-cache' }); if (got.ok && !got.redirected) await box.put(key, got.clone()); return got; }
  catch (err) { const kept = await box.match(key, { ignoreSearch: true }); if (kept) return kept; throw err; }
}
