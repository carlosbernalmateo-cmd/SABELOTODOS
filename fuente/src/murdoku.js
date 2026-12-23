// Generador de Murdokus: N personas en un tablero N×N, una por fila y columna.
// El asesino es la única persona que está en la misma habitación que la víctima.
export function rngFrom(seed) {
  let h = 1779033703 ^ String(seed).length;
  for (const ch of String(seed)) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (R, a) => a[Math.floor(R() * a.length)];
const shuf = (R, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const ROOM_NAMES = [
  { n: 'Cocina', c: '#fde68a' }, { n: 'Salón', c: '#bbf7d0' }, { n: 'Biblioteca', c: '#c7d2fe' }, { n: 'Dormitorio', c: '#fbcfe8' },
  { n: 'Jardín', c: '#a7f3d0' }, { n: 'Baño', c: '#bae6fd' }, { n: 'Estudio', c: '#fed7aa' }, { n: 'Bodega', c: '#e9d5ff' },
];
// a: se puede estar encima (silla, cama…)  b: mueble que bloquea la casilla
export const OBJECTS = {
  silla: { e: '🪑', n: 'una silla', a: true }, sofa: { e: '🛋️', n: 'un sofá', a: true }, cama: { e: '🛏️', n: 'una cama', a: true },
  libros: { e: '📚', n: 'la estantería', a: false }, piano: { e: '🎹', n: 'el piano', a: false }, planta: { e: '🪴', n: 'una planta', a: false },
  reloj: { e: '🕰️', n: 'el reloj', a: false }, barril: { e: '🛢️', n: 'un barril', a: false },
};
export const PEOPLE = [
  { n: 'Doña Rosa', e: '👵', f: 1 }, { n: 'Don Álvaro', e: '👴', f: 0 }, { n: 'Lola', e: '👩‍🦰', f: 1 }, { n: 'Bruno', e: '🧔', f: 0 },
  { n: 'Inés', e: '👩', f: 1 }, { n: 'Teo', e: '👦', f: 0 }, { n: 'La cocinera', e: '👩‍🍳', f: 1 }, { n: 'El mayordomo', e: '🤵', f: 0 },
  { n: 'Marga', e: '👱‍♀️', f: 1 }, { n: 'Fermín', e: '👨‍🦳', f: 0 },
];
const VICTIMS = [{ n: 'Don Ernesto', f: 0 }, { n: 'Lady Cecilia', f: 1 }, { n: 'El conde Rufino', f: 0 }, { n: 'Madame Odette', f: 1 }];
export const LEVELS = [
  { id: 1, name: 'Agente', n: 5, rooms: 4, keep: 2, desc: '5 personas · pistas directas' },
  { id: 2, name: 'Inspector', n: 6, rooms: 5, keep: 1, desc: '6 personas · más deducción' },
  { id: 3, name: 'Comisario', n: 7, rooms: 6, keep: 0, desc: '7 personas · pistas mínimas' },
];

function makeRooms(R, N, k) {
  for (let tries = 0; tries < 200; tries++) {
    const g = Array(N * N).fill(-1); const seeds = shuf(R, [...Array(N * N).keys()]).slice(0, k);
    seeds.forEach((s, i) => { g[s] = i; });
    let left = N * N - k;
    while (left > 0) {
      const i = Math.floor(R() * N * N); if (g[i] < 0) continue;
      const r = Math.floor(i / N), c = i % N;
      const nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b]) => a * N + b).filter(j => g[j] < 0);
      if (nb.length) { g[pick(R, nb)] = g[i]; left--; }
    }
    const sizes = Array(k).fill(0); g.forEach(x => sizes[x]++);
    if (Math.min(...sizes) >= 3 && Math.max(...sizes) <= N * N / k * 2) return g;
  }
  return null;
}

/* ---- comprobación de pistas ---- */
const adj = (N, i) => { const r = Math.floor(i / N), c = i % N; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b]) => a * N + b); };
function unaryOk(P, cl, cell) {
  const { N, rooms, obj } = P; const r = Math.floor(cell / N), c = cell % N;
  switch (cl.t) {
    case 'in': return rooms[cell] === cl.r;
    case 'notin': return rooms[cell] !== cl.r;
    case 'on': return obj[cell] === cl.o;
    case 'beside': return adj(N, cell).some(j => obj[j] === cl.o && rooms[j] === rooms[cell]);
    case 'row': return r === cl.v;
    case 'col': return c === cl.v;
    case 'edge': return r === 0 || c === 0 || r === N - 1 || c === N - 1;
    case 'noedge': return !(r === 0 || c === 0 || r === N - 1 || c === N - 1);
    default: return true;
  }
}
function pairOk(P, cl, pos) {
  const { N, rooms } = P; const a = pos[cl.p], b = pos[cl.q];
  switch (cl.t) {
    case 'same': return rooms[a] === rooms[b];
    case 'diff': return rooms[a] !== rooms[b];
    case 'leftof': return a % N < b % N;
    case 'above': return Math.floor(a / N) < Math.floor(b / N);
    case 'alone': return pos.every((x, k) => k === cl.p || rooms[x] !== rooms[a]);
    default: return true;
  }
}
const UNARY = new Set(['in', 'notin', 'on', 'beside', 'row', 'col', 'edge', 'noedge']);

