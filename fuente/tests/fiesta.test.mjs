// Juegos de grupo online (src/fiesta.js): partidas enteras sin pantalla, y sus reglas de Firebase.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import * as F from '../src/fiesta.js';
const require = createRequire(import.meta.url);
const targaryen = require('targaryen');

const ids = ['a', 'b', 'c', 'd'];
const ctx = { now: 1000 };
const msg = (H, pid, t, v, extra) => F.recibir(H, pid, { k: H.pub.k, n: Math.random(), t, v }, { ...ctx, ...extra });
const host = (H, t, extra) => F.anfitrion(H, { t, ...extra }, ctx);

test('El impostor: la palabra no sale de «priv», votos, adivinar y otra ronda', () => {
  let H = F.iniciar('g24', ids, {}, ctx);
  const imp = H.sec.r.imp, p = F.privados(H);
  assert.equal(p[imp].w, '');
  for (const id of ids) if (id !== imp) assert.equal(p[id].w, H.sec.r.w);
  assert.ok(!JSON.stringify(H.pub).includes(JSON.stringify(H.sec.r.w)), 'la palabra no va en lo público');
  H = msg(H, 'a', 'pista', 'rojo');
  assert.deepEqual(H.pub.pistas.a, ['rojo']);
  H = host(H, 'votar');
  const otro = ids.find(x => x !== imp);
  for (const id of ids) H = msg(H, id, 'voto', id === imp ? otro : imp);
  assert.equal(H.pub.f, 'adivina');
  assert.equal(msg(H, otro, 'intento', H.sec.r.w), H, 'solo adivina el impostor');
  H = msg(H, imp, 'intento', 'nada que ver');
  assert.equal(H.pub.f, 'fin'); assert.equal(H.pub.gana, false); assert.equal(H.pub.sc[imp], 0); assert.equal(H.pub.sc[otro], 1);
  H = host(H, 'darPorBuena'); assert.equal(H.pub.sc[imp], 2); assert.equal(H.pub.sc[otro], 0);
  const k = H.pub.k;
  H = F.iniciar('g24', ids, {}, ctx, H);
  assert.equal(H.pub.ronda, 2); assert.ok(H.pub.k > k); assert.equal(H.pub.sc[imp], 2, 'conserva el marcador');
  H = host(H, 'votar'); H = msg(H, 'a', 'voto', 'b'); H = msg(H, 'b', 'voto', 'a'); H = host(H, 'contar');
  assert.equal(H.pub.f, 'pistas'); assert.equal(H.pub.empate, true);
  assert.equal(F.recibir(H, 'a', { k: 0, n: 1, t: 'pista', v: 'tarde' }, ctx), H, 'mensaje de una fase anterior');
});

test('Stop: STOP, margen, repetidas, rapidez, correcciones y rondas', () => {
  let H = F.iniciar('g27', ['a', 'b'], { rondas: 2, cats: ['nombre', 'pais', 'animal'] }, ctx);
  const L = H.pub.letra, todo = x => ({ nombre: L + x, pais: L + x, animal: L + x });
  assert.equal(msg(H, 'a', 'stop', { nombre: L + 'x' }).pub.stopDe, null, 'sin completar no vale');
  H = msg(H, 'b', 'resp', { nombre: L + 'uno', pais: L + 'otro' });
  H = msg(H, 'a', 'stop', todo('uno'));
  assert.equal(H.pub.stopDe, 'a'); assert.equal(H.pub.hasta, ctx.now + F.GRACIA_STOP);
  assert.equal(F.reloj(H, ctx), H);
  H = F.reloj(H, { now: H.pub.hasta });
  assert.equal(H.pub.f, 'revisar');
  let c = F.cuentaStop(H.pub);
  assert.deepEqual(c.ronda, [5 + 10 + 10 + 5, 5 + 10]); assert.equal(c.rapido, 'a');
  H = host(H, 'marca', { id: 'b', c: 'pais' });
  assert.equal(F.cuentaStop(H.pub).puntos[1].pais, 5);
  H = host(H, 'seguir'); assert.equal(H.pub.f, 'escribir'); assert.equal(H.pub.total.a, 30); assert.notEqual(H.pub.letra, L);
  H = host(H, 'parar'); H = F.reloj(H, { now: 1e9 }); H = host(H, 'seguir');
  assert.equal(H.pub.f, 'fin'); assert.equal(F.marcadorDe(H.pub).a, 30);
});

