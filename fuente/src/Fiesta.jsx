/* Los juegos de grupo online: cada uno en su móvil. El anfitrión mueve la partida (fiesta.js);
   los demás solo mandan lo que tocan y pintan lo que llega. */
import React, { useEffect, useRef, useState } from 'react';
import { Check, SkipForward, Ban, Eye, EyeOff, Hand, Undo2, Trash2, Timer, Loader2, Send } from 'lucide-react';
import { Pick } from './shared.jsx';
import { BTN, BTN_MAIN, BTN_SOFT, CARD } from './arcade.jsx';
import { Burst, useUI } from './ui.jsx';
import { Ruleta, Tablero } from './Ruleta.jsx';
import { BASE } from './shared.jsx';
import { DinoIcon, isDino } from './DinoIcon.jsx';
import { Lienzo } from './Dibuja.jsx';
import { COLORES, GROSORES } from './trazos.js';
import { CATEGORIAS as CAT_IMP } from './impostor.js';
import { CATS as CAT_STOP, empieza } from './stop.js';
import { CATEGORIAS as CAT_DIB, NIVELES, PUNTOS } from './dibuja_palabras.js';
import { TABU_CATS } from './data_tabu.js';
import { sfx, buzz, markSeen } from './core.js';
import { recordEnd, addMatch } from './profile.js';
import * as F from './fiesta.js';
import * as NET from './net.js';

export const opcionesDe = (st, g) => ({ ...F.OPCIONES[g], ...st.arc?.fiesta?.[g] });
const bancoG31 = st => { const hid = st.hidden?.g4 || []; return BASE.g4.concat(st.ai.g4 || []).filter(r => !hid.includes(r.id)); };
const guardaOpciones = (set, g, o) => set(s => ({ ...s, arc: { ...(s.arc || {}), fiesta: { ...(s.arc?.fiesta || {}), [g]: { ...(s.arc?.fiesta?.[g] || {}), ...o } } } }));
const conMixto = l => ['Mixto', ...l].map(c => [c, c]);

export function OpcionesFiesta({ g, st, set, roster }) {
  const o = opcionesDe(st, g), pon = v => guardaOpciones(set, g, v);
  const no = F.puedeEmpezar(g, roster.map(p => p.pid), o);
  return <div className="space-y-4">
    {g === 'g31' && <>
      <p className="text-sm opacity-70">Por turnos (hasta 5 cada uno): se gira la ruleta y se elige una de las 15 preguntas del quesito que salga, de 100 a 1.500 puntos. Fallar no resta.</p>
      <Pick cols label="Cómo competís" opts={[[false, 'Individual'], [true, 'En parejas']]} val={o.parejas} on={parejas => pon({ parejas })} />
      {o.parejas && <p className="text-xs opacity-70">En cada turno se sortea una pareja (3 o más): vale lo primero que toque cualquiera de los dos y puntúan ambos.</p>}
      <Pick cols label="Cómo se responde" opts={[[false, 'Con opciones'], [true, 'Sin opciones']]} val={o.abierta} on={abierta => pon({ abierta })} />
      {o.abierta && <p className="text-xs opacity-70">Se contesta en voz alta (juntos o en llamada). Se destapa la respuesta y el anfitrión marca si se ha acertado.</p>}
      <Pick cols label="Preguntas" opts={[[false, 'Con ruleta de temas'], [true, 'Solo fútbol']]} val={o.futbol} on={futbol => pon({ futbol })} />
      <Pick cols label="Tiempo por pregunta" opts={[['auto', 'Auto'], [15, '15 s'], [30, '30 s'], [0, 'Sin tiempo']]} val={o.tiempo} on={tiempo => pon({ tiempo })} />
    </>}
    {g === 'g24' && <>
      <p className="text-sm opacity-70">Todos ven la misma palabra menos uno. Pistas, votación y a ver quién miente. De 3 a 12.</p>
      <Pick wrap label="Palabras" opts={conMixto(CAT_IMP)} val={o.cat} on={cat => pon({ cat })} />
      <Pick cols label="El impostor ve la categoría" opts={[[true, 'Sí'], [false, 'No']]} val={o.ayuda} on={ayuda => pon({ ayuda })} />
    </>}
    {g === 'g27' && <>
      <p className="text-sm opacity-70">Sale una letra y todos escribís a la vez. Respuesta única 10 puntos, repetida 5.</p>
      <Pick cols label="Tiempo" opts={[[60, '60 s'], [90, '90 s'], [120, '2 min'], [0, 'Sin límite']]} val={o.tiempo} on={tiempo => pon({ tiempo })} />
      <Pick cols label="Rondas" opts={[[1, '1'], [3, '3'], [5, '5']]} val={o.rondas} on={rondas => pon({ rondas })} />
      <div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60">Categorías (mínimo 3)</div>
      <div className="flex flex-wrap gap-2">{CAT_STOP.map(([id, t]) => { const on = o.cats.includes(id); return <button key={id} type="button" aria-pressed={on}
        onClick={() => { const cats = on ? o.cats.filter(c => c !== id) : o.cats.concat(id); if (cats.length >= 3) pon({ cats }); }}
        className={`min-h-11 px-3.5 rounded-xl text-sm font-bold border ${on ? 'bg-stone-900 text-white border-stone-900 dark:bg-white dark:text-stone-900' : 'border-stone-300 dark:border-white/15'}`}>{t}</button>; })}</div>
    </>}
    {g === 'g26' && <>
      <p className="text-sm opacity-70">Uno dibuja, los demás lo ven en su móvil y escriben lo que creen que es.</p>
      <Pick cols label="Vueltas" opts={[[1, '1'], [2, '2'], [3, '3']]} val={o.vueltas} on={vueltas => pon({ vueltas })} />
      <Pick cols label="Tiempo" opts={[[45, '45 s'], [60, '60 s'], [90, '90 s'], [120, '2 min']]} val={o.tiempo} on={tiempo => pon({ tiempo })} />
      <Pick wrap label="Categoría" opts={conMixto(CAT_DIB)} val={o.cat} on={cat => pon({ cat })} />
      <Pick wrap label="Dificultad" opts={['Mezcla', ...NIVELES].map(c => [c, c])} val={o.nivel} on={nivel => pon({ nivel })} />
    </>}
    {g === 'g25' && <>
      <p className="text-sm opacity-70">Por equipos: uno da pistas en voz alta sin decir las prohibidas. Hace falta oíros (juntos o en llamada).</p>
      <Pick cols label="Tiempo" opts={[[30, '30 s'], [60, '60 s'], [90, '90 s'], [120, '2 min']]} val={o.seg} on={seg => pon({ seg })} />
      <Pick cols label="Turnos por equipo" opts={[[1, '1'], [3, '3'], [5, '5']]} val={o.turnos} on={turnos => pon({ turnos })} />
      <Pick wrap label="Categoría" opts={conMixto(TABU_CATS)} val={o.cat} on={cat => pon({ cat })} />
      <div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60">Equipos (tocad a alguien para cambiarlo)</div>
      <div className="grid grid-cols-2 gap-2">{F.equipos(roster.map(p => p.pid), o.eq).map((e, k) => <div key={k} className="space-y-1.5">
        <div className="font-bold text-sm">Equipo {k + 1}</div>
        {e.map(id => <button key={id} type="button" onClick={() => pon({ eq: { ...o.eq, [id]: 1 - k } })} className="w-full min-h-11 px-3 rounded-xl bg-stone-100 dark:bg-white/10 font-bold truncate">{roster.find(p => p.pid === id)?.nm}</button>)}
      </div>)}</div>
    </>}
    {no && <p className="text-sm font-semibold text-amber-700 dark:text-amber-300" role="status">{no}</p>}
  </div>;
}

