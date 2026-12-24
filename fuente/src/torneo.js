/* Torneo: varios juegos seguidos con un solo ganador. Lógica pura (probada en tests/logic.test.mjs). */
export const TOUR_GAMES = ['g4', 'g3', 'g8', 'g22', 'g1', 'g2', 'g23'];
export const TOUR_MIN = 2, TOUR_MAX = 5;

/* ---------- online ----------
   Las reglas de Firebase no admiten campos nuevos en el estado de la partida, así que la lista de juegos
   viaja dentro de `e` (el identificador de la partida, un número): 9·10^13 + segundos·10^5 + juegos en base 7.
   Así cualquiera que tome el relevo de anfitrión sabe qué juegos quedan. */
const TOUR_E = 9e13;
export const tourE = (games, now = Date.now()) => TOUR_E + (Math.floor(now / 1000) % 1e8) * 1e5
  + games.slice(0, TOUR_MAX).reduce((a, g, i) => a + (TOUR_GAMES.indexOf(g) + 1) * 7 ** i, 0);
export function tourGames(e) {
  if (!(e >= TOUR_E)) return null;
  const out = []; let c = e % 1e5;
  while (c > 0 && out.length < TOUR_MAX) { const d = (c - 1) % 7 + 1; const g = TOUR_GAMES[d - 1]; if (!g) return null; out.push(g); c = (c - d) / 7; }
  return out.length ? out : null;
}
/* Las n preguntas se reparten en tramos seguidos lo más iguales posible */
export const legOf = (r, n, legs) => Math.min(legs - 1, Math.floor(r * legs / n));
export const legRounds = (leg, n, legs) => Array.from({ length: n }, (_, r) => r).filter(r => legOf(r, n, legs) === leg);
export const lastOfLeg = (r, n, legs) => r + 1 >= n || legOf(r + 1, n, legs) !== legOf(r, n, legs);

/* ---------- con amigos (mismo móvil) ----------
   Cada juego puntúa distinto, así que se reparten puntos por puesto: con N jugadores, el 1.º se lleva N y el último 1
   (los empatados se llevan lo mismo). */
export const placePoints = (ids, scores) => Object.fromEntries(ids.map(id => [id, 1 + ids.filter(o => (scores[o] || 0) < (scores[id] || 0)).length]));
export const newTour = (ids, games) => ({ ids, games, i: 0, pts: Object.fromEntries(ids.map(id => [id, 0])), legs: [] });
export function tourAdvance(t, gid, scores) {
  if (!t || t.games[t.i] !== gid) return t;
  const won = placePoints(t.ids, scores);
  return { ...t, i: t.i + 1, pts: Object.fromEntries(t.ids.map(id => [id, (t.pts[id] || 0) + won[id]])), legs: [...t.legs, { g: gid, scores: Object.fromEntries(t.ids.map(id => [id, scores[id] || 0])), won }] };
}
