// Ține fișierele aplicației pe telefon, ca să meargă și fără internet.
// Datele tale sunt în localStorage și nu trec niciodată pe aici.
const CACHE = 'buget-v3';
const APP_FILES = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP_FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const fresh = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => undefined);
    if (hit) { e.waitUntil(fresh); return hit; }
    return (await fresh) || (await c.match('index.html')) || Response.error();
  }));
});