// cuenta soluciones (hasta `limit`)
export function solve(P, clues, limit = 2) {
  const { N, obj, victim } = P; const M = N;
  const cand = [];
  for (let p = 0; p < M; p++) {
    const mine = clues.filter(c => c.p === p && UNARY.has(c.t));
    cand.push([...Array(N * N).keys()].filter(i => !(obj[i] && !OBJECTS[obj[i]].a) && mine.every(c => unaryOk(P, c, i))));
  }
  const order = [...Array(M).keys()].sort((a, b) => cand[a].length - cand[b].length);
  const pairs = clues.filter(c => !UNARY.has(c.t));
  const pos = Array(M).fill(-1), usedR = Array(N).fill(false), usedC = Array(N).fill(false);
  let count = 0, sol = null;
  (function go(k) {
    if (count >= limit) return;
    if (k === M) {
      if (!pairs.every(c => pairOk(P, c, pos))) return;
      const vr = P.rooms[pos[victim]]; if (pos.filter((x, i) => i !== victim && P.rooms[x] === vr).length !== 1) return;
      count++; sol = pos.slice(); return;
    }
    const p = order[k];
    for (const i of cand[p]) {
      const r = Math.floor(i / N), c = i % N; if (usedR[r] || usedC[c]) continue;
      pos[p] = i; usedR[r] = usedC[c] = true;
      go(k + 1);
      usedR[r] = usedC[c] = false; pos[p] = -1;
      if (count >= limit) return;
    }
  })(0);
  return { count, sol };
}

function trueClues(P, sol, R) {
  const { N, rooms, obj, roomCount, victim } = P; const out = [];
  for (let p = 0; p < N; p++) {
    const i = sol[p], r = Math.floor(i / N), c = i % N;
    out.push({ p, t: 'in', r: rooms[i], w: 3 });
    for (let k = 0; k < roomCount; k++) if (k !== rooms[i]) out.push({ p, t: 'notin', r: k, w: 1 });
    if (obj[i]) out.push({ p, t: 'on', o: obj[i], w: 3 });
    const near = new Set(adj(N, i).filter(j => obj[j] && rooms[j] === rooms[i]).map(j => obj[j]));
    near.forEach(o => out.push({ p, t: 'beside', o, w: 2 }));
    if (r === 0 || r === N - 1) out.push({ p, t: 'row', v: r, w: 1 });
    if (c === 0 || c === N - 1) out.push({ p, t: 'col', v: c, w: 1 });
    out.push({ p, t: (r === 0 || c === 0 || r === N - 1 || c === N - 1) ? 'edge' : 'noedge', w: 1 });
    if (p !== victim && sol.every((x, k) => k === p || rooms[x] !== rooms[i])) out.push({ p, t: 'alone', w: 2 });
    for (let q = 0; q < N; q++) if (q !== p) {
      const j = sol[q];
      if (rooms[j] === rooms[i] && q !== victim && p !== victim) out.push({ p, q, t: 'same', w: 1 });
      if (c < j % N && R() < .35) out.push({ p, q, t: 'leftof', w: 1 });
      if (r < Math.floor(j / N) && R() < .35) out.push({ p, q, t: 'above', w: 1 });
    }
  }
  return out;
}

