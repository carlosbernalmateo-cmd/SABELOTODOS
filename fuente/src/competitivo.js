/* Modo competitivo de Trivia: la ruleta elige el quesito (tema) y salen 15 preguntas de ese tema,
   de más fácil a más difícil; cada una vale más que la anterior y cada jugador elige la suya. Sin pantalla. */
import { pickFresh } from './antirep.js';
import { pairSchedule } from './parejas.js';

export const CATS_RULETA = ['Geografía', 'Historia', 'Ciencia', 'Arte y cultura', 'Curiosidades'];
export const QUESITO = { 'Geografía': '#9BE38A', 'Historia': '#FF8F6B', 'Ciencia': '#8FD3FF', 'Arte y cultura': '#FFD23F', 'Curiosidades': '#C3A6FF', 'Fútbol': '#5FD08A' };
export const CASILLAS = 15;
const NIVELES = ['Fácil', 'Media', 'Difícil'];
const AUTO = { 'Fácil': 15, 'Media': 20, 'Difícil': 25 };
export const valor = i => (i + 1) * 100;
/* preguntas que elige cada uno: las mismas para todos y como mucho 5, para que siempre haya dónde escoger */
export const turnosPor = n => Math.max(1, Math.min(5, Math.floor(CASILLAS / Math.max(1, n))));
/* por parejas (3 o más): en cada turno juega una pareja sorteada; los máximos turnos con los que todos juegan las mismas (5 como mucho) */
export const sorteoParejas = (ids, rnd = Math.random) => {
  let t = CASILLAS;
  while (t > 1 && ((2 * t) % ids.length || (2 * t) / ids.length > 5)) t--;
  return pairSchedule(ids, t, rnd);
};
export const segundos = (tiempo, d) => tiempo === 'auto' ? AUTO[d] || 20 : tiempo || 0;
export const girar = (rnd = Math.random) => CATS_RULETA[Math.floor(rnd() * CATS_RULETA.length)];

/* 15 preguntas del tema: 5 fáciles, 5 medias y 5 difíciles, primero las no vistas. Si de un nivel faltan, se completa con otras. */
export function tablero(banco, cat, vistas = []) {
  const todas = banco.filter(r => r.cat === cat);
  let out = [];
  for (const d of NIVELES) {
    const pool = todas.filter(r => r.d === d);
    out = out.concat(pickFresh('g4', pool, vistas, Math.min(5, pool.length), banco));
  }
  if (out.length < CASILLAS) {
    const ya = new Set(out.map(r => r.id));
    out = out.concat(pickFresh('g4', todas.filter(r => !ya.has(r.id)), vistas, CASILLAS - out.length, banco));
  }
  return out.slice(0, CASILLAS).sort((a, b) => NIVELES.indexOf(a.d) - NIVELES.indexOf(b.d));
}
