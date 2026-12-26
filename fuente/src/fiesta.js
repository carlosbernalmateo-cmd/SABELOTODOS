/* Juegos de grupo online (El impostor, Stop, Dibuja y adivina, Palabra prohibida), sin pantalla.
   Solo el anfitrión ejecuta esto. H = { g, pub, sec }:
     pub  lo que ven todos (viaja en gs.pj)
     sec  lo secreto (se queda en el móvil del anfitrión)
   Cada jugador manda mensajes {k, n, t, v}; k = número de fase (lo que llegue tarde se ignora).
   Ninguna función modifica lo que recibe: devuelven otro H, o el mismo si no pasa nada. */
import { elegirPalabra, repartir, ganaImpostor, puntuar as puntuarImp, MIN_JUGADORES } from './impostor.js';
import { CATS, CATS_BASE, EXTRA_RAPIDO, sortearLetra, empieza, normal, puntuar as puntuarStop } from './stop.js';
import { opciones, puntos as puntosDibujo } from './dibuja_palabras.js';
import { TABU } from './data_tabu.js';
import * as J from './tabu.js';
import * as C from './competitivo.js';

export const FIESTA = ['g24', 'g26', 'g27', 'g25', 'g31'];   // g31: Trivia competitiva
export const MINIMO = { g24: MIN_JUGADORES, g25: 4, g26: 2, g27: 2, g31: 2 };
export const GIRO_ONLINE = 5000, VER_RESPUESTA = 12000;
export const GRACIA_STOP = 1500, VER_DIBUJO = 7000;
export const OPCIONES = { g24: { cat: 'Mixto', ayuda: true }, g25: { seg: 60, turnos: 3, cat: 'Mixto', eq: {} }, g26: { vueltas: 2, tiempo: 60, cat: 'Mixto', nivel: 'Mezcla' }, g27: { tiempo: 90, rondas: 3, cats: CATS_BASE }, g31: { tiempo: 'auto', futbol: false, parejas: false, abierta: false } };

const texto = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n) : '';
const ceros = ids => Object.fromEntries(ids.map(id => [id, 0]));
const conPub = (H, pub, sec) => ({ ...H, pub: { ...H.pub, ...pub }, sec: sec ? { ...H.sec, ...sec } : H.sec });
const fase = (H, f, pub, sec) => conPub(H, { ...pub, f, k: H.pub.k + 1 }, sec);

/* equipos de Palabra prohibida: el que elija el anfitrión; si no, alternos por orden de llegada */
export function equipos(ids, eq = {}) {
  const out = [[], []];
  ids.forEach((id, i) => out[eq[id] === 0 || eq[id] === 1 ? eq[id] : i % 2].push(id));
  return out;
}
export function puedeEmpezar(g, ids, opts = {}) {
  if (ids.length < MINIMO[g]) return `Hacen falta ${MINIMO[g]} jugadores o más.`;
  if (g === 'g31' && opts.parejas && ids.length < 3) return 'Por parejas hacen falta 3 jugadores o más.';
  if (g === 'g25' && equipos(ids, opts.eq).some(e => e.length < 2)) return 'Cada equipo necesita al menos 2 jugadores.';
  return '';
}

