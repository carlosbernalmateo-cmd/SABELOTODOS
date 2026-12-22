/* Siluetas de países para el juego «Formas de países». Los contornos salen del mismo mapa del Mapamundi
   y se calculan la primera vez que se usan (no al abrir la página). */
import { geoAzimuthalEqualArea, geoPath, geoArea, geoCentroid, geoDistance } from 'd3-geo';
import { feature } from 'topojson-client';
import { getTopo, COUNTRIES } from './world.js';

const BY_N = Object.fromEntries(COUNTRIES.filter(c => c.n).map(c => [c.n, c]));
const MIN_AREA = 5e-4;             // ≈ 20.000 km²: por debajo, el contorno es demasiado pequeño para reconocerlo
let SHAPES = null;
function init() {
  if (SHAPES) return SHAPES;
  const topo = getTopo(); SHAPES = {};
  for (const f of feature(topo, topo.objects.countries).features) {
    let c = f.id ? BY_N[String(f.id).padStart(3, '0')] : null;
    if (!c && f.properties?.name === 'Kosovo') c = COUNTRIES.find(x => x.c === 'XK');
    if (c) SHAPES[c.c] = f;
  }
  return SHAPES;
}
/* polígonos que se dibujan: el mayor y los cercanos que no sean minúsculos (así no sale la Guayana en Francia ni Alaska en EE. UU.) */
function mainPolys(f) {
  const g = f.geometry; const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const items = polys.map(coordinates => { const p = { type: 'Polygon', coordinates }; return { coordinates, p, a: geoArea(p), c: geoCentroid(p) }; }).sort((x, y) => y.a - x.a);
  const big = items[0]; const reach = 0.3 + 1.2 * Math.sqrt(big.a / Math.PI);
  return items.filter(it => it === big || (it.a >= big.a * 0.02 && geoDistance(it.c, big.c) <= reach));
}
const CACHE = {};
/** Trazado SVG (viewBox 0 0 200 200) de un país, o null si no hay contorno. */
export function silhouette(code) {
  if (code in CACHE) return CACHE[code];
  const f = init()[code]; if (!f) return CACHE[code] = null;
  const keep = mainPolys(f); const geo = { type: 'MultiPolygon', coordinates: keep.map(k => k.coordinates) };
  const [lon, lat] = geoCentroid(geo);
  const proj = geoAzimuthalEqualArea().rotate([-lon, -lat]).fitSize([188, 188], geo).translate([100, 100]);
  // fitSize centra en [0,188]; recoloca en el centro del recuadro de 200
  const p0 = geoPath(proj); const b = p0.bounds(geo);
  proj.translate([proj.translate()[0] + 100 - (b[0][0] + b[1][0]) / 2, proj.translate()[1] + 100 - (b[0][1] + b[1][1]) / 2]);
  return CACHE[code] = geoPath(proj)(geo);
}
let POOL = null;
/** Países con silueta reconocible: [{id, c, es, cap, reg}] */
export function silPool() {
  if (POOL) return POOL; const sh = init();
  return POOL = COUNTRIES.filter(c => sh[c.c] && geoArea(sh[c.c]) >= MIN_AREA).map(c => ({ id: 'g22-' + c.c, c: c.c, es: c.es, cap: c.cap, reg: c.reg }));
}
