/* Crucigrama mini: lógica sin React (la usan también sync.js y los tests).
   Un crucigrama son 5 filas de 5 casillas («#» = negra). Una partida: v = lo escrito (25 caracteres,
   «.» = vacía), s = segundos, a = letras destapadas (números de casilla), h = día en que se terminó. */
import { numDia as num, fechaDia as fecha } from './conexiones.js';

const DESFASE = num('2026-12-25');   // el día del crucigrama nº 1
export const numDia = d => num(d) - DESFASE;
export const fechaDia = n => fecha(n + DESFASE);

export const N = 5;
export const casillas = txt => txt.replace(/\//g, '');   // 25 caracteres
export const vacia = sol => sol.replace(/[^#]/g, '.');

/* Palabras numeradas como en el periódico. d: 0 = horizontal, 1 = vertical */
export function palabras(sol) {
  const negra = (r, c) => r < 0 || c < 0 || r >= N || c >= N || sol[r * N + c] === '#';
  const out = []; let num = 0;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (negra(r, c)) continue;
    const empiezan = [negra(r, c - 1) && !negra(r, c + 1), negra(r - 1, c) && !negra(r + 1, c)];
    if (!empiezan[0] && !empiezan[1]) continue;
    num++;
    empiezan.forEach((e, d) => {
      if (!e) return;
      const celdas = [];
      for (let y = r, x = c; !negra(y, x); d ? y++ : x++) celdas.push(y * N + x);
      out.push({ num, d, celdas, w: celdas.map(i => sol[i]).join('') });
    });
  }
  return out.sort((a, b) => a.d - b.d || a.num - b.num);
}
export const poner = (v, i, ch) => v.slice(0, i) + ch + v.slice(i + 1);
export const llena = v => !v.includes('.');
export const resuelta = (v, sol) => v === sol;
export const malas = (v, sol) => [...v].map((ch, i) => ch !== '.' && ch !== '#' && ch !== sol[i] ? i : -1).filter(i => i >= 0);
export const reloj = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/* d = { fecha del crucigrama: partida } */
export function resumen(d = {}, hoy) {
  const fin = Object.entries(d).filter(([, p]) => p.h);
  const enDia = new Set(fin.filter(([f, p]) => p.h === f).map(([f]) => f));
  let n = numDia(hoy), racha = 0;
  if (!enDia.has(hoy)) n--;
  while (enDia.has(fechaDia(n))) { racha++; n--; }
  const limpios = fin.filter(([, p]) => !p.a?.length).map(([, p]) => p.s);   // sin destapar letras
  return { resueltos: fin.length, racha, mejor: limpios.length ? Math.min(...limpios) : 0 };
}
// al juntar móvil y ordenador, de cada día manda la partida terminada o la más avanzada
const peso = p => (p.h ? 1000 : 0) + [...(p.v || '')].filter(c => c !== '.' && c !== '#').length;
export function juntar(l = {}, r = {}) {
  const out = { ...r };
  for (const [f, p] of Object.entries(l)) if (!out[f] || peso(p) >= peso(out[f])) out[f] = p;
  return out;
}
