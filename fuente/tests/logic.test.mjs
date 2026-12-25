import { packSeen, mergeSeen } from '../src/antirep.js';
import { BANCO, repartir, ganaImpostor, puntuar as puntuarImp, elegirPalabra } from '../src/impostor.js';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server.browser';
import { Results } from '../src/Match.jsx';
import { paisesSinSitio } from '../src/Mapa.jsx';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { unidadCorta, leerNumero, load, save, DEFAULT } from '../src/core.js';
import { flagOptions, GEMELAS, FLAG_POOL } from '../src/Choice.jsx';
import { ajustarFila } from '../src/net.js';
import assert from 'node:assert/strict';
import { estimateScore, timesOff } from '../src/core.js';
import { currentStreak, dailyStatus, countOpen, triedCount, dayKey } from '../src/progress.js';
import { generate, logicSolve, solveLine, runs } from '../src/Nonograma.jsx';
import { neighbors, plant } from '../src/Buscaminas.jsx';
import { slide, canMove } from '../src/Game2048.jsx';
import { deal, tryMove, fits } from '../src/Solitario.jsx';

/* ---- Ojímetro: valores esperados calculados a mano ---- */
test('Ojímetro: acierto exacto y dentro del 5% da 1000', () => {
  assert.equal(estimateScore(100, 100), 1000);
  assert.equal(estimateScore(104, 100), 1000);
  assert.equal(estimateScore(100, 104), 1000);
  assert.ok(estimateScore(110, 100) < 1000, 'un 10% de error ya no es 1000');
  // 1.1x: 1000*(1-log10 1.1)^1.5 = 1000*0.9586^1.5 ≈ 939
  assert.equal(estimateScore(110, 100), 939);
});
test('Ojímetro: error de 10x o más da 0; adivinar 0 o negativo da 0', () => {
  assert.equal(estimateScore(1000, 100), 0);
  assert.equal(estimateScore(1, 1e6), 0);
  assert.equal(estimateScore(0, 100), 0);
  assert.equal(estimateScore(-5, 100), 0);
});
test('Ojímetro: simétrico (el doble y la mitad puntúan igual) y monótono', () => {
  assert.equal(estimateScore(200, 100), estimateScore(50, 100));
  // 2x: 1000*(1-log10 2)^1.5 = 1000*0.6990^1.5 ≈ 584
  assert.equal(estimateScore(200, 100), 584);
  assert.ok(estimateScore(120, 100) > estimateScore(200, 100));
  assert.ok(estimateScore(200, 100) > estimateScore(500, 100));
  assert.equal(timesOff(25, 100), 4);
});

/* ---- Progreso ---- */
const D = new Date('2026-12-14T12:00:00');
test('Racha: vigente hoy o ayer, caducada si hay hueco', () => {
  assert.equal(currentStreak({ streak: { last: '2026-12-14', n: 4 } }, D), 4);
  assert.equal(currentStreak({ streak: { last: '2026-12-13', n: 4 } }, D), 4);
  assert.equal(currentStreak({ streak: { last: '2026-12-12', n: 4 } }, D), 0);
  assert.equal(currentStreak({}, D), 0);
});
test('Retos del día: solo cuentan los de hoy', () => {
  const s = dailyStatus({ dailyDone: { g4: '2026-12-14', g3: '2026-12-13' } }, D);
  assert.deepEqual(s.map(x => x.done), [true, false, false, false]);
});
test('Aperturas: se cuentan y los juegos probados son distintos', () => {
  let o = {}; for (const id of ['g1', 'g2', 'g3', 'g4', 'g5']) o = countOpen(o, id); o = countOpen(o, 'g1');
  assert.equal(o.g1, 2); assert.equal(triedCount({ opens: o }), 5);
});
test('dayKey tiene formato AAAA-MM-DD', () => assert.match(dayKey(D), /^\d{4}-\d\d-\d\d$/));

/* ---- Nonogramas ---- */
test('runs() cuenta bloques', () => {
  assert.deepEqual(runs([1, 1, 0, 1]), [2, 1]); assert.deepEqual(runs([0, 0]), [0]); assert.deepEqual(runs([1, 1, 1]), [3]);
});
test('solveLine deduce casillas seguras y detecta contradicciones', () => {
  assert.deepEqual(solveLine([5], Array(5).fill(0)), [1, 1, 1, 1, 1]);
  assert.deepEqual(solveLine([3], Array(5).fill(0)), [0, 0, 1, 0, 0]);
  assert.equal(solveLine([3], [2, 2, 2, 0, 0]), null);
});
for (const n of [5, 8, 10]) test(`generate(${n}): solución coherente con las pistas y resoluble solo con lógica`, () => {
  for (let k = 0; k < 6; k++) {
    const p = generate(n);
    assert.deepEqual(p.rows, p.sol.map(r => runs(r)));
    assert.deepEqual(p.cols, p.sol[0].map((_, c) => runs(p.sol.map(r => r[c]))));
    const g = logicSolve(p.rows, p.cols);
    assert.ok(g, 'el puzle debe poder resolverse por lógica (no caer en el dibujo de reserva)');
    g.forEach((row, i) => row.forEach((v, j) => assert.equal(v === 1, p.sol[i][j] === 1)));
  }
});

/* ---- Buscaminas ---- */
test('neighbors: esquina 3, borde 5, centro 8', () => {
  assert.equal(neighbors(0, 9, 9).length, 3); assert.equal(neighbors(4, 9, 9).length, 5); assert.equal(neighbors(40, 9, 9).length, 8);
});
test('plant: primer toque y vecinos sin mina, nº exacto de minas, números correctos', () => {
  for (let k = 0; k < 40; k++) {
    const L = { c: 9, r: 9, m: 10 }, safe = (k * 7) % 81;
    const num = plant(L, safe);
    assert.equal(num.filter(v => v === -1).length, 10);
    for (const i of [safe, ...neighbors(safe, 9, 9)]) assert.notEqual(num[i], -1);
    num.forEach((v, i) => { if (v !== -1) assert.equal(v, neighbors(i, 9, 9).filter(j => num[j] === -1).length); });
  }
});

/* ---- 2048 ---- */
const T = (r, c, v, id) => ({ id, r, c, v });
const board = ts => ts.map(t => `${t.r},${t.c}=${t.v}`).sort();
test('2048: [2,2,2,2] a la izquierda da [4,4] y suma 8', () => {
  const r = slide([T(0, 0, 2, 1), T(0, 1, 2, 2), T(0, 2, 2, 3), T(0, 3, 2, 4)], 0);
  assert.deepEqual(board(r.tiles.filter(t => !t.gone)), ['0,0=4', '0,1=4']); assert.equal(r.gained, 8); assert.ok(r.moved);
});
test('2048: no funde dos veces en un movimiento ([4,2,2] -> [4,4])', () => {
  const r = slide([T(0, 0, 4, 1), T(0, 1, 2, 2), T(0, 2, 2, 3)], 0);
  assert.deepEqual(board(r.tiles.filter(t => !t.gone)), ['0,0=4', '0,1=4']);
});
test('2048: [2,2,4] da [4,4], no [8]', () => {
  const r = slide([T(0, 0, 2, 1), T(0, 1, 2, 2), T(0, 2, 4, 3)], 0);
  assert.deepEqual(board(r.tiles.filter(t => !t.gone)), ['0,0=4', '0,1=4']); assert.equal(r.gained, 4);
});
test('2048: sin cambios => moved=false; tablero lleno sin parejas => canMove=false', () => {
  assert.equal(slide([T(0, 0, 2, 1), T(0, 1, 4, 2)], 0).moved, false);
  const full = []; let id = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) full.push(T(r, c, (r + c) % 2 ? 2 : 4, id++));
  assert.equal(canMove(full), false);
  full[0].v = full[1].v; assert.equal(canMove(full), true);
});

