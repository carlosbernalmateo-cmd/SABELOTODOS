/* Rutas de Aprender: lecciones en orden, examen final y premio. Lógica pura (sin React) para probarla en Node.
   El examen sale de las preguntas de los mini test de esas lecciones: no hay preguntas nuevas.
   Cada ruta tiene un logro 'ruta_<id>' (profile.js) que da su prenda (ropa.js). */
import { dayKey } from './progress.js';

export const RUTAS = [
  { id: 'civ', t: 'Civilizaciones antiguas', d: 'De Mesopotamia a la China de los emperadores.', c: '#FF8F6B', ls: ['mesopotamia', 'egipto', 'grecia', 'roma', 'china'] },
  { id: 'espana', t: 'Historia de España', d: 'De Hispania a la Transición.', c: '#FFD23F', ls: ['es-hispania', 'es-andalus', 'es-catolicos', 'es-xix', 'es-transicion'] },
  { id: 'filo', t: 'Grandes filósofos', d: 'De Sócrates a Descartes.', c: '#C3A6FF', ls: ['socrates', 'platon', 'aristoteles', 'estoicos', 'descartes'] },
  { id: 'mito', t: 'Mitos y dioses', d: 'Cinco mitologías, de Grecia a Mesoamérica.', c: '#9BE38A', ls: ['mito-griega', 'mito-romana', 'mito-nordica', 'mito-egipcia', 'mito-meso'] },
  { id: 'espacio', t: 'Viaje por el sistema solar', d: 'Del Sol a los cometas.', c: '#8FD3FF', ls: ['sol', 'rocosos', 'gigantes', 'luna', 'asteroides'] },
  { id: 'arte', t: 'Mirar como un artista', d: 'Color, composición, perspectiva y retrato.', c: '#FF9ECB', ls: ['color', 'composicion', 'perspectiva', 'retrato', 'gran-ola'] },
];
export const EXAMEN = 15;
export const aprobado = (hits, total) => total > 0 && hits >= Math.ceil(total * 0.8);
export const hechas = (learn, ruta) => ruta.ls.filter(id => learn?.done?.[id]).length;

const barajar = (a, rnd) => { const out = [...a]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
/* lecciones = [{id, quiz}] · reparte las preguntas entre todas las lecciones y baraja preguntas y respuestas */
export function montarExamen(lecciones, n = EXAMEN, rnd = Math.random) {
  const montones = lecciones.map(l => barajar(l.quiz.map((q, k) => ({ ...q, key: l.id + ':' + k })), rnd)), out = [];
  while (out.length < n && montones.some(m => m.length)) for (const m of montones) if (out.length < n && m.length) out.push(m.pop());
  return barajar(out, rnd).map(q => { const orden = barajar(q.o.map((_, i) => i), rnd); return { ...q, o: orden.map(i => q.o[i]), a: orden.indexOf(q.a) }; });
}
/* solo se apunta si se aprueba: queda la primera fecha y la mejor nota */
export function apuntarExamen(learn, id, hits, total, now = new Date()) {
  if (!aprobado(hits, total)) return learn || {};
  const prev = learn?.rutas?.[id];
  return { ...(learn || {}), rutas: { ...(learn?.rutas || {}), [id]: { hits: Math.max(hits, prev?.hits || 0), total, d: prev?.d || dayKey(now) } } };
}
