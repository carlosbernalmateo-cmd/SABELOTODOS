/* Mecanismo contra repeticiones, sin React (lo usan offline, «Con amigos», online, torneo y los tests).
   Regla: primero lo nunca visto; agotado, lo visto hace más tiempo. Además se evita que salgan cerca dos
   preguntas con la misma respuesta o casi el mismo enunciado. `seen` va de lo más antiguo a lo más reciente. */
import { freshCandidates, shuffle } from './core.js';

const FOLD = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const STOPW = new Set('cual quien donde como cuando cuantos cuantas cuanto cuanta que para entre este esta estos estas sobre desde hasta tiene tenia nombre llama llamado conocido conocida pais ciudad mayor primer primera primero ultimo ultima tras durante mundo siglo veces'.split(' '));
// se guardan por texto: cada sorteo compara cientos de enunciados
const WORDS = new Map();
const words = t => { let w = WORDS.get(t); if (!w) WORDS.set(t, w = new Set(FOLD(t).match(/[a-z0-9]+/g)?.filter(x => x.length > 4 && !STOPW.has(x)) || [])); return w; };
export const answerOf = (gid, r) => gid === 'g1' ? FOLD(r.iso || r.country) : gid === 'g2' ? FOLD(r.o?.[r.a]?.[1] || r.o?.[r.a]?.[0]) : gid === 'g23' ? FOLD(r.o?.[r.a]) : gid === 'g4' ? FOLD(r.o?.[r.a]).replace(/^(el|la|los|las|en) /, '').trim() : '';
const alike = (a, b) => { const wa = words(a.q), wb = words(b.q); let k = 0; for (const w of wa) if (wb.has(w)) k++; return k >= 2 || (k >= 1 && Math.min(wa.size, wb.size) <= 2); };
// ¿son dos rondas demasiado parecidas para salir en la misma partida?
export function tooClose(gid, a, b) {
  const x = answerOf(gid, a); if (x && x === answerOf(gid, b)) return true;
  return gid === 'g1' || gid === 'g23' ? false : alike(a, b);   // las pistas comparten muchas palabras
}

const RECENT_ANSWER = 15, RECENT_TEXT = 30;
// filas de las últimas preguntas vistas, la más reciente al final
export function recentRows(all, seenList) {
  const tail = (seenList || []).slice(-RECENT_TEXT); if (!tail.length) return [];
  const byId = new Map(all.map(r => [r.id, r]));
  return tail.map(id => byId.get(id)).filter(Boolean);
}
// filtros suaves, del más al menos importante: cada uno se aplica solo si deja algún candidato
export function spaced(gid, cand, picked, recent) {
  const mine = new Set(picked.map(r => answerOf(gid, r)).filter(Boolean));
  const late = new Set(recent.slice(-RECENT_ANSWER).map(r => answerOf(gid, r)).filter(Boolean));
  const tests = [c => !mine.has(answerOf(gid, c)), c => !picked.some(o => tooClose(gid, c, o)), c => !late.has(answerOf(gid, c))];
  if (gid !== 'g1' && gid !== 'g23') tests.push(c => !recent.some(o => alike(c, o)));
  let out = cand;
  for (const t of tests) { const ok = out.filter(t); if (ok.length) out = ok; }
  return out;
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

/* ---------- online: que no le repita a nadie ----------
   Cada jugador manda al anfitrión un resumen de lo que ha visto (7 letras por pregunta, de lo más antiguo a lo más reciente). */
export const SHARE_MAX = 4000;
export const seenHash = (gid, id) => { let h = 2166136261; for (const c of gid + ':' + id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).padStart(7, '0'); };
export function packSeen(games, seen) {
  const each = Math.floor(SHARE_MAX / games.length);
  return games.map(g => (seen?.[g] || []).slice(-each).map(id => seenHash(g, id)).join('')).join('');
}
// Lista de vistas de todo el grupo (antiguo → reciente): cuenta la vez más reciente que la vio cualquiera.
export function mergeSeen(gid, ids, mine, others = []) {
  const age = new Map();
  const add = list => list.forEach((id, i) => { const a = list.length - 1 - i; if (!(age.get(id) <= a)) age.set(id, a); });
  add(mine || []);
  if (others.some(Boolean)) {
    const byHash = new Map(ids.map(id => [seenHash(gid, id), id]));
    for (const s of others) add((String(s || '').match(/.{7}/g) || []).map(h => byHash.get(h)).filter(Boolean));
  }
  return [...age.keys()].sort((a, b) => age.get(b) - age.get(a));
}