/* ---- Solitario ---- */
test('deal: 52 cartas únicas, columnas 1..7, solo la última boca arriba, stock 24', () => {
  for (let k = 0; k < 20; k++) {
    const g = deal(); const all = [...g.stock, ...g.tab.flat()];
    assert.equal(all.length, 52); assert.equal(new Set(all.map(c => c.id)).size, 52);
    assert.equal(g.stock.length, 24);
    g.tab.forEach((col, i) => { assert.equal(col.length, i + 1); col.forEach((c, j) => assert.equal(c.up, j === col.length - 1)); });
  }
});
test('reglas: negra sobre roja y valor inmediato; solo el Rey a columna vacía', () => {
  const rojoSiete = { s: 1, r: 7, up: true }, negraSeis = { s: 0, r: 6 }, rojaSeis = { s: 2, r: 6 };
  assert.equal(fits(negraSeis, rojoSiete), true); assert.equal(fits(rojaSeis, rojoSiete), false);
  assert.equal(fits({ s: 0, r: 13 }, undefined), true); assert.equal(fits({ s: 0, r: 12 }, undefined), false);
});
test('tryMove: el As va a su base y un movimiento ilegal devuelve null', () => {
  const g = { stock: [], waste: [{ id: 1, s: 0, r: 1, up: true }], found: [[], [], [], []], tab: [[], [], [], [], [], [], []], moves: 0 };
  const n = tryMove(g, { from: 'w' }, { to: 'f' });
  assert.equal(n.found[0].length, 1); assert.equal(n.waste.length, 0); assert.equal(g.waste.length, 1, 'no muta el estado anterior');
  const g2 = { ...g, waste: [{ id: 2, s: 0, r: 5, up: true }] };
  assert.equal(tryMove(g2, { from: 'w' }, { to: 'f' }), null);
});

/* ---- Anti-repetición de preguntas ---- */
import { markSeen, freshCandidates } from '../src/core.js';
test('anti-repetición: primero las no vistas', () => {
  const pool = ['a', 'b', 'c', 'd'].map(id => ({ id }));
  const { cand, exhausted } = freshCandidates(pool, ['b', 'a']);
  assert.equal(exhausted, false);
  assert.deepEqual(cand.map(r => r.id).sort(), ['c', 'd']);
});
test('anti-repetición: si se vio todo, salen las vistas hace más tiempo', () => {
  const pool = Array.from({ length: 40 }, (_, i) => ({ id: 'q' + i }));
  const seen = pool.map(r => r.id); // q0 es la más antigua
  const { cand, exhausted } = freshCandidates(pool, seen, 8);
  assert.equal(exhausted, true);
  assert.equal(cand.length, 8);
  assert.ok(cand.every(r => Number(r.id.slice(1)) < 8), 'solo las más antiguas');
});
test('anti-repetición: markSeen mueve al final sin duplicar', () => {
  assert.deepEqual(markSeen(['a', 'b', 'c'], ['a', 'd']), ['b', 'c', 'a', 'd']);
  assert.deepEqual(markSeen(undefined, ['x']), ['x']);
});

/* ---- Perfil: estadísticas, logros, Elo y reportes ---- */
import { recordQ, recordEnd, accuracy, totals, newAchievements, eloUpdate, eloExpected, addReport, hasReport, describeQ, ACHIEVEMENTS } from '../src/profile.js';
import { silhouette, silPool } from '../src/siluetas.js';
test('Estadísticas: aciertos, racha y partida perfecta', () => {
  let st = {};
  for (const ok of [true, true, false, true]) st = recordQ(st, 'g4', ok);
  assert.deepEqual([st.stats.g4.q, st.stats.g4.c, st.stats.g4.run, st.stats.g4.best], [4, 3, 1, 2]);
  assert.equal(accuracy(st.stats.g4), 75);
  st = recordEnd(st, 'g4', { perfect: true });
  st = recordEnd(st, 'g4', { online: true, won: true });
  const t = totals(st); assert.deepEqual([t.g, t.p, t.og, t.ow], [1, 1, 1, 1]);
  assert.equal(accuracy(undefined), null);
});
test('Logros: se desbloquean al cumplir la condición y no se repiten', () => {
  assert.equal(newAchievements({}).length, 0);
  let st = {}; for (let i = 0; i < 10; i++) st = recordQ(st, 'g4', true);
  const ids = newAchievements(st).map(a => a.id);
  assert.ok(ids.includes('primer') && ids.includes('run10') && !ids.includes('c100'));
  const done = { ...st, ach: Object.fromEntries(ids.map(i => [i, '2026-12-22'])) };
  assert.equal(newAchievements(done).length, 0);
  assert.equal(new Set(ACHIEVEMENTS.map(a => a.id)).size, ACHIEVEMENTS.length, 'ids únicos');
  assert.ok(newAchievements({ elo: { g4: { r: 1210, n: 5 } } }).some(a => a.id === 'elo1200'));
});
test('Elo: dos rivales iguales, el ganador gana K/2 y es simétrico', () => {
  const w = eloUpdate({ r: 1000, n: 20, score: 500 }, [{ r: 1000, score: 100 }]);
  const l = eloUpdate({ r: 1000, n: 20, score: 100 }, [{ r: 1000, score: 500 }]);
  assert.deepEqual(w, { r: 1016, n: 21 }); assert.deepEqual(l, { r: 984, n: 21 });
  assert.equal(eloUpdate({ r: 1000, n: 0, score: 5 }, [{ r: 1000, score: 5 }]).r, 1000, 'empate entre iguales no cambia');
  assert.equal(eloUpdate({ r: 1000, n: 0, score: 5 }, []), null, 'sin rivales no hay Elo');
  assert.ok(Math.abs(eloExpected(1400, 1000) - 0.909) < 0.001);
});
test('Elo: nunca mueve más de K (48 los 10 primeros partidos, 32 después), ni en sala grande', () => {
  const rivals = Array.from({ length: 11 }, () => ({ r: 1000, score: 0 }));
  assert.ok(eloUpdate({ r: 1000, n: 20, score: 9 }, rivals).r - 1000 <= 32);
  assert.ok(eloUpdate({ r: 1000, n: 3, score: 9 }, rivals).r - 1000 <= 48);
  assert.ok(1000 - eloUpdate({ r: 1000, n: 20, score: 0 }, [{ r: 1000, score: 9 }]).r <= 32);
  assert.ok(eloUpdate({ r: 4000, n: 50, score: 9 }, [{ r: 100, score: 0 }]).r <= 4000);
});
test('Reportes: no se duplican y describen la pregunta', () => {
  let st = addReport({}, { g: 'g4', id: 'g4-1', q: '¿?', a: 'x', why: 'wrong', t: 1 });
  st = addReport(st, { g: 'g4', id: 'g4-1', q: '¿?', a: 'x', why: 'other', t: 2 });
  assert.equal(st.reports.length, 1); assert.ok(hasReport(st, 'g4', 'g4-1')); assert.ok(!hasReport(st, 'g2', 'g4-1'));
  assert.equal(describeQ('g4', { q: 'P', o: ['a', 'b'], a: 1 }).a, 'b');
  assert.equal(describeQ('g2', { q: 'P', o: [['Chile', 'CL'], ['Peru', 'PE']], a: 1 }).a, 'Peru');
  assert.equal(describeQ('g1', { country: 'Chile', s: ['a', 'b', 'c'], lie: 2 }).a, 'Mentira: c');
});
test('Siluetas: hay contorno para todos los países del juego', () => {
  const pool = silPool(); assert.ok(pool.length >= 120, 'suficientes países: ' + pool.length);
  for (const c of pool) { const d = silhouette(c.c); assert.ok(typeof d === 'string' && d.length > 40 && !/NaN/.test(d), c.c); }
  assert.ok(pool.some(c => c.c === 'ES') && pool.some(c => c.c === 'IT') && !pool.some(c => c.c === 'VA'));
  assert.equal(silhouette('XX'), null);
});