test('Dibuja y adivina: solo el que dibuja ve la palabra; acertar da puntos', () => {
  let H = F.iniciar('g26', ['a', 'b'], { vueltas: 1, tiempo: 60 }, ctx);
  assert.equal(H.pub.f, 'elige'); assert.deepEqual(Object.keys(F.privados(H)), ['a']); assert.equal(F.privados(H).a.ops.length, 3);
  assert.equal(msg(H, 'b', 'elegir', 0), H);
  H = msg(H, 'a', 'elegir', 0);
  const w = H.sec.sel.w;
  assert.equal(F.privados(H).a.w, w); assert.ok(!F.privados(H).b);
  assert.ok(!H.pub.patron.match(/\p{L}/u));
  H = msg(H, 'b', 'di', 'xxxx'); assert.equal(H.pub.dice.length, 1);
  H = msg(H, 'b', 'di', w.toUpperCase());
  assert.equal(H.pub.f, 'visto'); assert.equal(H.pub.quien, 'b'); assert.ok(H.pub.sc.b > H.pub.sc.a && H.pub.sc.a > 0);
  H = F.reloj(H, { now: H.pub.hasta }); assert.equal(H.pub.dib, 'b');
  H = msg(H, 'b', 'elegir', 1); H = F.reloj(H, { now: H.pub.hasta });
  assert.equal(H.pub.quien, null); H = host(H, 'seguir'); assert.equal(H.pub.f, 'fin');
});

test('Palabra prohibida: quién ve la carta, toques y puntos por equipo', () => {
  assert.ok(F.puedeEmpezar('g25', ['a', 'b', 'c']));
  assert.ok(F.puedeEmpezar('g25', ids, { eq: { c: 1 } }));
  let H = F.iniciar('g25', ids, { turnos: 1, seg: 30 }, ctx);
  assert.deepEqual(H.pub.eq, [['a', 'c'], ['b', 'd']]); assert.equal(H.pub.da, 'a'); assert.deepEqual(F.privados(H), {});
  H = msg(H, 'a', 'empezar');
  assert.deepEqual(Object.keys(F.privados(H)).sort(), ['a', 'b', 'd'], 'el compañero no ve la carta');
  const i = H.pub.i;
  H = msg(H, 'a', 'bien', i); assert.equal(H.pub.cuenta, 1);
  assert.equal(msg(H, 'a', 'bien', i).pub.cuenta, 1, 'toque repetido');
  assert.equal(msg(H, 'c', 'falta', H.pub.i), H); assert.equal(msg(H, 'b', 'bien', H.pub.i), H);
  H = msg(H, 'b', 'falta', H.pub.i); assert.equal(H.pub.cuenta, 2);
  H = msg(H, 'a', 'bien', H.pub.i);
  H = F.reloj(H, { now: H.pub.hasta }); assert.equal(H.pub.f, 'resumen'); assert.equal(H.pub.jugadas.length, 3);
  H = msg(H, 'a', 'confirmar'); assert.deepEqual(H.pub.puntos, [1, 0]); assert.equal(H.pub.da, 'b');
  H = host(H, 'saltar'); assert.equal(H.pub.f, 'fin');
  assert.equal(F.marcadorDe(H.pub).c, 1);
});