/* ---------- empezar (o «otra ronda / otra partida»: se pasa el H anterior) ---------- */
export function iniciar(g, ids, opts, { now, rnd = Math.random, vistas = [], banco = [] }, antes = null) {
  const o = { ...OPCIONES[g], ...opts };
  const sigue = antes && antes.g === g && antes.pub;
  const k = sigue ? antes.pub.k : 0;
  const base = { g, pub: { g, k, ids: [...ids], opts: o, sc: ceros(ids) }, sec: {} };
  if (g === 'g31') {
    const pares = o.parejas && ids.length > 2 ? C.sorteoParejas(ids, rnd) : null;
    const H = { ...base, pub: { ...base.pub, turno: 0, total: pares ? pares.length : ids.length * C.turnosPor(ids.length), pares, usadas: {} }, sec: { filas: {}, vistas: [], banco, previas: vistas } };
    return turnoCompetitivo(H, 0, rnd);
  }
  if (g === 'g24') {
    const usadas = sigue ? antes.sec?.vistas || vistas : vistas;
    const p = elegirPalabra(o.cat, usadas, rnd);
    const r = repartir(ids, p, rnd);
    const sc = { ...ceros(ids), ...(sigue ? antes.pub.sc : {}) };
    return fase(base, 'pistas', { orden: r.orden, sc, ronda: (sigue ? antes.pub.ronda || 0 : 0) + 1, pistas: {}, votado: [], empate: false, hasta: 0 },
      { r, votos: {}, base: sc, vistas: [...usadas, p.id].slice(-600), nueva: p.id });
  }
  if (g === 'g27') {
    const { letra, usadas } = sortearLetra(sigue ? antes.sec?.usadas || [] : [], rnd);
    const cats = CATS.map(c => c[0]).filter(c => o.cats.includes(c));
    return fase(base, 'escribir', { letra, cats: cats.length >= 3 ? cats : CATS_BASE, ronda: 1, rondas: o.rondas, total: ceros(ids), hasta: o.tiempo ? now + o.tiempo * 1000 : 0, stopDe: null },
      { resp: {}, usadas });
  }
  if (g === 'g26') {
    const usadas = sigue ? antes.sec?.vistas || vistas : vistas;
    return turnoDibujo({ ...base, pub: { ...base.pub, total: ids.length * o.vueltas }, sec: { vistas: usadas } }, 0, rnd);
  }
  if (g === 'g25') {
    const eq = equipos(ids, o.eq);
    const cartas = o.cat === 'Mixto' ? TABU : TABU.filter(c => c.cat === o.cat);
    const usadas = sigue ? antes.sec?.vistas || vistas : vistas;
    const p = J.nuevaPartida({ equipos: ['Equipo 1', 'Equipo 2'], segundos: o.seg, turnos: o.turnos, mazo: J.mazo(cartas, usadas, rnd) });
    return tabu(fase(base, 'pasa', { eq, hasta: 0 }, { vistas: usadas }), p);
  }
  return base;
}

function turnoDibujo(H, turno, rnd) {
  const dib = H.pub.ids[turno % H.pub.ids.length];
  const ops = opciones(H.pub.opts.cat, H.pub.opts.nivel, H.sec.vistas || [], rnd);
  return fase(H, 'elige', { turno, dib, hasta: 0, patron: '', cat: '', dice: [], quien: null, w: '', pts: null }, { ops, sel: null });
}

/* lo público de Palabra prohibida sale del estado de tabu.js (menos el mazo) */
function tabu(H, p) {
  const da = H.pub.eq[J.equipoDe(p)][Math.floor(p.turno / 2) % H.pub.eq[J.equipoDe(p)].length];
  return conPub(H, { f: p.fase, puntos: p.puntos, turno: p.turno, equipo: J.equipoDe(p), ronda: J.rondaDe(p), da, i: p.pos,
    jugadas: p.fase === 'resumen' ? p.jugadas : [], cuenta: p.jugadas.length, hasta: p.fase === 'juego' ? H.pub.hasta : 0 }, { p });
}
function pasoTabu(H, p) {
  if (p === H.sec.p) return H;
  return tabu(p.fase === H.sec.p.fase ? H : { ...H, pub: { ...H.pub, k: H.pub.k + 1 } }, p);
}