/* ---- Ranking: periodos y orden ---- */
import { weekKey, monthKey, withPeriods, rankRows } from '../src/profile.js';
test('Ranking: semana ISO y mes', () => {
  assert.equal(weekKey(new Date('2026-12-22T12:00:00')), '2026-W52');
  assert.equal(weekKey(new Date('2027-01-01T12:00:00')), '2026-W53');   // el 1 de enero de 2027 aún es la semana 53 de 2026
  assert.equal(weekKey(new Date('2026-01-01T12:00:00')), '2026-W01');
  assert.equal(monthKey(new Date('2026-12-22T12:00:00')), '2026-12');
});
test('Ranking: puntos de la semana y del mes se acumulan y se reinician al cambiar de periodo', () => {
  const d1 = new Date('2026-12-22T12:00:00'), d2 = new Date('2026-12-23T12:00:00'), d3 = new Date('2026-12-29T12:00:00');
  let e = withPeriods(undefined, { r: 1016, n: 1 }, 16, d1);
  assert.deepEqual([e.wp, e.mp, e.wk, e.mo], [16, 16, '2026-W52', '2026-12']);
  e = withPeriods(e, { r: 1000, n: 2 }, -16, d2); assert.deepEqual([e.wp, e.mp], [0, 0]);
  e = withPeriods(e, { r: 1020, n: 3 }, 20, d3); assert.deepEqual([e.wp, e.mp, e.wk], [20, 20, '2026-W53']);   // otra semana, mismo mes → mp sigue
});
test('Ranking: filas por vista, ordenadas', () => {
  const now = new Date('2026-12-22T12:00:00');
  const list = [{ nm: 'A', r: 1100, n: 5, wk: '2026-W52', wp: 10, mo: '2026-12', mp: 30 }, { nm: 'B', r: 1050, n: 3, wk: '2026-W51', wp: 90, mo: '2026-12', mp: 50 }, { nm: 'C', r: 1200, n: 9, wk: '2026-W52', wp: 40, mo: '2026-11', mp: 5 }];
  assert.deepEqual(rankRows(list, 't', now).map(x => x.nm), ['C', 'A', 'B']);
  assert.deepEqual(rankRows(list, 'w', now).map(x => x.nm), ['C', 'A']);
  assert.deepEqual(rankRows(list, 'm', now).map(x => x.nm), ['B', 'A']);
});

import { seriesOf, seriesText } from '../src/profile.js';
test('Serie de revancha desde el historial', () => {
  const t = Date.now(), pl = (a, b) => [{ n: 'Ana', s: a }, { n: 'Luis', s: b }];
  const h = [{ t, g: 'g4', p: pl(6, 1) }, { t: t - 1000, g: 'g4', p: pl(2, 4) }, { t: t - 2000, g: 'g4', p: pl(5, 3) }, { t: t - 9 * 36e5, g: 'g4', p: pl(1, 0) }, { t: t - 50, g: 'g1', p: pl(1, 0) }];
  const r = seriesOf(h, 'g4', ['Luis', 'Ana']); assert.equal(r.n, 3); assert.deepEqual(r.wins, { Ana: 2, Luis: 1 });
  assert.match(seriesText(r, ['Ana', 'Luis']), /Ana 2 · Luis 1/); assert.equal(seriesOf(h, 'g8', ['Ana', 'Luis']).n, 0);
});

/* ---------- Aprender ---------- */
import { starsFor, applyAnswers, finishLesson, dueKeys, bumpStreak } from '../src/aprender.js';
test('Aprender: estrellas, repaso espaciado y racha', () => {
  assert.deepEqual([starsFor(5, 5), starsFor(3, 5), starsFor(0, 5)], [3, 2, 1]);
  const d = n => new Date(2026, 0, n, 12);
  let l = applyAnswers({}, [{ key: 'a:0', ok: false }, { key: 'a:1', ok: true }], d(1));
  assert.deepEqual(dueKeys(l, d(1)), []); assert.deepEqual(dueKeys(l, d(2)), ['a:0']);
  assert.equal(applyAnswers(l, [{ key: 'a:0', ok: true }], d(1)).rev['a:0'].box, 0);  // antes de tiempo no avanza
  l = applyAnswers(l, [{ key: 'a:0', ok: true }], d(2)); assert.equal(l.rev['a:0'].due, '2026-01-05');
  l = applyAnswers(l, [{ key: 'a:0', ok: true }], d(5)); l = applyAnswers(l, [{ key: 'a:0', ok: true }], d(12));
  assert.deepEqual(l.rev, {});
  l = finishLesson(finishLesson(l, 'x', 5, 5, d(1)), 'x', 1, 5, d(2)); assert.equal(l.done.x.stars, 3);
  assert.equal(bumpStreak({ last: '2026-01-01', n: 2, best: 2 }, d(2)).n, 3);
});

