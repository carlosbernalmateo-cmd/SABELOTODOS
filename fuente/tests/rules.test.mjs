// Prueba las reglas de seguridad (database.rules.json) con el intérprete de reglas «targaryen».
// Es un intérprete en JS, no el servidor real de Firebase: sirve para comprobar la lógica, no sustituye
// a probar con el emulador/consola de Firebase (ver README).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const targaryen = require('targaryen');
const rules = JSON.parse(fs.readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8'));
const A = { uid: 'AaaaAaaaAaaaAaaaAaaaAaaaAaaa' }, B = { uid: 'BbbbBbbbBbbbBbbbBbbbBbbbBbbb' }, C = { uid: 'CcccCcccCcccCcccCcccCcccCccc' };
const T0 = 1_800_000_000_000;
const SV = { '.sv': 'timestamp' };
const prof = (uid, o = {}) => ({ pid: uid, v: 1, nm: 'Ana', emo: '🦊', col: '#f43f5e', online: true, seen: SV, host: false, hs: 0, ...o });
const gsOf = (o = {}) => ({ e: T0, rs: T0, g: 'g4', n: 5, tl: 20, ph: 'q', r: 0, sc: {}, nm: {}, q: { id: 'g4-01', g: 'g4', p: '¿Capital?', o: [{ t: 'a' }, { t: 'b' }, { t: 'c' }, { t: 'd' }], cat: 'Geo', ai: false, big: false }, ...o });

class World {
  constructor() { this.db = targaryen.database(rules, {}, T0); this.now = T0; }
  at(ms) { this.now = T0 + ms; return this; }
  w(who, path, val) { const r = this.db.as(who).write(path, val, { now: this.now }); if (r.allowed) this.db = r.newDatabase; return r.allowed; }
  u(who, path, val) { const r = this.db.as(who).update(path, val, { now: this.now }); if (r.allowed) this.db = r.newDatabase; return r.allowed; }
  r(who, path) { // sin sesión: base de datos nueva (with({auth: null}) conservaría la sesión anterior)
    const d = who ? this.db.as(who) : new this.db.constructor({ rules: this.db.rules, data: this.db.root, now: this.now });
    return d.read(path, { now: this.now }).allowed;
  }
  setup() { // sala ABCD con A (anfitrión) y B dentro, partida en la ronda 0 (hora T0)
    this.at(0);
    assert.ok(this.w(A, '/rooms/ABCD/meta', { createdAt: SV, owner: A.uid }));
    assert.ok(this.w(A, `/rooms/ABCD/players/${A.uid}`, prof(A.uid)));
    assert.ok(this.w(B, `/rooms/ABCD/players/${B.uid}`, prof(B.uid, { nm: 'Beto' })));
    assert.ok(this.w(A, '/rooms/ABCD/host', A.uid));
    assert.ok(this.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf()));
    return this;
  }
}
const ans = (o = {}) => ({ e: T0, r: 0, c: 1, t: 3000, ts: SV, ...o });
const answer = (w, who, o) => w.u(who, '/rooms/ABCD', { [`players/${who.uid}/ansd`]: { e: (o?.e ?? T0), r: (o?.r ?? 0) }, [`sec/${who.uid}`]: ans(o) });

test('código único: una sala solo se crea una vez', () => {
  const w = new World().at(0);
  assert.ok(w.w(A, '/rooms/ABCD/meta', { createdAt: SV, owner: A.uid }));
  assert.equal(w.w(B, '/rooms/ABCD/meta', { createdAt: SV, owner: B.uid }), false, 'el mismo código no se puede reservar dos veces');
  assert.equal(w.w(B, '/rooms/ABC/meta', { createdAt: SV, owner: B.uid }), false, 'código mal formado');
  assert.equal(new World().at(0).w(A, '/rooms/ABCD/meta', { createdAt: 5, owner: A.uid }), false, 'createdAt debe ser la hora del servidor');
  assert.equal(new World().at(0).w(A, '/rooms/ABCD/meta', { createdAt: SV, owner: B.uid }), false, 'owner debe ser quien crea');
  assert.equal(new World().at(0).w(null, '/rooms/ABCD/meta', { createdAt: SV, owner: A.uid }), false, 'sin sesión no se escribe');
});

