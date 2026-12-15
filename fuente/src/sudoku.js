// Generador de sudokus con solución única (backtracking con máscaras de bits)
const BOX = (r, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3);
const ALL = 0x3fe; // bits 1..9
function popcount(x) { let n = 0; while (x) { x &= x - 1; n++; } return n; }
function shuffled(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Cuenta soluciones hasta `limit`. grid: array de 81 (0 = vacío). Si `out` se pasa, guarda la primera solución.
export function countSolutions(grid, limit = 2, out = null, randomize = false) {
  const g = grid.slice(), rows = new Array(9).fill(0), cols = new Array(9).fill(0), boxes = new Array(9).fill(0);
  for (let i = 0; i < 81; i++) { const v = g[i]; if (v) { const b = 1 << v, r = (i / 9) | 0, c = i % 9, x = BOX(r, c); if ((rows[r] | cols[c] | boxes[x]) & b) return 0; rows[r] |= b; cols[c] |= b; boxes[x] |= b; } }
  let count = 0;
  const solve = () => {
    // celda vacía con menos candidatos
    let best = -1, bestMask = 0, bestN = 10;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const r = (i / 9) | 0, c = i % 9;
      const m = ALL & ~(rows[r] | cols[c] | boxes[BOX(r, c)]);
      const n = popcount(m);
      if (n < bestN) { best = i; bestMask = m; bestN = n; if (n <= 1) break; }
    }
    if (best < 0) { count++; if (out && count === 1) for (let i = 0; i < 81; i++) out[i] = g[i]; return count >= limit; }
    if (!bestMask) return false;
    const r = (best / 9) | 0, c = best % 9, x = BOX(r, c);
    let vals = []; for (let v = 1; v <= 9; v++) if (bestMask & (1 << v)) vals.push(v);
    if (randomize) vals = shuffled(vals);
    for (const v of vals) {
      const b = 1 << v; g[best] = v; rows[r] |= b; cols[c] |= b; boxes[x] |= b;
      if (solve()) return true;
      g[best] = 0; rows[r] &= ~b; cols[c] &= ~b; boxes[x] &= ~b;
    }
    return false;
  };
  solve();
  return count;
}

export function fullGrid() {
  const out = new Array(81).fill(0);
  countSolutions(new Array(81).fill(0), 1, out, true);
  return out;
}

// Números de partida por nivel: 1 → 38 … 15 → 22 (o el mínimo posible con solución única)
export const cluesForLevel = (lvl) => Math.round(38 - (lvl - 1) * (16 / 14));
// Técnica mínima exigida: 0 = cualquiera, 1 = no basta con «candidato único», 2 = no bastan las técnicas básicas
export const techForLevel = (lvl) => lvl >= 11 ? 2 : lvl >= 6 ? 1 : 0;
export const TECH_NAME = ['Técnicas básicas', 'Requiere «única posición»', 'Requiere técnicas avanzadas'];

/* Solucionador lógico para graduar la dificultad:
   devuelve 0 si se resuelve solo con «candidato único» (naked singles),
   1 si hace falta además «única posición» (hidden singles),
   2 si no se resuelve con esas dos técnicas. */
const UNITS = (() => { const u = [];
  for (let r = 0; r < 9; r++) u.push([...Array(9)].map((_, c) => r * 9 + c));
  for (let c = 0; c < 9; c++) u.push([...Array(9)].map((_, r) => r * 9 + c));
  for (let b = 0; b < 9; b++) { const r0 = Math.floor(b / 3) * 3, c0 = (b % 3) * 3; const x = []; for (let i = 0; i < 9; i++) x.push((r0 + Math.floor(i / 3)) * 9 + c0 + (i % 3)); u.push(x); }
  return u; })();
const PEERS = Array.from({ length: 81 }, (_, i) => { const s = new Set(); UNITS.forEach(u => { if (u.includes(i)) u.forEach(j => j !== i && s.add(j)); }); return [...s]; });
export function grade(puzzle) {
  const g = puzzle.slice(); const cand = new Array(81).fill(0);
  for (let i = 0; i < 81; i++) if (!g[i]) { let m = ALL; PEERS[i].forEach(j => { if (g[j]) m &= ~(1 << g[j]); }); cand[i] = m; }
  const place = (i, v) => { g[i] = v; cand[i] = 0; PEERS[i].forEach(j => { cand[j] &= ~(1 << v); }); };
  let usedHidden = false;
  for (;;) {
    if (g.every(v => v)) return usedHidden ? 1 : 0;
    let moved = false;
    for (let i = 0; i < 81; i++) if (!g[i] && popcount(cand[i]) === 1) { place(i, Math.log2(cand[i])); moved = true; }
    if (moved) continue;
    for (const u of UNITS) { for (let v = 1; v <= 9 && !moved; v++) { const where = u.filter(i => !g[i] && (cand[i] & (1 << v))); if (where.length === 1) { place(where[0], v); moved = true; usedHidden = true; } } if (moved) break; }
    if (!moved) return 2;
  }
}

function carve(solution, target) {
  const puzzle = solution.slice(); let clues = 81;
  for (const i of shuffled([...Array(41).keys()])) {
    if (clues <= target) break;
    const j = 80 - i; const a = puzzle[i], b = puzzle[j];
    puzzle[i] = 0; if (j !== i) puzzle[j] = 0;
    if (countSolutions(puzzle, 2) !== 1) { puzzle[i] = a; puzzle[j] = b; } else clues -= (j !== i ? 2 : 1);
  }
  if (clues > target) for (const i of shuffled([...Array(81).keys()])) {
    if (clues <= target) break; if (!puzzle[i]) continue;
    const a = puzzle[i]; puzzle[i] = 0;
    if (countSolutions(puzzle, 2) !== 1) puzzle[i] = a; else clues--;
  }
  return { puzzle, clues };
}

// Genera hasta cumplir pistas y técnica exigidas (con límite de tiempo)
export function generate(level, budgetMs = 2500) {
  const target = cluesForLevel(level), tech = techForLevel(level);
  const t0 = Date.now(); let best = null;
  for (let attempt = 0; attempt < 400; attempt++) {
    const solution = fullGrid();
    const { puzzle, clues } = carve(solution, target);
    const g = grade(puzzle);
    const score = (g >= tech ? 0 : 100) + Math.max(0, clues - target);
    if (!best || score < best.score) best = { puzzle, solution, clues, tech: g, score };
    if (score === 0 || Date.now() - t0 > budgetMs) break;
  }
  return best;
}
export { BOX };
