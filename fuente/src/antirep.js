/* Mecanismo contra repeticiones, sin React (lo usan offline, «Con amigos», online, torneo y los tests).
   Regla: primero lo nunca visto; agotado, lo visto hace más tiempo. Además se evita que salgan cerca dos
   preguntas con la misma respuesta o casi el mismo enunciado. `seen` va de lo más antiguo a lo más reciente. */
import { freshCandidates, shuffle } from './core.js';

const FOLD = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const STOPW = new Set('cual quien donde como cuando cuantos cuantas cuanto cuanta que para entre este esta estos estas sobre desde hasta tiene tenia nombre llama llamado conocido conocida pais ciudad mayor primer primera primero ultimo ultima tras durante mundo siglo veces'.split(' '));
const words = t => new Set(FOLD(t).match(/[a-z0-9]+/g)?.filter(w => w.length > 4 && !STOPW.has(w)) || []);
export const answerOf = (gid, r) => gid === 'g1' ? FOLD(r.iso || r.country) : gid === 'g2' ? FOLD(r.o?.[r.a]?.[1] || r.o?.[r.a]?.[0]) : gid === 'g4' ? FOLD(r.o?.[r.a]).replace(/^(el|la|los|las|en) /, '').trim() : '';
const alike = (a, b) => { const wa = words(a.q), wb = words(b.q); let k = 0; for (const w of wa) if (wb.has(w)) k++; return k >= 2 || (k >= 1 && Math.min(wa.size, wb.size) <= 2); };
// ¿son dos rondas demasiado parecidas para salir en la misma partida?
export function tooClose(gid, a, b) {
  const x = answerOf(gid, a); if (x && x === answerOf(gid, b)) return true;
  return gid === 'g1' ? false : alike(a, b);
}

const RECENT_ANSWER = 15, RECENT_TEXT = 30;
// filas de las últimas preguntas vistas, la más reciente al final
export function recentRows(all, seenList) {
  const tail = (seenList || []).slice(-RECENT_TEXT); if (!tail.length) return [];
  const byId = new Map(all.map(r => [r.id, r]));
  return tail.map(id => byId.get(id)).filter(Boolean);
}
// quita los candidatos que chocan con lo ya elegido o con lo visto hace poco; si no quedara ninguno, no filtra
export function spaced(gid, cand, picked, recent) {
  const last = recent.slice(-RECENT_ANSWER);
  const ans = new Set(last.map(r => answerOf(gid, r)).filter(Boolean));
  const own = cand.filter(c => !picked.some(o => tooClose(gid, c, o)));
  const base = own.length ? own : cand;
  const ok = base.filter(c => !ans.has(answerOf(gid, c)) && !(gid !== 'g1' && recent.some(o => alike(c, o))));
  return ok.length ? ok : base;
}

// Mazo de n preguntas (online y torneo).
export function pickFresh(gid, pool, seenList, n, all = pool) {
  const recent = recentRows(all, seenList);
  const picked = [];
  let seen = seenList || [];
  while (picked.length < n && picked.length < pool.length) {
    const have = new Set(picked.map(r => r.id));
    const { cand } = freshCandidates(pool.filter(r => !have.has(r.id)), seen);
    const ok = spaced(gid, cand, picked, recent);
    const r = ok[Math.floor(Math.random() * ok.length)];
    picked.push(r);
  }
  return picked;
}

// Orden de preferencia para listas sencillas (palabras, sucesos): lo no visto al azar y luego lo más antiguo.
export function freshOrder(items, seenList, key = x => x) {
  const pos = new Map((seenList || []).map((id, i) => [id, i]));
  const unseen = shuffle(items.filter(x => !pos.has(key(x))));
  const old = items.filter(x => pos.has(key(x))).sort((a, b) => pos.get(key(a)) - pos.get(key(b)));
  return unseen.concat(old);
}