/* ---------- el motor del anfitrión ---------- */
const clave = code => 'glh:fiesta:' + code;
const leer = s => { try { return JSON.parse(s); } catch (e) { return null; } };

function useAnfitrion({ activo, sala, code, gs, roster, st, onPub }) {
  const H = useRef(null), visto = useRef({}), enviado = useRef({}), pj = useRef('');
  const vivos = useRef([]); vivos.current = roster.map(p => p.pid);
  const nombres = () => Object.fromEntries(roster.map(p => [p.pid, p.nm]));
  const pon = (nuevo) => {
    if (!nuevo) return;
    H.current = nuevo;
    try { localStorage.setItem(clave(code), JSON.stringify({ e: gs.e, H: nuevo })); } catch (e) { }
    const priv = F.privados(nuevo);
    for (const id of new Set([...Object.keys(priv), ...Object.keys(enviado.current)])) {   // lo secreto, antes que lo público
      const s = priv[id] ? JSON.stringify(priv[id]) : null;
      if (enviado.current[id] !== s) { enviado.current[id] = s; sala.priv(id, s); }
    }
    const s = JSON.stringify(nuevo.pub);
    if (s !== pj.current) { pj.current = s; onPub(s); }
  };
  const vistas = (g) => g === 'g25' ? st.arc?.tabu?.vistas || [] : st.seen?.[g === 'g31' ? 'g4' : g] || [];
  const banco = () => gs.g === 'g31' ? bancoG31(st) : [];
  const ref = useRef({}); ref.current = { pon, nombres };
  const empezar = (antes) => {
    const g = gs.g, ids = vivos.current;
    const opts = antes ? opcionesDe(st, g) : leer(gs.pj)?.opts || opcionesDe(st, g);   // «otra partida»: con las opciones de ahora
    const no = F.puedeEmpezar(g, ids, opts); if (no) return no;
    const h = F.iniciar(g, ids, opts, { now: NET.now(), vistas: vistas(g), banco: banco() }, antes);
    ref.current.pon({ ...h, pub: { ...h.pub, nm: ref.current.nombres() } });
    return '';
  };
  useEffect(() => {
    if (!activo) return;
    let guardado = null; try { guardado = leer(localStorage.getItem(clave(code))); } catch (e) { }
    const publicado = leer(gs.pj);
    // lo guardado solo vale si nadie ha seguido la partida después (otro anfitrión mientras no estaba)
    if (guardado && guardado.e === gs.e && guardado.H && !(publicado?.k > guardado.H.pub.k)) ref.current.pon(guardado.H);
    else if (publicado?.f) ref.current.pon(F.retomar(publicado, { now: NET.now(), vistas: vistas(publicado.g), banco: banco() }));
    else empezar(null);
    const un = sala.onInbox(todo => {
      let h = H.current; if (!h) return;
      for (const [id, s] of Object.entries(todo)) {
        const m = typeof s === 'string' ? leer(s) : null;
        if (!m || visto.current[id] === m.n) continue;
        visto.current[id] = m.n;
        h = F.recibir(h, id, m, { now: NET.now(), vivos: vivos.current });
      }
      if (h !== H.current) ref.current.pon(h);
    });
    const t = setInterval(() => {
      const h = H.current; if (!h) return;
      // en Stop, un margen para que llegue lo último que se ha escrito
      const h2 = F.reloj(h, { now: NET.now() - ((h.g === 'g27' && !h.pub.stopDe) || (h.g === 'g31' && h.pub.f === 'pregunta') ? 800 : 0) });
      if (h2 !== h) ref.current.pon(h2);
    }, 200);
    return () => { un(); clearInterval(t); H.current = null; enviado.current = {}; visto.current = {}; pj.current = ''; };
  }, [activo]);
  return {
    mensaje: (pid, m) => H.current && pon(F.recibir(H.current, pid, m, { now: NET.now(), vivos: vivos.current })),
    accion: a => H.current && pon(F.anfitrion(H.current, a, { now: NET.now() })),
    otra: (reinicia) => { const h = H.current; if (!h) return ''; return empezar(reinicia ? { ...h, pub: { ...h.pub, sc: {}, ronda: 0 } } : h); },
    sec: H.current?.sec,
  };
}

