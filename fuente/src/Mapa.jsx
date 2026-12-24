import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath, geoArea, geoCentroid, geoDistance, geoBounds, geoContains } from 'd3-geo';
import { zoom as d3zoom, zoomIdentity } from 'd3-zoom';
import { select, pointer } from 'd3-selection';
import 'd3-transition';
import { feature } from 'topojson-client';
import { Plus, Minus, Maximize2, MapPin, Star, X, Timer } from 'lucide-react';
import { getTopo, COUNTRIES } from './world.js';
import { sfx, fmt } from './core.js';
import { Flag, Burst } from './ui.jsx';
import { useClock, NextButton, DeepDive } from './shared.jsx';

/* ---------- datos del mapa (se calculan una sola vez) ---------- */
const W = 1000, H = 500;
const proj = geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'Sphere' });
const pathGen = geoPath(proj);
const BY_N = Object.fromEntries(COUNTRIES.filter(c => c.n).map(c => [c.n, c]));
const MANUAL = { TV: [179.19, -8.52] };
function largest(g) { if (g.type === 'Polygon') return g; let best = null, ba = -1; g.coordinates.forEach(c => { const p = { type: 'Polygon', coordinates: c }; const a = geoArea(p); if (a > ba) { ba = a; best = p; } }); return best; }
// Los contornos de los países se calculan la primera vez que se abre el mapa, no al cargar la página
let FEATURES = null, SHAPE = null, CENTER = null, MARKERS = null;
function initGeo() {
  if (FEATURES) return;
  const TOPO = getTopo();
  FEATURES = feature(TOPO, TOPO.objects.countries).features.map(f => {
    let c = f.id ? BY_N[String(f.id).padStart(3, '0')] : null;
    // Kosovo viene en el mapa sin código ni nombre: se reconoce porque contiene Pristina
    if (!c && !f.id && geoContains(f, [21.17, 42.66])) c = COUNTRIES.find(x => x.c === 'XK');
    return { f, code: c ? c.c : null, d: pathGen(f), area: geoArea(f) };
  });
  SHAPE = {}; FEATURES.forEach(x => { if (x.code) SHAPE[x.code] = x; });
  CENTER = {}; COUNTRIES.forEach(c => { CENTER[c.c] = MANUAL[c.c] || (SHAPE[c.c] ? geoCentroid(largest(SHAPE[c.c].f.geometry)) : null); });
  MARKERS = COUNTRIES.filter(c => MANUAL[c.c] || (SHAPE[c.c] && SHAPE[c.c].area < 3.5e-4)).map(c => ({ c: c.c, p: proj(CENTER[c.c]) }));
}
// Se llama mientras se ve el menú del Mapamundi, para que «¡A jugar!» no se quede pillado en el móvil
export const prepararMapa = () => initGeo();
// Para las pruebas: ningún país preguntable puede quedarse sin sitio en el mapa
export function paisesSinSitio() { initGeo(); return COUNTRIES.filter(c => !CENTER[c.c]).map(c => c.c); }
const VERTS = {};
function vertsOf(code) {
  initGeo();
  if (VERTS[code]) return VERTS[code]; const out = []; const s = SHAPE[code];
  if (s) (function walk(a) { if (typeof a[0] === 'number') out.push(a); else a.forEach(walk); })(s.f.geometry.coordinates);
  if (!out.length && CENTER[code]) out.push(CENTER[code]);
  return VERTS[code] = out;
}
export const MAP_REGIONS = {
  'Mundo': null, 'Europa': [-25, 34, 45, 71], 'Asia': [25, -11, 150, 56], 'África': [-20, -36, 54, 38],
  'América': [-170, -57, -30, 75], 'Oceanía': [110, -48, 180, 0],
};
export const inRegion = (c, region) => region === 'Mundo' || !region ? true
  : region === 'América' ? c.reg.some(r => ['Norteamérica', 'Centroamérica y Caribe', 'Sudamérica'].includes(r)) : c.reg.includes(region);
export const MAP_POOL = COUNTRIES.map(c => ({ id: 'g7-' + c.c, c: c.c, es: c.es, cap: c.cap, reg: c.reg }));

let lastTransform = null; // el zoom se conserva entre preguntas
function boxTransform(box) {
  const [x0, y0, x1, y1] = box; const a = proj([x0, y1]), b = proj([x1, y0]);
  const k = Math.min(40, 0.92 * Math.min(W / (b[0] - a[0]), H / (b[1] - a[1])));
  return zoomIdentity.translate(W / 2 - k * (a[0] + b[0]) / 2, H / 2 - k * (a[1] + b[1]) / 2).scale(k);
}
function nearestKm(code, ll) { let m = Infinity; for (const v of vertsOf(code)) { const d = geoDistance(ll, v); if (d < m) m = d; } return Math.round(m * 6371); }