/* ---------- Trivia competitiva ---------- */
/* quién juega el turno: una persona o, por parejas, dos (vale lo primero que toque cualquiera y puntúan ambos) */
export const deTurno = pub => pub.pares?.[pub.turno] || [pub.quien];
/* empieza un turno: sin tema hasta que se pulse la ruleta (en «solo fútbol» no hay ruleta) */
function turnoCompetitivo(H, turno, rnd) {
  const quien = H.pub.pares ? H.pub.pares[turno][0] : H.pub.ids[turno % H.pub.ids.length];
  const h = { ...H, pub: { ...H.pub, turno, quien, cat: null, celdas: null, q: null, res: null, sol: null, abre: null, hasta: 0 } };
  return H.pub.opts.futbol ? conTema(h, 'Fútbol', 'tablero') : fase(h, 'ruleta', {});
}
/* pone el tema del turno y, la primera vez que sale, saca sus 15 preguntas */
function conTema(H, cat, f, hasta = 0) {
  const filas = H.sec.filas[cat] || C.tablero(H.sec.banco, cat, H.sec.previas, H.pub.opts.abierta);
  const celdas = C.celdasPara(filas, H.pub.usadas?.[cat], deTurno(H.pub));   // tachadas: solo las de quien juega
  return fase(H, f, { cat, celdas, hasta }, { filas: { ...H.sec.filas, [cat]: filas } });
}
function preguntar(H, i, now, rnd) {
  const r = H.sec.filas[H.pub.cat][i], abierta = H.pub.opts.abierta, orden = [0, 1, 2, 3];
  for (let k = 3; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [orden[k], orden[j]] = [orden[j], orden[k]]; }
  const s = C.segundos(H.pub.opts.tiempo, r.d);
  return fase(H, 'pregunta', { abre: i, q: { t: r.q, o: abierta ? [] : orden.map(k => r.o[k]), id: r.id }, res: null, sol: null, hasta: s ? now + s * 1000 : 0 },
    { a: orden.indexOf(r.a), correcta: r.o[r.a], x: r.x || '', vistas: [...H.sec.vistas, r.id] });
}
/* sin opciones: se destapa la respuesta y el anfitrión marca si se ha acertado */
const destapar = H => fase(H, 'marcar', { sol: { t: H.sec.correcta, x: H.sec.x }, hasta: 0 });
function puntua(H, ok, c, now) {
  const { pub, sec } = H, i = pub.abre, pts = ok ? pub.celdas[i].v : 0;
  const celdas = pub.celdas.map((x, k) => k === i ? { ...x, u: { ok } } : x);
  const usadas = pub.usadas?.[pub.cat], suyas = { ...usadas?.[i], ...Object.fromEntries(deTurno(pub).map(id => [id, { ok }])) };
  return fase(H, 'visto', { celdas, usadas: { ...pub.usadas, [pub.cat]: { ...usadas, [i]: suyas } }, sc: { ...pub.sc, ...Object.fromEntries(deTurno(pub).map(id => [id, (pub.sc[id] || 0) + pts])) },
    sol: { t: sec.correcta, x: sec.x }, res: { c, ok, a: pub.opts.abierta ? -1 : sec.a, p: pts }, hasta: now + VER_RESPUESTA });
}
const contestar = (H, c, now) => puntua(H, c === H.sec.a, c, now);
/* la pregunta que ya ha salido se cambia: quien caiga en esa casilla sin haberla jugado tendrá otra */
function renueva(H) {
  const { pub, sec } = H;
  if (pub.abre == null || !sec.filas[pub.cat]) return H;
  const filas = C.cambiar(sec.banco, sec.filas[pub.cat], pub.abre, pub.cat, sec.vistas, sec.previas, pub.opts.abierta);
  return { ...H, sec: { ...sec, filas: { ...sec.filas, [pub.cat]: filas } } };
}
const pasaTurno = (H, rnd) => H.pub.turno + 1 >= H.pub.total ? fase(H, 'fin', { hasta: 0, q: null, res: null, sol: null }) : turnoCompetitivo(renueva(H), H.pub.turno + 1, rnd);

/* Otro anfitrión toma el relevo sin lo secreto: se conserva el marcador y la ronda o el turno se reparten de nuevo. */
export function retomar(pub, ctx) {
  const antes = { g: pub.g, pub, sec: {} };
  if (pub.f === 'fin' || pub.f === 'total') return antes;
  if (pub.g === 'g31') {   // se conservan turno, marcador y casillas tachadas; las preguntas se sacan de nuevo
    const rnd = ctx.rnd || Math.random;
    const h = { g: 'g31', pub, sec: { filas: {}, vistas: [], banco: ctx.banco || [], previas: ctx.vistas || [] } };
    if (pub.f === 'visto') return pasaTurno(h, rnd);
    if (pub.f === 'ruleta') return h;
    return conTema(fase(h, pub.f, { q: null, res: null, sol: null, abre: null }), pub.cat, 'tablero');
  }
  const H = iniciar(pub.g, pub.ids, pub.opts, ctx, antes);
  if (pub.g === 'g27') return conPub(H, { total: pub.total, sc: pub.total, ronda: pub.ronda });
  if (pub.g === 'g26') {
    const h = { ...H, pub: { ...H.pub, sc: pub.sc } }, turno = pub.turno + (pub.f === 'visto' ? 1 : 0);
    return turno >= pub.total ? fase(h, 'fin', { hasta: 0 }) : turnoDibujo(h, turno, ctx.rnd || Math.random);
  }
  if (pub.g === 'g25') return tabu(H, { ...H.sec.p, puntos: pub.puntos, turno: pub.turno });
  return H;
}

