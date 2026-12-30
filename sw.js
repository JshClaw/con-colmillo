/* Con Colmillo, guardado en el celular: primero busca lo que ya está guardado y solo si falta sale a internet. Así sigue jugando aunque la página ya no exista. */
const CAJA = 'con-colmillo', BASE = new URL('./', self.location).href;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(BASE) || u.pathname.endsWith('/lista.json') || u.search && e.request.mode !== 'navigate') return;   // con ?huella es la descarga misma: esa sí va a internet
  const clave = e.request.mode === 'navigate' ? BASE + 'index.html' : u.origin + u.pathname;
  e.respondWith(caches.open(CAJA).then(c => c.match(clave)).then(r => r || fetch(e.request)));
});