test('relevo de anfitrión: se conservan los puntos y la ronda o el turno', () => {
  let H = F.iniciar('g26', ['a', 'b'], { vueltas: 2 }, ctx);
  H = msg(H, 'a', 'elegir', 0); H = msg(H, 'b', 'di', H.sec.sel.w);
  const R = F.retomar(JSON.parse(JSON.stringify(H.pub)), ctx);
  assert.equal(R.pub.f, 'elige'); assert.equal(R.pub.turno, 1); assert.deepEqual(R.pub.sc, H.pub.sc); assert.ok(R.pub.k > H.pub.k);
  let S = F.iniciar('g27', ['a', 'b'], {}, ctx); S = F.retomar({ ...S.pub, total: { a: 20, b: 5 }, ronda: 2 }, ctx);
  assert.equal(S.pub.ronda, 2); assert.equal(S.pub.total.a, 20);
  let T = F.iniciar('g25', ids, {}, ctx); T = F.retomar({ ...T.pub, puntos: [3, 1], turno: 1 }, ctx);
  assert.deepEqual(T.pub.puntos, [3, 1]); assert.equal(T.pub.da, 'b'); assert.equal(T.pub.f, 'pasa');
});

test('reglas: priv, inb, tinta y gs.pj', () => {
  const rules = JSON.parse(fs.readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8'));
  const A = { uid: 'AaaaAaaaAaaaAaaaAaaaAaaaAaaa' }, B = { uid: 'BbbbBbbbBbbbBbbbBbbbBbbbBbbb' }, C = { uid: 'CcccCcccCcccCcccCcccCcccCccc' };
  const T0 = 1_800_000_000_000, SV = { '.sv': 'timestamp' };
  let db = targaryen.database(rules, {}, T0);
  const w = (who, p, v) => { const r = db.as(who).write('/rooms/ABCD' + p, v, { now: T0 }); if (r.allowed) db = r.newDatabase; return r.allowed; };
  const lee = (who, p) => db.as(who).read('/rooms/ABCD' + p, { now: T0 }).allowed;
  const prof = uid => ({ pid: uid, v: 1, nm: 'Ana', emo: '🦊', col: '#f43f5e', online: true, seen: SV, host: false, hs: 0 });
  assert.ok(w(A, '/meta', { createdAt: SV, owner: A.uid }));
  for (const u of [A, B, C]) assert.ok(w(u, '/players/' + u.uid, prof(u.uid)));
  assert.ok(w(A, '/host', A.uid));
  assert.ok(w(B, `/players/${B.uid}/cap`, 4));
  const gs = { e: T0, rs: T0, g: 'g24', n: 10, tl: 20, ph: 'q', r: 0, pj: '{"g":"g24"}' };
  assert.ok(w(A, `/players/${A.uid}/gs`, gs));
  assert.equal(w(A, `/players/${A.uid}/gs`, { ...gs, pj: 'x'.repeat(40001) }), false);
  // lo secreto: lo escribe el anfitrión y solo lo lee su destinatario
  assert.ok(w(A, '/priv/' + B.uid, 'palabra'));
  assert.equal(w(B, '/priv/' + B.uid, 'trampa'), false);
  assert.ok(lee(B, '/priv/' + B.uid)); assert.ok(!lee(C, '/priv/' + B.uid)); assert.ok(!lee(C, '/priv'));
  // lo que manda cada uno: solo lo suyo, y lo lee el anfitrión
  assert.ok(w(B, '/inb/' + B.uid, 'voto'));
  assert.equal(w(C, '/inb/' + B.uid, 'suplantado'), false);
  assert.ok(lee(A, '/inb')); assert.ok(!lee(C, '/inb')); assert.ok(!lee(C, '/inb/' + B.uid));
  assert.equal(w({ uid: 'DdddDdddDdddDdddDdddDdddDddd' }, '/inb/DdddDdddDdddDdddDdddDdddDddd', 'de fuera'), false);
  assert.ok(w(B, `/tinta/${B.uid}/0`, '{"c":0}'));
  assert.equal(w(C, `/tinta/${B.uid}/1`, 'x'), false);
  assert.equal(w(B, `/tinta/${B.uid}/mal`, 'x'), false);
  assert.ok(lee(C, '/tinta/' + B.uid));
  assert.ok(w(B, '/tinta/' + B.uid, null));
  assert.equal(w(B, '/otra', 'x'), false);
});

/* ---- Trivia competitiva (g31) ---- */
const BANCO_C = ['Geografía', 'Historia', 'Ciencia', 'Arte y cultura', 'Curiosidades', 'Fútbol'].flatMap(cat => ['Fácil', 'Media', 'Difícil'].flatMap(d =>
  Array.from({ length: 8 }, (_, i) => ({ id: `${cat}-${d}-${i}`, cat, d, q: `¿${cat} ${d} ${'abcdefgh'[i].repeat(9)}?`, o: [`ok-${cat}-${d}-${i}`, 'b', 'c', 'd'], a: 0, x: 'porque sí' }))));
const nueva31 = (opts = {}) => F.iniciar('g31', ['a', 'b'], opts, { now: 1000, rnd: () => 0, banco: BANCO_C });

const juega = (H, pid, t, v, rnd = () => 0) => F.recibir(H, pid, { k: H.pub.k, t, v }, { now: 2000, rnd });
const enTablero = (H, rnd) => F.reloj(juega(H, H.pub.quien, 'girar', undefined, rnd), { now: 99999 });

test('competitivo: la ruleta no va hasta que la pulsa quien tiene el turno; 15 casillas de fácil a difícil', () => {
  let H = nueva31();
  assert.equal(H.pub.f, 'ruleta'); assert.equal(H.pub.cat, null);
  assert.equal(F.reloj(H, { now: 1e12 }), H, 'sin pulsar no pasa nada');
  assert.equal(juega(H, 'b', 'girar'), H);
  H = juega(H, 'a', 'girar');
  assert.equal(H.pub.f, 'girando'); assert.equal(H.pub.cat, 'Geografía');
  H = F.reloj(H, { now: H.pub.hasta });
  assert.equal(H.pub.f, 'tablero');
  assert.deepEqual(H.pub.celdas.map(c => c.v), Array.from({ length: 15 }, (_, i) => (i + 1) * 100));
  assert.deepEqual(H.pub.celdas.map(c => c.d), [...Array(5).fill('Fácil'), ...Array(5).fill('Media'), ...Array(5).fill('Difícil')]);
  assert.equal(H.pub.total, 10);
  assert.equal(enTablero(nueva31(), () => 0.7).pub.cat, 'Deportes y Pasatiempos');
  const fut = nueva31({ futbol: true });
  assert.equal(fut.pub.f, 'tablero'); assert.equal(fut.pub.cat, 'Fútbol');
});
test('competitivo: solo responde quien tiene el turno; la casilla queda tachada solo para quien la jugó', () => {
  let H = enTablero(nueva31());
  assert.equal(juega(H, 'b', 'elegir', 14), H);
  H = juega(H, 'a', 'elegir', 14);
  assert.equal(H.pub.f, 'pregunta'); assert.ok(!JSON.stringify(H.pub).includes('porque'));
  assert.equal(juega(H, 'b', 'resp', H.sec.a), H);
  const primera = H.pub.q.id;
  H = juega(H, 'a', 'resp', H.sec.a);
  assert.equal(H.pub.sc.a, 1500); assert.equal(H.pub.res.ok, true);
  H = F.anfitrion(H, { t: 'seguir' }, { now: 3000 });
  assert.equal(H.pub.f, 'ruleta'); assert.equal(H.pub.quien, 'b');
  H = enTablero(H);
  assert.equal(H.pub.celdas[14].u, null, 'a otro jugador no se le tacha');
  H = juega(H, 'b', 'elegir', 14);
  assert.equal(H.pub.f, 'pregunta'); assert.notEqual(H.pub.q.id, primera, 'misma casilla, otra pregunta');
  assert.equal(H.pub.celdas[14].d, 'Difícil'); assert.equal(H.pub.celdas[14].v, 1500);
  H = F.reloj(H, { now: H.pub.hasta });
  assert.equal(H.pub.res.ok, false); assert.equal(H.pub.sc.b, 0);
  H = enTablero(F.anfitrion(H, { t: 'seguir' }, { now: 3000 }));
  assert.equal(H.pub.quien, 'a'); assert.deepEqual(H.pub.celdas[14].u, { ok: true }, 'a quien la jugó sigue tachada');
  assert.equal(juega(H, 'a', 'elegir', 14), H);
});
test('competitivo sin opciones: se destapa y el anfitrión marca', () => {
  let H = enTablero(nueva31({ abierta: true }));
  H = juega(H, 'a', 'elegir', 2);
  assert.deepEqual(H.pub.q.o, []); assert.ok(!JSON.stringify(H.pub).includes('ok-'));
  assert.equal(juega(H, 'a', 'resp', 0), H);
  assert.equal(F.reloj(H, { now: H.pub.hasta }).pub.f, 'marcar');
  H = juega(H, 'a', 'destapar');
  assert.equal(H.pub.f, 'marcar'); assert.ok(H.pub.sol.t.startsWith('ok-'));
  H = F.anfitrion(H, { t: 'marca', ok: true }, { now: 1 });
  assert.equal(H.pub.sc.a, 300); assert.deepEqual(H.pub.celdas[2].u, { ok: true });
});
test('competitivo: cada uno juega 5 y termina; otro anfitrión conserva marcador y casillas', () => {
  let H = nueva31();
  for (let t = 0; t < 10; t++) {
    H = enTablero(H);
    H = juega(H, H.pub.quien, 'elegir', t);
    H = juega(H, H.pub.quien, 'resp', H.sec.a);
    if (t === 4) { const R = F.retomar(H.pub, { now: 1, banco: BANCO_C, rnd: () => 0 }); assert.equal(R.pub.f, 'ruleta'); assert.equal(R.pub.turno, 5); assert.deepEqual(R.pub.sc, H.pub.sc); assert.equal(Object.values(R.pub.usadas['Geografía']).filter(x => x?.a).length, 3); assert.equal(Object.values(R.pub.usadas['Geografía']).filter(x => x?.b).length, 2); H = R; continue; }
    H = F.anfitrion(H, { t: 'seguir' }, { now: 1 });
  }
  assert.equal(H.pub.f, 'fin');
});
test('competitivo por parejas: juega una pareja, puntúan los dos y todos los mismos turnos', () => {
  assert.equal(F.puedeEmpezar('g31', ['a', 'b'], { parejas: true }), 'Por parejas hacen falta 3 jugadores o más.');
  for (let n = 3; n <= 12; n++) {
    const ids = Array.from({ length: n }, (_, i) => 'j' + i);
    const H = F.iniciar('g31', ids, { parejas: true }, { now: 1, banco: BANCO_C });
    assert.equal(H.pub.total, H.pub.pares.length); assert.ok(H.pub.total <= 15);
    const veces = ids.map(id => H.pub.pares.filter(p => p.includes(id)).length);
    assert.equal(new Set(veces).size, 1); assert.ok(veces[0] >= 1 && veces[0] <= 5);
  }
  let H = F.iniciar('g31', ['a', 'b', 'c'], { parejas: true }, { now: 1, banco: BANCO_C });
  const par = F.deTurno(H.pub), fuera = ['a', 'b', 'c'].find(id => !par.includes(id));
  assert.equal(juega(H, fuera, 'girar'), H);
  H = F.reloj(juega(H, par[1], 'girar'), { now: 99999 });
  H = juega(H, par[0], 'elegir', 0); H = juega(H, par[1], 'resp', H.sec.a);
  assert.deepEqual([H.pub.sc[par[0]], H.pub.sc[par[1]], H.pub.sc[fuera]], [100, 100, 0]);
});
