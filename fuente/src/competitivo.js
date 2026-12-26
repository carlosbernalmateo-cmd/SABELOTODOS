/* Modo competitivo de Trivia: en cada turno se pulsa la ruleta, sale un quesito (tema) y se elige una de sus
   15 preguntas, de más fácil a más difícil y cada una vale más. La casilla elegida queda tachada solo para quien la ha jugado;
   para los demás sigue ahí, con los mismos puntos y otra pregunta. Sin pantalla. */
import { pickFresh } from './antirep.js';
import { pairSchedule, needsOptions } from './parejas.js';
import { POR_ID } from './data_quesitos.js';

/* los quesitos del Trivial clásico (el cine va con Arte y Literatura y, en vez de Espectáculos, está Curiosidades) */
export const CATS_RULETA = ['Geografía', 'Historia', 'Arte, Literatura y Cine', 'Ciencias y Naturaleza', 'Deportes y Pasatiempos', 'Curiosidades'];
export const QUESITO = { 'Geografía': '#4AA8FF', 'Historia': '#FFD23F', 'Arte, Literatura y Cine': '#C98A4B', 'Ciencias y Naturaleza': '#5FD36A', 'Deportes y Pasatiempos': '#FF9F45', 'Curiosidades': '#C3A6FF', 'Fútbol': '#5FD08A' };
const DE_CAT = { 'Geografía': 'Geografía', 'Historia': 'Historia', 'Arte y cultura': 'Arte, Literatura y Cine', 'Ciencia': 'Ciencias y Naturaleza', 'Fútbol': 'Deportes y Pasatiempos', 'Curiosidades': 'Curiosidades' };
const EN = new Map(Object.entries(POR_ID).flatMap(([q, l]) => l.split(' ').map(id => [id, q])));
export const quesitoDe = r => (r.id?.startsWith('g4-dp') || r.id?.startsWith('g4-ptd') ? 'Deportes y Pasatiempos' : EN.get(r.id) || DE_CAT[r.cat] || null);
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
export const celdasDe = filas => filas.map((r, i) => ({ v: valor(i), d: r.d, u: null }));
export const girar = (rnd = Math.random) => CATS_RULETA[Math.floor(rnd() * CATS_RULETA.length)];

/* 15 preguntas del quesito, una por casilla y cada vez más difíciles (5 fáciles, 5 medias y 5 difíciles), primero las no vistas. Si de un nivel faltan, se completa con otras.
   En Deportes, hasta 3 de cada nivel no son de fútbol, para que el fútbol no se lo coma todo. */
export function tablero(banco, cat, vistas = [], sinOpciones = false) {
  const todas = banco.filter(r => (cat === 'Fútbol' ? r.cat === 'Fútbol' : quesitoDe(r) === cat) && !(sinOpciones && needsOptions(r.q)));
  const coge = (pool, n) => pickFresh('g4', pool, vistas, Math.max(0, Math.min(n, pool.length)), banco);
  let out = [];
  for (const d of NIVELES) {
    const pool = todas.filter(r => r.d === d && !r.n);
    const primero = cat === 'Deportes y Pasatiempos' ? coge(pool.filter(r => r.cat !== 'Fútbol'), 3) : [];
    const ya = new Set(primero.map(r => r.id));
    out = out.concat(primero, coge(pool.filter(r => !ya.has(r.id)), 5 - primero.length));
  }
  if (out.length < CASILLAS) {
    const ya = new Set(out.map(r => r.id));
    out = out.concat(coge(todas.filter(r => !ya.has(r.id)), CASILLAS - out.length));
  }
  const base = out.slice(0, CASILLAS).sort((a, b) => NIVELES.indexOf(a.d) - NIVELES.indexOf(b.d));
  /* cada casilla tiene sus propias preguntas (campo n = casilla). En las 5 de arriba se usan solo esas, porque
     las «Difícil» de siempre no son lo bastante difíciles; en las demás, cuando ya se han visto, vuelven las de siempre */
  const vistos = new Set(vistas);
  return base.map((r, i) => {
    const pool = todas.filter(x => x.n === i + 1 && (i >= 10 || !vistos.has(x.id)));
    return pool.length ? coge(pool, 1)[0] : r;
  });
}

/* lo que ve quien tiene el turno en la casilla i: tachada si él (en parejas, cualquiera de los dos) ya la jugó.
   usadas = {casilla: {jugador: {ok}}} de un quesito. */
export const jugada = (usadas, i, ids) => ids.map(id => usadas?.[i]?.[id]).find(Boolean) || null;
export const celdasPara = (filas, usadas, ids) => celdasDe(filas).map((c, i) => ({ ...c, u: jugada(usadas, i, ids) }));

/* cambia la pregunta ya hecha de la casilla i por otra del mismo quesito y nivel que no haya salido en la partida */
export function cambiar(banco, filas, i, cat, preguntadas = [], vistas = [], sinOpciones = false) {
  const r = filas[i], fuera = new Set([...preguntadas, ...filas.map(x => x.id)]);
  const libres = banco.filter(x => !fuera.has(x.id) && (cat === 'Fútbol' ? x.cat === 'Fútbol' : quesitoDe(x) === cat) && !(sinOpciones && needsOptions(x.q)));
  const casilla = libres.filter(x => x.n === i + 1);   // primero, otra de la misma puntuación
  if (casilla.length) { const [otra] = pickFresh('g4', casilla, vistas, 1, banco); return filas.map((x, k) => k === i ? otra : x); }
  const nivel = libres.filter(x => x.d === r.d && !x.n);
  const igual = nivel.filter(x => (x.cat === 'Fútbol') === (r.cat === 'Fútbol'));   // en Deportes, fútbol por fútbol y otro por otro
  const pool = igual.length ? igual : nivel.length ? nivel : libres;
  if (!pool.length) return filas;
  const [nueva] = pickFresh('g4', pool, vistas, 1, banco);
  return filas.map((x, k) => k === i ? nueva : x);
}
