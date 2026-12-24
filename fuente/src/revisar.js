/* Aplica la revisión (data_revision.js) a los bancos ya montados. */
import { QUITAR, FACILES, ARREGLOS } from './data_revision.js';

function arreglar(g, r) {
  const f = ARREGLOS[r.id]; if (!f) return r;
  const o = { ...r };
  if (f.q) o.q = f.q;
  if (f.x !== undefined) o.x = f.x;
  if (g === 'g23' && f.h) { o.h = f.h; o.q = '¿Quién soy? ' + f.h[0]; }
  if (g === 'g4' || g === 'g23') {
    if (f.d) o.d = f.d;
    if (f.correct || f.wrong) {
      o.o = r.o.slice();
      if (f.wrong) { let k = 0; for (let i = 0; i < 4; i++) if (i !== r.a) o.o[i] = f.wrong[k++]; }
      if (f.correct) o.o[r.a] = f.correct;
    }
  }
  if (g === 'g1' && (f.lie || f.truths)) {
    let k = 0; o.s = r.s.map((t, i) => i === r.lie ? (f.lie || t) : (f.truths ? f.truths[k++] : t));
    if (f.x === undefined) o.x = 'La mentira: «' + o.s[r.lie] + '»';
  }
  if ((g === 'g3' || g === 'g11') && f.a) o.a = Number(f.a);
  return o;
}
export const revisar = (g, rows) => rows.filter(r => !QUITAR.has(r.id) && !FACILES.has(r.id)).map(r => arreglar(g, r));