/* ---------- lo que solo ve cada uno ---------- */
export function privados(H) {
  const out = {}; const { g, pub, sec } = H;
  if (g === 'g24' && sec.r) for (const id of pub.ids) {
    const imp = id === sec.r.imp;
    out[id] = { ronda: pub.ronda, imp, w: imp ? '' : sec.r.w, cat: imp && !pub.opts.ayuda ? '' : sec.r.cat };
  }
  if (g === 'g26') {
    if (pub.f === 'elige') out[pub.dib] = { ops: sec.ops.map(o => ({ w: o.w, c: o.c, n: o.n })) };
    if (pub.f === 'dibuja' && sec.sel) out[pub.dib] = { w: sec.sel.w };
  }
  if (g === 'g25' && pub.f === 'juego') {
    const c = TABU.find(x => x.w === J.carta(sec.p));
    for (const id of [pub.da, ...pub.eq[1 - pub.equipo]]) out[id] = { i: pub.i, w: c.w, no: c.no };
  }
  return out;
}

/* ---------- El impostor ---------- */
function finImpostor(H, gana, mas) {
  const { r, base } = H.sec;
  return fase(H, 'fin', { ...mas, gana, imp: r.imp, w: r.w, sc: puntuarImp(base, r, gana), hasta: 0 });
}
function contar(H) {
  const n = {}; for (const v of Object.values(H.sec.votos)) n[v] = (n[v] || 0) + 1;
  const max = Math.max(0, ...Object.values(n)); const top = Object.keys(n).filter(id => n[id] === max);
  const votos = H.sec.votos;
  if (top.length !== 1) return fase(H, 'pistas', { empate: true, votos, votado: [] }, { votos: {} });
  if (top[0] !== H.sec.r.imp) return finImpostor(H, ganaImpostor(H.sec.r, top[0]), { acusado: top[0], votos });
  return fase(H, 'adivina', { acusado: top[0], imp: H.sec.r.imp, votos });
}

/* ---------- Stop ---------- */
function revisar(H) {
  const resp = Object.fromEntries(H.pub.ids.map(id => [id, H.sec.resp[id] || {}]));
  return fase(H, 'revisar', { resp, marcas: {}, hasta: 0 });
}
/* puntos de la ronda por jugador: {puntos: [por categoría], rapido: pid|null, ronda: [total]} */
export function cuentaStop(pub) {
  const resp = pub.ids.map(id => pub.resp[id] || {});
  const marcas = Object.fromEntries(Object.entries(pub.marcas || {}).map(([k, v]) => { const [id, c] = k.split(':'); return [`${pub.ids.indexOf(id)}:${c}`, v]; }));
  const puntos = puntuarStop(resp, pub.cats, pub.letra, marcas);
  const s = pub.ids.indexOf(pub.stopDe);
  const rapido = s >= 0 && pub.ids.length > 1 && pub.cats.every(c => puntos[s][c] > 0) ? pub.stopDe : null;
  return { puntos, rapido, ronda: puntos.map((p, i) => pub.cats.reduce((a, c) => a + p[c], 0) + (pub.ids[i] === rapido ? EXTRA_RAPIDO : 0)) };
}
const limpiaResp = (v, cats) => Object.fromEntries(cats.map(c => [c, texto(v?.[c], 30)]));