/* ---------- piezas comunes ---------- */
const grande = `${BTN_MAIN} w-full h-14 text-lg`;
const Dino = ({ p, size = 32 }) => <span className="grid place-items-center rounded-full shrink-0" style={{ width: size, height: size, fontSize: size * 0.55, background: (p?.col || '#64748b') + '30', boxShadow: `inset 0 0 0 2px ${p?.col || '#64748b'}` }}>{p && (isDino(p.emo) ? <DinoIcon id={p.emo} className="w-[92%] h-[92%]" /> : p.emo)}</span>;
const Fila = ({ p, nm, extra }) => <div className="flex items-center gap-3 min-h-11"><Dino p={p} /><span className="font-bold truncate">{nm}</span><span className="ml-auto font-display text-xl font-extrabold tabular-nums">{extra}</span></div>;
function Marcador({ J }) {
  return <ul className={`${CARD} space-y-1`} aria-label="Marcador">{[...J.pub.ids].sort((a, b) => (J.pub.sc[b] || 0) - (J.pub.sc[a] || 0)).map(id => <li key={id}><Fila p={J.quien(id)} nm={J.nombre(id)} extra={J.pub.sc[id] || 0} /></li>)}</ul>;
}
function Reloj({ J }) {
  const [, tic] = useState(0);
  useEffect(() => { const t = setInterval(() => tic(x => x + 1), 250); return () => clearInterval(t); }, []);
  if (!J.pub.hasta) return null;
  const s = Math.max(0, Math.ceil((J.pub.hasta - NET.now()) / 1000));
  return <span className={`h-11 px-3 rounded-xl inline-flex items-center gap-1.5 font-display text-2xl font-extrabold tabular-nums ${s <= 10 ? 'bg-rose-600 text-white' : 'bg-black/5 dark:bg-white/10'}`} role="timer"><Timer className="w-5 h-5" />{s}</span>;
}
function Fin({ J, titulo, children }) {
  const { toast } = useUI();
  const otra = () => { const no = J.host.otra(true); if (no) toast(no); };
  return <>
    <div className={`${CARD} text-center relative overflow-clip space-y-2`} role="status"><Burst k={1} big />
      <p className="font-display text-3xl font-extrabold break-words">{titulo}</p>{children}</div>
    <Marcador J={J} />
    {J.amHost ? <div className="grid grid-cols-2 gap-2"><button type="button" onClick={otra} className={BTN_MAIN}>Jugar otra vez</button><button type="button" onClick={J.onLobby} className={BTN_SOFT}>Cambiar de juego</button></div>
      : <p className="text-center text-sm opacity-60">El anfitrión decide si jugáis otra vez.</p>}
  </>;
}
const ganador = (J) => { const m = F.marcadorDe(J.pub), max = Math.max(...J.pub.ids.map(id => m[id] || 0)), g = J.pub.ids.filter(id => (m[id] || 0) === max); return !max ? 'Nadie ha puntuado' : g.length > 1 ? `¡Empate entre ${g.map(J.nombre).join(' y ')}!` : `¡Gana ${J.nombre(g[0])}!`; };

/* caja para escribir y enviar */
function Escribe({ etiqueta, boton, onEnviar, max = 30 }) {
  const [t, setT] = useState('');
  return <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (t.trim()) { onEnviar(t.trim()); setT(''); } }}>
    <input value={t} onChange={e => setT(e.target.value)} maxLength={max} aria-label={etiqueta} placeholder={etiqueta} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="send"
      className="flex-1 min-w-0 h-12 px-4 rounded-2xl text-base bg-white dark:bg-white/5 border border-stone-300 dark:border-white/15" />
    <button type="submit" className={BTN_MAIN}><Send className="w-4 h-4" />{boton}</button>
  </form>;
}

