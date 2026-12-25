/* ======================================================================
   Capa de red del modo online.
   Dos motores con la MISMA interfaz de sala (join → presence / onPeers / leave / connected):
     · «claude»   la capacidad `room` de los artefactos de Claude (dentro de claude.ai).
     · «firebase» Realtime Database + autenticación anónima (GitHub Pages u otro alojamiento).
   Online.jsx no sabe cuál usa: solo habla con este módulo.

   Modelo de datos en Firebase (ver database.rules.json, que lo hace cumplir):
     rooms/{CODE}/meta                 {createdAt, owner}   se escribe una vez → código único
     rooms/{CODE}/host                 pid del anfitrión actual
     rooms/{CODE}/players/{pid}        perfil, online, host, gs (estado de la partida, solo el anfitrión),
                                       ansd ({e,r}: «ya ha respondido», público), rx (reacción)
     rooms/{CODE}/sec/{pid}            respuesta real {e,r,c,t,ts}: solo la leen su dueño y el anfitrión
   pid = el uid anónimo de Firebase (28 caracteres alfanuméricos).
   ====================================================================== */
import { FIREBASE_CONFIG } from './firebase-config.js';

const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export const newCode = () => Array.from({ length: 4 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join('');
export const pidOfUid = (uid) => String(uid || '');

const cfg = () => (typeof window !== 'undefined' && window.__GLH_FIREBASE__) || FIREBASE_CONFIG;
const configured = () => { const c = cfg(); return !!(c.apiKey && c.databaseURL && c.projectId); };
const hasClaudeRoom = () => typeof window !== 'undefined' && !!window.claude && typeof window.claude.use === 'function';

/** 'claude' | 'firebase' | 'none' (sin artefacto de Claude y sin Firebase configurado) */
export const backend = () => hasClaudeRoom() ? 'claude' : configured() ? 'firebase' : 'none';

/* ---------- hora de servidor (solo Firebase) ---------- */
let offset = 0, synced = false;
export const now = () => Date.now() + offset;
export const hasServerTime = () => backend() === 'firebase' && synced;

const err = (code, msg) => Object.assign(new Error(msg || code), { code });
const withTimeout = (p, ms, code = 'timeout') => new Promise((res, rej) => { const t = setTimeout(() => rej(err(code)), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });
const clean = (o) => o === undefined ? null : JSON.parse(JSON.stringify(o));

/* ---------- carga perezosa del SDK (no pesa hasta que se abre el modo online) ---------- */
let fbP = null, myPid = null;
const bajarSdk = url => window.__FB ? Promise.resolve(window.__FB) : new Promise((ok, mal) => {
  const s = document.createElement('script'); s.src = url;
  s.onload = () => window.__FB ? ok(window.__FB) : mal(err('offline'));
  s.onerror = () => { s.remove(); mal(err('offline', 'No se ha podido descargar el modo online. Comprueba la conexión.')); };
  document.head.appendChild(s);
});
function load() {
  if (fbP) return fbP;
  fbP = (async () => {
    // en la web publicada el SDK va en un archivo aparte; en la compilación de un solo archivo, dentro
    const aparte = typeof window !== 'undefined' && window.__DATOS?.f;
    const [{ initializeApp }, A, D] = aparte ? await bajarSdk(aparte) : await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/database')]);
    const app = initializeApp(cfg());
    const f = { A, D, auth: A.getAuth(app), db: D.getDatabase(app) };
    D.onValue(D.ref(f.db, '.info/serverTimeOffset'), s => { offset = Number(s.val()) || 0; synced = true; });
    return f;
  })();
  fbP.catch(() => { fbP = null; });
  return fbP;
}
async function signIn() {
  const f = await load();
  if (!f.auth.currentUser) {
    // espera a que el SDK restaure la sesión anónima guardada (misma identidad al recargar)
    await withTimeout(new Promise(res => { const un = f.A.onAuthStateChanged(f.auth, () => { un(); res(); }); }), 8000, 'auth_timeout');
  }
  if (!f.auth.currentUser) await withTimeout(f.A.signInAnonymously(f.auth), 15000, 'auth_timeout');
  myPid = pidOfUid(f.auth.currentUser.uid);
  return { f, pid: myPid };
}
export const myPidNow = () => myPid;
/** Con Firebase: inicia sesión anónima y devuelve el pid. Con Claude: null. */
export async function ready() { if (backend() !== 'firebase') return null; return (await signIn()).pid; }

const denegado = (e) => e?.code === 'PERMISSION_DENIED' || e?.code === 'permission_denied' || /permission_denied/i.test(String(e?.message));
/* Las reglas nuevas piden la hora (t); las anteriores la rechazan: se prueba con ella y, si no la admiten, sin ella. */
async function conHora(f, ref, val) {
  try { await withTimeout(f.D.set(ref, { ...val, t: f.D.serverTimestamp() }), 10000, 'offline'); }
  catch (e) { if (!denegado(e)) throw e; await withTimeout(f.D.set(ref, val), 10000, 'offline'); }
}

/** Crea una sala con código único (la regla de meta solo deja crearla si no existe). */
export async function createRoom() {
  if (backend() !== 'firebase') return newCode();
  const { f, pid } = await signIn();
  for (let i = 0; i < 12; i++) {
    const code = newCode();
    try { await withTimeout(f.D.set(f.D.ref(f.db, `rooms/${code}/meta`), { createdAt: f.D.serverTimestamp(), owner: pid }), 10000, 'offline'); return code; }
    catch (e) {
      if (!denegado(e)) throw e;
      // el código es de una sala caducada: se borra y se reutiliza (con reglas antiguas no deja, y se prueba otro)
      try { await withTimeout(f.D.remove(f.D.ref(f.db, `rooms/${code}`)), 8000, 'offline'); await withTimeout(f.D.set(f.D.ref(f.db, `rooms/${code}/meta`), { createdAt: f.D.serverTimestamp(), owner: pid }), 10000, 'offline'); return code; } catch (x) { }
    }
  }
  throw err('no_code', 'No se ha podido reservar un código libre');
}

/* ---------- reportes de preguntas y puntuación Elo (solo Firebase; sin él, se guardan en el dispositivo) ---------- */
const kid = (s) => String(s || '').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 60) || 'x';
/** Envía el reporte de una pregunta. Devuelve true si llegó al servidor. */
export async function sendReport(gid, qid, why, text) {
  if (backend() !== 'firebase') return false;
  const { f, pid } = await signIn();
  await withTimeout(f.D.set(f.D.ref(f.db, `reports/${kid(gid)}/${kid(qid)}/${pid}`), { w: why, t: f.D.serverTimestamp(), q: String(text || '').slice(0, 200) }), 10000, 'offline');
  return true;
}
/* ---------- perfil compartido entre dispositivos (perfiles/{código}; solo quien sabe el código llega a él) ---------- */
export const profileIO = {
  async get(code) {
    const { f } = await signIn();
    try { const s = await withTimeout(f.D.get(f.D.ref(f.db, `perfiles/${kid(code)}`)), 10000, 'offline'); return s.val(); }
    catch (e) { throw denegado(e) ? err('rules') : e; }
  },
  async put(code, d, n) {
    const { f } = await signIn();
    if (d.length > 600000) throw err('big');
    try { await withTimeout(f.D.set(f.D.ref(f.db, `perfiles/${kid(code)}`), { d, n, t: f.D.serverTimestamp() }), 15000, 'offline'); return true; }
    catch (e) { if (denegado(e)) return false; throw e; }
  },
};
/** Elo guardado de varios jugadores en un juego: {pid: {r, n}} (los que no tienen, no aparecen). */
export async function getElos(pids, gid) {
  if (backend() !== 'firebase') return {};
  const { f } = await signIn(); const out = {};
  await Promise.all(pids.map(async p => { try { const s = await withTimeout(f.D.get(f.D.ref(f.db, `elo/${kid(p)}/${kid(gid)}`)), 8000, 'offline'); const v = s.val(); if (v && typeof v.r === 'number') out[p] = { r: v.r, n: v.n || 0 }; } catch (e) { } }));
  return out;
}
/** Guarda mi Elo (solo puedo escribir el mío; las reglas limitan cuánto puede cambiar de una vez). */
export async function putElo(gid, e) {
  if (backend() !== 'firebase') return false;
  const { f, pid } = await signIn();
  const ref = f.D.ref(f.db, `elo/${pid}/${kid(gid)}`); let v = { r: e.r, n: e.n };
  try { const s = await withTimeout(f.D.get(ref), 8000, 'offline'); v = ajustarFila(s.val(), v); } catch (x) { }
  await conHora(f, ref, v);
  return true;
}

/** Las reglas solo dejan subir una partida y 64 puntos por escritura (la primera fila, a 64 de 1000).
    La semana y el mes se suman sobre lo que hay en el servidor: si una subida se perdió, la del móvil ya no cuadra. */
export function ajustarFila(antes, e) {
  const tope = (v, c) => Math.max(c - 64, Math.min(c + 64, v));
  const hay = !!antes && typeof antes.n === 'number' && typeof antes.r === 'number';
  const out = hay ? { ...e, n: antes.n + 1, r: tope(e.r, antes.r) } : { ...e, r: tope(e.r, 1000) };
  for (const [k, p] of [['wk', 'wp'], ['mo', 'mp']]) if (e[k] !== undefined) out[p] = hay ? (antes[k] === e[k] ? antes[p] || 0 : 0) + out.r - antes.r : tope(e[p] || 0, 0);
  return out;
}
/** Publica mi fila del ranking de un juego: {nm, r, n, wk, wp, mo, mp}. */
export async function putRank(gid, e) {
  if (backend() !== 'firebase') return false;
  const { f, pid } = await signIn();
  const ref = f.D.ref(f.db, `ranking/${kid(gid)}/${pid}`);
  try { const s = await withTimeout(f.D.get(ref), 8000, 'offline'); e = ajustarFila(s.val(), e); } catch (x) { }
  await conHora(f, ref, { nm: String(e.nm || 'Jugador').replace(/[<>]/g, '').slice(0, 16) || 'Jugador', r: e.r, n: e.n, wk: e.wk, wp: e.wp, mo: e.mo, mp: e.mp });
  return true;
}
/** Reto de la semana: una sola fila por semana; el primer intento es el que vale.
    Devuelve true si se guardó, o los puntos que ya había (jugado antes en otro dispositivo). */
export async function putSemana(gid, wk, nm, pts) {
  if (backend() !== 'firebase') return false;
  const { f, pid } = await signIn();
  const ref = f.D.ref(f.db, `ranking/${kid(gid)}/${pid}`);
  const antes = (await withTimeout(f.D.get(ref), 8000, 'offline')).val();
  if (antes && antes.wk === wk) return antes.wp || 0;
  const mo = new Date().toLocaleDateString('sv-SE').slice(0, 7);
  await conHora(f, ref, { nm: String(nm || 'Jugador').replace(/[<>]/g, '').slice(0, 16) || 'Jugador', r: 1000, n: antes ? antes.n + 1 : 1, wk, wp: pts, mo, mp: pts });
  return true;
}
/** Ranking de un juego: [{pid, nm, r, n, wk, wp, mo, mp}] (vacío si no hay Firebase). */
export async function getRanking(gid) {
  if (backend() !== 'firebase') return null;
  const { f } = await signIn();
  const s = await withTimeout(f.D.get(f.D.ref(f.db, `ranking/${kid(gid)}`)), 10000, 'offline');
  return Object.entries(s.val() || {}).filter(([, v]) => v && typeof v.r === 'number').map(([pid, v]) => ({ pid, nm: String(v.nm || 'Jugador').slice(0, 16), r: v.r, n: v.n || 0, wk: v.wk, wp: v.wp || 0, mo: v.mo, mp: v.mp || 0 }));
}

/** Entra en una sala existente. */
export async function join(code, profile) {
  const kind = backend();
  if (kind === 'claude') { const room = await window.claude.use('room'); if (!room) throw err('not_permitted'); return room.join('gl-' + code.toLowerCase()); }
  if (kind !== 'firebase') throw err('not_configured');
  return joinFirebase(code, profile);
}

/** Enlace directo para unirse (el de la página actual, o el del artefacto si no hay otro). */
export function shareLink(code, fallback) {
  try { if (backend() !== 'claude' && /^https?:/.test(location.href)) return location.href.split('#')[0].split('?')[0] + '#sala=' + code; } catch (e) { }
  return fallback;
}

/* ====================================================================== */
async function joinFirebase(code, prof) {
  const { f, pid: me } = await signIn(); const { D, db } = f;
  const base = `rooms/${code}`; const R = (p) => D.ref(db, base + '/' + p);
  const T = (step, pr) => pr.catch(e => { if (e && !e.step) e.step = step; throw e; });  // para saber en qué paso falla
  const meta = await T('leer sala', withTimeout(D.get(R('meta')), 12000, 'offline'));
  if (!meta.exists() || meta.val()?.createdAt < Date.now() - 86400000) throw err('no_room');   // caducadas: las reglas ya no dejan entrar

  const first = await T('leer jugadores', withTimeout(D.get(R('players')), 12000, 'offline'));
  const here = Object.entries(first.val() || {}).filter(([k, v]) => k !== me && v && v.online === true).length;
  if (here >= 12) throw err('full');

  let players = {}, secAll = {}, secMine = null, hostPid = null, closed = false, connected = false, prevPeers = new Map(), profile = { ...(prof || {}) }, firstDone = false;
  const subs = []; let secAllUnsub = null; const peerCbs = []; const connCbs = []; let lostCb = null;
  const stop = (u) => { try { u && u(); } catch (e) { } };

  const buildPeers = () => {
    const out = [];
    for (const [pid, node] of Object.entries(players)) {
      if (!node || typeof node !== 'object') continue;
      const isMe = pid === me; if (!isMe && node.online !== true) continue;
      const pr = { ...node, pid }; const isHost = pr.host === true && hostPid === pid;   // el anfitrión real lo decide rooms/host
      pr.host = isHost; if (!isHost) delete pr.gs;
      const sec = (isMe ? (secMine || secAll[pid]) : secAll[pid]) || null;
      if (sec && typeof sec === 'object' && sec.e !== undefined) pr.ans = { e: sec.e, r: sec.r, c: sec.c, v: sec.v, t: sec.t, ts: sec.ts };
      else if (pr.ansd && typeof pr.ansd === 'object') pr.ans = { e: pr.ansd.e, r: pr.ansd.r, c: -1, t: 60000 };
      delete pr.ansd; delete pr.online; delete pr.seen;
      out.push({ peer: pid, isMe, sameTab: isMe, kind: 'viewer', presence: pr, updatedAt: Number(node.seen) || 0 });
    }
    return out;
  };
  const emit = () => {
    if (closed) return; const peers = buildPeers(); const cur = new Map(peers.map(p => [p.peer, p]));
    const left = [...prevPeers.values()].filter(p => !cur.has(p.peer) && !p.isMe); prevPeers = cur;
    peerCbs.forEach(cb => { try { cb({ peers, left }); } catch (e) { } });
  };
  const lost = (e) => { if (!closed && lostCb) lostCb(e); };

  const meRef = R('players/' + me);
  // ---- anunciarse (primera vez o tras reconectar) y programar el «desconectado» en el servidor ----
  const announce = async () => {
    if (closed) return;
    const snap = await T('leer mi nodo', D.get(meRef));
    if (!snap.exists()) await T('crear mi nodo', D.set(meRef, { pid: me, v: 1, nm: profile.nm || 'Jugador', emo: profile.emo || '🦊', col: profile.col || '#64748b', online: true, seen: D.serverTimestamp(), host: false, hs: 0 }));
    else await T('actualizar mi nodo', D.update(meRef, { online: true, seen: D.serverTimestamp() }));
    // Firebase valida la escritura contra las reglas al REGISTRAR el onDisconnect, así que el nodo ya debe existir
    await T('registrar desconexión', D.onDisconnect(meRef).update({ online: false, seen: D.serverTimestamp() }));
  };
  let annP = Promise.resolve();
  const connRef = D.ref(db, '.info/connected');
  const connSub = D.onValue(connRef, (s) => {
    connected = s.val() === true; connCbs.forEach(cb => { try { cb(connected); } catch (e) { } });
    if (connected && firstDone) annP = annP.then(announce).catch(() => { });
  });
  subs.push(connSub);
  subs.push(D.onValue(R('players'), s => { players = s.val() || {}; emit(); }, (e) => { e.step = 'escuchar jugadores'; lost(e); }));
  subs.push(D.onValue(R('host'), s => {
    hostPid = s.val() || null;
    if (hostPid === me && !secAllUnsub) secAllUnsub = D.onValue(R('sec'), x => { secAll = x.val() || {}; emit(); }, () => { });
    if (hostPid !== me && secAllUnsub) { stop(secAllUnsub); secAllUnsub = null; secAll = {}; }
    emit();
  }, (e) => { e.step = 'escuchar anfitrión'; lost(e); }));
  subs.push(D.onValue(R('sec/' + me), s => { secMine = s.val() || null; emit(); }, () => { }));

  try { await withTimeout(announce(), 12000, 'offline'); } catch (e) { subs.forEach(stop); throw e; }
  firstDone = true;
  // ¿están publicadas las reglas nuevas? Las antiguas no admiten «cap»: entonces no hay 20/30 preguntas ni se comparte lo visto
  let full = false, quien = false, fiesta = false;   // quien: reglas con «¿Quién soy?» (cap 3) · fiesta: con los juegos de grupo (cap 4)
  try { await withTimeout(D.update(meRef, { cap: 4 }), 6000); full = quien = fiesta = true; }
  catch (e) {
    try { await withTimeout(D.update(meRef, { cap: 3 }), 6000); full = quien = true; }
    catch (e1) { try { await withTimeout(D.update(meRef, { cap: 2 }), 6000); full = true; } catch (e2) { } }
  }

  // ---- escrituras: una cola, para que «reclamar anfitrión» llegue antes que «publicar estado» ----
  let queue = Promise.resolve();
  const W = (p) => withTimeout(p, 10000, 'offline');
  const doPatch = async (patch) => {
    const node = {}; const o = clean(patch) || {};
    if ('ans' in o && o.ans) {
      const a = o.ans; const secv = { e: a.e, r: a.r, c: a.c, t: a.t, ts: D.serverTimestamp(), ...(a.v > 0 ? { v: a.v } : {}) };
      try { await W(D.update(D.ref(db, base), { ['players/' + me + '/ansd']: { e: a.e, r: a.r }, ['sec/' + me]: secv })); } catch (e) { }
    }
    if ('host' in o) {
      if (o.host) {
        let ok = true; try { await W(D.set(R('host'), me)); } catch (e) { ok = false; }
        node.host = ok; if (ok && 'hs' in o) node.hs = o.hs;
      } else {
        node.host = false; if (hostPid === me) { try { await W(D.remove(R('host'))); } catch (e) { } }
      }
    }
    if ('gs' in o) { try { if (o.gs) await W(D.set(R('players/' + me + '/gs'), o.gs)); else await W(D.remove(R('players/' + me + '/gs'))); } catch (e) { } }
    for (const k of ['nm', 'emo', 'col', 'rx', 'v', 'vis']) if (k in o) node[k] = o[k];
    if ('hs' in o && !('host' in o)) node.hs = o.hs;
    if (Object.keys(node).length) { try { await W(D.update(meRef, node)); } catch (e) { } }
  };
  const presence = (patch) => { if (patch.nm !== undefined || patch.emo !== undefined || patch.col !== undefined) profile = { ...profile, ...patch }; queue = queue.then(() => closed ? null : doPatch(patch)).catch(() => { }); return queue; };

  return {
    presence, full, quien, fiesta,
    /* juegos de grupo: textos sueltos (ver «priv», «inb» y «tinta» en las reglas) */
    priv: (pid, s) => W(s == null ? D.remove(R('priv/' + pid)) : D.set(R('priv/' + pid), s)).catch(() => { }),
    onPriv: (cb) => D.onValue(R('priv/' + me), x => cb(x.val()), () => { }),
    inbox: (s) => W(D.set(R('inb/' + me), s)).catch(() => { }),
    onInbox: (cb) => D.onValue(R('inb'), x => cb(x.val() || {}), () => { }),
    tinta: (i, s) => W(i == null ? D.remove(R('tinta/' + me)) : s == null ? D.remove(R('tinta/' + me + '/' + i)) : D.set(R('tinta/' + me + '/' + i), s)).catch(() => { }),
    onTinta: (pid, cb) => D.onValue(R('tinta/' + pid), x => cb(x.val() || {}), () => { }),
    onPeers(cb, onLost) { peerCbs.push(cb); lostCb = onLost || null; emit(); return () => { const i = peerCbs.indexOf(cb); if (i >= 0) peerCbs.splice(i, 1); }; },
    onConnection(cb) { connCbs.push(cb); cb(connected); return () => { const i = connCbs.indexOf(cb); if (i >= 0) connCbs.splice(i, 1); }; },
    connected: () => connected,
    async leave() {
      if (closed) return; closed = true;
      subs.forEach(stop); stop(secAllUnsub);
      try { await D.onDisconnect(meRef).cancel(); } catch (e) { }
      const jobs = [D.remove(meRef), D.remove(R('sec/' + me))]; if (fiesta) jobs.push(D.remove(R('inb/' + me)), D.remove(R('tinta/' + me))); if (hostPid === me) jobs.push(D.remove(R('host')));
      await Promise.allSettled(jobs.map(j => withTimeout(j, 4000)));
    },
  };
}
