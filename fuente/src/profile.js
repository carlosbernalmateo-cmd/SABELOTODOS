/* Perfil del jugador: estadísticas por juego, logros, reportes y puntuación Elo.
   Todo es lógica pura (sin React) para poder probarla en Node. */
import { RUTAS } from './rutas.js';
import { DAILY_GAMES, dayKey } from './progress.js';

/* ---------- perfil: nombre de usuario y dino ---------- */
// st.me = { nm, emo, col, v }. Es el mismo para jugar solo (jugador st.soloId), «con amigos» y online.
export function applyProfile(st, patch) {
  const solo = (st.players || []).find(p => p.id === st.soloId);
  const me = { nm: '', col: solo?.color, emo: solo?.emo, ...(st.me || {}), ...patch, v: 2 };
  const nm = String(me.nm || '').slice(0, 16);
  return { ...st, me: { ...me, nm }, players: (st.players || []).map(p => p.id !== st.soloId ? p : { ...p, name: nm.trim() || 'Tú', emo: me.emo, color: me.col || p.color }) };
}
// quien ya tenía perfil online lo hereda en el jugador de «solo» (una sola vez)
export function syncProfile(st) {
  if (!st.me || st.me.v) return st;
  const solo = (st.players || []).find(p => p.id === st.soloId);
  const emo = solo?.emo && solo.emo !== 'd:base' ? solo.emo : st.me.emo || solo?.emo;
  return applyProfile(st, { emo });
}

/* de las preguntas de un banco, cuántas están entre las ya vistas */
export function bankProgress(rows, seen) {
  const got = new Set(seen || []);
  return { n: (rows || []).reduce((a, r) => a + (got.has(r.id) ? 1 : 0), 0), total: rows?.length || 0 };
}

/* ---------- estadísticas ---------- */
// st.stats[gid] = { q: preguntas respondidas, c: aciertos, g: partidas terminadas, p: partidas perfectas, run: racha actual, best: mejor racha, ow: victorias online, og: partidas online }
export const emptyS = () => ({ q: 0, c: 0, g: 0, p: 0, run: 0, best: 0, ow: 0, og: 0 });
const upd = (st, gid, f) => ({ ...st, stats: { ...(st.stats || {}), [gid]: f({ ...emptyS(), ...((st.stats || {})[gid] || {}) }) } });
export const recordQ = (st, gid, ok, cat) => upd(st, gid, s => { const run = ok ? s.run + 1 : 0; const k = cat && s.cats?.[cat] || { q: 0, c: 0 };
  return { ...s, ...(cat ? { cats: { ...(s.cats || {}), [cat]: { q: k.q + 1, c: k.c + (ok ? 1 : 0) } } } : {}), q: s.q + 1, c: s.c + (ok ? 1 : 0), run, best: Math.max(s.best, run) }; });
export const recordEnd = (st, gid, { perfect = false, online = false, won = false } = {}) =>
  upd(st, gid, s => ({ ...s, g: s.g + (online ? 0 : 1), p: s.p + (perfect ? 1 : 0), og: s.og + (online ? 1 : 0), ow: s.ow + (online && won ? 1 : 0) }));
/* ---------- historial de partidas entre amigos ---------- */
// st.history = [{ t: fecha ms, g: juego, m: 'online'|'local', p: [{ n: nombre, s: puntos, me?: true }] }], las últimas 100, la más reciente primero
export const addMatch = (st, rec) => ({ ...st, history: [rec, ...(st.history || [])].slice(0, 100) });
/* Partidas sin compañía: lista aparte (st.solo) para que no desplacen a las de amigos ni rompan las series y el cara a cara.
   st.solo = [{ t, g: juego, d: cómo fue }], las últimas 100 */