/* ---------- El impostor ---------- */
function Impostor({ J }) {
  const { pub, priv, pid, amHost, nombre, quien, enviar, host } = J;
  const { toast } = useUI();
  const [ver, setVer] = useState(false);
  const [voto, setVoto] = useState(null);
  useEffect(() => { setVer(false); }, [pub.ronda]);
  useEffect(() => { setVoto(null); }, [pub.k]);
  const mia = priv && priv.ronda === pub.ronda ? priv : null;
  const Palabra = () => <div className={`${CARD} text-center space-y-2`}>
    {!ver ? <button type="button" onClick={() => setVer(true)} className={grande}><Eye className="w-5 h-5" />Ver mi palabra</button> : <>
      {!mia ? <Loader2 className="w-6 h-6 mx-auto animate-spin" /> : mia.imp
        ? <><p className="font-display text-3xl font-extrabold text-rose-700 dark:text-rose-300">Eres el impostor</p><p className="text-sm">No sabes la palabra. {mia.cat && <>La categoría es <b>{mia.cat}</b>. </>}Disimula.</p></>
        : <><p className="font-display text-4xl font-extrabold break-words">{mia.w}</p><p className="text-sm">Categoría: {mia.cat}. No la digas.</p></>}
      <button type="button" onClick={() => setVer(false)} className={`${BTN_SOFT} w-full`}><EyeOff className="w-4 h-4" />Ocultar</button></>}
  </div>;
  const Pistas = () => <ul className="space-y-1">{pub.orden.map(id => <li key={id}><Fila p={quien(id)} nm={nombre(id)} extra={<span className="text-base">{(pub.pistas[id] || []).join(' · ')}</span>} /></li>)}</ul>;

  if (pub.f === 'fin' || pub.f === 'total') {
    const titulo = pub.f === 'total' ? 'Marcador final' : pub.gana ? 'Gana el impostor' : 'Gana el grupo';
    if (pub.f === 'total') return <Fin J={J} titulo={titulo}><p>{ganador(J)}</p></Fin>;
    return <>
      <div className={`${CARD} text-center space-y-2 relative overflow-clip`} role="status"><Burst k={pub.k} big />
        <p className="font-display text-3xl font-extrabold">{titulo}</p>
        <p>El impostor era <b>{nombre(pub.imp)}</b> y la palabra, <b>{pub.w}</b>.{pub.acusado && pub.acusado !== pub.imp && <> Señalasteis a {nombre(pub.acusado)}.</>}</p>
        {pub.intento !== undefined && <p>Ha dicho «{pub.intento}».</p>}
        {amHost && pub.intento !== undefined && !pub.gana && <button type="button" onClick={() => host.accion({ t: 'darPorBuena' })} className={`${BTN_SOFT} w-full`}>Dar por buena su respuesta</button>}
      </div>
      <Marcador J={J} />
      {amHost ? <><button type="button" onClick={() => { const no = host.otra(false); if (no) toast(no); }} className={grande}>Otra ronda</button>
        <button type="button" onClick={() => host.accion({ t: 'terminar' })} className={`${BTN_SOFT} w-full`}>Terminar partida</button></>
        : <p className="text-center text-sm opacity-60">El anfitrión decide si hay otra ronda.</p>}
    </>;
  }
  return <>
    <Palabra />
    {pub.f === 'pistas' && <div className={`${CARD} space-y-3`}>
      {pub.empate && <p className="font-bold text-amber-700 dark:text-amber-300" role="status">Hubo empate: otra vuelta de pistas.</p>}
      <p>Empieza <b>{nombre(pub.orden[0])}</b>. Por turnos, una pista de una palabra: en voz alta o escrita aquí.</p>
      <Pistas />
      <Escribe etiqueta="Tu pista" boton="Enviar" max={24} onEnviar={t => enviar('pista', t)} />
      {amHost && <button type="button" onClick={() => host.accion({ t: 'votar' })} className={grande}>Ir a votar</button>}
    </div>}
    {pub.f === 'voto' && <div className={`${CARD} space-y-3`}>
      <p className="font-display text-2xl font-extrabold">¿Quién es el impostor?</p>
      <Pistas />
      <div className="grid grid-cols-2 gap-2">{pub.ids.filter(x => x !== pid).map(x => <button key={x} type="button" data-voto aria-pressed={voto === x} onClick={() => { setVoto(x); enviar('voto', x); buzz(20); }} className={`${voto === x ? BTN_MAIN : BTN_SOFT} justify-start min-h-14`}><Dino p={quien(x)} size={28} /><span className="truncate">{nombre(x)}</span></button>)}</div>
      <p className="text-sm text-center" role="status">Han votado {pub.votado.length} de {pub.ids.length}</p>
      {amHost && <button type="button" disabled={!pub.votado.length} onClick={() => host.accion({ t: 'contar' })} className={`${BTN_SOFT} w-full`}>Contar ya los votos</button>}
    </div>}
    {pub.f === 'adivina' && <div className={`${CARD} text-center space-y-4`}>
      <p className="font-display text-3xl font-extrabold break-words">¡Pillado! {nombre(pub.imp)} era el impostor</p>
      {pid === pub.imp ? <><p>Última oportunidad: ¿cuál es la palabra?</p><Escribe etiqueta="La palabra" boton="Probar" max={40} onEnviar={t => enviar('intento', t)} /></>
        : <p>Está intentando adivinar la palabra…</p>}
      {amHost && <button type="button" onClick={() => host.accion({ t: 'sinIntento' })} className={`${BTN_SOFT} w-full`}>No la sabe</button>}
    </div>}
  </>;
}

