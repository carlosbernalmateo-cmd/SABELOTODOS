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
