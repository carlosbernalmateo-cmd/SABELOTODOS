// Convierte los lotes compactos (data_lote_*.js) al formato de cada banco. La respuesta correcta va primera.
import { FUT2 } from './data_lote_fut.js';
import { TRIV2 } from './data_lote_triv.js';
import { TRIV3 } from './data_lote_triv2.js';
import { FUT3 } from './data_lote_fut2.js';

const n3 = i => String(i + 1).padStart(4, '0');
const CAT = { G: 'Geografía', H: 'Historia', C: 'Ciencia', A: 'Arte y cultura', K: 'Curiosidades' };

export const G4L = TRIV2.concat(TRIV3).map(([c, q, o1, o2, o3, o4, x], i) => ({ id: 'g4-n' + n3(i), cat: CAT[c], d: 'Difícil', q, o: [o1, o2, o3, o4], a: 0, x: x || '', pv: true }));
export const G4LF = FUT2.concat(FUT3).map(([t, q, o1, o2, o3, o4, x], i) => ({ id: 'g4-fn' + n3(i), cat: 'Fútbol', d: 'Difícil', q, o: [o1, o2, o3, o4], a: 0, x: x || '', t, pv: true }));

import { DOS2 } from './data_lote_dos.js';
import { DONDE2 } from './data_lote_donde.js';
const CONT = { E: 'Europa', A: 'Asia', F: 'África', N: 'América del Norte', S: 'América del Sur', O: 'Oceanía' };
export const G1L = DOS2.map(([country, iso, c, t1, t2, lie, x], i) => {
  const s = [t1, t2], k = i % 3; s.splice(k, 0, lie);
  return { id: 'g1-n' + n3(i), country, iso, continent: CONT[c], difficulty: 'Alta', s, lie: k, x: 'La mentira: «' + lie + '» ' + x, pv: true };
});
const TIPO = { L: 'Ley vigente', S: 'Suceso histórico', T: 'Tradición' };
const es = new Intl.DisplayNames(['es'], { type: 'region' });
const PAIS = { MM: 'Birmania', PS: 'Palestina', XK: 'Kosovo', BA: 'Bosnia y Herzegovina', CD: 'RD del Congo', QA: 'Catar' };
export const g2Lote = nombres => DONDE2.map(([t, q, a, b, c, d, x], i) => ({ id: 'g2-n' + n3(i), cat: TIPO[t], difficulty: 'Alta', q, o: [a, b, c, d].map(k => [nombres[k] || PAIS[k] || es.of(k), k]), a: 0, x: x || '', pv: true }));

import { OJI2 } from './data_lote_oji.js';
export const G3L = OJI2.map(([cat, q, u, a, x], i) => ({ id: 'g3-n' + n3(i), cat, q, u, a: Number(a), x: x || '', pv: true }));