/* ---------- Stop ---------- */
function Escribiendo({ J }) {
  const { pub, enviar, amHost, host, nombre } = J;
  const [r, setR] = useState({});
  const rr = useRef(r); rr.current = r;
  const env = useRef(enviar); env.current = enviar;
  useEffect(() => { const t = setTimeout(() => Object.keys(rr.current).length && env.current('resp', rr.current), 350); return () => clearTimeout(t); }, [r]);
  useEffect(() => { if (pub.stopDe) { env.current('resp', rr.current); buzz(60); } }, [pub.stopDe]);
  useEffect(() => { if (!pub.hasta) return; const t = setTimeout(() => env.current('resp', rr.current), Math.max(0, pub.hasta - NET.now() - 250)); return () => clearTimeout(t); }, [pub.hasta]);
  const llenas = pub.cats.filter(c => empieza(r[c], pub.letra)).length;
  return <>
    <div className="sticky top-[52px] z-10 flex items-center gap-3 rounded-2xl bg-white/95 dark:bg-[#141724]/95 border border-stone-200 dark:border-white/10 px-4 py-2">
      <span className="font-display font-extrabold text-5xl text-rose-600 dark:text-rose-400" data-letra={pub.letra} aria-label={`Letra ${pub.letra}`}>{pub.letra}</span>
      <span className="font-bold">Ronda {pub.ronda} de {pub.rondas}</span><span className="ml-auto"><Reloj J={J} /></span>
    </div>
    {pub.stopDe && <p className="text-center font-display text-2xl font-extrabold text-rose-600" role="alert">¡STOP de {nombre(pub.stopDe)}!</p>}
    <form className={`${CARD} space-y-3`} onSubmit={e => e.preventDefault()}>
      {pub.cats.map((c, k) => { const v = r[c] || '', t = CAT_STOP.find(x => x[0] === c)?.[1] || c; return <label key={c} className="block">
        <span className="text-sm font-bold">{t}</span>
        <input value={v} onChange={e => setR({ ...r, [c]: e.target.value })} maxLength={30} autoComplete="off" autoCapitalize="words" autoCorrect="off" spellCheck={false} placeholder={`${pub.letra}…`} enterKeyHint={k === pub.cats.length - 1 ? 'done' : 'next'}
          onKeyDown={e => { if (e.key !== 'Enter') return; e.preventDefault(); const l = e.currentTarget.form.querySelectorAll('input'); if (l[k + 1]) l[k + 1].focus(); else e.currentTarget.blur(); }}
          className="mt-1 w-full h-12 px-4 rounded-2xl text-base bg-white dark:bg-white/5 border border-stone-300 dark:border-white/15" />
        {v.trim().length > 1 && !empieza(v, pub.letra) && <span className="text-xs font-semibold text-rose-600">Tiene que empezar por {pub.letra}</span>}
      </label>; })}
      <button type="button" disabled={llenas < pub.cats.length || !!pub.stopDe} onClick={() => enviar('stop', r)} className={`${BTN_MAIN} h-16 w-full text-2xl !bg-rose-600 !text-white`}><Hand className="w-6 h-6" />¡STOP!</button>
      {amHost && <button type="button" onClick={() => host.accion({ t: 'parar' })} className={`${BTN_SOFT} w-full`}>Terminar la ronda para todos</button>}
    </form>
  </>;
}
function Stop({ J }) {
  const { pub, amHost, host, nombre, quien } = J;
  if (pub.f === 'escribir') return <Escribiendo key={pub.k} J={J} />;
  if (pub.f === 'fin') return <Fin J={J} titulo={ganador(J)} />;
  const c = F.cuentaStop(pub);
  return <>
    <p className="text-center">Letra <b className="font-display text-3xl">{pub.letra}</b> · ronda {pub.ronda} de {pub.rondas}</p>
    <p className="text-sm text-center opacity-70">{amHost ? '¿Alguna no vale? Toca los puntos para cambiarlos.' : 'El anfitrión corrige lo que no valga.'}</p>
    {pub.cats.map(cat => <div key={cat} className={`${CARD} !p-3 space-y-2`}>
      <h2 className="font-bold">{CAT_STOP.find(x => x[0] === cat)?.[1] || cat}</h2>
      {pub.ids.map((id, i) => { const v = (pub.resp[id]?.[cat] || '').trim(), pts = c.puntos[i][cat]; return <div key={id} className="flex items-center gap-2">
        <Dino p={quien(id)} size={28} /><span className={`min-w-0 flex-1 break-words ${!v ? 'opacity-50' : pts ? '' : 'line-through opacity-60'}`}><span className="block text-xs opacity-60 no-underline">{nombre(id)}</span>{v || 'Sin respuesta'}</span>
        <button type="button" disabled={!amHost || !v} onClick={() => host.accion({ t: 'marca', id, c: cat })} aria-label={`${pts} puntos de ${nombre(id)}`} className={`min-h-11 min-w-[56px] rounded-xl font-extrabold tabular-nums ${pts === 10 ? 'bg-emerald-600 text-white' : pts === 5 ? 'bg-amber-400 text-amber-950' : 'bg-stone-200 dark:bg-white/10'}`}>{pts}</button>
      </div>; })}
    </div>)}
    <div className={`${CARD} space-y-1`}>
      {pub.ids.map((id, i) => <Fila key={id} p={quien(id)} nm={nombre(id)} extra={<>{c.rapido === id && <span className="text-xs mr-2">incl. rapidez</span>}+{c.ronda[i]} · {(pub.total[id] || 0) + c.ronda[i]}</>} />)}
      {amHost ? <button type="button" onClick={() => host.accion({ t: 'seguir' })} className={grande}>{pub.ronda < pub.rondas ? 'Siguiente ronda' : 'Ver resultado'}</button>
        : <p className="text-center text-sm opacity-60">Esperando al anfitrión…</p>}
    </div>
  </>;
}

/* ---------- Dibuja y adivina ---------- */
function Pintor({ sala }) {
  const trazos = useRef([]), enviados = useRef([]), pend = useRef(null);
  const [color, setColor] = useState(0), [grosor, setGrosor] = useState(1), [, otra] = useState(0);
  const enviar = () => {
    pend.current = null;
    const n = Math.max(trazos.current.length, enviados.current.length);
    for (let i = 0; i < n; i++) {
      const s = trazos.current[i] ? JSON.stringify(trazos.current[i]) : null;
      if (enviados.current[i] !== s) { enviados.current[i] = s; sala.tinta(i, s); }
    }
    enviados.current.length = trazos.current.length;
  };
  const cambio = () => { if (!pend.current) pend.current = setTimeout(enviar, 150); };
  useEffect(() => { sala.tinta(null); return () => clearTimeout(pend.current); }, []);
  const tool = 'h-11 min-w-11 grid place-items-center rounded-xl border-2 border-stone-300 dark:border-white/20';
  return <div className="space-y-2 select-none" onPointerUp={cambio}>
    <div className="h-[min(88vw,52vh)] flex"><Lienzo trazos={trazos} color={color} grosor={grosor} alCambiar={cambio} /></div>
    <div className="grid grid-cols-9 gap-1" role="group" aria-label="Colores">
      {COLORES.map(([hex, nom], i) => <button key={nom} type="button" onClick={() => setColor(i)} aria-label={nom === 'goma' ? 'Goma de borrar' : `Color ${nom}`} aria-pressed={color === i}
        className={`aspect-square w-full max-h-11 rounded-full border-[3px] text-[11px] font-black text-[#111] ${color === i ? 'border-[#111] dark:border-white ring-4 ring-violet-500' : 'border-[#111]/30 dark:border-white/30'}`} style={{ background: hex }}>{nom === 'goma' ? '⌫' : ''}</button>)}
    </div>
    <div className="flex gap-1.5">
      {GROSORES.map(([, nom], i) => <button key={nom} type="button" onClick={() => setGrosor(i)} aria-label={`Trazo ${nom}`} aria-pressed={grosor === i} className={`${tool} flex-1 ${grosor === i ? '!border-violet-600 bg-violet-500/15' : ''}`}><span className="rounded-full bg-current" style={{ width: 6 + i * 8, height: 6 + i * 8 }} /></button>)}
      <button type="button" onClick={() => { trazos.current.pop(); otra(x => x + 1); cambio(); }} aria-label="Deshacer" className={`${tool} flex-1`}><Undo2 className="w-5 h-5" /></button>
      <button type="button" onClick={() => { if (trazos.current.length) trazos.current.push({ c: -1 }); otra(x => x + 1); cambio(); }} aria-label="Borrar todo" className={`${tool} flex-1`}><Trash2 className="w-5 h-5" /></button>
    </div>
  </div>;
}
/* lo que llega de otro móvil se comprueba antes de pintarlo */
const trazo = s => { const t = typeof s === 'string' ? leer(s) : null; if (!t) return null; if (t.c === -1) return { c: -1 };
  return COLORES[t.c] && GROSORES[t.g] && Array.isArray(t.p) && t.p.length >= 2 && t.p.every(v => typeof v === 'number') ? { c: t.c, g: t.g, p: t.p.slice(0, 700) } : null; };
