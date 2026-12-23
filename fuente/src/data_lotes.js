// Convierte los lotes compactos (data_lote_*.js) al formato de cada banco. La respuesta correcta va primera.
import { FUT2 } from './data_lote_fut.js';
import { TRIV2 } from './data_lote_triv.js';

const n3 = i => String(i + 1).padStart(4, '0');
const CAT = { G: 'Geografía', H: 'Historia', C: 'Ciencia', A: 'Arte y cultura', K: 'Curiosidades' };

export const G4L = TRIV2.map(([c, q, o1, o2, o3, o4, x], i) => ({ id: 'g4-n' + n3(i), cat: CAT[c], d: 'Difícil', q, o: [o1, o2, o3, o4], a: 0, x: x || '', pv: true }));
export const G4LF = FUT2.map(([t, q, o1, o2, o3, o4, x], i) => ({ id: 'g4-fn' + n3(i), cat: 'Fútbol', d: 'Difícil', q, o: [o1, o2, o3, o4], a: 0, x: x || '', t, pv: true }));