/* ---------- mensajes de los jugadores ---------- */
export function recibir(H, pid, m, { now, vivos = null, rnd = Math.random }) {
  const { g, pub, sec } = H;
  if (!m || m.k !== pub.k || !pub.ids.includes(pid)) return H;
  if (g === 'g31') {
    if (!deTurno(pub).includes(pid)) return H;
    if (m.t === 'girar' && pub.f === 'ruleta') return conTema(H, C.girar(rnd), 'girando', now + GIRO_ONLINE);
    if (m.t === 'elegir' && pub.f === 'tablero' && Number.isInteger(m.v) && sec.filas[pub.cat][m.v] && !pub.celdas[m.v].u) return preguntar(H, m.v, now, rnd);
    if (m.t === 'resp' && pub.f === 'pregunta' && !pub.opts.abierta && [0, 1, 2, 3].includes(m.v)) return contestar(H, m.v, now);
    if (m.t === 'destapar' && pub.f === 'pregunta' && pub.opts.abierta) return destapar(H);
    return H;
  }
  if (g === 'g24') {
    if (m.t === 'pista' && pub.f === 'pistas') {
      const t = texto(m.v, 24), mias = pub.pistas[pid] || [];
      return t && mias.length < 4 ? conPub(H, { pistas: { ...pub.pistas, [pid]: [...mias, t] } }) : H;
    }
    if (m.t === 'voto' && pub.f === 'voto' && m.v !== pid && pub.ids.includes(m.v)) {
      const votos = { ...sec.votos, [pid]: m.v };
      const nuevo = conPub(H, { votado: Object.keys(votos) }, { votos });
      return pub.ids.filter(id => !vivos || vivos.includes(id)).every(id => votos[id]) ? contar(nuevo) : nuevo;
    }
    if (m.t === 'intento' && pub.f === 'adivina' && pid === sec.r.imp) {
      const t = texto(m.v, 40);
      return t ? finImpostor(H, ganaImpostor(sec.r, pid, normal(t) === normal(sec.r.w)), { intento: t }) : H;
    }
  }
  if (g === 'g27' && pub.f === 'escribir') {
    if (m.t !== 'resp' && m.t !== 'stop') return H;
    const r = limpiaResp(m.v, pub.cats);
    const nuevo = conPub(H, {}, { resp: { ...sec.resp, [pid]: r } });
    if (m.t === 'stop' && !pub.stopDe && pub.cats.every(c => empieza(r[c], pub.letra))) return conPub(nuevo, { stopDe: pid, hasta: now + GRACIA_STOP });
    return nuevo;
  }
  if (g === 'g26') {
    if (pub.f === 'elige' && pid === pub.dib && m.t === 'elegir') {
      const o = sec.ops[m.v]; if (!o) return H;
      return fase(H, 'dibuja', { hasta: now + pub.opts.tiempo * 1000, patron: o.w.replace(/[\p{L}\p{N}]/gu, '_'), cat: o.c },
        { sel: o, vistas: [...(sec.vistas || []).filter(w => w !== o.w), o.w].slice(-600) });
    }
    if (pub.f === 'dibuja' && pid === pub.dib && m.t === 'pasar') return finDibujo(H, null, now);
    if (pub.f === 'dibuja' && pid !== pub.dib && m.t === 'di') {
      const t = texto(m.v, 30); if (!t) return H;
      if (normal(t) === normal(sec.sel.w)) return finDibujo(H, pid, now);
      return conPub(H, { dice: [...pub.dice, { p: pid, t }].slice(-8) });
    }
  }
  if (g === 'g25') {
    const rival = pub.eq[1 - pub.equipo].includes(pid);
    if (pid === pub.da && m.t === 'empezar' && pub.f === 'pasa') return pasoTabu(conPub(H, { hasta: now + pub.opts.seg * 1000 }), J.empezarTurno(sec.p));
    if (pub.f === 'juego' && m.v === pub.i && ((pid === pub.da && (m.t === 'bien' || m.t === 'paso')) || ((pid === pub.da || rival) && m.t === 'falta'))) {
      const vistas = J.recordar(sec.vistas || [], J.carta(sec.p));
      return pasoTabu(conPub(H, {}, { vistas }), J.marcar(sec.p, m.t));
    }
    if (pid === pub.da && m.t === 'confirmar' && pub.f === 'resumen') return pasoTabu(H, J.confirmarTurno(sec.p));
  }
  return H;
}
function finDibujo(H, quien, now) {
  const { pub, sec } = H;
  let sc = pub.sc, pts = null;
  if (quien) {
    pts = puntosDibujo(sec.sel.n, Math.max(0, (pub.hasta - now) / 1000), pub.opts.tiempo);
    sc = { ...sc, [quien]: (sc[quien] || 0) + pts.acierta, [pub.dib]: (sc[pub.dib] || 0) + pts.dibuja };
  }
  return fase(H, 'visto', { quien, pts, sc, w: sec.sel?.w || '', hasta: now + VER_DIBUJO });
}

/* ---------- el reloj ---------- */
export function reloj(H, { now, rnd = Math.random }) {
  const { g, pub, sec } = H;
  if (!pub.hasta || now < pub.hasta) return H;
  if (g === 'g31') {
    if (pub.f === 'girando') return fase(H, 'tablero', { hasta: 0 });
    if (pub.f === 'pregunta') return pub.opts.abierta ? destapar(H) : contestar(H, -1, now);
    if (pub.f === 'visto') return pasaTurno(H, rnd);
  }
  if (g === 'g27' && pub.f === 'escribir') return revisar(H);
  if (g === 'g26' && pub.f === 'dibuja') return finDibujo(H, null, now);
  if (g === 'g26' && pub.f === 'visto') return siguienteDibujo(H, rnd);
  if (g === 'g25' && pub.f === 'juego') return pasoTabu(H, J.acabarTurno(sec.p));
  return H;
}
const siguienteDibujo = (H, rnd) => H.pub.turno + 1 >= H.pub.total ? fase(H, 'fin', { hasta: 0 }) : turnoDibujo(H, H.pub.turno + 1, rnd);