function Mirilla({ sala, de }) {
  const trazos = useRef([]);
  const [, otra] = useState(0);
  useEffect(() => sala.onTinta(de, o => { trazos.current = Object.keys(o).sort((a, b) => a - b).map(k => trazo(o[k])).filter(Boolean); otra(x => x + 1); }), [de]);
  return <div className="h-[min(88vw,52vh)] flex"><Lienzo trazos={trazos} mirar /></div>;
}
function Dibuja({ J }) {
  const { pub, priv, pid, amHost, host, nombre, quien, enviar, sala } = J;
  const dibujo = pid === pub.dib;
  const saltar = amHost && <button type="button" onClick={() => host.accion({ t: 'saltar' })} className={`${BTN_SOFT} w-full`}>Saltar el turno de {nombre(pub.dib)}</button>;
  if (pub.f === 'fin') return <Fin J={J} titulo={ganador(J)} />;
  const cab = <div className="flex items-center justify-between gap-2"><span className="font-bold">Turno {pub.turno + 1} de {pub.total}</span><Reloj J={J} /></div>;
  if (pub.f === 'elige') return <>{cab}
    {dibujo ? <div className={`${CARD} space-y-3`}>
      <p className="font-bold text-center">Elige qué dibujar. El tiempo empieza al tocar.</p>
      {(priv?.ops || []).map((o, i) => <button key={o.w} type="button" data-palabra onClick={() => enviar('elegir', i)} className="w-full min-h-16 px-4 py-2 rounded-2xl border-2 border-stone-300 dark:border-white/20 text-left flex items-center gap-3">
        <span className="flex-1 min-w-0"><span className="block font-display text-xl font-extrabold">{o.w}</span><span className="block text-xs opacity-70">{o.c} · {NIVELES[o.n]}</span></span><span className="font-bold text-sm">{PUNTOS[o.n]} pts</span></button>)}
    </div> : <div className={`${CARD} text-center space-y-2`}><div className="flex justify-center"><Dino p={quien(pub.dib)} size={72} /></div><p className="font-display text-2xl font-extrabold">{nombre(pub.dib)} está eligiendo…</p></div>}
    {saltar}</>;
  if (pub.f === 'visto') return <>{cab}
    <div className={`${CARD} text-center space-y-3`} role="status">
      <p className="text-sm font-bold uppercase tracking-[0.16em] opacity-70">{pub.quien ? `¡Lo ha acertado ${nombre(pub.quien)}!` : 'Sin acierto'}</p>
      <p className="font-display text-4xl font-extrabold break-words">{pub.w}</p>
      {pub.quien && <p>{nombre(pub.quien)} +{pub.pts.acierta} · {nombre(pub.dib)} +{pub.pts.dibuja}</p>}
      {amHost && <button type="button" onClick={() => host.accion({ t: 'seguir' })} className={grande}>{pub.turno + 1 >= pub.total ? 'Ver resultado' : 'Siguiente'}</button>}
    </div>
    <Marcador J={J} /></>;
  const dichos = <ul className="space-y-1" aria-live="polite">{pub.dice.map((d, i) => <li key={i} className="text-sm"><b>{nombre(d.p)}:</b> {d.t}</li>)}</ul>;
  return <>{cab}
    {dibujo ? <><p className="text-center">Dibuja: <b className="text-xl">{priv?.w}</b></p><Pintor key={pub.k} sala={sala} />{dichos}
      <button type="button" onClick={() => enviar('pasar')} className={`${BTN_SOFT} w-full`}><SkipForward className="w-4 h-4" />Pasar</button></>
      : <><p className="text-center">{nombre(pub.dib)} dibuja · {pub.cat} · <b className="font-mono tracking-[0.3em] whitespace-pre-wrap">{pub.patron}</b></p>
        <Mirilla key={pub.k} sala={sala} de={pub.dib} />
        <Escribe etiqueta="¿Qué es?" boton="Enviar" onEnviar={t => enviar('di', t)} />{dichos}{saltar}</>}
  </>;
}

