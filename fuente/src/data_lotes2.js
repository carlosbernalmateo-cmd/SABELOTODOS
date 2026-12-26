// Tandas 5 en adelante (archivos aparte de data_lotes.js). La respuesta correcta va primera.
import { DOS5 } from './data_lote5_dos.js';
import { DONDE5 } from './data_lote5_donde.js';

const n3 = i => String(i + 1).padStart(4, '0');
const CONT = { E: 'Europa', A: 'Asia', F: 'África', N: 'América del Norte', S: 'América del Sur', O: 'Oceanía' };
export const G1M = DOS5.map(([country, iso, c, t1, t2, lie, x], i) => {
  const s = [t1, t2], k = (i + 1) % 3; s.splice(k, 0, lie);
  return { id: 'g1-m' + n3(i), country, iso, continent: CONT[c], difficulty: 'Alta', s, lie: k, x: 'La mentira: «' + lie + '» ' + x, pv: true };
});
const TIPO = { L: 'Ley vigente', S: 'Suceso histórico', T: 'Tradición' };
const es = new Intl.DisplayNames(['es'], { type: 'region' });
export const g2Tanda = nombres => DONDE5.map(([t, q, a, b, c, d, x], i) => ({ id: 'g2-m' + n3(i), cat: TIPO[t], difficulty: 'Alta', q, o: [a, b, c, d].map(k => [nombres[k] || es.of(k), k]), a: 0, x: x || '', pv: true }));

import { TRIV6 } from './data_lote6_triv.js';
const CAT = { G: 'Geografía', H: 'Historia', C: 'Ciencia', A: 'Arte y cultura', K: 'Curiosidades' };
export const G4M = TRIV6.map(([c, q, o1, o2, o3, o4, x], i) => ({ id: 'g4-m' + n3(i), cat: CAT[c], d: 'Difícil', q, o: [o1, o2, o3, o4], a: 0, x: x || '', pv: true }));

import { NIVEL7 } from './data_lote7_nivel.js';
import { NIVEL8 } from './data_lote8_nivel.js';
const CAT7 = { ...CAT, U: 'Fútbol' }, NIV = { F: 'Fácil', M: 'Media' };
export const G4N = NIVEL7.concat(NIVEL8).map(([c, d, q, o1, o2, o3, o4], i) => ({ id: 'g4-p' + n3(i), cat: CAT7[c], d: NIV[d], q, o: [o1, o2, o3, o4], a: 0, x: '', ...(c === 'U' ? { t: 'O' } : {}), pv: true }));

import { FUT10 } from './data_lote10_fut.js';
export const G4F10 = FUT10.map(([t, d, q, o1, o2, o3, o4], i) => ({ id: 'g4-q' + n3(i), cat: 'Fútbol', d: d === 'M' ? 'Media' : 'Difícil', q, o: [o1, o2, o3, o4], a: 0, x: '', t, pv: true }));

import { DONDEREP } from './data_rep_donde.js';
import { TRIVREP } from './data_rep_triv.js';
import { DEPORTES } from './data_deportes.js';
import { OJIREP } from './data_rep_oji.js';
export const g2Rep = nombres => DONDEREP.map(([t, q, a, b, c, d, x], i) => ({ id: 'g2-r' + n3(i), cat: TIPO[t], difficulty: 'Alta', q, o: [a, b, c, d].map(k => [nombres[k] || es.of(k), k]), a: 0, x: x || '', pv: true }));
export const G4R = TRIVREP.map(([c, d, q, o1, o2, o3, o4], i) => ({ id: 'g4-r' + n3(i), cat: CAT[c], d: NIV[d] || 'Difícil', q, o: [o1, o2, o3, o4], a: 0, x: '', pv: true }));
export const G3R = OJIREP.map(([cat, q, u, a], i) => ({ id: 'g3-r' + n3(i), cat, q, u, a: Number(a), x: '', pv: true }));

import { DOST2 } from './data_t2_dos.js';
import { TRIVT2 } from './data_t2_triv.js';
export const G1S = DOST2.map(([country, iso, c, t1, t2, lie, x], i) => {
  const s = [t1, t2], k = (i + 2) % 3; s.splice(k, 0, lie);
  return { id: 'g1-s' + n3(i), country, iso, continent: CONT[c], difficulty: 'Alta', s, lie: k, x: 'La mentira: «' + lie + '» ' + x, pv: true };
});
export const G4S = TRIVT2.map(([c, d, q, o1, o2, o3, o4], i) => ({ id: 'g4-s' + n3(i), cat: CAT[c], d: NIV[d] || 'Difícil', q, o: [o1, o2, o3, o4], a: 0, x: '', pv: true }));
import { DONDET2 } from './data_t2_donde.js';
export const g2T2 = nombres => DONDET2.map(([t, q, a, b, c, d, x], i) => ({ id: 'g2-s' + n3(i), cat: TIPO[t], difficulty: 'Alta', q, o: [a, b, c, d].map(k => [nombres[k] || es.of(k), k]), a: 0, x: x || '', pv: true }));
import { OJIT2 } from './data_t2_oji.js';
export const G3S = OJIT2.map(([cat, q, u, a], i) => ({ id: 'g3-s' + n3(i), cat, q, u, a: Number(a), x: '', pv: true }));

export const G4DP = DEPORTES.map(([d, q, o1, o2, o3, o4], i) => ({ id: 'g4-dp' + n3(i), cat: 'Curiosidades', d: NIV[d] || 'Difícil', q, o: [o1, o2, o3, o4], a: 0, x: '', pv: true }));
