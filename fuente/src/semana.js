/* Reto de la semana: lógica sin React (también la usan los tests).
   Las 10 preguntas van fijadas en data_retos.js. La clasificación usa el ranking de las reglas actuales de Firebase
   en dos casillas que ningún juego usa (g90 y g91), alternas, para conservar el podio de la semana anterior. */
import { RETOS } from './data_retos.js';
import { weekKey } from './profile.js';

export const PREGUNTAS = 10, SEGUNDOS = 20;
const h = t => { let x = 2166136261; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
// si una pregunta fijada se retiró del banco (o ya no quedan semanas), se rellena igual para todos
export function preguntasDe(wk, banco) {
  const byId = new Map(banco.map(r => [r.id, r]));
  const out = (RETOS[wk] || []).map(id => byId.get(id)).filter(Boolean);
  if (out.length < PREGUNTAS) {
    const hay = new Set(out.map(r => r.id));
    out.push(...banco.filter(r => !hay.has(r.id) && r.cat !== 'Fútbol').sort((a, b) => h(wk + a.id) - h(wk + b.id)).slice(0, PREGUNTAS - out.length));
  }
  return out;
}
// como mucho 6 puntos por pregunta (60 en total): las reglas solo admiten 64
export const puntos = (ok, secs) => !ok ? 0 : secs <= 7 ? 6 : secs <= 13 ? 5 : 4;
export const casilla = wk => {
  const [y, w] = wk.split('-W').map(Number);
  const e4 = new Date(Date.UTC(y, 0, 4)); const lunes = e4.getTime() - ((e4.getUTCDay() || 7) - 1) * 864e5 + (w - 1) * 7 * 864e5;
  return 'g' + (90 + Math.abs(Math.round((lunes - Date.UTC(2024, 0, 1)) / (7 * 864e5))) % 2);
};
export const semanaAnterior = (d = new Date()) => weekKey(new Date(d.getTime() - 7 * 864e5));
export function tabla(filas, wk) {
  const l = (filas || []).filter(e => e.wk === wk && e.n > 0).sort((a, b) => b.wp - a.wp || (a.nm < b.nm ? -1 : 1));
  return l.map(e => ({ ...e, pos: 1 + l.filter(o => o.wp > e.wp).length }));
}
// dos copias del mismo perfil: manda la semana más nueva y, en la misma, la más avanzada
export const juntarSemana = (l, r) => !l ? r : !r ? l : l.wk !== r.wk ? (l.wk > r.wk ? l : r) : (r.n || 0) > (l.n || 0) || r.sub && !l.sub ? r : l;
