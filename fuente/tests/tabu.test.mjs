// Palabra prohibida: reglas de la partida y repaso de las tarjetas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TABU } from '../src/data_tabu.js';
import * as J from '../src/tabu.js';

const fold = t => t.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ');

test('tarjetas: cinco prohibidas distintas y sin la propia palabra', () => {
  const vistas = new Set();
  for (const c of TABU) {
    assert.ok(!vistas.has(fold(c.w)), 'palabra repetida: ' + c.w); vistas.add(fold(c.w));
    assert.equal(c.no.length, 5, c.w);
    assert.equal(new Set(c.no.map(fold)).size, 5, c.w + ': prohibida repetida');
    for (const x of c.no) assert.ok(x && !fold(x).includes(fold(c.w)), `${c.w}: «${x}» contiene la palabra`);
  }
});

test('partida: turnos, puntos, correcciones y final', () => {
  let p = J.nuevaPartida({ equipos: ['A', 'B'], segundos: 60, turnos: 1, mazo: J.mazo(TABU) });
  const primera = J.carta(p);
  p = J.marcar(J.empezarTurno(p), 'bien'); p = J.marcar(p, 'bien'); p = J.marcar(p, 'falta'); p = J.marcar(p, 'paso');
  assert.equal(p.jugadas[0].w, primera);
  p = J.acabarTurno(p);
  assert.equal(p.pos, 5, 'la carta que quedaba en pantalla se descarta');
  assert.equal(J.marcar(p, 'bien'), p, 'sin tiempo no se puntúa');
  p = J.confirmarTurno(J.corregir(p, 2, 'bien'));
  assert.deepEqual(p.puntos, [3, 0]); assert.equal(p.fase, 'pasa'); assert.equal(J.equipoDe(p), 1);
  p = J.confirmarTurno(J.acabarTurno(J.marcar(J.empezarTurno(p), 'falta')));
  assert.deepEqual(p.puntos, [3, -1]); assert.equal(p.fase, 'fin');
  assert.deepEqual(J.clasificacion(p).map(x => x.n), ['A', 'B']);
});

test('mazo: primero las no vistas y luego las más antiguas', () => {
  const c = ['a', 'b', 'c', 'd'].map(w => ({ w }));
  const m = J.mazo(c, ['b', 'a']);
  assert.deepEqual(m.slice(0, 2).sort(), ['c', 'd']); assert.deepEqual(m.slice(2), ['b', 'a']);
  assert.deepEqual(J.recordar(['b', 'a'], 'b'), ['a', 'b']);
});
