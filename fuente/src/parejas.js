/* Trivia (y demás juegos de preguntas) por parejas: en cada pregunta juega una pareja y cada uno suma en su marcador.
   Lógica pura, probada en tests/logic.test.mjs. */

/* Preguntas que se jugarán: se sube lo justo para que todos jueguen las mismas (5 jugadores y 8 → 10). */
export const pairTotal = (players, wanted) => { let t = wanted; while ((2 * t) % players) t++; return t; };

/* Sorteo de todas las parejas de la partida. Siempre juega quien menos lleva; entre esas opciones,
   la pareja menos repetida y, si se puede, gente que no acaba de jugar. Se prueban varios sorteos
   y se queda el que menos repite parejas. */
export function pairSchedule(ids, total, rnd = Math.random) {
  const all = ids.flatMap((a, i) => ids.slice(i + 1).map(b => [a, b]));
  const one = () => {
    const played = Object.fromEntries(ids.map(id => [id, 0])), used = new Map(), out = [];
    for (let k = 0; k < total; k++) {
      const prev = out[k - 1] || [];
      const rank = p => [Math.max(played[p[0]], played[p[1]]), played[p[0]] + played[p[1]], used.get(p) || 0, p.filter(id => prev.includes(id)).length];
      const cmp = (x, y) => { for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
      let best = [], top = null;
      for (const p of all) { const r = rank(p), d = top ? cmp(r, top) : -1; if (d < 0) { best = [p]; top = r; } else if (!d) best.push(p); }
      const p = best[Math.floor(rnd() * best.length)];
      used.set(p, (used.get(p) || 0) + 1); p.forEach(id => played[id]++); out.push(p);
    }
    return { out, cost: [...used.values()].reduce((a, n) => a + n * n, 0) };
  };
  let best = one();
  for (let i = 0; i < 200 && best.cost > total; i++) { const c = one(); if (c.cost < best.cost) best = c; }
  // dentro de cada pareja, el orden también al azar (quién sale primero en pantalla)
  return best.out.map(p => rnd() < .5 ? [p[0], p[1]] : [p[1], p[0]]);
}

/* Preguntas que no se entienden sin ver las opciones: no salen en la modalidad «sin opciones». */
export const needsOptions = q => /\b(estos|estas|siguientes|opciones)\b|\b(cuál|quién) de (los|las) /i.test(q);

/* ---------- online ----------
   Las reglas de Firebase no admiten campos nuevos, así que la modalidad viaja en `e` (identificador de la partida):
   k·10^13 + milisegundos, con k = 1 por parejas, 2 sin opciones, 3 las dos. El torneo usa 9·10^13 y no las admite.
   Al tomar el relevo, el nuevo anfitrión suma 1 a `e`: el sorteo (que sale de los segundos) no cambia. */
export const onlineFlags = e => { const k = Math.floor(e / 1e13); return k >= 1 && k <= 3 ? { pairs: !!(k & 1), open: !!(k & 2) } : { pairs: false, open: false }; };
export const flagsE = ({ pairs, open }) => ((pairs ? 1 : 0) + (open ? 2 : 0)) * 1e13;
export const onlineE = (flags, now = Date.now()) => flagsE(flags) + Math.floor(now / 1000) * 1000;
const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let memo = ['', []];
/* La pareja de la ronda: cualquier móvil la calcula igual a partir de quién empezó la partida (las claves de `sc`). */
export function onlinePair(gs) {
  const ids = Object.keys(gs.sc || {}).sort();
  if (!onlineFlags(gs.e).pairs || ids.length < 2) return null;
  const seed = Math.floor((gs.e % 1e13) / 1000), key = `${seed}:${gs.n}:${ids.join()}`;
  if (memo[0] !== key) memo = [key, pairSchedule(ids, gs.n, seeded(seed))];
  return memo[1][gs.r] || null;
}