/* ---------- torneo ---------- */
import { TOUR_GAMES, tourE, tourGames, legOf, legRounds, lastOfLeg, placePoints, newTour, tourAdvance } from '../src/torneo.js';
test('torneo online: la lista de juegos viaja dentro de e y se recupera en orden', () => {
  for (const games of [['g4'], ['g4', 'g3'], ['g2', 'g1', 'g22', 'g8', 'g3']]) {
    const e = tourE(games, Date.parse('2026-12-23T12:00:00Z'));
    assert.ok(Number.isSafeInteger(e) && e <= 1e14);
    assert.deepEqual(tourGames(e), games);
  }
  assert.equal(tourGames(Date.now()), null);   // una partida normal no es un torneo
  assert.notEqual(tourE(['g4', 'g3'], 1000), tourE(['g4', 'g3'], 2000));
});
test('torneo online: reparto de las preguntas entre juegos', () => {
  for (const [n, legs] of [[10, 2], [15, 3], [10, 3], [15, 4], [10, 5], [15, 2]]) {
    const sizes = Array.from({ length: legs }, (_, l) => legRounds(l, n, legs).length);
    assert.equal(sizes.reduce((a, b) => a + b), n);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
    assert.equal(Array.from({ length: n }, (_, r) => lastOfLeg(r, n, legs)).filter(Boolean).length, legs);
    assert.equal(legOf(n - 1, n, legs), legs - 1);
  }
});
test('torneo con amigos: puntos por puesto y avance', () => {
  assert.deepEqual(placePoints(['a', 'b', 'c'], { a: 5, b: 9, c: 1 }), { a: 2, b: 3, c: 1 });
  assert.deepEqual(placePoints(['a', 'b', 'c'], { a: 5, b: 5 }), { a: 2, b: 2, c: 1 });
  let t = newTour(['a', 'b'], ['g4', 'g3']);
  assert.equal(tourAdvance(t, 'g8', { a: 1 }), t);   // otro juego no cuenta
  t = tourAdvance(t, 'g4', { a: 3, b: 1 }); t = tourAdvance(t, 'g3', { a: 100, b: 900 });
  assert.equal(t.i, 2); assert.deepEqual(t.pts, { a: 3, b: 3 });
  assert.equal(TOUR_GAMES.length, 7);
  for (const g of [['g23', 'g4'], ['g2', 'g23', 'g1'], ['g23', 'g23', 'g23', 'g23', 'g23']]) assert.deepEqual(tourGames(tourE(g)), g);   // la 7.ª cifra
});

test('el resultado de una partida con amigos se pinta sin errores', () => {
  const players = [{ id: 'a', name: 'Ana', color: '#10b981' }, { id: 'b', name: 'Beto', color: '#f43f5e' }];
  const html = renderToStaticMarkup(createElement(Results, { gid: 'g4', players, scores: { a: 300, b: 100 }, onAgain() {}, onExit() {} }));
  assert.match(html, /Gana Ana/);
});

import { pickFresh, freshOrder } from '../src/antirep.js';
test('anti-repetición: un mazo no repite hasta agotar el banco y evita la misma respuesta seguida', () => {
  const pool = Array.from({ length: 60 }, (_, i) => ({ id: 'p' + i, q: 'Pregunta número ' + i, o: ['r' + (i % 30), 'b', 'c', 'd'], a: 0 }));
  let seen = []; const all = [];
  for (let j = 0; j < 6; j++) { const d = pickFresh('g4', pool, seen, 10); if (!j) assert.equal(new Set(d.map(r => r.o[0])).size, 10); seen = markSeen(seen, d.map(r => r.id)); all.push(...d.map(r => r.id)); }
  assert.equal(new Set(all).size, 60);
});
test('anti-repetición: las listas sencillas sacan primero lo no visto', () => {
  assert.deepEqual(freshOrder(['a', 'b', 'c'], ['b', 'a']), ['c', 'b', 'a']);
});

test('vistas compartidas: lo que vio cualquiera cuenta, y lo más reciente va al final', () => {
  const ids = ['a', 'b', 'c', 'd', 'e'];
  const otro = packSeen(['g4'], { g4: ['c', 'b'] });
  assert.equal(otro.length, 14);
  assert.deepEqual(mergeSeen('g4', ids, ['a', 'd'], [otro]), ['a', 'c', 'd', 'b']);   // e no la vio nadie
  assert.deepEqual(mergeSeen('g4', ids, ['a'], []), ['a']);
  assert.deepEqual(mergeSeen('g1', ids, [], [otro]), [], 'lo de otro juego no cuenta');
  assert.ok(packSeen(['g4', 'g3'], { g4: Array.from({ length: 6000 }, (_, i) => 'x' + i), g3: ['y'] }).length <= 30000);
});

test('Mapamundi: todos los países que puede preguntar tienen sitio en el mapa', () => {
  assert.deepEqual(paisesSinSitio(), []);
});

// F1: todo lo que se envía a la sala tiene que caber en los límites de database.rules.json
test('online: ninguna pregunta supera los límites de las reglas de Firebase', async () => {
  const { QBANK } = await import('../src/banks.js');
  const rules = readFileSync('../database.rules.json', 'utf8');
  const uMax = Number(rules.match(/"u": \{\s*"\.validate": "[^"]*length <= (\d+)/)[1]);
  const largas = QBANK.g3.filter(r => unidadCorta(r.u).length > uMax).map(r => `${r.id}: ${r.u}`);
  assert.deepEqual(largas, []);
  assert.equal(unidadCorta('constelaciones'), 'constelac.');
  assert.equal(unidadCorta('km'), 'km');
});

test('números escritos a mano: coma o punto decimal, punto de millares', () => {
  for (const [t, v] of [['3.5', 3.5], ['3,5', 3.5], ['1.000', 1000], ['12.500', 12500], ['1.000.000', 1000000], ['1.000,5', 1000.5], ['0.25', 0.25], ['42', 42]]) assert.equal(leerNumero(t), v, t);
});
test('banderas: nunca se ofrecen juntas dos que se dibujan igual', () => {
  for (const c of Object.keys(GEMELAS)) for (const hard of [true, false]) for (let i = 0; i < 40; i++) {
    const o = flagOptions(FLAG_POOL.find(f => f.c === c), hard).map(x => x.c);
    assert.equal(o.length, 4); assert.equal(o[0], c); assert.ok(!o.includes(GEMELAS[c]), o.join());
  }
});
test('ranking: una fila atrasada se pone al día sin saltarse las reglas', () => {
  assert.deepEqual(ajustarFila({ n: 3, r: 1000 }, { n: 9, r: 1200, nm: 'a' }), { n: 4, r: 1064, nm: 'a' });
  assert.deepEqual(ajustarFila(null, { n: 1, r: 1010 }), { n: 1, r: 1010 });
});

/* ---- guardado del progreso ---- */
test('Las estadísticas del perfil sobreviven a recargar la página', () => {
  const mem = new Map(); const antes = globalThis.localStorage;
  globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) };
  try {
    const stats = { g4: { q: 10, c: 7, g: 1, p: 0, run: 2, best: 5, ow: 0, og: 0 }, torneo: { q: 0, c: 0, g: 0, p: 0, run: 0, best: 0, ow: 1, og: 1 } };
    save({ ...DEFAULT(), stats: { ...stats, abc12345: { g1: { points: 300 } } } });
    assert.deepEqual(load().stats, stats);   // las del formato antiguo (por jugador) se quitan
  } finally { globalThis.localStorage = antes; }
});
test('Ranking: la semana y el mes parten de la fila del servidor, no de la del móvil', () => {
  const srv = { r: 1010, n: 3, wk: '2026-W52', wp: 10, mo: '2026-12', mp: 10 };
  const local = { r: 1150, n: 9, wk: '2026-W52', wp: 150, mo: '2026-12', mp: 150 };
  assert.deepEqual(ajustarFila(srv, local), { r: 1074, n: 4, wk: '2026-W52', wp: 74, mo: '2026-12', mp: 74 });
  assert.deepEqual(ajustarFila({ ...srv, wk: '2026-W51', mo: '2026-11' }, local), { r: 1074, n: 4, wk: '2026-W52', wp: 64, mo: '2026-12', mp: 64 });
  assert.deepEqual(ajustarFila(null, local), { r: 1064, n: 9, wk: '2026-W52', wp: 64, mo: '2026-12', mp: 64 });   // primera fila
});

