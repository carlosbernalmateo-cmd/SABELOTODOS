// Caché sencilla: la web se guarda la primera vez y luego abre sin conexión.
const V = 'glh-v146', FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
// preguntas y banderas (los pone publicar.mjs); el nombre cambia si cambia el contenido
const DATOS = ["datos/preguntas.c4ea31d69f.json","datos/banderas.90c446a02d.txt","datos/mapa.fdf83ebdcd.txt","datos/firebase.3842e9e587.js","datos/letra1.f11d729bb0.woff2","datos/letra2.a389d97de5.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })).concat(DATOS))).then(() => self.skipWaiting())); });
// lo leído en Aprender tiene su propia caché: no se borra al publicar una versión nueva
const APR = 'glh-aprender', ESPERA = 3000;
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== APR).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // Firebase y otros servicios externos: no se tocan
  const pagina = e.request.mode === 'navigate';
  // los datos llevan la huella del contenido en el nombre: si está guardado, vale
  if (url.pathname.includes('/datos/')) { e.respondWith(caches.match(e.request).then(m => m || fetch(e.request))); return; }
  const cache = url.pathname.includes('/aprender/') ? APR : V;
  // La página se revalida siempre con el servidor: GitHub Pages deja guardarla 10 minutos y se veía la versión anterior.
  const red = fetch(e.request, pagina ? { cache: 'no-cache' } : {}).then(r => { if (r.ok) { const c = r.clone(); caches.open(cache).then(x => x.put(e.request, c)); } return r; });
  const guardada = () => caches.match(e.request).then(m => m || (pagina ? caches.match('./index.html') : undefined));
  e.waitUntil(red.catch(() => { }));
  // con mala cobertura no se espera más de 3 s si ya hay copia
  const lenta = new Promise(res => setTimeout(() => guardada().then(m => m && res(m)), ESPERA));
  e.respondWith(Promise.race([red.catch(() => guardada().then(m => m || Response.error())), lenta]));
});
