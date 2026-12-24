// Genera src/data_retos.js: las 10 preguntas de cada semana, fijas, para que no cambien al añadir preguntas.
import fs from 'node:fs';
import { QBANK } from '../src/banks.js';
import { weekKey } from '../src/profile.js';
const CATS = ['Geografía', 'Historia', 'Ciencia', 'Arte y cultura', 'Curiosidades'];
const h = t => { let x = 2166136261; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
const ruta = new URL('../src/data_retos.js', import.meta.url);
// las semanas ya fijadas no se tocan
const ya = fs.existsSync(ruta) ? JSON.parse(fs.readFileSync(ruta, 'utf8').split('export const RETOS = ')[1].replace(/;\s*$/, '')) : {};
const usadas = new Set(Object.values(ya).flat());
const pool = {}; for (const c of CATS) for (const d of ['Media', 'Difícil']) pool[c + d] = QBANK.g4.filter(r => r.cat === c && r.d === d).sort((a, b) => h('reto' + a.id) - h('reto' + b.id));
const out = { ...ya };
for (let i = 0; i < 80; i++) {
  const wk = weekKey(new Date(2026, 11, 21 + 7 * i, 12));
  if (out[wk]) continue;
  out[wk] = CATS.flatMap(c => ['Media', 'Difícil'].map(d => { const r = [pool[c + d], pool[c + 'Media'], pool[c + 'Difícil'], QBANK.g4.filter(x => x.cat === c)].flat().find(r => !usadas.has(r.id)); if (!r) throw new Error('faltan preguntas ' + c + d); usadas.add(r.id); return r.id; }))
    .sort((a, b) => h(wk + a) - h(wk + b));
}
fs.writeFileSync(ruta, '/* Preguntas de cada semana (generado con tools/retos.mjs; no editar las semanas pasadas) */\nexport const RETOS = ' + JSON.stringify(out) + ';\n');
console.log(Object.keys(out).length, 'semanas', Object.fromEntries(Object.entries(pool).map(([k, v]) => [k, v.length])));