test('Perfil: el nombre y el dino se guardan en el perfil y en el jugador de solo', async () => {
  const { applyProfile, syncProfile, bankProgress } = await import('../src/profile.js');
  const base = { soloId: 'a', players: [{ id: 'a', name: 'Tú', color: '#111111' }, { id: 'b', name: 'Eva', color: '#222222' }], stats: { g4: { q: 3, c: 2 } } };
  const s = applyProfile(base, { nm: 'Carlos', emo: 'd~1234' });
  assert.deepEqual([s.players[0].name, s.players[0].emo, s.players[0].color, s.me.nm], ['Carlos', 'd~1234', '#111111', 'Carlos']);
  assert.equal(s.players[1].name, 'Eva');
  assert.deepEqual(s.stats, base.stats);
  assert.equal(applyProfile(s, { nm: '' }).players[0].name, 'Tú');
  const old = syncProfile({ ...base, me: { nm: 'Ana', emo: 'd:rey', col: '#0ea5e9' } });
  assert.deepEqual([old.players[0].name, old.players[0].emo, old.players[0].color], ['Ana', 'd:rey', '#0ea5e9']);
  assert.equal(syncProfile(old), old);
  assert.deepEqual(bankProgress([{ id: 1 }, { id: 2 }], [2, 9]), { n: 1, total: 2 });
});

test('Sincronizar: vincular dos dispositivos suma lo de ambos y repetirlo no lo duplica', async () => {
  const { snapshot, restore, syncOnce, newKey, showKey, cleanKey } = await import('../src/sync.js');
  let cloud = null;
  const io = { get: async () => cloud, put: async (_, d, n) => { if (n !== (cloud?.n || 0) + 1) return false; cloud = { d, n }; return true; } };
  const device = (nm, q, seen, extra = {}) => ({ soloId: nm, players: [{ id: nm, name: nm, color: '#111111' }], me: { nm, emo: 'd~0000', col: '#111111', v: 2 }, stats: { g4: { q, c: 1, g: 1, p: 0, run: 0, best: q, ow: 0, og: 0 } }, seen: { g4: seen }, history: [], apiKey: 'secreta', ...extra });
  const code = newKey(); assert.equal(cleanKey(showKey(code)), code);
  const sync = async (s, o) => (await syncOnce(s, io, o))(s);
  let pc = await sync({ ...device('Carlos', 10, ['a', 'b'], { arc: { 'g18-facil': { best: 50 } } }), sync: { code, base: {} } });
  let movil = await sync({ ...device('Movil', 4, ['c'], { arc: { 'g18-facil': { best: 30 } } }), sync: { code, base: {} } }, { mustExist: true });
  assert.equal(movil.stats.g4.q, 14); assert.equal(movil.stats.g4.best, 10); assert.equal(movil.me.nm, 'Carlos'); assert.equal(movil.players[0].name, 'Carlos');
  assert.deepEqual(movil.seen.g4, ['a', 'b', 'c']); assert.equal(movil.arc['g18-facil'].best, 30); assert.equal(movil.apiKey, 'secreta');
  assert.ok(!cloud.d.includes('secreta'));
  movil = await sync(movil); movil = await sync(movil); assert.equal(movil.stats.g4.q, 14);
  pc = await sync(pc); assert.equal(pc.stats.g4.q, 14);
  // cada uno juega por su lado: se suman las dos cosas
  pc = { ...pc, stats: { g4: { ...pc.stats.g4, q: 17 } } };
  movil = { ...movil, stats: { g4: { ...movil.stats.g4, q: 16 } }, me: { ...movil.me, emo: 'd~1100' } };
  pc = await sync(pc); movil = await sync(movil); pc = await sync(pc);
  assert.equal(pc.stats.g4.q, 19); assert.equal(movil.stats.g4.q, 19); assert.equal(pc.me.emo, 'd~1100');
  // lo jugado mientras se sincroniza no se pierde, y borrar el historial no lo resucita
  const f = await syncOnce(pc, io); const after = f({ ...pc, stats: { g4: { ...pc.stats.g4, q: 20 } } }); assert.equal(after.stats.g4.q, 20);
  pc = await sync({ ...after, history: [{ t: 1, g: 'g4', m: 'local', p: [] }] }); pc = await sync({ ...pc, history: [] }); movil = await sync(movil);
  assert.equal(movil.history.length, 0); assert.equal(movil.stats.g4.q, 20);
  await assert.rejects(syncOnce({ ...pc, sync: { code, base: {} } }, { get: async () => null, put: async () => true }, { mustExist: true }), { code: 'missing' });
});

import { PREMIOS, libre, tienePrenda, guardarRopaPuesta } from '../src/ropa.js';
import { SLOTS as ROPA_SLOTS, outfitOf as ropaDe, emoOf as ropaEmo } from '../src/DinoIcon.jsx';
import { ACHIEVEMENTS as LOGROS } from '../src/profile.js';
import { merge3 as unir } from '../src/sync.js';

test('ropa: cada logro premia una prenda distinta que existe', () => {
  assert.deepEqual(Object.keys(PREMIOS).sort(), LOGROS.map(a => a.id).sort());
  assert.equal(new Set(Object.values(PREMIOS)).size, LOGROS.length);
  for (const k of Object.values(PREMIOS)) { const [s, n] = k.split(':').map(Number); assert.ok(n > 0 && ROPA_SLOTS[s][1][n], k); }
});
test('ropa: lo que ya se llevaba puesto sigue siendo tuyo; lo demás se gana', () => {
  const st = guardarRopaPuesta({ players: [{ emo: ropaEmo([2, 5, 1, 0]) }, {}], me: { emo: 'd:pirata' } }, ropaDe);
  assert.ok(tienePrenda(st, 1, 5) && tienePrenda(st, 1, 3) && tienePrenda(st, 2, 2) && tienePrenda(st, 0, 7));
  assert.ok(!tienePrenda(st, 1, 1) && libre(1, 10));
  assert.ok(tienePrenda({ ...st, ach: { prueba21: '2026-12-24' } }, 1, 1));
  assert.equal(guardarRopaPuesta(st, () => [0, 1, 0, 0]), st);
});
test('ropa: al sincronizar dos dispositivos se juntan las prendas', () => {
  assert.deepEqual(unir({}, { ropa: ['1:5'] }, { ropa: ['1:3'] }).ropa, ['1:3', '1:5']);
  assert.ok(!('ropa' in unir({}, {}, {})));
});