test('cada uno solo escribe su propio nodo y con formato válido', () => {
  const w = new World().setup();
  assert.equal(w.w(B, `/rooms/ABCD/players/${A.uid}/nm`, 'Hacker'), false);
  assert.equal(w.w(B, `/rooms/ABCD/players/${A.uid}`, null), false, 'no se puede expulsar a otro');
  assert.ok(w.w(B, `/rooms/ABCD/players/${B.uid}/nm`, 'Beto2'));
  assert.equal(w.w(B, `/rooms/ABCD/players/${B.uid}/nm`, 'x'.repeat(17)), false);
  assert.equal(w.w(B, `/rooms/ABCD/players/${B.uid}/nm`, '<img onerror=x>'), false);
  assert.equal(w.w(B, `/rooms/ABCD/players/${B.uid}/col`, 'red'), false);
  assert.equal(w.w(B, `/rooms/ABCD/players/${B.uid}/extra`, 1), false, 'campos desconocidos');
  assert.equal(w.w(C, `/rooms/ZZZZ/players/${C.uid}`, prof(C.uid)), false, 'no se entra en una sala que no existe');
  assert.ok(w.r(C, '/rooms/ABCD/players'), 'logueado lee la sala');
  assert.equal(w.r(null, '/rooms/ABCD/players'), false, 'sin sesión no lee');
  assert.equal(w.r(C, '/rooms'), false, 'no se pueden listar las salas');
  assert.equal(w.r(C, '/rooms/ABCD'), false, 'no se lee la sala entera (incluiría las respuestas)');
});

test('anfitrión: uno solo; relevo solo si el actual está desconectado', () => {
  const w = new World().setup();
  assert.equal(w.w(B, '/rooms/ABCD/host', B.uid), false, 'A sigue conectado');
  assert.equal(w.w(B, '/rooms/ABCD/host', A.uid), false, 'no se puede nombrar a otro');
  assert.ok(w.w(A, `/rooms/ABCD/players/${A.uid}/online`, false));
  assert.ok(w.w(B, '/rooms/ABCD/host', B.uid), 'A cayó: B toma el relevo');
  assert.equal(w.w(A, '/rooms/ABCD/host', A.uid), false, 'A vuelve pero B ya es anfitrión');
  assert.equal(w.w(C, '/rooms/ABCD/host', C.uid), false, 'C no está en la sala');
});

test('estado de la partida: solo el anfitrión, con formato y puntos acotados', () => {
  const w = new World().setup();
  assert.equal(w.w(B, `/rooms/ABCD/players/${B.uid}/gs`, gsOf()), false, 'B no es anfitrión');
  assert.ok(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ ph: 'rev', sc: { [A.uid]: 190, [B.uid]: 0 }, res: { [A.uid]: { c: 0, ok: true, p: 190 }, [B.uid]: { c: -1, ok: false, p: 0 } }, q: { ...gsOf().q, a: 0, x: 'porque sí' } })));
  assert.equal(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ sc: { [A.uid]: 201 } })), false, 'más de 200 puntos en la primera ronda');
  assert.ok(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ r: 2, sc: { [A.uid]: 600 } })));
  assert.equal(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ r: 2, sc: { [A.uid]: 601 } })), false);
  assert.equal(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ sc: { [A.uid]: -5 } })), false);
  assert.equal(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ tl: 7 })), false);
  assert.equal(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ ph: 'boom' })), false);
  assert.equal(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ hack: 1 })), false);
  assert.equal(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ res: { [A.uid]: { c: 0, ok: true, p: 999 } } })), false);
});

