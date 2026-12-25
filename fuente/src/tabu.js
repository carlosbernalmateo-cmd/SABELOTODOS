/* Lógica de «Palabra prohibida», sin pantalla (la usará también el modo online).
   Todo son funciones puras: reciben el estado de la partida y devuelven otro nuevo. */
export const PUNTOS = { bien: 1, paso: 0, falta: -1 };

const baraja = (a, rnd) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

/* Mazo sin repetir: primero las nunca vistas; cuando se acaban, las vistas hace más tiempo.
   `vistas` va de la más antigua a la más reciente. */
export function mazo(cartas, vistas = [], rnd = Math.random) {
  const orden = new Map(vistas.map((w, i) => [w, i]));
  const nuevas = baraja(cartas.filter(c => !orden.has(c.w)), rnd);
  const viejas = cartas.filter(c => orden.has(c.w)).sort((a, b) => orden.get(a.w) - orden.get(b.w));
  return [...nuevas, ...viejas].map(c => c.w);
}
export const recordar = (vistas, w) => [...vistas.filter(x => x !== w), w];

export function nuevaPartida({ equipos, segundos, turnos, mazo: m }) {
  return { equipos, segundos, turnos, mazo: m, pos: 0, turno: 0, jugadas: [], puntos: equipos.map(() => 0), fase: 'pasa' };
}
export const equipoDe = p => p.turno % p.equipos.length;
export const rondaDe = p => Math.floor(p.turno / p.equipos.length) + 1;
export const carta = p => p.mazo[p.pos % p.mazo.length];
export const puntosTurno = jugadas => jugadas.reduce((t, j) => t + PUNTOS[j.r], 0);

export const empezarTurno = p => ({ ...p, fase: 'juego', jugadas: [] });
/* r: 'bien' | 'paso' | 'falta' */
export const marcar = (p, r) => p.fase !== 'juego' ? p : { ...p, jugadas: [...p.jugadas, { w: carta(p), r }], pos: p.pos + 1 };
/* La carta que estaba en pantalla al acabar el tiempo se descarta sin puntuar. */
export const acabarTurno = p => p.fase !== 'juego' ? p : { ...p, fase: 'resumen', pos: p.pos + 1 };
/* Corregir en el resumen un toque equivocado */
export const corregir = (p, i, r) => ({ ...p, jugadas: p.jugadas.map((j, k) => (k === i ? { ...j, r } : j)) });
export function confirmarTurno(p) {
  if (p.fase !== 'resumen') return p;
  const e = equipoDe(p);
  const puntos = p.puntos.map((v, i) => (i === e ? v + puntosTurno(p.jugadas) : v));
  const turno = p.turno + 1;
  return { ...p, puntos, turno, jugadas: [], fase: turno >= p.turnos * p.equipos.length ? 'fin' : 'pasa' };
}
export function clasificacion(p) {
  return p.equipos.map((n, i) => ({ n, s: p.puntos[i] })).sort((a, b) => b.s - a.s);
}