/* ---------- Palabra prohibida ---------- */
const RES = { bien: ['Acierto', 'bg-emerald-700 text-white'], paso: ['Pasada', 'bg-stone-300 text-stone-900'], falta: ['Falta', 'bg-rose-700 text-white'] };
function Tabu({ J }) {
  const { pub, priv, pid, amHost, host, nombre, enviar } = J;
  const mio = pub.eq[0].includes(pid) ? 0 : 1, da = pid === pub.da, rival = mio !== pub.equipo && pub.eq[mio].includes(pid);
  const marcador = <div className="flex gap-2 justify-center">{pub.puntos.map((s, i) => <div key={i} className={`rounded-2xl px-3 py-2 text-center min-w-[7rem] ${i === pub.equipo && pub.f !== 'fin' ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900' : 'bg-stone-100 dark:bg-white/5'}`}>
    <div className="text-xs font-bold">Equipo {i + 1}{pub.eq[i].includes(pid) ? ' (tú)' : ''}</div><div className="font-display text-2xl font-extrabold tabular-nums">{s}</div></div>)}</div>;
  if (pub.f === 'fin') { const [a, b] = pub.puntos; return <Fin J={J} titulo={a === b ? '¡Empate!' : `¡Gana el equipo ${a > b ? 1 : 2}!`}>{marcador}</Fin>; }
  const carta = priv && priv.i === pub.i ? priv : null;
  return <>
    {marcador}
    <div className="flex items-center justify-between gap-2"><span className="font-bold">Ronda {Math.min(pub.ronda, pub.opts.turnos)}/{pub.opts.turnos} · pistas de {da ? 'ti' : nombre(pub.da)}</span><Reloj J={J} /></div>
    {pub.f === 'pasa' && <div className={`${CARD} text-center space-y-3`}>
      <p className="font-display text-2xl font-extrabold">{da ? 'Te toca dar las pistas' : `Turno del equipo ${pub.equipo + 1}`}</p>
      {da ? <button type="button" onClick={() => enviar('empezar')} className={grande}>Empezar turno</button> : <p>Esperando a {nombre(pub.da)}…</p>}
      {amHost && !da && <button type="button" onClick={() => host.accion({ t: 'saltar' })} className={`${BTN_SOFT} w-full`}>Saltar este turno</button>}
    </div>}
    {pub.f === 'juego' && (da || rival ? <>
      {carta ? <div className={`${CARD} text-center !p-0 overflow-clip`}>
        <p className="bg-stone-900 text-white dark:bg-white dark:text-stone-900 font-display text-3xl font-extrabold px-3 py-4 break-words" data-carta>{carta.w}</p>
        <p className="pt-3 text-xs font-bold uppercase tracking-[0.16em] text-rose-700 dark:text-rose-400">{da ? 'No puedes decir' : 'Vigila que no diga'}</p>
        <ul className="pb-3">{carta.no.map(x => <li key={x} className="py-1 text-xl font-bold">{x}</li>)}</ul>
      </div> : <Loader2 className="w-8 h-8 mx-auto animate-spin" />}
      {da && <button type="button" onClick={() => enviar('bien', pub.i)} className={`${BTN} w-full h-16 text-xl bg-emerald-700 text-white`}><Check className="w-6 h-6" />¡Acierto!</button>}
      <div className={`grid gap-2 ${da ? 'grid-cols-2' : ''}`}>
        <button type="button" onClick={() => { enviar('falta', pub.i); sfx('bad', J.sonido); }} className={`${BTN} h-14 bg-rose-700 text-white`}><Ban className="w-5 h-5" />Prohibida</button>
        {da && <button type="button" onClick={() => enviar('paso', pub.i)} className={`${BTN_SOFT} h-14`}><SkipForward className="w-5 h-5" />Pasar</button>}
      </div>
    </> : <div className={`${CARD} text-center space-y-2`}><p className="font-display text-2xl font-extrabold">¡Adivina!</p><p>Escucha las pistas de {nombre(pub.da)} y di la palabra en voz alta. Lleváis {pub.cuenta} cartas.</p></div>)}
    {pub.f === 'resumen' && <div className={`${CARD} space-y-3`} role="status">
      <p className="text-center font-display text-2xl font-extrabold">¡Tiempo!</p>
      <ul className="space-y-1.5">{pub.jugadas.map((j, i) => <li key={i}><button type="button" disabled={!amHost} onClick={() => host.accion({ t: 'corregir', i })} className="w-full min-h-11 px-3 rounded-xl bg-stone-100 dark:bg-white/5 flex items-center gap-2 text-left font-bold">
        <span className="min-w-0 truncate">{j.w}</span><span className={`ml-auto shrink-0 px-2 py-0.5 rounded-full text-xs ${RES[j.r][1]}`}>{RES[j.r][0]}</span></button></li>)}</ul>
      {amHost && <p className="text-xs text-center opacity-70">Toca una para corregirla.</p>}
      {da || amHost ? <button type="button" onClick={() => da ? enviar('confirmar') : host.accion({ t: 'confirmar' })} className={grande}>Continuar</button> : <p className="text-center text-sm opacity-60">Esperando…</p>}
    </div>}
  </>;
}