export const addSolo = (st, g, d, t = Date.now()) => ({ ...st, solo: [{ t, g, d: String(d) }, ...(st.solo || [])].slice(0, 100) });
export const historial = st => [...(st.history || []), ...(st.solo || []).map(r => ({ ...r, m: 'solo' }))].sort((a, b) => b.t - a.t);
export const matchWinner = rec => { const ps = [...rec.p].sort((a, b) => b.s - a.s); return ps.length > 1 && ps[0].s > ps[1].s ? ps[0] : null; };
/* Balance contra cada amigo: cuántas veces ganó cada uno cuando coincidisteis (solo cuenta si hay un jugador marcado como yo) */
export const headToHead = hist => { const m = {};
  for (const r of hist || []) { const me = r.p.find(x => x.me); if (!me) continue;
    for (const o of r.p) { if (o.me) continue; const e = m[o.n] || (m[o.n] = { n: o.n, w: 0, l: 0, d: 0 }); me.s > o.s ? e.w++ : me.s < o.s ? e.l++ : e.d++; } }
  return Object.values(m).sort((a, b) => (b.w + b.l + b.d) - (a.w + a.l + a.d)); };
export const accuracy = s => s && s.q > 0 ? Math.round(100 * s.c / s.q) : null;
export const totals = st => Object.values(st.stats || {}).reduce((a, s) => ({ q: a.q + (s.q || 0), c: a.c + (s.c || 0), g: a.g + (s.g || 0), p: a.p + (s.p || 0), best: Math.max(a.best, s.best || 0), ow: a.ow + (s.ow || 0), og: a.og + (s.og || 0) }), { q: 0, c: 0, g: 0, p: 0, best: 0, ow: 0, og: 0 });

/* ---------- Elo ---------- */
export const ELO_START = 1000, ELO_MIN = 100, ELO_MAX = 4000;
export const eloK = n => n < 10 ? 48 : 32;           // los primeros partidos mueven más
export const eloExpected = (a, b) => 1 / (1 + Math.pow(10, (b - a) / 400));
/* me = {r, n, score}; others = [{r, score}]. Devuelve el nuevo {r, n} (o null si no hay rival).
   Con varios rivales se compara con cada uno y se reparte entre ellos, así nadie mueve más de K puntos. */
