// Sustituto de firebase/app + firebase/auth + firebase/database para los tests: habla con server.mjs por HTTP.
// Imita lo que importa para el modo online: auth anónima persistente, set/update/remove con reglas, onValue,
// onDisconnect, .info/connected, .info/serverTimeOffset, serverTimestamp y la cola de escrituras sin conexión.
const API = location.origin + '/api';
const conn = Math.random().toString(36).slice(2);
const st = { dropped: false, uid: null, connected: false, waiters: [], offset: 0, listeners: new Set(), connCbs: new Set(), offCbs: new Set(), offsetReady: false };
const post = async (p, b) => { const r = await fetch(API + p, { method: 'POST', body: JSON.stringify({ conn, uid: st.uid, ...b }) }); return r.json(); };
const whenUp = () => (st.connected && !st.dropped) ? Promise.resolve() : new Promise(res => st.waiters.push(res));
const flush = () => { const w = st.waiters; st.waiters = []; w.forEach(f => f()); };
const toArrays = (v) => { if (v && typeof v === 'object') { const k = Object.keys(v); const o = {}; k.forEach(x => o[x] = toArrays(v[x])); if (k.length && k.every((x, i) => k.includes(String(i)))) return k.map((_, i) => o[String(i)]); return o; } return v; };
const snap = (v, key) => ({ exists: () => v !== null && v !== undefined, val: () => v === undefined ? null : v, key });

export const initializeApp = () => ({});
export const getAuth = () => authObj; const authObj = { currentUser: null };
export const getDatabase = () => ({});
export const serverTimestamp = () => ({ '.sv': 'timestamp' });
export const ref = (db, p) => ({ path: String(p || '').replace(/^\/+|\/+$/g, '') });

export function onAuthStateChanged(auth, cb) { setTimeout(() => { try { const uid = localStorage.getItem('fake:uid'); if (uid) { st.uid = uid; authObj.currentUser = { uid }; } } catch (e) { } cb(authObj.currentUser); }, 20); return () => { }; }
export async function signInAnonymously() {
  const uid = Array.from({ length: 28 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 62)]).join('');
  try { localStorage.setItem('fake:uid', uid); } catch (e) { } st.uid = uid; authObj.currentUser = { uid }; return { user: authObj.currentUser };
}

async function readNow(path) { const r = await fetch(`${API}/read?uid=${encodeURIComponent(st.uid || '')}&path=${encodeURIComponent(path)}`); const j = await r.json(); return j.ok ? { ok: true, value: toArrays(j.value) } : { ok: false }; }
const perm = () => Object.assign(new Error('permission_denied'), { code: 'PERMISSION_DENIED' });
export async function get(r) { await whenUp(); const x = await readNow(r.path); if (!x.ok) throw perm(); return snap(x.value, r.path.split('/').pop()); }
const op = async (kind, r, value) => { await whenUp(); const j = await post('/op', { op: kind, path: r.path, value: value === undefined ? null : JSON.parse(JSON.stringify(value)) }); if (!j.ok) throw Object.assign(new Error(j.error), { code: j.error }); };
export const set = (r, v) => op('set', r, v);
export const update = (r, v) => op('update', r, v);
export const remove = (r) => op('remove', r);

export function onDisconnect(r) {
  const reg = (kind, value) => whenUp().then(() => post('/od', { op: kind, path: r.path, value: value === undefined ? null : JSON.parse(JSON.stringify(value)) })).then(j => { if (j && j.ok === false) throw Object.assign(new Error(j.error), { code: j.error }); });
  return { set: (v) => reg('set', v), update: (v) => reg('update', v), remove: () => reg('remove'), cancel: () => whenUp().then(() => post('/od', { op: 'cancel', path: r.path })) };
}

export function onValue(r, cb, errCb) {
  if (r.path === '.info/connected') { const f = (v) => cb(snap(v)); st.connCbs.add(f); setTimeout(() => f(st.connected), 0); return () => st.connCbs.delete(f); }
  if (r.path === '.info/serverTimeOffset') { const f = () => cb(snap(st.offset)); st.offCbs.add(f); if (st.offsetReady) f(); return () => st.offCbs.delete(f); }
  let last, dead = false, failed = false;
  const tick = async () => {
    if (dead) return; if (!st.dropped) { try { const x = await readNow(r.path); if (!dead) { if (!x.ok) { if (!failed) { failed = true; errCb && errCb(perm()); } } else { failed = false; const s = JSON.stringify(x.value ?? null); if (s !== last) { last = s; cb(snap(x.value, r.path.split('/').pop())); } } } } catch (e) { } }
    if (!dead) setTimeout(tick, 120);
  };
  tick(); return () => { dead = true; };
}

// latido y estado de conexión
async function beat() {
  if (!st.dropped && st.uid) { try { await post('/hb', {}); if (!st.connected) { st.connected = true; st.connCbs.forEach(f => f(true)); flush(); } } catch (e) { } }
  setTimeout(beat, 300);
}
(async () => { const t0 = Date.now(); const j = await (await fetch(API + '/time')).json(); st.offset = j.now - Math.round((t0 + Date.now()) / 2); st.offsetReady = true; st.offCbs.forEach(f => f()); })();
beat();
window.addEventListener('pagehide', () => { try { navigator.sendBeacon(API + '/bye', JSON.stringify({ conn })); } catch (e) { } });
// controles para los tests
window.__fake = {
  drop() { st.dropped = true; st.connected = false; st.connCbs.forEach(f => f(false)); },
  restore() { st.dropped = false; },
  setOffset(ms) { st.offset = ms; },
  async tryOp(kind, path, value) { try { await op(kind, { path }, value); return 'OK'; } catch (e) { return e.code || e.message; } },
  async tryRead(path) { const x = await readNow(path); return x.ok ? 'OK' : 'DENIED'; },
  uid: () => st.uid,
};