/* ---------- reto de la semana ---------- */
import { preguntasDe, puntos, casilla, tabla, juntarSemana } from '../src/semana.js';
import { RETOS } from '../src/data_retos.js';
import { QBANK as BANCO_SEMANA } from '../src/banks.js';
test('reto semanal: 10 preguntas fijas, puntos dentro del límite de las reglas y casillas alternas', () => {
  const ids = preguntasDe('2026-W52', BANCO_SEMANA.g4).map(r => r.id);
  assert.equal(new Set(ids).size, 10); assert.deepEqual(ids, RETOS['2026-W52']);
  assert.equal(preguntasDe('2040-W01', BANCO_SEMANA.g4).length, 10);
  assert.ok(puntos(true, 1) * 10 <= 64); assert.equal(puntos(false, 1), 0);
  assert.notEqual(casilla('2026-W52'), casilla('2026-W53')); assert.notEqual(casilla('2026-W53'), casilla('2027-W01'));
  assert.deepEqual(tabla([{ nm: 'b', wk: 'w', wp: 5, n: 1 }, { nm: 'a', wk: 'w', wp: 9, n: 1 }, { nm: 'c', wk: 'x', wp: 50, n: 1 }, { nm: 'd', wk: 'w', wp: 9, n: 1 }], 'w').map(e => [e.nm, e.pos]), [['a', 1], ['d', 1], ['b', 3]]);
  assert.equal(juntarSemana({ wk: 'b', n: 1 }, { wk: 'a', n: 10 }).wk, 'b');
});

/* ---------- Aprender: rutas, voz y línea del tiempo ---------- */
import { RUTAS, montarExamen, aprobado, apuntarExamen } from '../src/rutas.js';
import { trozos } from '../src/trozos.js';
import { EPOCAS, HITOS, ZONAS, activas } from '../src/linea.js';
import { LISTAS as APR_LISTAS } from '../src/temas.js';
import { readFileSync as leerApr } from 'node:fs';
const leccion = id => JSON.parse(leerApr(`../aprender/lecciones/${id}.json`, 'utf8'));

test('rutas: las lecciones existen y el examen sale de todas, sin repetir y con la respuesta buena', () => {
  for (const r of RUTAS) {
    for (const id of r.ls) assert.ok(Object.values(APR_LISTAS).includes(id), id);
    const ls = r.ls.map(leccion), ex = montarExamen(ls);
    assert.equal(ex.length, 15, r.id);
    assert.equal(new Set(ex.map(q => q.key)).size, 15);
    for (const id of r.ls) assert.ok(ex.filter(q => q.key.startsWith(id + ':')).length >= 3, id);
    for (const q of ex) { const [id, k] = q.key.split(':'), orig = leccion(id).quiz[k]; assert.equal(q.o[q.a], orig.o[orig.a]); }
  }
});
test('rutas: se aprueba con 12 de 15, el diploma no se pierde y se sincroniza', () => {
  assert.equal(aprobado(11, 15), false); assert.equal(aprobado(12, 15), true);
  assert.equal(apuntarExamen({}, 'civ', 11, 15).rutas, undefined);
  let l = apuntarExamen({}, 'civ', 14, 15, new Date(2026, 0, 2));
  l = apuntarExamen(l, 'civ', 12, 15, new Date(2026, 1, 2));
  assert.deepEqual(l.rutas.civ, { hits: 14, total: 15, d: l.rutas.civ.d });
  assert.ok(l.rutas.civ.d.includes('2026'));
  assert.deepEqual(unir({}, { learn: {} }, { learn: l }).learn.rutas, l.rutas);
  assert.deepEqual(unir({}, { learn: l }, { learn: { rutas: { arte: { hits: 13, total: 15, d: '2026-03-03' } } } }).learn.rutas.arte.hits, 13);
  assert.ok(!('rutas' in unir({}, {}, {}).learn));
});
test('voz: no corta en «a. C.» ni en iniciales', () => {
  const t = trozos(['Roma se fundó, según la leyenda, en el año 753 a. C. por Rómulo. Después vino J. R. y todo cambió bastante.']);
  assert.equal(t.length, 2);
  assert.ok(t[0].includes('753 antes de Cristo'));
});
test('línea del tiempo: cada fecha sale de su lección', () => {
  const siglo = y => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII'][Math.ceil(y / 100)];
  const esta = (id, y) => new RegExp(`(^|\\D)${Math.abs(y)}(\\D|$)`).test(JSON.stringify(leccion(id)));
  for (const h of HITOS) { assert.ok(ZONAS[h.z], h.t); assert.ok(esta(h.id, h.a), `${h.id} ${h.a}`); }
  for (const e of EPOCAS) { assert.ok(ZONAS[e.z] && e.a < e.b, e.n); if (!e.siglos) for (const y of [e.a, e.b]) assert.ok(esta(e.id, y), `${e.id} ${y}`); }
  assert.deepEqual(HITOS.map(h => h.a), HITOS.map(h => h.a).sort((a, b) => a - b));
  assert.ok(['roma', 'china'].every(id => activas(100).some(e => e.id === id)));
});

/* ---------- duelo de lección ---------- */
import { encodeLD, parseLD, compara, segundos } from '../src/duelo.js';
import { parseDuel as dueloDeJuego } from '../src/profile.js';
test('duelo de lección: el reto va y vuelve en el enlace y desempata el tiempo', () => {
  const d = { id: 'roma', k: 'abc123', q: 6, a: { n: 'Carlos', h: 4, s: 52 } };
  assert.deepEqual(parseLD(encodeLD(d)), d);
  const r = { ...d, b: { n: 'Ana <b>', h: 4, s: 40 } };
  assert.equal(parseLD(encodeLD(r)).b.n, 'Ana b');
  assert.ok(compara(r.b, r.a) > 0 && compara(r.a, { h: 3, s: 1 }) > 0 && compara(r.a, r.a) === 0);
  assert.equal(parseLD(encodeLD({ ...d, a: { n: '', h: 1, s: 2 } })).a.n, 'Tu amigo');
  for (const malo of ['', '#reto-leccion=%7B', encodeLD({ ...d, id: '../x' }), encodeLD({ ...d, a: { n: 'x', h: 9, s: 1 } })]) assert.equal(parseLD(malo), null);
  assert.equal(dueloDeJuego(encodeLD(d)), null);
  assert.equal(segundos([{ ms: 1400 }, { ms: 2200 }, {}]), 4);
});

import { pairTotal, pairSchedule } from '../src/parejas.js';
test('Por parejas: todos juegan lo mismo y las parejas no se repiten antes de tiempo', () => {
  for (let n = 3; n <= 8; n++) for (const want of [5, 10, 15, 20, 30]) {
    const ids = Array.from({ length: n }, (_, i) => 'j' + i), t = pairTotal(n, want), s = pairSchedule(ids, t);
    assert.ok(t >= want && s.length === t);
    for (const id of ids) assert.equal(s.filter(p => p.includes(id)).length, 2 * t / n, `${n} jugadores, ${want}`);
    assert.ok(s.every(([a, b]) => a !== b));
    const veces = {}; for (const p of s) { const k = [...p].sort().join(); veces[k] = (veces[k] || 0) + 1; }
    assert.ok(Math.max(...Object.values(veces)) <= Math.ceil(t / (n * (n - 1) / 2)) + 1, `repetidas: ${n}, ${want}`);
  }
  const diez = pairSchedule(['a', 'b', 'c', 'd', 'e'], 10);
  assert.equal(new Set(diez.map(p => [...p].sort().join())).size, 10);
});

