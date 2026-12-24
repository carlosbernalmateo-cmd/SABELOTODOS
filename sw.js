// Caché sencilla: la web se guarda la primera vez y luego abre sin conexión.
const V = 'glh-v111', FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
// preguntas y banderas (los pone publicar.mjs); el nombre cambia si cambia el contenido
const DATOS = ["datos/preguntas.52ae0762a1.json","datos/banderas.90c446a02d.txt","datos/mapa.fdf83ebdcd.txt","datos/firebase.3842e9e587.js","datos/letra1.f11d729bb0.woff2","datos/letra2.a389d97de5.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })).concat(DATOS))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return; // Firebase y otros servicios externos: no se tocan
  // La página se revalida siempre con el servidor: GitHub Pages deja guardarla 10 minutos y se veía la versión anterior.
  e.respondWith(fetch(e.request, e.request.mode === 'navigate' ? { cache: 'no-cache' } : {}).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(m => m || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
