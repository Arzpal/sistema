// Primero la red (para recibir cambios), y la copia guardada cuando no hay internet. Los datos (api.github.com) nunca pasan por aquí.
const C = 'sistema-5', F = ['./', 'index.html', 'estilo.css', 'datos.js', 'logica.js', 'arte.js', 'nube.js', 'app.js', 'manifest.webmanifest', 'img/normal.webp', 'img/pensativo.webp', 'img/joystick.webp', 'img/asombrado.webp', 'img/decepcion.webp', 'img/serio.webp', 'icono-180.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sistema-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), letra = /^fonts\.g(oogleapis|static)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !letra)) return;
  const red = () => fetch(e.request, letra ? {} : { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; });
  e.respondWith(letra ? caches.match(e.request).then(r => r || red()) : red().catch(() => caches.match(e.request, { ignoreSearch: true })));
});