/* ---------- botones del anfitrión ---------- */
export function anfitrion(H, a, { now, rnd = Math.random }) {
  const { g, pub, sec } = H;
  if (g === 'g31') {
    if (a.t === 'saltar' && ['ruleta', 'girando', 'tablero', 'pregunta', 'marcar'].includes(pub.f)) return pasaTurno(H, rnd);
    if (a.t === 'seguir' && pub.f === 'visto') return pasaTurno(H, rnd);
    if (a.t === 'destapar' && pub.f === 'pregunta' && pub.opts.abierta) return destapar(H);
    if (a.t === 'marca' && pub.f === 'marcar') return puntua(H, !!a.ok, -1, now);
  }
  if (g === 'g24') {
    if (a.t === 'votar' && pub.f === 'pistas') return fase(H, 'voto', { empate: false, votado: [] }, { votos: {} });
    if (a.t === 'contar' && pub.f === 'voto') return contar(H);
    if (a.t === 'sinIntento' && pub.f === 'adivina') return finImpostor(H, false, {});
    if (a.t === 'terminar' && pub.f === 'fin') return fase(H, 'total', {});
    if (a.t === 'darPorBuena' && pub.f === 'fin' && pub.intento !== undefined && !pub.gana) return conPub(H, { gana: true, sc: puntuarImp(sec.base, sec.r, true) });
  }
  if (g === 'g27') {
    if (a.t === 'parar' && pub.f === 'escribir') return conPub(H, { hasta: now + GRACIA_STOP });
    if (a.t === 'marca' && pub.f === 'revisar' && pub.ids.includes(a.id) && pub.cats.includes(a.c)) {
      const key = `${a.id}:${a.c}`, i = pub.ids.indexOf(a.id);
      const auto = puntuarStop(pub.ids.map(id => pub.resp[id] || {}), pub.cats, pub.letra, {})[i][a.c];
      const orden = [auto, ...[10, 5, 0].filter(v => v !== auto)];
      const sig = orden[(orden.indexOf(cuentaStop(pub).puntos[i][a.c]) + 1) % orden.length];
      const marcas = { ...pub.marcas }; if (sig === auto) delete marcas[key]; else marcas[key] = sig;
      return conPub(H, { marcas });
    }
    if (a.t === 'seguir' && pub.f === 'revisar') {
      const { ronda } = cuentaStop(pub);
      const total = Object.fromEntries(pub.ids.map((id, i) => [id, (pub.total[id] || 0) + ronda[i]]));
      if (pub.ronda >= pub.rondas) return fase(H, 'fin', { total, sc: total });
      const { letra, usadas } = sortearLetra(sec.usadas, rnd);
      return fase(H, 'escribir', { total, sc: total, letra, ronda: pub.ronda + 1, hasta: pub.opts.tiempo ? now + pub.opts.tiempo * 1000 : 0, stopDe: null, resp: null, marcas: null }, { resp: {}, usadas });
    }
  }
  if (g === 'g26') {
    if (a.t === 'saltar' && (pub.f === 'elige' || pub.f === 'dibuja')) return siguienteDibujo(H, rnd);
    if (a.t === 'seguir' && pub.f === 'visto') return siguienteDibujo(H, rnd);
  }
  if (g === 'g25') {
    if (a.t === 'saltar' && pub.f === 'pasa') return pasoTabu(H, J.confirmarTurno(J.acabarTurno(J.empezarTurno(sec.p))));
    if (a.t === 'corregir' && pub.f === 'resumen') { const j = sec.p.jugadas[a.i]; return j ? pasoTabu(H, J.corregir(sec.p, a.i, { bien: 'paso', paso: 'falta', falta: 'bien' }[j.r])) : H; }
    if (a.t === 'confirmar' && pub.f === 'resumen') return pasoTabu(H, J.confirmarTurno(sec.p));
  }
  return H;
}

/* ---------- puntuación final de cada jugador, para el historial ---------- */
export function marcadorDe(pub) {
  if (pub.g === 'g25') return Object.fromEntries(pub.ids.map(id => [id, pub.puntos[pub.eq[0].includes(id) ? 0 : 1]]));
  return pub.sc;
}
