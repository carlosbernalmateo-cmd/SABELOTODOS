// Sin fuente no se publica: valida las lecciones de ../aprender/lecciones
import fs from 'fs';
import { FAMILIAS, LISTAS } from './src/temas.js';
const dir = new URL('../aprender/lecciones/', import.meta.url), errs = [];
const ids = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
for (const id of ids) {
  const l = JSON.parse(fs.readFileSync(new URL(id + '.json', dir), 'utf8')), bad = m => errs.push(`${id}: ${m}`);
  if (l.id !== id) bad('el id no coincide con el nombre del archivo');
  if (!l.sources?.length || !l.sources.every(s => s.t && /^https:\/\//.test(s.u))) bad('faltan fuentes con enlace');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(l.checked || '')) bad('falta la fecha de consulta');
  if (!l.cards?.length || !l.quiz?.length) bad('faltan tarjetas o test');
  for (const q of l.quiz || []) if (q.o?.length !== 4 || !(q.a >= 0 && q.a < 4) || new Set(q.o).size !== 4 || !q.x) bad('pregunta mal formada: ' + q.q);
  for (const sec of l.article?.sections || []) if (sec.img) {
    if (!sec.img.credit || !sec.img.alt) bad('una imagen de sección no tiene crédito o descripción');
    if (!fs.existsSync(new URL('../../' + sec.img.src, dir))) bad('falta la imagen ' + sec.img.src);
  }
  if (l.image) {
    if (!l.image.credit) bad('la imagen no tiene crédito');
    if (!fs.existsSync(new URL('../../' + l.image.src, dir))) bad('falta la imagen ' + l.image.src);
  }
  for (const c of l.cards || []) if (c.type === 'look' && !(c.hit?.length === 4)) bad('la tarjeta de mirar no tiene zona (hit)');
}
const temas = new Set(FAMILIAS.flatMap(f => f.temas.flatMap(t => t.l.map(n => t.n + '/' + n))));
for (const [k, id] of Object.entries(LISTAS)) { if (!temas.has(k)) errs.push('LISTAS: no existe ' + k); if (!ids.includes(id)) errs.push('LISTAS: no hay archivo para ' + id); }
for (const id of new Set([...fs.readFileSync(new URL('./src/lecciones_map.js', import.meta.url), 'utf8').matchAll(/^  '([^']+)': \[/gm)].map(m => m[1]))) if (!ids.includes(id)) errs.push('lecciones_map: no hay lección ' + id);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`Aprender OK: ${ids.length} lección(es), ${FAMILIAS.reduce((a, f) => a + f.temas.length, 0)} temas`);