import { needsOptions } from '../src/parejas.js';
test('Sin opciones: fuera las preguntas que necesitan verlas', () => {
  assert.ok(needsOptions('¿Cuál de estos NO formaba parte de la «Quinta del Buitre»?'));
  assert.ok(needsOptions('¿Cuál de estas palabras viene del taíno?'));
  assert.ok(!needsOptions('¿Cuál es la capital de Bulgaria?'));
  assert.ok(!needsOptions('¿Quién pintó «Esto no es una pipa»?'));
});

import { onlineFlags, onlineE, onlinePair } from '../src/parejas.js';
test('Online: la modalidad viaja en e y todos calculan la misma pareja', () => {
  for (const f of [{ pairs: true, open: false }, { pairs: false, open: true }, { pairs: true, open: true }]) {
    const e = onlineE(f, Date.UTC(2026, 11, 24));
    assert.ok(e <= 1e14); assert.deepEqual(onlineFlags(e), f); assert.deepEqual(onlineFlags(e + 1), f);
  }
  assert.deepEqual(onlineFlags(Date.now()), { pairs: false, open: false });
  assert.deepEqual(onlineFlags(9e13 + 5), { pairs: false, open: false });   // torneo
  const gs = { e: onlineE({ pairs: true }), n: 10, r: 3, sc: { b: 0, a: 0, c: 0, d: 0, e: 0 } };
  assert.deepEqual(onlinePair(gs), onlinePair({ ...gs, e: gs.e + 1, sc: { a: 1, b: 2, c: 3, d: 4, e: 5 } }));
});

import { TABLEROS } from '../src/data_conexiones.js';
import { estado, probar, desorden, numDia, fechaDia, resumen, juntar } from '../src/conexiones.js';
test('Conexiones: cada tablero tiene 4 grupos de 4 palabras distintas', () => {
  TABLEROS.forEach((t, n) => {
    assert.equal(t.length, 4, 'tablero ' + (n + 1));
    const w = t.flatMap(g => g[1].split(','));
    assert.ok(w.every(x => x.trim()), 'tablero ' + (n + 1));
    assert.equal(w.length, 16, 'tablero ' + (n + 1));
    assert.equal(new Set(w.map(x => x.toLowerCase())).size, 16, 'palabra repetida en el tablero ' + (n + 1));
  });
  assert.equal(new Set(TABLEROS.map(t => JSON.stringify(t))).size, TABLEROS.length);
});
test('Conexiones: intentos, final, racha y sincronización', () => {
  assert.equal(probar([], [0, 1, 2, 3]), 'bien'); assert.equal(probar([], [0, 1, 2, 4]), 'casi'); assert.equal(probar(['0124'], [4, 2, 1, 0]), 'repetido');
  assert.equal(estado(['0123', '4567', '89ab', 'cdef']).gana, true);
  assert.equal(estado(['0124', '0125', '0126', '0127']).fin, true);
  assert.equal(new Set(desorden(24)).size, 16);
  assert.equal(fechaDia(numDia('2027-03-01')), '2027-03-01');
  const g = ['0123', '4567', '89ab', 'cdef'];
  const d = { '2026-12-24': { g, h: '2026-12-24' }, '2026-12-25': { g, h: '2026-12-25' }, '2026-12-20': { g, h: '2026-12-25' } };
  assert.deepEqual(resumen(d, '2026-12-26'), { jugados: 3, ganados: 3, racha: 2 });
  assert.deepEqual(Object.keys(juntar({ a: { g: ['0123'] } }, { b: { g: [] }, a: { g: [] } })).sort(), ['a', 'b']);
});

test('El impostor: banco sin repetidas, reparto, resultado y puntos', () => {
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  assert.equal(new Set(BANCO.map(p => norm(p.w))).size, BANCO.length);
  assert.ok(BANCO.every(p => p.w.trim() === p.w && p.w));
  const ids = ['a', 'b', 'c'];
  const r = repartir(ids, BANCO[0], () => 0.5);
  assert.equal(r.imp, 'b'); assert.deepEqual(r.orden, ['b', 'c', 'a']);
  assert.throws(() => repartir(['a', 'b'], BANCO[0]));
  assert.equal(ganaImpostor(r, 'a'), true);
  assert.equal(ganaImpostor(r, 'b', false), false);
  assert.equal(ganaImpostor(r, 'b', true), true);
  assert.deepEqual(puntuarImp({}, r, true), { a: 0, b: 2, c: 0 });
  assert.deepEqual(puntuarImp({ b: 2 }, r, false), { a: 1, b: 2, c: 1 });
  // no repite hasta agotar la categoría
  const vistas = [], cat = 'Animales', n = BANCO.filter(p => p.cat === cat).length;
  for (let i = 0; i < n; i++) vistas.push(elegirPalabra(cat, vistas).id);
  assert.equal(new Set(vistas).size, n);
  assert.equal(elegirPalabra(cat, vistas).cat, cat);
});

/* ---- Dibuja y adivina ---- */
import { PALABRAS, opciones, puntos as puntosDibuja } from '../src/dibuja_palabras.js';
import { nuevoTrazo, seguirTrazo } from '../src/trazos.js';
test('Dibuja: sin palabras repetidas y al menos 20 por categoría y nivel', () => {
  const todas = Object.values(PALABRAS).flat(2);
  assert.deepEqual(todas.filter((w, i) => todas.indexOf(w) !== i), []);
  for (const niveles of Object.values(PALABRAS)) for (const n of niveles) assert.ok(n.length >= 20);
});
test('Dibuja: tres opciones, una por nivel en Mezcla, sin repetir las vistas', () => {
  assert.deepEqual(opciones('Mixto', 'Mezcla', []).map(o => o.n), [0, 1, 2]);
  const vistas = PALABRAS.Animales[0].slice(0, -3);
  assert.deepEqual(opciones('Animales', 'Fácil', vistas).map(o => o.w).sort(), PALABRAS.Animales[0].slice(-3).sort());
});
test('Dibuja: puntos y trazos', () => {
  assert.deepEqual(puntosDibuja(0, 60, 60), { acierta: 150, dibuja: 75 });
  assert.deepEqual(puntosDibuja(2, 0, 60), { acierta: 200, dibuja: 100 });
  const t = nuevoTrazo(0, 1, -5, 1200);
  assert.deepEqual(t.p, [0, 1000]);
  assert.equal(seguirTrazo(t, 1, 999), false);
  assert.equal(seguirTrazo(t, 50, 900), true);
});

