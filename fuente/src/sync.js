/* Mismo perfil en varios dispositivos: qué se comparte y cómo se juntan dos copias sin perder nada.
   Lógica pura (sin React ni red). Se mezcla «a tres bandas»: base = lo último sincronizado en este dispositivo,
   local = lo que hay ahora aquí, remote = lo que hay en la nube. No viajan ajustes, clave de IA ni partidas a medias. */
import { applyProfile } from './profile.js';
import { juntarSemana } from './semana.js';
import { juntar } from './conexiones.js';
import { juntar as juntarCruci } from './crucigrama.js';

const O = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const A = v => Array.isArray(v) ? v : [];
const keys = (...o) => [...new Set(o.flatMap(x => Object.keys(O(x))))].sort();
const each = (b, l, r, f) => Object.fromEntries(keys(l, r).map(k => [k, f(O(b)[k], O(l)[k], O(r)[k], k)]).filter(([, v]) => v !== undefined));
export const stable = v => JSON.stringify(v, (_, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x);
export const seal = v => { const s = stable(v); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + s.length; };

// contador: lo de la nube más lo que se ha sumado aquí desde la última vez (la primera vez, la suma de los dos)
const sum = (b, l, r) => Math.max(0, (r || 0) + (l || 0) - (b || 0));
// valor suelto: manda lo que se haya cambiado aquí; si no, lo de la nube
const changed = (b, l, r) => r === undefined ? l : l === undefined || stable(l) === stable(b) ? r : l;
// lista: lo de la nube más lo nuevo de aquí; lo borrado en cualquiera de los dos sigue borrado
function list(b, l, r, id = x => x) {
  const inB = new Set(A(b).map(id)), inL = new Set(A(l).map(id)), inR = new Set(A(r).map(id));
  return A(r).filter(x => !inB.has(id(x)) || inL.has(id(x))).concat(A(l).filter(x => !inB.has(id(x)) && !inR.has(id(x))));
}
const lists = (b, l, r, id) => each(b, l, r, (x, y, z) => list(x, y, z, id));
const recent = (b, l, r) => list(b, l, r, x => x.t + ':' + x.g).sort((x, y) => y.t - x.t).slice(0, 100);
const counters = (b, l, r, names) => Object.fromEntries(names.filter(k => O(l)[k] !== undefined || O(r)[k] !== undefined).map(k => [k, sum(O(b)[k], O(l)[k], O(r)[k])]));
const max = (l, r) => Math.max(l || 0, r || 0);

const stat = (b, l, r) => ({ ...O(r), ...O(l), ...counters(b, l, r, ['q', 'c', 'g', 'p', 'ow', 'og']), best: max(l?.best, r?.best), run: changed(b?.run, l?.run, r?.run) || 0,
  ...(l?.cats || r?.cats ? { cats: each(b?.cats, l?.cats, r?.cats, (x, y, z) => counters(x, y, z, ['q', 'c'])) } : {}) });
// récords de los juegos de arcade: en estos es mejor el número más bajo (tiempo o movimientos)
const LOW = /^g(14|17|18|19|21)\b/;
function arcade(b, l, r, k) {
  if (!l || !r) return l || r;
  const out = { ...r, ...l, ...counters(b, l, r, ['wins', 'losses']) };
  if (k === 'g30') return { ...out, d: juntarCruci(l.d, r.d) };
  if (k === 'g29') return { ...out, d: juntar(l.d, r.d) };   // Conexiones: se juntan los días jugados en cada aparato
  if (LOW.test(k)) return r.best && (!l.best || r.best < l.best) ? { ...out, ...r } : out;
  if (l.best !== undefined || r.best !== undefined) out.best = max(l.best, r.best);
  return out;
}
const calc = (b, l, r) => { if (!l || !r) return l || r; const nuevas = Math.max(0, (l.games || 0) - (b?.games || 0));
  return { best: max(l.best, r.best), games: sum(b?.games, l.games, r.games), hist: A(r.hist).concat(nuevas ? A(l.hist).slice(-nuevas) : []).slice(-30) }; };
const later = (l, r) => !l ? r : !r ? l : r > l ? r : l;

export function merge3(base, local, remote) {
  const b = O(base), l = O(local), r = O(remote);
  const lk = l.streak, rk = r.streak;
  return {
    me: b.me ? changed(b.me, l.me, r.me) : r.me || l.me,   // al vincular, manda el perfil que ya estaba en la nube
    stats: each(b.stats, l.stats, r.stats, stat),
    elo: each(b.elo, l.elo, r.elo, (_, x, y) => !x ? y : !y ? x : (x.n || 0) > (y.n || 0) ? x : y),
    streak: !lk || !rk ? lk || rk || null : { ...(rk.last > lk.last ? rk : lk.last > rk.last ? lk : lk.n >= rk.n ? lk : rk), best: max(lk.best, rk.best) },
    semana: juntarSemana(l.semana, r.semana),
    dailyDone: each(b.dailyDone, l.dailyDone, r.dailyDone, (_, x, y) => later(x, y)),
    seen: lists(b.seen, l.seen, r.seen), missed: lists(b.missed, l.missed, r.missed), hidden: lists(b.hidden, l.hidden, r.hidden),
    history: recent(b.history, l.history, r.history), solo: recent(b.solo, l.solo, r.solo),
    reports: list(b.reports, l.reports, r.reports, x => x.g + ':' + x.id).slice(-300),
    ach: { ...O(r.ach), ...O(l.ach) },
    ...(l.ropa || r.ropa ? { ropa: [...new Set([...A(l.ropa), ...A(r.ropa)])].sort() } : {}),
    best: each(b.best, l.best, r.best, (_, x, y) => max(x, y)),
    opens: each(b.opens, l.opens, r.opens, sum),
    arc: each(b.arc, l.arc, r.arc, arcade),
    calc: each(b.calc, l.calc, r.calc, calc),
    learn: { done: each(b.learn?.done, l.learn?.done, r.learn?.done, (_, x, y) => !x ? y : !y ? x : { stars: max(x.stars, y.stars), d: later(x.d, y.d) }),
      rev: each(b.learn?.rev, l.learn?.rev, r.learn?.rev, (z, x, y) => z && (!x || !y) ? undefined : changed(z, x, y)),
      ...(l.learn?.rutas || r.learn?.rutas ? { rutas: each(b.learn?.rutas, l.learn?.rutas, r.learn?.rutas, (_, x, y) => !x ? y : !y ? x : { hits: max(x.hits, y.hits), total: x.total, d: x.d < y.d ? x.d : y.d }) } : {}),
      retos: { ...(r.learn?.retos || {}), ...(l.learn?.retos || {}) } },
  };
}

const FIELDS = ['stats', 'elo', 'dailyDone', 'seen', 'missed', 'hidden', 'history', 'solo', 'reports', 'ach', 'ropa', 'best', 'opens', 'arc', 'learn', 'semana'];
export function snapshot(st) {
  const out = Object.fromEntries(FIELDS.filter(k => st[k] !== undefined).map(k => [k, st[k]]));
  if (st.me) { const { nm, emo, col } = st.me; out.me = JSON.parse(JSON.stringify({ nm, emo, col })); }
  if (st.streak && typeof st.streak === 'object') out.streak = st.streak;
  if (st.calcRec?.[st.soloId]) out.calc = st.calcRec[st.soloId];
  return merge3({}, out, {});   // siempre con la misma forma
}
export function restore(st, d) {
  let out = { ...st };
  for (const k of FIELDS) if (d[k] !== undefined) out[k] = d[k];
  if (d.streak) out.streak = d.streak;
  if (d.calc && Object.keys(d.calc).length) out.calcRec = { ...(st.calcRec || {}), [st.soloId]: d.calc };
  return d.me ? applyProfile(out, d.me) : out;
}

/* ---------- el código que une los dispositivos: 16 letras y números al azar ---------- */
const ALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), n => ALPH[n % ALPH.length]).join('');
export const cleanKey = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
export const showKey = k => cleanKey(k).replace(/(.{4})(?=.)/g, '$1-');

/* Una sincronización completa. io = { get(code) → {d, n} | null, put(code, d, n) → false si otro se adelantó }.
   Devuelve la función que hay que aplicar al estado (así no se pierde lo jugado mientras tanto). */
export async function syncOnce(st, io, { mustExist = false } = {}) {
  const code = st.sync?.code; if (!code) return null;
  const L = snapshot(st);
  for (let i = 0; i < 3; i++) {
    const cur = await io.get(code);
    if (!cur && mustExist) throw Object.assign(new Error('missing'), { code: 'missing' });
    let R = {}; if (cur) R = JSON.parse(cur.d);
    const M = merge3(cur ? st.sync.base : {}, L, R);
    if (cur && stable(M) === stable(R) || await io.put(code, stable(M), (cur?.n || 0) + 1)) return s => {
      if (s.sync?.code !== code) return s;
      const out = restore(s, merge3(L, snapshot(s), M));
      return { ...out, sync: { code, base: M, seal: seal(snapshot(restore(s, M))), at: Date.now() } };
    };
  }
  throw Object.assign(new Error('busy'), { code: 'busy' });
}