export function eloUpdate(me, others) {
  if (!others.length) return null;
  let d = 0;
  for (const o of others) { const s = me.score > o.score ? 1 : me.score === o.score ? 0.5 : 0; d += s - eloExpected(me.r, o.r); }
  const r = Math.min(ELO_MAX, Math.max(ELO_MIN, Math.round(me.r + eloK(me.n) * d / others.length)));
  return { r, n: me.n + 1 };
}
/* semanas ISO (lunes a domingo) y meses, para el ranking semanal y mensual */
export function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${String(Math.ceil(((t - y0) / 864e5 + 1) / 7)).padStart(2, '0')}`;
}
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
/* Elo nuevo + puntos ganados esta semana y este mes (si cambió el periodo, se empieza de cero) */
export function withPeriods(prev, nu, d, now = new Date()) {
  const wk = weekKey(now), mo = monthKey(now);
  return { ...nu, wk, wp: (prev?.wk === wk ? prev.wp || 0 : 0) + d, mo, mp: (prev?.mo === mo ? prev.mp || 0 : 0) + d };
}
/* filas del ranking: view = 'w' (semana) | 'm' (mes) | 't' (total) */
export function rankRows(list, view, now = new Date()) {
  const wk = weekKey(now), mo = monthKey(now);
  return list.filter(e => view === 't' ? e.n > 0 : view === 'w' ? e.wk === wk : e.mo === mo)
    .map(e => ({ ...e, score: view === 't' ? e.r : view === 'w' ? e.wp : e.mp }))
    .sort((a, b) => b.score - a.score || b.r - a.r || (a.nm < b.nm ? -1 : 1));
}
export const RANK_GAMES = ['g4', 'g3', 'g8', 'g22', 'g1', 'g2', 'g23'];
export const eloOf = (st, gid) => (st.elo || {})[gid] || { r: ELO_START, n: 0 };

/* ---------- logros ---------- */
const anyStat = (st, f) => Object.values(st.stats || {}).some(s => f({ ...emptyS(), ...s }));
const maxElo = st => Math.max(0, ...Object.values(st.elo || {}).map(e => e.r || 0));
export const ACHIEVEMENTS = [
  { id: 'primer', ico: '🎯', t: 'Primer acierto', d: 'Acierta tu primera pregunta.', ok: st => totals(st).c >= 1 },
  { id: 'c100', ico: '💯', t: 'Cien aciertos', d: 'Suma 100 respuestas correctas.', ok: st => totals(st).c >= 100 },
  { id: 'c500', ico: '🧠', t: 'Mente enciclopédica', d: 'Suma 500 respuestas correctas.', ok: st => totals(st).c >= 500 },
  { id: 'c2000', ico: '🏛️', t: 'Biblioteca andante', d: 'Suma 2.000 respuestas correctas.', ok: st => totals(st).c >= 2000 },
  { id: 'run10', ico: '🔥', t: 'Racha de 10', d: '10 aciertos seguidos en un mismo juego.', ok: st => totals(st).best >= 10 },
  { id: 'run25', ico: '⚡', t: 'Imparable', d: '25 aciertos seguidos en un mismo juego.', ok: st => totals(st).best >= 25 },
  { id: 'perfecta', ico: '⭐', t: 'Partida perfecta', d: 'Acierta todas las preguntas de una partida (en solitario).', ok: st => totals(st).p >= 1 },
  { id: 'perfecta5', ico: '🌟', t: 'Pleno habitual', d: '5 partidas perfectas.', ok: st => totals(st).p >= 5 },
  { id: 'dia3', ico: '📅', t: 'Tres días seguidos', d: 'Juega 3 días seguidos.', ok: st => (st.streak?.best || 0) >= 3 },
  { id: 'dia7', ico: '🗓️', t: 'Una semana entera', d: 'Juega 7 días seguidos.', ok: st => (st.streak?.best || 0) >= 7 },
  { id: 'retos', ico: '✅', t: 'Día redondo', d: 'Completa los 4 retos del día.', ok: (st, now) => DAILY_GAMES.every(id => st.dailyDone?.[id] === dayKey(now)) },
  { id: 'prueba10', ico: '🧭', t: 'Explorador', d: 'Prueba 10 juegos distintos.', ok: st => Object.values(st.opens || {}).filter(n => n > 0).length >= 10 },
  { id: 'prueba21', ico: '🎮', t: 'Todoterreno', d: 'Prueba 20 juegos distintos.', ok: st => Object.values(st.opens || {}).filter(n => n > 0).length >= 20 },
  { id: 'formas10', ico: '🗺️', t: 'Cartógrafo', d: 'Reconoce 10 países por su silueta.', ok: st => (st.stats?.g22?.c || 0) >= 10 },
  { id: 'online1', ico: '🌐', t: 'A la sala', d: 'Termina tu primera partida online.', ok: st => totals(st).og >= 1 },
  { id: 'ganador', ico: '🏆', t: 'Campeón de sala', d: 'Gana una partida online.', ok: st => totals(st).ow >= 1 },
  { id: 'ganador10', ico: '👑', t: 'Rey de la sala', d: 'Gana 10 partidas online.', ok: st => totals(st).ow >= 10 },
  { id: 'elo1200', ico: '📈', t: 'Elo 1200', d: 'Llega a 1200 de Elo en algún juego.', ok: st => maxElo(st) >= 1200 },
  { id: 'elo1400', ico: '🚀', t: 'Elo 1400', d: 'Llega a 1400 de Elo en algún juego.', ok: st => maxElo(st) >= 1400 },
  { id: 'reporte', ico: '🔎', t: 'Ojo de lince', d: 'Reporta una pregunta errónea.', ok: st => (st.reports || []).length >= 1 },
  ...RUTAS.map(r => ({ id: 'ruta_' + r.id, ico: '🎓', t: `Diploma: ${r.t}`, d: `Aprueba el examen de la ruta «${r.t}» en Aprender.`, ok: st => !!st.learn?.rutas?.[r.id] })),
];
/* logros cumplidos que aún no están guardados */
export const newAchievements = (st, now = new Date()) => ACHIEVEMENTS.filter(a => !(st.ach || {})[a.id] && a.ok(st, now));

/* ---------- reportes ---------- */
export const REPORT_WHY = [['wrong', 'La respuesta correcta es otra'], ['unclear', 'La pregunta es confusa o ambigua'], ['outdated', 'El dato está desactualizado'], ['other', 'Otro problema']];
export const qKey = s => String(s || '').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 60) || 'x';
export const hasReport = (st, gid, id) => (st.reports || []).some(r => r.g === gid && r.id === id);
export const addReport = (st, rep) => hasReport(st, rep.g, rep.id) ? st : { ...st, reports: [...(st.reports || []), rep].slice(-300) };
/* texto de una pregunta de cualquier juego, para el reporte */
export function describeQ(gid, r) {
  if (!r) return { q: '', a: '' };
  if (gid === 'g1') return { q: `Dos verdades · ${r.country}: ${(r.s || []).join(' / ')}`, a: `Mentira: ${r.s?.[r.lie] ?? ''}` };
  if (gid === 'g23') return { q: r.q || (r.h && r.h[0]) || '', a: String(r.o?.[r.a] ?? '') };
  if (gid === 'g2') return { q: r.q || '', a: String(r.o?.[r.a]?.[0] ?? '') };
  if (gid === 'g3') return { q: r.q || '', a: `${r.a ?? ''} ${r.u || ''}`.trim() };
  if (gid === 'g11') return { q: r.q || '', a: `${r.a ?? ''} ${r.u || ''}`.trim() };
  return { q: r.q || r.p || '', a: String(Array.isArray(r.o) ? (typeof r.o[r.a] === 'string' ? r.o[r.a] : r.o[r.a]?.t ?? '') : '') };
}
export const reportsText = st => (st.reports || []).map(r => `[${r.g}] ${r.id} · ${(REPORT_WHY.find(w => w[0] === r.why) || [])[1] || r.why}\n  ${r.q}\n  Respuesta dada como correcta: ${r.a}`).join('\n\n');

/* Marcador de la serie (revanchas): partidas seguidas del mismo juego con los mismos jugadores, sin 6 h de pausa. st.history va de más reciente a más antigua */
export const seriesOf = (hist, g, names) => {
  const key = g + ':' + [...names].sort().join('|'), wins = {}; let n = 0, prev = null;
  for (const r of hist || []) {
    if (r.g + ':' + r.p.map(x => x.n).sort().join('|') !== key || (prev !== null && prev - r.t > 6 * 36e5)) break;
    prev = r.t; n++; const w = matchWinner(r); if (w) wins[w.n] = (wins[w.n] || 0) + 1;
  }
  return { n, wins };
};
export const seriesText = (s, names) => s.n < 2 ? '' : `Serie (${s.n} partidas): ` + names.map(x => `${x} ${s.wins[x] || 0}`).join(' · ');

/* Categorías en las que más se falla (mínimo 3 respuestas), de peor a mejor */
export const weakCats = (stats, min = 3) => Object.entries(stats || {}).flatMap(([g, s]) => Object.entries(s.cats || {}).filter(([, k]) => k.q >= min && k.c < k.q).map(([cat, k]) => ({ g, cat, q: k.q, c: k.c, a: Math.round(100 * k.c / k.q) }))).sort((a, b) => a.a - b.a || b.q - a.q);

/* Texto del podio para compartir */
export const podiumText = (game, rows) => `🏆 Sabelotodos · ${game}\n` + [...rows].sort((a, b) => b.s - a.s).slice(0, 8).map((r, i) => `${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} ${r.n}: ${r.s}`).join('\n') + '\n¿Quién se apunta a la revancha?';

/* Duelo por enlace: las mismas preguntas y la marca a superar viajan en la propia dirección (no hay servidor) */
export const DUEL_GAMES = ['g1', 'g2', 'g3', 'g4', 'g8', 'g10', 'g22', 'g23'];
export const encodeDuel = ({ g, s, n, ids }) => '#duelo=' + encodeURIComponent(JSON.stringify([g, s, n, ids]));
export const parseDuel = hash => { try { const m = /[#&]duelo=([^&]+)/.exec(hash || ''); if (!m) return null; const [g, s, n, ids] = JSON.parse(decodeURIComponent(m[1]));
  if (!DUEL_GAMES.includes(g) || !Number.isFinite(s) || s < 0 || !Array.isArray(ids) || !ids.length || ids.length > 30 || !ids.every(i => typeof i === 'string' || typeof i === 'number')) return null;
  return { g, s, n: String(n || 'Un amigo').slice(0, 16), ids }; } catch (e) { return null; } };
