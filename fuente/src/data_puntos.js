// Reúne las preguntas por puntuación del modo competitivo (ids por posición: no borrar líneas; para retirar, data_revision.js).
import { GEO } from './data_puntos_geo.js';
import { HIS } from './data_puntos_his.js';
import { ART } from './data_puntos_art.js';
import { CIE } from './data_puntos_cie.js';
import { DEP } from './data_puntos_dep.js';
import { CUR } from './data_puntos_cur.js';

const lee = (letra, cat, texto) => {
  let n = 0;
  return texto.trim().split('\n').reduce((out, l) => {
    if (l[0] === '#') { n = Number(l.slice(1)); return out; }
    const [q, ...o] = l.split('|');
    const d = n <= 5 ? 'Fácil' : n <= 10 ? 'Media' : 'Difícil';
    out.push({ id: `g4-pt${letra}${String(out.length).padStart(3, '0')}`, cat, d, n, q, o, a: 0, x: '', pv: true });
    return out;
  }, []);
};
export const G4PT = [
  ...lee('g', 'Geografía', GEO), ...lee('h', 'Historia', HIS), ...lee('a', 'Arte y cultura', ART),
  ...lee('c', 'Ciencia', CIE), ...lee('d', 'Curiosidades', DEP), ...lee('u', 'Curiosidades', CUR),
];