test('respuestas: privadas, una por ronda, dentro de ventana y con la hora del servidor', () => {
  const w = new World().setup().at(4000);
  assert.ok(answer(w, B), 'respuesta válida');
  assert.ok(w.r(B, `/rooms/ABCD/sec/${B.uid}`), 'el dueño la lee');
  assert.ok(w.r(A, '/rooms/ABCD/sec'), 'el anfitrión las lee todas');
  assert.equal(w.r(C, `/rooms/ABCD/sec/${B.uid}`), false, 'otro jugador no ve la respuesta de B');
  assert.equal(w.r(B, `/rooms/ABCD/sec/${A.uid}`), false);
  assert.equal(w.r(B, '/rooms/ABCD/sec'), false);
  assert.ok(w.r(A, `/rooms/ABCD/players/${B.uid}/ansd`) && w.r(C, `/rooms/ABCD/players/${B.uid}/ansd`), 'el «ya respondió» sí es público');
  assert.equal(answer(w, B, { c: 2 }), false, 'no se puede cambiar la respuesta de la misma ronda');
  assert.equal(answer(w.at(4000), A, { c: 9 }), false, 'opción fuera de rango');
  assert.equal(answer(w, A, { e: T0 + 1 }), false, 'partida equivocada');
  assert.equal(answer(w, A, { r: 3 }), false, 'ronda equivocada');
  assert.equal(w.u(A, '/rooms/ABCD', { [`sec/${A.uid}`]: ans({ ts: T0 + 100 }), [`players/${A.uid}/ansd`]: { e: T0, r: 0 } }), false, 'ts falsificado: tiene que ser la hora del servidor');
  assert.equal(w.u(C, '/rooms/ABCD', { [`sec/${B.uid}`]: ans() }), false, 'no se responde por otro');
  const late = new World().setup().at(20000 + 3500);
  assert.equal(answer(late, B), false, 'fuera de tiempo (tl 20 s + margen)');
  const edge = new World().setup().at(20000 + 2500);
  assert.ok(answer(edge, B), 'dentro del margen de red');
});

test('respuestas solo durante la fase de pregunta', () => {
  const w = new World().setup();
  assert.ok(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ ph: 'rev', res: {} })));
  assert.equal(answer(w.at(1000), B), false, 'ya se reveló la ronda');
});

test('sin límite de tiempo (∞) se puede responder cuando sea', () => {
  const w = new World().setup();
  assert.ok(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gsOf({ tl: 0 })));
  assert.ok(answer(w.at(10 * 60 * 1000), B));
});

test('las salas caducan a las 24 h', () => {
  const w = new World().setup().at(25 * 3600 * 1000);
  assert.equal(w.w(B, `/rooms/ABCD/players/${B.uid}/nm`, 'tarde'), false);
});

test('reacciones con formato', () => {
  const w = new World().setup();
  assert.ok(w.w(B, `/rooms/ABCD/players/${B.uid}/rx`, { e: '🔥', n: 12 }));
  assert.equal(w.w(B, `/rooms/ABCD/players/${B.uid}/rx`, { e: '🔥', n: 12, z: 1 }), false);
});

