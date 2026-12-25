// Rellena plantillas de 5×5 con las palabras de src/data_crucigrama_palabras.js y AÑADE crucigramas
// al final de src/data_crucigrama.js (los ya publicados no se mueven: el número del día es la posición).
//   node tools/gen-crucigramas.mjs 200
import fs from 'node:fs';
import { PALABRAS } from '../src/data_crucigrama_palabras.js';

const PLANTILLAS = [
  '...#./#..../...../....#/.#...',
  '#..../.#.../...../...#./....#',
  '...../##.../...../...##/.....',
  '##.../##.../...../...##/...##',
  '#..../...#./...../.#.../....#',
  '...##/...#./...../.#.../##...',
  '...../...##/...../##.../.....',
  '#..../##.../...../...##/....#',
  '....#/.#.../...../...#./#....',
  '...../.#.#./...../.#.#./.....',
];
const SOLO = process.argv[3];   // opcional: usar solo esta plantilla
const words = PALABRAS.trim().split('\n').map(l => l.split('|')[0]);
const byLen = {}; for (const w of words) (byLen[w.length] ||= []).push(w);
const idx = {}; for (const w of words) [...w].forEach((ch, k) => (idx[w.length + ':' + k + ch] ||= new Set()).add(w));
const file = new URL('../src/data_crucigrama.js', import.meta.url);
let old = [];
try { old = fs.readFileSync(file, 'utf8').split('`')[1].trim().split('\n').filter(Boolean); } catch {}
const total = Number(process.argv[2] || 200);

let seed = 7 + old.length;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function slots(t) {
  const g = t.split('/'); const out = [];
  for (const d of [0, 1]) for (let a = 0; a < 5; a++) {
    let cur = [];
    for (let b = 0; b <= 5; b++) {
      const r = d ? b : a, c = d ? a : b;
      if (b < 5 && g[r][c] === '.') cur.push(r * 5 + c);
      else { if (cur.length > 1) out.push(cur); cur = []; }
    }
  }
  if (out.some(s => s.length < 3)) throw new Error('hueco de 2 letras en ' + t);
  return out;
}
const uso = {}, parejas = [], MAX = 24;
const apunta = s => { for (const w of palabrasDe(s)) uso[w] = (uso[w] || 0) + 1; parejas.push(new Set(palabrasDe(s))); };
const palabrasDe = s => { const x = s.replace(/\//g, ''); return slots(s.replace(/[^#/]/g, '.')).map(sl => sl.map(i => x[i]).join('')); };
old.forEach(apunta);

function fill(t) {
  const S = slots(t), grid = Array(25).fill(''), used = new Set(); let steps = 0;
  const cands = sl => {
    let base = null;
    sl.forEach((i, k) => { if (!grid[i]) return; const set = idx[sl.length + ':' + k + grid[i]]; if (!set) base = new Set(); else if (!base || set.size < base.size) base = set; });
    return [...(base || byLen[sl.length])].filter(w => !used.has(w) && (uso[w] || 0) < MAX && sl.every((i, k) => !grid[i] || grid[i] === w[k]));
  };
  const go = n => {
    if (n === S.length) return true;
    if (++steps > 800) return false;
    let best = null, bc = null;
    for (const sl of S) {
      if (sl.done) continue;
      const c = cands(sl); if (!bc || c.length < bc.length) { best = sl; bc = c; if (!c.length) return false; }
    }
    // primero las menos usadas, con algo de azar
    const orden = shuffle(bc).sort((a, b) => (uso[a] || 0) - (uso[b] || 0)).slice(0, 25);
    for (const w of orden) {
      const prev = best.map(i => grid[i]);
      best.forEach((i, k) => grid[i] = w[k]); used.add(w); best.done = true;
      if (go(n + 1)) return true;
      best.forEach((i, k) => grid[i] = prev[k]); used.delete(w); best.done = false;
    }
    return false;
  };
  if (!go(0)) return null;
  const cells = t.replace(/\//g, '').split('').map((ch, i) => ch === '#' ? '#' : grid[i]);
  return [0, 1, 2, 3, 4].map(r => cells.slice(r * 5, r * 5 + 5).join('')).join('/');
}

function guarda() { fs.writeFileSync(file, `/* Crucigramas del Crucigrama mini, uno por línea (5 filas separadas por «/», # = casilla negra).
   El de cada día es el de su posición: añade al final con tools/gen-crucigramas.mjs y no borres líneas. */
export const CRUCIGRAMAS = \`
${[...old, ...nuevos].join('\n')}
\`.trim().split('\\n');
`); }
const nuevos = [], fails = {};
for (let tries = 0; old.length + nuevos.length < total && tries < 60000; tries++) {
  const k = (old.length + nuevos.length) % PLANTILLAS.length;
  const t = SOLO || PLANTILLAS[(k + (fails[k] > 40 ? Math.floor(rnd() * 8) : 0)) % PLANTILLAS.length];
  const s = fill(t);
  const ws = s && palabrasDe(s);
  // ninguna palabra demasiadas veces y nunca dos crucigramas parecidos
  if (!s || new Set(ws).size !== ws.length || ws.some(w => (uso[w] || 0) >= MAX) || parejas.some(p => ws.filter(w => p.has(w)).length > 5)) { fails[k] = (fails[k] || 0) + 1; continue; }
  fails[k] = 0; nuevos.push(s); apunta(s); if (nuevos.length % 5 === 0) guarda();
}
guarda();
const v = Object.values(uso);
console.log(`${old.length + nuevos.length} crucigramas, ${v.length} palabras distintas, la más repetida ${Math.max(...v)} veces`);
