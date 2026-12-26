// Reúne las preguntas por puntuación del modo competitivo (ids por posición: no borrar líneas; para retirar, data_revision.js).
import { GEO } from './data_puntos_geo.js';
import { HIS } from './data_puntos_his.js';
import { ART } from './data_puntos_art.js';
import { CIE } from './data_puntos_cie.js';
import { DEP } from './data_puntos_dep.js';
import { CUR } from './data_puntos_cur.js';
import { GEO3, HIS3, ART3, CIE3, DEP3, CUR3 } from './data_puntos3.js';
import { GEO2, HIS2, ART2, CIE2, DEP2, CUR2 } from './data_puntos2.js';

const lee = (letra, cat, texto) => {   // letra con «2» = segunda tanda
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
  ...lee('g2', 'Geografía', GEO2), ...lee('h2', 'Historia', HIS2), ...lee('a2', 'Arte y cultura', ART2),
  ...lee('c2', 'Ciencia', CIE2), ...lee('d2', 'Curiosidades', DEP2), ...lee('u2', 'Curiosidades', CUR2),
  ...lee('g3', 'Geografía', GEO3), ...lee('h3', 'Historia', HIS3), ...lee('a3', 'Arte y cultura', ART3),
  ...lee('c3', 'Ciencia', CIE3), ...lee('d3', 'Curiosidades', DEP3), ...lee('u3', 'Curiosidades', CUR3),
];