/* ---------- Trivia competitiva ---------- */
function Competitiva({ J }) {
  const { pub, pid, amHost, host, nombre, enviar } = J;
  const juegan = F.deTurno(pub), mia = juegan.includes(pid), dos = juegan.length > 1;
  const ellos = juegan.map(nombre).join(' y ');
  const [elegida, setElegida] = useState(null);
  useEffect(() => { setElegida(null); }, [pub.k]);
  useEffect(() => { if (pub.f === 'visto' && mia) { sfx(pub.res.ok ? 'great' : 'bad', J.sonido); buzz(pub.res.ok ? 30 : [40, 60, 40]); } }, [pub.k]);
  if (pub.f === 'fin') return <Fin J={J} titulo={ganador(J)} />;
  const rev = pub.f === 'visto', celda = pub.abre != null ? pub.celdas[pub.abre] : null;
  const saltar = amHost && !mia && <button type="button" onClick={() => host.accion({ t: 'saltar' })} className={`${BTN_SOFT} w-full`}>Saltar el turno de {ellos}</button>;
  const cab = <div className="flex items-center justify-between gap-2"><span className="font-bold">{mia ? (dos ? `Os toca: ${ellos}` : 'Te toca') : `Turno de ${ellos}`} · {pub.turno + 1}/{pub.total}</span><Reloj J={J} /></div>;
  if (pub.f === 'ruleta' || pub.f === 'girando') return <>{cab}
    <div className={CARD}><Ruleta key={pub.turno} cat={pub.cat} sonido={J.sonido} quien={ellos} onGirar={mia ? () => enviar('girar') : null} /></div>
    <Marcador J={J} />{saltar}</>;
  if (pub.f === 'tablero') return <>{cab}
    <div className={`${CARD} space-y-3`}><p className="text-center font-bold">{mia ? (dos ? 'Elegid pregunta' : 'Elige tu pregunta') : `${ellos} ${dos ? 'están' : 'está'} eligiendo…`}</p>
      <Tablero cat={pub.cat} celdas={pub.celdas} puede={mia && elegida === null} onElegir={i => { setElegida(i); enviar('elegir', i); }} /></div>
    <Marcador J={J} />{saltar}</>;
  const abierta = pub.opts.abierta;
  return <>{rev ? <p className="text-center font-bold">{pub.turno + 1}/{pub.total}</p> : cab}
    <div className={`${CARD} space-y-3`}>
      <p className="text-center text-sm font-bold">{pub.cat} · {celda.v} puntos · {celda.d}</p>
      <p className="font-display text-2xl font-extrabold leading-tight">{pub.q.t}</p>
      {!abierta && <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{pub.q.o.map((o, i) => <button key={i} type="button" disabled={rev || !mia || elegida !== null} onClick={() => { setElegida(i); enviar('resp', i); }}
        className="quiz-opt" data-st={rev ? (pub.res.a === i ? 'ok' : pub.res.c === i ? 'bad' : 'dim') : elegida !== null ? (elegida === i ? 'pick' : 'dim') : 'idle'}><span className="flex-1 leading-snug">{o}</span></button>)}</div>}
      {abierta && pub.f === 'pregunta' && <div className="text-center space-y-3"><p className="font-bold">{mia ? 'Decid la respuesta en voz alta.' : 'Contestan en voz alta.'}</p>
        {(mia || amHost) && <button type="button" onClick={() => mia ? enviar('destapar') : host.accion({ t: 'destapar' })} className={grande}>Ver respuesta</button>}</div>}
      {abierta && pub.sol && <div className="text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] opacity-60">La respuesta es</p><p className="text-2xl font-extrabold break-words">{pub.sol.t}</p></div>}
      {pub.f === 'marcar' && (amHost ? <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => host.accion({ t: 'marca', ok: false })} className={`${BTN} h-14 bg-rose-700 text-white`}>Fallada</button>
        <button type="button" onClick={() => host.accion({ t: 'marca', ok: true })} className={`${BTN} h-14 bg-emerald-700 text-white`}>Acertada</button></div>
        : <p className="text-center text-sm opacity-60">El anfitrión marca si se ha acertado.</p>)}
      {rev && <div className={`p-4 rounded-2xl ${pub.res.ok ? 'bg-emerald-500/15' : 'bg-rose-500/10'}`} role="status">
        <b>{pub.res.ok ? `¡${ellos} ${dos ? 'aciertan' : 'acierta'}! +${pub.res.p}${dos ? ' cada uno' : ''}` : pub.res.c < 0 && !abierta ? `${ellos} ${dos ? 'se han' : 'se ha'} quedado sin tiempo` : `${ellos} ${dos ? 'han' : 'ha'} fallado`}</b>{pub.sol.x && <p className="text-sm mt-1">{pub.sol.x}</p>}</div>}
      {rev && amHost && <button type="button" onClick={() => host.accion({ t: 'seguir' })} className={grande}>{pub.turno + 1 >= pub.total ? 'Ver resultado' : 'Siguiente turno'}</button>}
    </div>
    {rev ? <Marcador J={J} /> : saltar}
  </>;
}

const PANTALLA = { g31: Competitiva, g24: Impostor, g25: Tabu, g26: Dibuja, g27: Stop };

export default function Fiesta({ sala, st, set, code, pid, roster, amHost, hostNm, gs, onPub, onLobby }) {
  const [priv, setPriv] = useState(null);
  const pub = gs.pj ? leer(gs.pj) : null;
  const listo = !!(pub && pub.g === gs.g && pub.f && Array.isArray(pub.ids));
  useEffect(() => sala?.onPriv(s => setPriv(typeof s === 'string' ? leer(s) : null)), [sala]);
  const host = useAnfitrion({ activo: amHost && !!sala, sala, code, gs, roster, st, onPub });

  // lo visto se apunta en el móvil del anfitrión, para no repetir en la siguiente
  const vistas = host.sec?.vistas;
  useEffect(() => { if (!vistas?.length) return; if (gs.g === 'g25') set(s => ({ ...s, arc: { ...(s.arc || {}), tabu: { ...(s.arc?.tabu || {}), vistas } } })); else { const g = gs.g === 'g31' ? 'g4' : gs.g; set(s => ({ ...s, seen: { ...s.seen, [g]: markSeen(s.seen?.[g], vistas) } })); } }, [vistas?.join('|')]);

  const final = listo && pub.f === (pub.g === 'g24' ? 'total' : 'fin') ? `${code}:${gs.e}:${pub.k}` : '';
  useEffect(() => {
    if (!final || !pub.ids.includes(pid)) return;
    sfx('end', st.sound);
    const m = F.marcadorDe(pub);
    set(s => s.endKey === final ? s : { ...addMatch(recordEnd(s, pub.g, { online: true }), { t: Date.now(), g: pub.g, m: 'online', p: pub.ids.map(id => ({ n: pub.nm?.[id] || 'Jugador', s: m[id] || 0, ...(id === pid ? { me: true } : {}) })) }), endKey: final });
  }, [final]);

  if (!sala || !listo) return <div className="py-20 text-center opacity-70"><Loader2 className="w-8 h-8 mx-auto animate-spin" /><div className="mt-3 font-semibold">{amHost ? 'Repartiendo…' : `Esperando a ${hostNm || 'el anfitrión'}…`}</div>
    {amHost && <button type="button" onClick={onLobby} className={`${BTN_SOFT} mt-4`}>Volver a la sala</button>}</div>;
  const quien = id => roster.find(p => p.pid === id);
  const nombre = id => quien(id)?.nm || pub.nm?.[id] || 'Jugador';
  const enviar = (t, v) => { const m = { k: pub.k, n: Date.now() + Math.random(), t, v }; if (amHost) host.mensaje(pid, m); else sala.inbox(JSON.stringify(m)); };
  const J = { pub, priv, pid, amHost, host, quien, nombre, enviar, sala, onLobby, sonido: st.sound };
  const Juego = PANTALLA[pub.g];
  return <div className="space-y-4 animate-rise">
    {!pub.ids.includes(pid) ? <div className={`${CARD} text-center`}><p className="font-display text-2xl font-extrabold">Partida en marcha</p><p>Entras en la siguiente.</p></div> : <Juego J={J} />}
    {amHost && <button type="button" onClick={onLobby} className="mx-auto flex min-h-11 px-4 items-center text-sm font-semibold underline decoration-dotted underline-offset-4">Volver a la sala</button>}
  </div>;
}
