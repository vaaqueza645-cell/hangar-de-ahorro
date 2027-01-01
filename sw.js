// Guarda el juego completo en el celular para abrirlo sin internet. preparar-app.mjs llena VERSION y ARCHIVOS.
const VERSION = '1be97690', ARCHIVOS = ["./","estilo.css","app.js","logica.js","modelos.js","suave.js","cabeza.js","robot.js","heroe.js","bestias.js","mutantes.js","ren.js","poderes.js","ciudad.js","comic.js","escena.js","musica.js","charla.js","claude-sdk.js","juego.js","app.webmanifest","iconos/icono-180.png","iconos/icono-192.png","iconos/icono-512.png"], MUSICA = ["musica/atardecer.m4a?m=b08afe10","musica/entrenar.m4a?m=b03fa623","musica/neon.m4a?m=bddad51b","musica/puerto.m4a?m=bf339ae9","musica/golpe.m4a?m=a8251cad"];
const MIA = 'hangar-' + VERSION, FIJA = 'hangar-fijo-1';
const TRES = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const LETRAS = 'https://fonts.googleapis.com/css2?family=Saira:wght@400..700&family=Saira+Condensed:wght@600;700;800&display=swap';

async function fijo(c, url) {
  if (await c.match(url)) return; const r = await fetch(url, { mode: 'cors', credentials: 'omit' }); if (!r.ok) throw new Error(url); await c.put(url, r);
}
async function letras(c) {
  await fijo(c, LETRAS); const css = await (await c.match(LETRAS)).text();
  // Solo el alfabeto latino: es el que usa el juego
  const urls = css.split('/*').filter(b => /^\s*latin\s*\*\//.test(b)).flatMap(b => [...b.matchAll(/url\(([^)]+)\)/g)].map(m => m[1].replace(/['"]/g, '')));
  await Promise.all([...new Set(urls)].map(u => fijo(c, u)));
}
// Las canciones pesan más: se guardan una sola vez y no se vuelven a bajar con cada versión. Si alguna falla, el juego se instala igual.
async function canciones(c) {
  const van = new Set(MUSICA.map(m => new URL(m, location).href)); for (const k of await c.keys()) if (k.url.includes('/musica/') && !van.has(k.url)) await c.delete(k);
  for (const u of van) await fijo(c, u).catch(() => {});
}
// Cada versión vive entera en su propia caja y la página pide sus archivos con ?v=, así nunca se mezclan dos versiones.
addEventListener('install', e => { skipWaiting(); e.waitUntil((async () => {
  const otras = (await caches.keys()).filter(k => k.startsWith('hangar-') && k !== FIJA && k !== MIA); await Promise.all(otras.slice(0, -1).map(k => caches.delete(k)));
  const c = await caches.open(MIA), f = await caches.open(FIJA);
  await Promise.all([c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' }))), fijo(f, TRES), letras(f).catch(() => {})]); await canciones(f).catch(() => {});
})()); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return;
  const casa = u.origin === location.origin, letra = /^fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if (!casa && !letra && q.url !== TRES) return;
  e.respondWith((async () => {
    if (casa && u.searchParams.has('m')) { const c = await caches.open(FIJA), g = await c.match(q.url); if (g) return g; const r = await fetch(q.url); if (r.status === 200) c.put(q.url, r.clone()); return r; }
    if (casa) { const v = u.searchParams.get('v'), k = v ? 'hangar-' + v : MIA, g = await caches.match(q.mode === 'navigate' ? new URL('./', location).href : q, { cacheName: q.mode === 'navigate' ? MIA : k, ignoreSearch: true }); return g || fetch(q); }
    const c = await caches.open(FIJA), g = await c.match(q.url); if (g) return g;
    const r = await fetch(q.url, { mode: 'cors', credentials: 'omit' }); if (r.ok) c.put(q.url, r.clone()); return r;
  })());
});