/* ---- reportes de preguntas y Elo ---- */
test('reportes: cada uno escribe el suyo (uno por pregunta), con motivo válido, y nadie los lee desde la app', () => {
  const w = new World().at(0);
  const rep = (o = {}) => ({ w: 'wrong', t: SV, q: '¿Capital de X?', ...o });
  assert.ok(w.w(A, `/reports/g4/g4-d23/${A.uid}`, rep()));
  assert.equal(w.w(B, `/reports/g4/g4-d23/${A.uid}`, rep()), false, 'no se escribe en el reporte de otro');
  assert.equal(w.w(A, `/reports/g4/g4-d24/${A.uid}`, rep({ w: 'insulto' })), false, 'motivo inválido');
  assert.equal(w.w(A, `/reports/g4/g4-d24/${A.uid}`, rep({ t: 5 })), false, 'la hora la pone el servidor');
  assert.equal(w.w(A, `/reports/g4/g4-d24/${A.uid}`, rep({ q: 'x'.repeat(201) })), false, 'texto demasiado largo');
  assert.equal(w.w(A, `/reports/g4/g4-d24/${A.uid}`, rep({ extra: 1 })), false, 'campos extra');
  assert.equal(w.w(A, `/reports/zz/g4-d24/${A.uid}`, rep()), false, 'juego mal formado');
  assert.equal(new World().at(0).w(null, `/reports/g4/g4-d25/${A.uid}`, rep()), false, 'sin sesión');
  assert.equal(w.r(A, `/reports/g4/g4-d23/${A.uid}`), false, 'no se leen desde la app');
});
test('elo: solo el mío, parte de ~1000, de partida en partida y con espera entre una y otra', () => {
  const w = new World().at(0), path = `/elo/${A.uid}/g4`, fila = (r, n) => ({ r, n, t: SV });
  assert.ok(w.w(A, path, fila(1000, 0)));
  assert.equal(w.w(B, path, fila(1000, 1)), false, 'no se escribe el Elo de otro');
  assert.equal(new World().at(0).w(A, path, fila(1500, 1)), false, 'el primer valor debe estar cerca de 1000');
  assert.ok(w.r(B, path), 'cualquiera con sesión lo lee');
  assert.equal(new World().at(0).r(null, path), false, 'sin sesión no se lee');
  assert.equal(w.at(5000).w(A, path, fila(1032, 1)), false, 'demasiado seguido');
  assert.ok(w.at(31000).w(A, path, fila(1032, 1)));
  w.at(70000);
  assert.equal(w.w(A, path, fila(1200, 2)), false, 'salto de más de 64');
  assert.equal(w.w(A, path, fila(1040, 9)), false, 'n solo sube de uno en uno');
  assert.equal(w.w(A, path, fila(1096, 1)), false, 'sin partida nueva no hay puntos');
  assert.equal(w.w(A, path, { r: 1040, n: 2 }), false, 'sin hora');
  assert.equal(w.w(A, path, { r: 1040, n: 2, t: 5 }), false, 'la hora la pone el servidor');
  assert.equal(w.w(A, `${path}/r`, 1096), false, 'tampoco cambiando solo el número');
  assert.ok(w.w(A, path, fila(1000, 2)), 'bajar dentro del límite');
  assert.equal(w.at(120000).w(A, path, fila(1000.5, 3)), false, 'entero');
});
test('una fila de Elo anterior (sin hora) sigue valiendo', () => {
  const w = new World();
  w.db = targaryen.database(rules, { elo: { [A.uid]: { g4: { r: 1200, n: 7 } } } }, T0);
  assert.ok(w.at(0).w(A, `/elo/${A.uid}/g4`, { r: 1230, n: 8, t: SV }));
});
test('salas caducadas: cualquiera con sesión puede borrarlas y el código queda libre', () => {
  const w = new World().setup();
  assert.equal(w.at(3600000).w(C, '/rooms/ABCD', null), false, 'una sala viva no se borra');
  w.at(25 * 3600000);
  assert.equal(w.w(C, '/rooms/ABCD', { meta: { createdAt: SV, owner: C.uid } }), false, 'no se sobrescribe: primero se borra');
  assert.ok(w.w(C, '/rooms/ABCD', null));
  assert.ok(w.w(C, '/rooms/ABCD/meta', { createdAt: SV, owner: C.uid }));
});
test('formas de países (g22) se puede jugar online: el juego y la silueta pasan la validación', () => {
  const w = new World().setup();
  const gs = gsOf({ g: 'g22', q: { id: 'g22-IT', g: 'g22', p: '¿Qué país tiene esta silueta?', f: 'IT', big: true, sil: true, o: [{ t: 'Italia' }, { t: 'Chile' }, { t: 'Japón' }, { t: 'Perú' }], cat: 'Europa', ai: false } });
  assert.ok(w.w(A, `/rooms/ABCD/players/${A.uid}/gs`, gs));
});

