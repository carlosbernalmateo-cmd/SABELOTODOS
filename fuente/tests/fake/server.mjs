// Servidor de pruebas que imita Firebase Realtime Database: guarda los datos en memoria y APLICA database.rules.json
// con el intérprete «targaryen». Los clientes (firebase-fake.js) le hablan por HTTP. Solo sirve para tests.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const targaryen = require('targaryen');
const rules = JSON.parse(fs.readFileSync(process.env.RULES || new URL('../../database.rules.json', import.meta.url), 'utf8'));
const ROOT = process.argv[2] || '/home/claude/hub/dist'; const PORT = Number(process.argv[3] || 8765);

let db = targaryen.database(rules, {}, Date.now());
const conns = new Map(); // id → {uid, last, od: [{op, path, value}]}
const norm = (p) => '/' + String(p || '').replace(/^\/+|\/+$/g, '');
const strip = (v) => { // como Firebase: null y objetos vacíos no existen; arrays → objetos
  if (Array.isArray(v)) v = Object.fromEntries(v.map((x, i) => [String(i), x]));
  if (v && typeof v === 'object' && !v['.sv']) { const o = {}; for (const [k, x] of Object.entries(v)) { const y = strip(x); if (y !== null && y !== undefined) o[k] = y; } return Object.keys(o).length ? o : null; }
  return v === undefined ? null : v;
};
const stats = { writes: 0, denied: 0, deniedLog: [] };

function apply(uid, op, p, value, dry = false) {
  const now = Date.now(); const auth = uid ? { uid } : null;
  const d = auth ? db.as(auth) : new db.constructor({ rules: db.rules, data: db.root, now });
  let r;
  try {
    if (op === 'set') r = d.write(norm(p), strip(value), { now });
    else if (op === 'remove') r = d.write(norm(p), null, { now });
    else if (op === 'update') { const patch = {}; for (const [k, v] of Object.entries(value || {})) patch[k] = strip(v); r = d.update(norm(p), patch, { now }); }
  } catch (e) { return { ok: false, error: 'ERROR ' + e.message }; }
  stats.writes++;
  if (!r.allowed) { stats.denied++; stats.deniedLog.push({ uid, op, path: p, info: String(r.info || '').split('\n').filter(l => /=> false|Attempt/.test(l)).slice(0, 3).join(' | ') }); return { ok: false, error: 'PERMISSION_DENIED' }; }
  if (!dry) db = new db.constructor({ rules: db.rules, data: r.newDatabase.root, now, auth: null });
  return { ok: true };
}
function read(uid, p) {
  const now = Date.now(); const d = uid ? db.as({ uid }) : db;
  const dd = uid ? d : new db.constructor({ rules: db.rules, data: db.root, now });
  const r = dd.read(norm(p), { now }); if (!r.allowed) return { ok: false };
  return { ok: true, value: db.snapshot(norm(p)).val() };
}
const runOd = (c) => { for (const o of c.od) apply(c.uid, o.op, o.path, o.value); c.od = []; };
setInterval(() => { const t = Date.now(); for (const [id, c] of conns) if (t - c.last > 1500) { runOd(c); conns.delete(id); } }, 300);

const body = (req) => new Promise(res => { let b = ''; req.on('data', d => b += d); req.on('end', () => { try { res(JSON.parse(b || '{}')); } catch (e) { res({}); } }); });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'); const send = (o, code = 200) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (u.pathname === '/api/time') return send({ now: Date.now() });
  if (u.pathname === '/api/stats') return send(stats);
  if (u.pathname === '/api/dump') return send(db.snapshot('/').val() || {});
  if (u.pathname === '/api/hb') { const b = await body(req); const c = conns.get(b.conn) || { uid: b.uid, od: [] }; c.uid = b.uid || c.uid; c.last = Date.now(); conns.set(b.conn, c); return send({ ok: true }); }
  if (u.pathname === '/api/bye') { const b = await body(req); const c = conns.get(b.conn); if (c) { runOd(c); conns.delete(b.conn); } return send({ ok: true }); }
  if (u.pathname === '/api/op') { const b = await body(req); const c = conns.get(b.conn); if (c) c.last = Date.now(); return send(apply(b.uid, b.op, b.path, b.value)); }
  if (u.pathname === '/api/od') { const b = await body(req); const c = conns.get(b.conn) || { uid: b.uid, last: Date.now(), od: [] }; conns.set(b.conn, c);
    if (b.op === 'cancel') c.od = c.od.filter(o => norm(o.path) !== norm(b.path)); else if (!apply(b.uid, b.op, b.path, b.value, true).ok) return send({ ok: false, error: 'PERMISSION_DENIED' }, 403); /* Firebase real valida la escritura al REGISTRAR el onDisconnect */ else c.od = c.od.filter(o => norm(o.path) !== norm(b.path)).concat([{ op: b.op, path: b.path, value: b.value }]); return send({ ok: true }); }
  if (u.pathname === '/api/read') { const r = read(u.searchParams.get('uid') || null, u.searchParams.get('path')); return send(r, r.ok ? 200 : 403); }
  // estático
  let f = path.join(ROOT, u.pathname === '/' ? 'test-fake.html' : u.pathname); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end('no'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log('fake-firebase listo en', PORT));