/* ---- Stop ---- */
import { LETRAS, sortearLetra, empieza, puntuar, mejorRapido } from '../src/stop.js';
test('Stop: la palabra debe empezar por la letra (sin tildes, con ñ distinta de n)', () => {
  assert.ok(empieza('Ávila', 'A'));
  assert.ok(empieza('  perro ', 'P'));
  assert.ok(!empieza('Ñu', 'N'));
  assert.ok(!empieza('a', 'A'), 'una sola letra no es una palabra');
  assert.ok(!empieza('', 'A'));
});
test('Stop: 10 si es única, 5 si se repite, 0 vacía o con otra letra', () => {
  const p = puntuar([{ pais: 'Perú', animal: 'pato' }, { pais: 'peru', animal: '' }, { pais: 'Italia', animal: 'Puma' }], ['pais', 'animal'], 'P');
  assert.deepEqual(p.map(x => x.pais), [5, 5, 0]);
  assert.deepEqual(p.map(x => x.animal), [10, 0, 10]);
});
test('Stop: lo que la mesa marca manda, y si se anula una repetida la otra vale 10', () => {
  const r = [{ a: 'Peru' }, { a: 'Perú' }];
  assert.deepEqual(puntuar(r, ['a'], 'P', { '0:a': 0 }).map(x => x.a), [0, 10]);
  assert.deepEqual(puntuar(r, ['a'], 'P', { '0:a': 10 }).map(x => x.a), [10, 5]);
  assert.deepEqual(puntuar([{ a: '' }], ['a'], 'P', { '0:a': 10 }).map(x => x.a), [0]);
});
test('Stop: el extra es del más rápido que rellena todo y le valen todas', () => {
  const pts = [{ a: 10, b: 10 }, { a: 10, b: 0 }, { a: 5, b: 10 }];
  assert.equal(mejorRapido([40, 10, 30], pts, ['a', 'b']), 2);
  assert.equal(mejorRapido([null, 10, null], pts, ['a', 'b']), -1);
  assert.equal(mejorRapido([40], [{ a: 10, b: 10 }], ['a', 'b']), -1, 'jugando solo no hay extra');
});
test('Stop: la letra no se repite hasta que salen todas', () => {
  let usadas = [];
  for (let i = 0; i < LETRAS.length; i++) usadas = sortearLetra(usadas).usadas;
  assert.equal(new Set(usadas).size, LETRAS.length);
  const x = sortearLetra(usadas);
  assert.notEqual(x.letra, usadas.at(-1));
  assert.deepEqual(x.usadas, [x.letra]);
});

/* ---- El rosco ---- */
import { LETRAS as ROSCO_L, BANCO as ROSCO_B, plano as roscoPlano, acierta as roscoAcierta, siguiente as roscoSig, nuevoRosco } from '../src/rosco.js';
test('Rosco: las 27 letras, cada definición usa su letra y no dice la respuesta', () => {
  assert.equal(ROSCO_L.join(''), 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ');
  const vistas = new Set();
  for (const L of ROSCO_L) {
    assert.ok(ROSCO_B[L].length >= 14, L + ': pocas definiciones');
    for (const q of ROSCO_B[L]) {
      assert.ok(q.d && q.w, L + ': línea mal escrita');
      assert.ok(roscoPlano(q.w).includes(roscoPlano(L)), `${q.id}: no lleva la ${L}`);
      assert.ok(!roscoPlano(q.d).split(/[^a-zñ0-9]+/).some(p => q.formas.some(f => p === roscoPlano(f) || p === roscoPlano(f) + 's')), q.id + ': la definición dice la respuesta');
      assert.ok(!vistas.has(q.id), q.id + ': repetida'); vistas.add(q.id);
    }
  }
});
test('Rosco: comprobar respuestas, pasar y no repetir', () => {
  const q = { formas: ['ñandú'] };
  assert.ok(roscoAcierta(q, ' El Ñandu '));
  assert.ok(!roscoAcierta(q, 'nandu'), 'la ñ cuenta');
  assert.ok(roscoAcierta({ formas: ['wifi', 'wi-fi'] }, 'Wi Fi'));
  assert.equal(roscoSig(['ok', null, 'mal', null], 1), 3);
  assert.equal(roscoSig(['ok', null, 'mal', null], 3), 1);
  assert.equal(roscoSig(['ok', 'mal'], 0), -1);
  const a = nuevoRosco(), b = nuevoRosco(a.map(x => x.id));
  assert.equal(a.length, 27);
  assert.ok(b.every(x => !a.some(y => y.id === x.id)), 'no repite lo visto');
});


import { CRUCIGRAMAS } from '../src/data_crucigrama.js';
import { PALABRAS as DEF_CRUCI } from '../src/data_crucigrama_palabras.js';
import { casillas, vacia, palabras as huecos, poner, malas, resumen as resumenCruci, juntar as juntarCruci } from '../src/crucigrama.js';
test('Crucigrama mini: todas las cuadrículas son válidas y cada palabra tiene definición', () => {
  const lineas = DEF_CRUCI.trim().split('\n').map(l => l.split('|'));
  const defs = new Map(lineas);
  assert.equal(defs.size, lineas.length, 'palabra definida dos veces');
  assert.ok(lineas.every(([w, d, ...resto]) => /^[A-ZÑ]{3,5}$/.test(w) && d && !resto.length));
  assert.equal(new Set(CRUCIGRAMAS).size, CRUCIGRAMAS.length);
  CRUCIGRAMAS.forEach((c, n) => {
    assert.match(c, /^([A-ZÑ#]{5}\/){4}[A-ZÑ#]{5}$/, 'crucigrama ' + (n + 1));
    const ps = huecos(casillas(c));
    assert.ok(ps.length >= 6 && ps.every(p => p.w.length >= 3 && defs.has(p.w)), 'crucigrama ' + (n + 1) + ': ' + ps.filter(p => !defs.has(p.w)).map(p => p.w));
    assert.equal(new Set(ps.map(p => p.w)).size, ps.length, 'palabra repetida en el ' + (n + 1));
    const cubiertas = new Set(ps.flatMap(p => p.celdas));
    assert.equal(cubiertas.size, casillas(c).replace(/#/g, '').length, 'casilla suelta en el ' + (n + 1));
  });
});
test('Crucigrama mini: comprobar, racha, mejor tiempo y sincronización', () => {
  const sol = casillas(CRUCIGRAMAS[0]), i = [...sol].findIndex(c => c !== '#');
  const v = poner(vacia(sol), i, sol[i] === 'A' ? 'B' : 'A');
  assert.deepEqual(malas(v, sol), [i]);
  assert.deepEqual(malas(sol, sol), []);
  const d = { '2026-12-24': { s: 90, h: '2026-12-24' }, '2026-12-25': { s: 60, a: [1], h: '2026-12-25' }, '2026-12-20': { s: 200, h: '2026-12-25' }, '2026-12-19': { s: 5 } };
  assert.deepEqual(resumenCruci(d, '2026-12-26'), { resueltos: 3, racha: 2, mejor: 90 });
  assert.equal(juntarCruci({ a: { v: 'AB.' } }, { a: { v: 'A..', h: 'x' } }).a.h, 'x');
});