export function generate(level, seed) {
  const L = LEVELS.find(l => l.id === level) || LEVELS[0]; const N = L.n;
  const R = rngFrom(seed + ':' + level);
  for (let attempt = 0; attempt < 80; attempt++) {
    const rooms = makeRooms(R, N, L.rooms); if (!rooms) continue;
    const roomNames = shuf(R, ROOM_NAMES).slice(0, L.rooms);
    // solución: una persona por fila y columna
    const perm = shuf(R, [...Array(N).keys()]); const sol = perm.map((c, r) => r * N + c);
    const people = shuf(R, PEOPLE).slice(0, N - 1);
    // víctima: debe compartir habitación con exactamente una persona
    const order = shuf(R, [...Array(N).keys()]);
    const victim = order.find(v => sol.filter((x, k) => k !== v && rooms[x] === rooms[sol[v]]).length === 1);
    if (victim === undefined) continue;
    // reordenamos: la persona `victim` (índice en sol) es la víctima
    const obj = Array(N * N).fill(null);
    const solSet = new Set(sol);
    // objetos donde está la gente (algunos) y muebles en casillas libres
    sol.forEach((i) => { if (R() < (level === 1 ? .55 : .4)) obj[i] = pick(R, ['silla', 'sofa', 'cama']); });
    const free = shuf(R, [...Array(N * N).keys()].filter(i => !solSet.has(i)));
    free.slice(0, N + 1).forEach(i => { obj[i] = pick(R, ['libros', 'piano', 'planta', 'reloj', 'barril']); });
    free.slice(N + 1, N + 1 + Math.floor(N / 2)).forEach(i => { obj[i] = pick(R, ['silla', 'sofa', 'cama']); });
    const P = { N, rooms, obj, roomCount: L.rooms, victim };
    // pistas: añadir al azar (ponderado) hasta que la solución sea única
    const all = shuf(R, trueClues(P, sol, R));
    const weighted = all.sort((a, b) => (b.w + R() * 2.5) - (a.w + R() * 2.5));
    let chosen = [];
    // una pista por persona para empezar
    for (let p = 0; p < N; p++) { const c = weighted.find(x => x.p === p && (p !== victim || x.t === 'in' || x.t === 'on')); if (c) chosen.push(c); }
    let res = solve(P, chosen);
    for (const c of weighted) { if (res.count === 1) break; if (chosen.includes(c)) continue; chosen.push(c); res = solve(P, chosen); }
    if (res.count !== 1) continue;
    // quitar pistas sobrantes (menos en fácil)
    let spare = L.keep;
    for (const c of shuf(R, chosen)) {
      const rest = chosen.filter(x => x !== c);
      if (!rest.some(x => x.p === c.p)) continue; // cada persona conserva al menos una pista
      if (solve(P, rest).count === 1) { if (spare > 0 && R() < .5) { spare--; continue; } chosen = rest; }
    }
    if (solve(P, chosen).count !== 1) continue;
    const killer = sol.findIndex((x, k) => k !== victim && rooms[x] === rooms[sol[victim]]);
    const vic = pick(R, VICTIMS);
    const cast = []; let pi = 0;
    for (let k = 0; k < N; k++) cast.push(k === victim ? { n: vic.n, e: '💀', f: vic.f, victim: true } : people[pi++]);
    return { N, rooms, roomNames, obj, sol, victim, killer, cast, clues: chosen.sort((a, b) => a.p - b.p), level };
  }
  return null;
}

const ART = { Cocina: 'la', Salón: 'el', Biblioteca: 'la', Dormitorio: 'el', Jardín: 'el', Baño: 'el', Estudio: 'el', Bodega: 'la' };
const cap = s => s[0].toUpperCase() + s.slice(1);
export function clueText(G, c) {
  const P = G.cast[c.p], Q = c.q !== undefined ? G.cast[c.q] : null; const rn = k => G.roomNames[k].n;
  const ord = v => v === 0 ? 'primera' : 'última';
  switch (c.t) {
    case 'in': return `Estaba en ${ART[rn(c.r)]} ${rn(c.r).toLowerCase()}`;
    case 'notin': return `No estaba en ${ART[rn(c.r)]} ${rn(c.r).toLowerCase()}`;
    case 'on': return `Estaba en ${OBJECTS[c.o].n}`;
    case 'beside': { const n = OBJECTS[c.o].n; return `Estaba junto ${n.startsWith('el ') ? 'al ' + n.slice(3) : 'a ' + n}`; }
    case 'row': return `Estaba en la ${ord(c.v === 0 ? 0 : 1)} fila`;
    case 'col': return `Estaba en la ${ord(c.v === 0 ? 0 : 1)} columna`;
    case 'edge': return 'Estaba pegad' + (P.f ? 'a' : 'o') + ' a una pared exterior';
    case 'noedge': return 'No tocaba ninguna pared exterior';
    case 'alone': return `Estaba sol${P.f ? 'a' : 'o'} en la habitación`;
    case 'same': return `Estaba en la misma habitación que ${lowerArt(Q.n)}`;
    case 'leftof': return `Estaba más a la izquierda que ${lowerArt(Q.n)}`;
    case 'above': return `Estaba más arriba que ${lowerArt(Q.n)}`;
    default: return '';
  }
}
export const cap1 = cap;
export const inRoomText = (name) => `${ART[name]} ${name.toLowerCase()}`;
export const lowerArt = (n) => n.replace(/^(El|La) /, (m) => m.toLowerCase());