/* ---- ranking global ---- */
test('ranking: cada uno publica su fila; todos con sesión la leen; el periodo no salta más de 64', () => {
  const row = (o = {}) => ({ nm: 'Ana', r: 1016, n: 1, wk: '2026-W52', wp: 16, mo: '2026-12', mp: 16, t: SV, ...o });
  const w = new World().at(0);
  assert.ok(w.w(A, `/ranking/g4/${A.uid}`, row()));
  assert.equal(w.w(B, `/ranking/g4/${A.uid}`, row()), false, 'no se escribe la fila de otro');
  assert.ok(w.r(B, '/ranking/g4'), 'cualquiera con sesión lee la tabla del juego');
  assert.equal(new World().at(0).r(null, '/ranking/g4'), false, 'sin sesión no se lee');
  assert.equal(w.at(5000).w(A, `/ranking/g4/${A.uid}`, row({ r: 1040, n: 2, wp: 40, mp: 40 })), false, 'demasiado seguido');
  assert.equal(w.at(31000).w(A, `/ranking/g4/${A.uid}`, row({ r: 1070, n: 1, wp: 70, mp: 70 })), false, 'sin partida nueva no hay puntos');
  assert.ok(w.w(A, `/ranking/g4/${A.uid}`, row({ r: 1040, n: 2, wp: 40, mp: 40 })));
  w.at(70000);
  assert.equal(w.w(A, `/ranking/g4/${A.uid}`, row({ r: 1050, n: 3, wp: 400, mp: 400 })), false, 'puntos de la semana inflados');
  assert.ok(w.w(A, `/ranking/g4/${A.uid}`, row({ r: 1060, n: 3, wk: '2026-W53', wp: 20, mp: 60 })), 'semana nueva: vuelve a empezar');
  w.at(110000);
  assert.equal(w.w(A, `/ranking/g4/${A.uid}`, row({ r: 1060, n: 3, wk: '2026-W54', wp: 20 })), false, 'semana mal formada');
  assert.equal(w.w(A, `/ranking/g4/${A.uid}`, row({ nm: '<b>x</b>' })), false, 'apodo con etiquetas');
  assert.equal(w.w(A, `/ranking/g4/${A.uid}`, row({ nm: 'x'.repeat(17) })), false, 'apodo largo');
  assert.equal(new World().at(0).w(A, `/ranking/g4/${A.uid}`, row({ r: 1500 })), false, 'el primer Elo debe estar cerca de 1000');
});

test('partidas de 20 y 30 preguntas, y resumen de vistas para no repetir', () => {
  const w = new World().setup(), gs = `/rooms/ABCD/players/${A.uid}/gs`;
  for (const n of [20, 30]) assert.ok(w.w(A, gs, gsOf({ n, r: n - 1 })), `${n} preguntas`);
  assert.ok(!w.w(A, gs, gsOf({ n: 25 })));
  assert.ok(!w.w(A, gs, gsOf({ n: 30, r: 30 })));
  assert.ok(!answer(w, B, { r: 0 }), 'una respuesta de otra ronda no vale');
  assert.ok(w.w(A, gs, gsOf({ n: 30, r: 29 })));
  assert.ok(answer(w, B, { r: 29 }), 'se puede responder la pregunta 30');
  assert.ok(w.u(B, `/rooms/ABCD/players/${B.uid}`, { cap: 2 }));
  assert.ok(w.u(B, `/rooms/ABCD/players/${B.uid}`, { vis: '0abc123'.repeat(4000) }));
  assert.ok(!w.u(B, `/rooms/ABCD/players/${B.uid}`, { vis: 'a'.repeat(30001) }));
  assert.ok(!w.u(B, `/rooms/ABCD/players/${B.uid}`, { vis: '<script>' }));
  assert.ok(!w.u(C, `/rooms/ABCD/players/${B.uid}`, { vis: 'abc' }), 'nadie escribe en el nodo de otro');
});

test('reto semanal: la fila cabe en las reglas actuales (primera vez, dos semanas después) y no se puede repetir en caliente', () => {
  const w = new World();
  const p = `ranking/g90/${A.uid}`;
  const fila = (n, wk, pts, mo = '2027-01') => ({ nm: 'Ana', r: 1000, n, wk, wp: pts, mo, mp: pts, t: SV });
  assert.ok(w.w(A, p, fila(1, '2027-W01', 60)));
  assert.equal(w.w(A, p, fila(1, '2027-W01', 60)), false);
  assert.ok(w.at(14 * 864e5).w(A, p, fila(2, '2027-W03', 0)));
  assert.ok(w.at(28 * 864e5).w(A, p, fila(3, '2027-W05', 60, '2027-02')));
  assert.equal(w.at(42 * 864e5).w(B, p, fila(4, '2027-W07', 6)), false);
});