const LAND = ['#fbd5d9', '#fdebb5', '#cdeccd', '#c9e1ff', '#e1d3ff', '#ffd9bd', '#bfeae3', '#f5cfe9'];
const LAND_D = ['#6b3d4b', '#6d5d30', '#3a6642', '#35598a', '#52448a', '#7a5236', '#30665f', '#7a4268'];
const landVars = code => { if (!code) return undefined; const i = (code.charCodeAt(0) * 31 + (code.charCodeAt(1) || 0) * 17) % 8; return { '--c': LAND[i], '--cd': LAND_D[i] }; };
export function RoundG7({ r, timed, sound, onResult, onNext, nextLabel, claude, region = 'Mundo' }) {
  initGeo();
  const svgRef = useRef(null), gRef = useRef(null), zoomRef = useRef(null);
  const [k, setK] = useState(lastTransform?.k || 1);
  const [answer, setAnswer] = useState(null); // {code, ll, ok, km, pts}
  const [burst, setBurst] = useState(0);
  const limit = timed ? 20 : 0;
  const clock = useClock(answer === null, limit, () => submit(null, null));

  useEffect(() => {
    const svg = select(svgRef.current);
    const z = d3zoom().scaleExtent([1, 40]).translateExtent([[-W * 0.1, -H * 0.1], [W * 1.1, H * 1.1]]).clickDistance(6)
      .on('zoom', (e) => { select(gRef.current).attr('transform', e.transform); lastTransform = e.transform; setK(e.transform.k); });
    // con `slice` en móvil solo se ve el centro del lienzo: el zoom tiene que saberlo para dejar llegar a los bordes
    z.extent(function () { const r = this.getBoundingClientRect(), s = Math.max(r.width / W, r.height / H) || 1, w = r.width / s || W, h = r.height / s || H;
      return [[(W - w) / 2, (H - h) / 2], [(W + w) / 2, (H + h) / 2]]; });
    zoomRef.current = z; svg.call(z).on('dblclick.zoom', null);
    const box = MAP_REGIONS[region];
    const t0 = lastTransform && lastTransform.region === region ? lastTransform : box ? boxTransform(box) : zoomIdentity;
    svg.call(z.transform, t0); if (lastTransform) lastTransform.region = region;
    return () => svg.on('.zoom', null);
  }, []);
  const zoomBy = (f) => select(svgRef.current).transition().duration(250).call(zoomRef.current.scaleBy, f);
  const reset = () => select(svgRef.current).transition().duration(500).call(zoomRef.current.transform, MAP_REGIONS[region] ? boxTransform(MAP_REGIONS[region]) : zoomIdentity);

  function submit(code, ll) {
    if (answer) return;
    const ok = code === r.c;
    let km = 0, pts = 0;
    if (ok) { const speed = Math.max(0, Math.round(50 * (1 - clock.since() / 12))); pts = 150 + speed; setBurst(b => b + 1); sfx('great', sound); }
    else {
      km = ll ? nearestKm(r.c, ll) : null;
      pts = ll ? Math.max(0, Math.round(100 * (1 - km / 2500))) : (timed ? -50 : 0);
      sfx(pts > 50 ? 'ok' : 'bad', sound);
    }
    setAnswer({ code, ll, ok, km, pts, timeout: !ll });
    onResult(ok, pts);
    // encuadrar el país correcto (y el clic)
    const pts2 = [CENTER[r.c]].concat(ll ? [ll] : []).map(p => proj(p));
    const s = SHAPE[r.c]; let bx = s ? pathGen.bounds(s.f) : [[pts2[0][0], pts2[0][1]], [pts2[0][0], pts2[0][1]]];
    pts2.forEach(p => { bx = [[Math.min(bx[0][0], p[0]), Math.min(bx[0][1], p[1])], [Math.max(bx[1][0], p[0]), Math.max(bx[1][1], p[1])]]; });
    const bw = Math.max(bx[1][0] - bx[0][0], 20), bh = Math.max(bx[1][1] - bx[0][1], 12);
    const kk = Math.max(1, Math.min(18, 0.7 * Math.min(W / bw, H / bh)));
    const cx = (bx[0][0] + bx[1][0]) / 2, cy = (bx[0][1] + bx[1][1]) / 2;
    select(svgRef.current).transition().duration(900).call(zoomRef.current.transform, zoomIdentity.translate(W / 2 - kk * cx, H / 2 - kk * cy).scale(kk));
  }
  // teclado (F21): flechas mueven el mapa, +/− acercan y Enter elige lo que queda en la mira del centro
  const teclado = (e) => {
    const z = zoomRef.current, svg = select(svgRef.current), paso = 40 / (lastTransform?.k || 1);
    const d = { ArrowLeft: [paso, 0], ArrowRight: [-paso, 0], ArrowUp: [0, paso], ArrowDown: [0, -paso] }[e.key];
    if (d) { e.preventDefault(); svg.call(z.translateBy, ...d); return; }
    if (e.key === '+' || e.key === '-') { e.preventDefault(); svg.call(z.scaleBy, e.key === '+' ? 1.5 : 1 / 1.5); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); e.stopPropagation(); if (answer) return;   // sin esto, el mismo Enter pasa de pregunta
    const caja = svgRef.current.getBoundingClientRect(), bajo = document.elementFromPoint(caja.left + caja.width / 2, caja.top + caja.height / 2);
    const t = lastTransform || zoomIdentity;
    submit(bajo?.dataset?.code || null, proj.invert([(W / 2 - t.x) / t.k, (H / 2 - t.y) / t.k]));
  };
  const onMapClick = (e, code) => {
    if (answer) return;
    const [px, py] = pointer(e, svgRef.current); const t = lastTransform || zoomIdentity;
    const ll = proj.invert([(px - t.x) / t.k, (py - t.y) / t.k]);
    submit(code, ll);
  };
  // convierte coordenadas del clic en el sistema del viewBox
  useEffect(() => { const el = svgRef.current; if (!el) return; }, []);

  const elapsed = clock.elapsed; const frac = limit ? Math.max(0, 1 - elapsed / limit) : Math.max(0, 1 - elapsed / 12);
  const lineD = answer && answer.ll && !answer.ok && CENTER[r.c] ? pathGen({ type: 'LineString', coordinates: [answer.ll, CENTER[r.c]] }) : null;
  const clickP = answer?.ll ? proj(answer.ll) : null;
  return <div className="relative">
    <Burst k={burst} />
    <div className="flex items-center gap-4 mb-3">
      <Flag iso={r.c} className="h-12 sm:h-14 shadow-lg !rounded-lg" />
      <div className="min-w-0"><div className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-800 dark:text-sky-200">Toca en el mapa</div>
        <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-none truncate">{r.es}</div></div>
      {limit > 0 && !answer && <span className={`ml-auto text-sm font-bold tabular-nums px-3 h-9 grid place-items-center rounded-full ${frac < .25 ? 'bg-rose-500 text-white' : 'glass'}`}><Timer className="inline w-4 h-4 mr-1" />{Math.ceil(limit - elapsed)}</span>}
    </div>
    {limit > 0 && <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-clip mb-3"><div className={`h-full ${limit ? 'bg-sky-500' : 'bg-gradient-to-r from-yellow-400 to-sky-500'} transition-[width] duration-100 ease-linear`} style={{ width: `${(answer ? 0 : frac) * 100}%` }} /></div>}
    <div className="relative rounded-[24px] overflow-clip border border-sky-900/10 dark:border-white/10 shadow-xl map-ocean select-none touch-none">
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="peer block w-full h-[min(56dvh,460px)] sm:h-auto sm:aspect-[2/1] cursor-crosshair" role="img" aria-label="Mapamundi: toca el país. Con teclado: flechas para moverte, más y menos para acercar, Enter para elegir el centro" tabIndex={0} onKeyDown={teclado}>
        <rect width={W} height={H} fill="transparent" onClick={e => onMapClick(e, null)} />
        <g ref={gRef}>
          <path d={pathGen({ type: 'Sphere' })} className="map-sphere" onClick={e => onMapClick(e, null)} />
          {FEATURES.map((x, i) => <path key={i} d={x.d} data-code={x.code || undefined} vectorEffect="non-scaling-stroke" onClick={e => onMapClick(e, x.code)} style={landVars(x.code)}
            className={`map-land ${!x.code ? 'map-np' : ''} ${answer && x.code === r.c ? 'map-ok' : ''} ${answer && !answer.ok && x.code && x.code === answer.code ? 'map-bad' : ''}`} />)}
          {MARKERS.map(m => <g key={m.c}>
            <circle cx={m.p[0]} cy={m.p[1]} r={Math.max(1.2, 4.5 / k)} vectorEffect="non-scaling-stroke" style={landVars(m.c)} className={`map-mk ${answer && m.c === r.c ? 'map-ok' : ''} ${answer && !answer.ok && m.c === answer.code ? 'map-bad' : ''}`} />
            <circle cx={m.p[0]} cy={m.p[1]} r={12 / k} data-code={m.c} fill="transparent" onClick={e => onMapClick(e, m.c)} />
          </g>)}
          {lineD && <path d={lineD} fill="none" className="map-line" vectorEffect="non-scaling-stroke" />}
          {clickP && !answer.ok && <circle cx={clickP[0]} cy={clickP[1]} r={5 / k} className="map-click" vectorEffect="non-scaling-stroke" />}
          {answer && (() => { const p = proj(CENTER[r.c]); return <g transform={`translate(${p[0]} ${p[1]}) scale(${1 / k})`} className="pointer-events-none"><circle r="16" className="map-pulse" /><path d="M0 0c-6-8-10-12-10-18a10 10 0 1 1 20 0c0 6-4 10-10 18z" className="map-pin" /><circle cy="-18" r="3.5" fill="white" /></g>; })()}
        </g>
      </svg>
      <div aria-hidden="true" className="hidden peer-focus-visible:block pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 border-black ring-2 ring-white" />
      <div className="absolute right-3 top-3 flex flex-col gap-1.5">
        {[[Plus, () => zoomBy(2), 'Acercar'], [Minus, () => zoomBy(0.5), 'Alejar'], [Maximize2, reset, 'Ver toda la región']].map(([I, f, l]) => <button type="button" key={l} onClick={f} aria-label={l} className="h-11 w-11 grid place-items-center rounded-xl glass-strong shadow-md active:scale-95"><I className="w-4 h-4" /></button>)}
      </div>
      {!answer && <div className="absolute left-3 bottom-3 text-[11px] font-semibold px-2.5 py-1 rounded-lg glass-strong">Pellizca o usa la rueda para hacer zoom</div>}
    </div>
    {answer && <MapResult r={r} answer={answer} onNext={onNext} nextLabel={nextLabel} claude={claude} />}
  </div>;
}
function MapResult({ r, answer, onNext, nextLabel, claude }) {
  initGeo();
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; if (el) { const b = el.getBoundingClientRect(); if (b.top > innerHeight - 160) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, []);
  const clicked = answer.code && COUNTRIES.find(c => c.c === answer.code);
  return <div ref={ref} className="mt-4 space-y-3 animate-rise">
    <div className={`flex items-center gap-3 p-4 rounded-2xl ${answer.ok ? 'bg-emerald-500/10 text-emerald-900 dark:text-emerald-100' : answer.pts > 0 ? 'bg-amber-500/10 text-amber-900 dark:text-amber-100' : 'bg-rose-500/10 text-rose-900 dark:text-rose-100'}`}>
      <span className={`h-11 w-11 grid place-items-center rounded-xl shrink-0 text-white ${answer.ok ? 'bg-emerald-500' : answer.pts > 0 ? 'bg-amber-500' : 'bg-rose-500'}`}>{answer.ok ? <Star className="w-5 h-5 fill-current" /> : answer.timeout ? <Timer className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}</span>
      <div className="flex-1 text-sm leading-snug">{answer.ok ? <><b className="text-base">¡Justo ahí!</b><br /><span className="opacity-80">{r.es} · capital: {r.cap}</span></>
        : answer.timeout ? <><b className="text-base">¡Se acabó el tiempo!</b><br /><span className="opacity-80">{r.es} está marcado en el mapa.</span></>
        : <><b className="text-base">{answer.km < 300 ? '¡Casi!' : answer.km < 1200 ? 'Cerca' : 'Lejos'}: a {fmt(answer.km)} km</b><br /><span className="opacity-80">Tocaste {clicked ? clicked.es : 'el mar'}. {r.es} es el marcado (capital: {r.cap}).</span></>}</div>
      <div className="font-display text-2xl font-extrabold tabular-nums">{answer.pts > 0 ? '+' : ''}{fmt(answer.pts)}</div>
    </div>
    <DeepDive key={r.id} claude={claude} prompt={`En español de España y en 4-5 frases, explica dónde está ${r.es} (con qué países y mares limita) y da un truco para recordarlo en el mapa, más un dato curioso verificable. Sin markdown.`} />
    <NextButton onClick={onNext} label={nextLabel} className="bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-sky-600/25" />
  </div>;
}
