import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Undo2, Trash2, Eye, Check, SkipForward, X, Timer } from 'lucide-react';
import { sfx, buzz } from './core.js';
import { recordEnd, addMatch } from './profile.js';
import { WhoPlays } from './players.jsx';
import { Avatar } from './ui.jsx';
import { Frame, Chips, EndCard, BTN_MAIN, BTN_SOFT, CARD, Seguir } from './arcade.jsx';
import { usePartida } from './partida.js';
import { opciones, puntos, CATEGORIAS, NIVELES, PUNTOS } from './dibuja_palabras.js';
import { LADO, COLORES, GROSORES, nuevoTrazo, seguirTrazo, pintar } from './trazos.js';

/* Lienzo cuadrado que ocupa todo el hueco que le dejan */
export function Lienzo({ trazos, color, grosor, mirar, alCambiar }) {
  const caja = useRef(null), lienzo = useRef(null), dedo = useRef(null), [lado, setLado] = useState(0);
  const redibujar = () => { const c = lienzo.current; if (c && c.width) pintar(c.getContext('2d'), trazos.current, c.width); };
  useLayoutEffect(() => {
    const medir = () => setLado(Math.floor(Math.min(caja.current.clientWidth, caja.current.clientHeight)));
    medir();
    const ro = window.ResizeObserver ? new ResizeObserver(medir) : null; ro && ro.observe(caja.current);
    window.addEventListener('resize', medir);
    return () => { ro && ro.disconnect(); window.removeEventListener('resize', medir); };
  }, []);
  useLayoutEffect(redibujar);
  const punto = e => { const r = lienzo.current.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LADO, (e.clientY - r.top) / r.height * LADO]; };
  const abajo = e => {
    if (dedo.current !== null) return;   // un solo dedo: la palma no pinta
    if (mirar) return;
    e.preventDefault(); dedo.current = e.pointerId;
    try { lienzo.current.setPointerCapture(e.pointerId); } catch {}
    trazos.current.push(nuevoTrazo(color, grosor, ...punto(e))); redibujar(); alCambiar?.();
  };
  const mover = e => { if (dedo.current !== e.pointerId) return; const t = trazos.current[trazos.current.length - 1]; if (!t || !seguirTrazo(t, ...punto(e))) return;
    // online: un trazo larguísimo se parte en dos para que quepa en la base de datos
    if (alCambiar && t.p.length >= 600) trazos.current.push({ c: t.c, g: t.g, p: t.p.slice(-2) });
    redibujar(); alCambiar?.();
  };
  const arriba = e => { if (dedo.current === e.pointerId) dedo.current = null; };
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  return <div ref={caja} className="relative flex-1 min-h-0 w-full">
    <canvas ref={lienzo} width={lado * dpr} height={lado * dpr} style={{ width: lado, height: lado, touchAction: 'none' }} aria-label="Lienzo para dibujar" role="img"
      onPointerDown={abajo} onPointerMove={mover} onPointerUp={arriba} onPointerCancel={arriba} onContextMenu={e => e.preventDefault()}
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white border-[3px] border-[#111] cursor-crosshair select-none" />
  </div>;
}

/* Pantalla de dibujo, a pantalla completa: la palabra solo se ve mientras se mantiene el botón */
function Pizarra({ palabra, dibuja, left, onOk, onPasar, onSalir }) {
  const trazos = useRef([]);
  const [color, setColor] = useState(0), [grosor, setGrosor] = useState(1), [ver, setVer] = useState(false), [, otra] = useState(0);
  const cambiar = f => { f(); otra(x => x + 1); };
  useEffect(() => { const antes = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = antes; }; }, []);
  const tool = 'h-11 min-w-11 grid place-items-center rounded-xl border-2 border-stone-300 dark:border-white/20';
  return createPortal(<div className="fixed inset-0 z-[55] flex flex-col gap-2 px-3 pt-[calc(.5rem+env(safe-area-inset-top))] pb-[calc(.5rem+env(safe-area-inset-bottom))] bg-[#FFF3D6] dark:bg-[#0B0D14] text-stone-900 dark:text-slate-100 select-none" role="dialog" aria-label="Pizarra" data-playing>
    <div className="w-full max-w-xl mx-auto flex items-center gap-2">
      <button type="button" onClick={onSalir} aria-label="Salir" className={tool}><X className="w-5 h-5" /></button>
      <div className={`h-11 px-3 rounded-xl flex items-center gap-1.5 font-display font-extrabold text-xl tabular-nums ${left <= 10 ? 'bg-rose-600 text-white' : 'bg-black/5 dark:bg-white/10'}`} role="timer"><Timer className="w-4 h-4" />{left}</div>
      <button type="button" onPointerDown={() => setVer(true)} onPointerUp={() => setVer(false)} onPointerLeave={() => setVer(false)} onPointerCancel={() => setVer(false)} onContextMenu={e => e.preventDefault()}
        onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') setVer(true); }} onKeyUp={() => setVer(false)} onBlur={() => setVer(false)} style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
        className={`${tool} flex-1 min-w-0 px-2 !flex items-center justify-center gap-2 font-bold`}>{ver ? <span className="truncate text-lg">{palabra}</span> : <><Eye className="w-5 h-5 shrink-0" /><span className="truncate text-sm">Mantén para ver</span></>}</button>
    </div>
    <div className="text-center text-sm font-semibold">Dibuja {dibuja.name}. ¡Los demás, a adivinar!</div>
    <Lienzo trazos={trazos} color={color} grosor={grosor} />
    <div className="w-full max-w-xl mx-auto grid grid-cols-9 gap-1" role="group" aria-label="Colores">
      {COLORES.map(([hex, nom], i) => <button key={nom} type="button" onClick={() => setColor(i)} aria-label={nom === 'goma' ? 'Goma de borrar' : `Color ${nom}`} aria-pressed={color === i}
        className={`aspect-square w-full max-h-11 rounded-full border-[3px] grid place-items-center text-[11px] font-black text-[#111] ${color === i ? 'border-[#111] dark:border-white ring-4 ring-violet-500' : 'border-[#111]/30 dark:border-white/30'}`} style={{ background: hex }}>{nom === 'goma' ? '⌫' : ''}</button>)}
    </div>
    <div className="w-full max-w-xl mx-auto flex items-center gap-1.5">
      {GROSORES.map(([px, nom], i) => <button key={nom} type="button" onClick={() => setGrosor(i)} aria-label={`Trazo ${nom}`} aria-pressed={grosor === i} className={`${tool} flex-1 ${grosor === i ? '!border-violet-600 bg-violet-500/15' : ''}`}><span className="rounded-full bg-current" style={{ width: 6 + i * 8, height: 6 + i * 8 }} /></button>)}
      <button type="button" onClick={() => cambiar(() => trazos.current.pop())} aria-label="Deshacer" className={`${tool} flex-1`}><Undo2 className="w-5 h-5" /></button>
      <button type="button" onClick={() => cambiar(() => trazos.current.length && trazos.current.push({ c: -1 }))} aria-label="Borrar todo" className={`${tool} flex-1`}><Trash2 className="w-5 h-5" /></button>
    </div>
    <div className="w-full max-w-xl mx-auto flex gap-2">
      <button type="button" onClick={onPasar} className={`${BTN_SOFT} h-14`}><SkipForward className="w-5 h-5" />Pasar</button>
      <button type="button" onClick={onOk} className="flex-1 h-14 rounded-2xl bg-emerald-700 text-white font-extrabold text-lg flex items-center justify-center gap-2 active:scale-95 transition"><Check className="w-6 h-6" />¡Acertada!</button>
    </div>
  </div>, document.body);
}

export default function DibujaGame({ st, set, onExit }) {
  const [team, setTeam] = useState(() => (st.lastTeam || []).filter(id => st.players.some(p => p.id === id)));
  const [cfg, setCfg] = useState({ vueltas: 2, tiempo: 60, cat: 'Mixto', nivel: 'Mezcla' });
  const [g, setG] = useState(null);       // partida: { team, cfg, turn, scores, log }
  const [fase, setFase] = useState('pasa'); // pasa · elige · dibuja · quien · visto
  const [ops, setOps] = useState([]), [sel, setSel] = useState(null), [left, setLeft] = useState(0), [res, setRes] = useState(null);
  const fin = useRef(0);

  const players = g ? g.team.map(id => st.players.find(p => p.id === id) || { id, name: 'Jugador', color: '#64748b' }) : [];
  const total = g ? g.team.length * g.cfg.vueltas : 0;
  const over = !!g && g.turn >= total;
  const dibuja = g && !over ? players[g.turn % players.length] : null;
  usePartida('g26', over ? false : g && g.turn > 0 ? g : null);

  useEffect(() => {
    if (fase !== 'dibuja') return;
    const tic = () => {
      const s = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000));
      setLeft(v => { if (s !== v && s > 0 && s <= 5) sfx('tick', st.sound); return s; });
      if (s <= 0) { sfx('bad', st.sound); buzz(200); setRes({ tiempo: true }); setFase('visto'); }
    };
    const t = setInterval(tic, 200); return () => clearInterval(t);
  }, [fase]);
  useEffect(() => { window.scrollTo(0, 0); }, [fase, g?.turn]);

  const empezar = () => {
    set(s => ({ ...s, lastTeam: team }));
    setG({ team, cfg, turn: 0, scores: {}, log: [] }); setFase('pasa');
  };
  const verPalabras = () => { setOps(opciones(g.cfg.cat, g.cfg.nivel, st.seen?.g26)); setFase('elige'); };
  const elegir = o => {
    set(s => ({ ...s, seen: { ...s.seen, g26: [...(s.seen?.g26 || []).filter(w => w !== o.w), o.w].slice(-600) } }));
    setSel(o); setRes(null); setLeft(g.cfg.tiempo); fin.current = Date.now() + g.cfg.tiempo * 1000; setFase('dibuja');
  };
  const acierta = p => {
    const pts = puntos(sel.n, left, g.cfg.tiempo);
    setRes({ quien: p, ...pts }); sfx('ok', st.sound); setFase('visto');
  };
  const siguiente = () => {
    const scores = { ...g.scores };
    if (res.quien) { scores[res.quien.id] = (scores[res.quien.id] || 0) + res.acierta; scores[dibuja.id] = (scores[dibuja.id] || 0) + res.dibuja; }
    const nueva = { ...g, scores, turn: g.turn + 1 };
    setG(nueva); setFase('pasa');
    if (nueva.turn >= total) apuntar(scores);
  };
  // fin de partida: historial, estadísticas y racha, como en el resto de juegos con amigos
  const apuntar = scores => {
    sfx('end', st.sound);
    const t = new Date().toLocaleDateString('sv-SE'), y = new Date(Date.now() - 864e5).toLocaleDateString('sv-SE');
    set(s => {
      const last = s.streak?.last; let n = s.streak?.n || 0; if (last !== t) n = last === y ? n + 1 : 1;
      const base = addMatch(recordEnd(s, 'g26', {}), { t: Date.now(), g: 'g26', m: 'local', p: players.map(p => ({ n: p.name, s: scores[p.id] || 0, ...(p.id === s.soloId ? { me: true } : {}) })) });
      return { ...base, streak: { last: t, n, best: Math.max(n, s.streak?.best || 0) } };
    });
  };

  if (!g) return <Frame gid="g26" onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">Uno dibuja en el móvil y los demás gritan lo que creen que es. Quien acierta se lleva los puntos, y quien dibuja, la mitad.</p>
    <Seguir gid="g26" onResume={p => { setTeam(p.team); setCfg(p.cfg); setG(p); setFase('pasa'); }} />
    <div className={`${CARD} space-y-4`}>
      <WhoPlays st={st} set={set} mode="grupo" setMode={() => {}} team={team} setTeam={setTeam} groupOnly />
      <Chips label="Vueltas" value={cfg.vueltas} options={[[1, '1'], [2, '2'], [3, '3']]} onChange={v => setCfg(c => ({ ...c, vueltas: v }))} />
      <Chips label="Tiempo" value={cfg.tiempo} options={[[45, '45 s'], [60, '60 s'], [90, '90 s'], [120, '2 min']]} onChange={v => setCfg(c => ({ ...c, tiempo: v }))} />
      <Chips label="Categoría" value={cfg.cat} options={['Mixto', ...CATEGORIAS].map(c => [c, c])} onChange={v => setCfg(c => ({ ...c, cat: v }))} />
      <Chips label="Dificultad" value={cfg.nivel} options={['Mezcla', ...NIVELES].map(c => [c, c])} onChange={v => setCfg(c => ({ ...c, nivel: v }))} />
      <button type="button" onClick={empezar} disabled={team.length < 2} className={`${BTN_MAIN} h-14 w-full text-lg`}>{team.length < 2 ? 'Elige al menos dos jugadores' : '¡A jugar!'}</button>
    </div>
  </Frame>;

  const orden = [...players].sort((a, b) => (g.scores[b.id] || 0) - (g.scores[a.id] || 0));
  const marcador = <ul className={`${CARD} space-y-2`} aria-label="Marcador">{orden.map(p => <li key={p.id} className="flex items-center gap-3">
    <Avatar p={p} size={34} /><span className="font-bold truncate flex-1">{p.name}</span><span className="font-display font-extrabold text-xl tabular-nums">{g.scores[p.id] || 0}</span></li>)}</ul>;

  if (over) {
    const max = g.scores[orden[0].id] || 0, ganan = orden.filter(p => (g.scores[p.id] || 0) === max);
    return <Frame gid="g26" onExit={onExit}>
      <EndCard title="¡Partida terminada!" big={String(max)} burst={1} onAgain={empezar} onExit={() => setG(null)}
        lines={[!max ? 'Nadie ha puntuado esta vez' : ganan.length > 1 ? `¡Empate entre ${ganan.map(p => p.name).join(' y ')}!` : `¡Gana ${ganan[0].name}!`]} />
      {marcador}
    </Frame>;
  }

  return <Frame gid="g26" onExit={onExit} right={<span className="text-sm font-bold">Turno {g.turn + 1} de {total}</span>}>
    {fase === 'pasa' && <>
      <div className={`${CARD} text-center space-y-4`}>
        <div className="flex justify-center"><Avatar p={dibuja} size={88} /></div>
        <p className="font-display text-2xl font-extrabold">Pasa el móvil a {dibuja.name}</p>
        <p className="text-stone-600 dark:text-slate-400">Que nadie más mire la pantalla: ahora salen las palabras.</p>
        <button type="button" onClick={verPalabras} className={`${BTN_MAIN} h-14 w-full text-lg`}>Soy {dibuja.name}, ver palabras</button>
      </div>
      {g.turn > 0 && marcador}
    </>}
    {fase === 'elige' && <div className={`${CARD} space-y-3`}>
      <p className="font-bold text-center">{dibuja.name}, elige qué dibujar. El tiempo empieza al tocar.</p>
      {ops.map(o => <button key={o.w} type="button" data-palabra onClick={() => elegir(o)} className="w-full min-h-16 px-4 py-2 rounded-2xl border-2 border-stone-300 dark:border-white/20 text-left flex items-center gap-3 active:scale-[.98] transition">
        <span className="flex-1 min-w-0"><span className="block font-display text-xl font-extrabold">{o.w}</span><span className="block text-xs text-stone-600 dark:text-slate-400">{o.c} · {NIVELES[o.n]}</span></span>
        <span className="font-bold text-sm shrink-0">{PUNTOS[o.n]} pts</span></button>)}
    </div>}
    {fase === 'dibuja' && <Pizarra palabra={sel.w} dibuja={dibuja} left={left} onSalir={onExit}
      onOk={() => setFase('quien')} onPasar={() => { setRes({ paso: true }); setFase('visto'); }} />}
    {fase === 'quien' && <div className={`${CARD} space-y-3`}>
      <p className="font-display text-2xl font-extrabold text-center">¿Quién ha acertado?</p>
      {players.filter(p => p.id !== dibuja.id).map(p => <button key={p.id} type="button" data-acierta onClick={() => acierta(p)} className="w-full h-14 px-3 rounded-2xl border-2 border-stone-300 dark:border-white/20 flex items-center gap-3 font-bold active:scale-[.98] transition"><Avatar p={p} size={34} />{p.name}</button>)}
      <button type="button" onClick={() => { setRes({ paso: true }); setFase('visto'); }} className={`${BTN_SOFT} w-full`}>Al final nadie</button>
    </div>}
    {fase === 'visto' && <div className={`${CARD} text-center space-y-3`} role="status">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-slate-400">{res.quien ? `¡Lo ha acertado ${res.quien.name}!` : res.tiempo ? 'Se acabó el tiempo' : 'Sin acierto'}</p>
      <p className="font-display text-4xl font-extrabold break-words">{sel.w}</p>
      <p>{res.quien ? `${res.quien.name} +${res.acierta} · ${dibuja.name} +${res.dibuja}` : 'Nadie suma en este turno.'}</p>
      <button type="button" onClick={siguiente} className={`${BTN_MAIN} h-14 w-full text-lg`}>{g.turn + 1 >= total ? 'Ver resultado' : 'Siguiente'}</button>
    </div>}
  </Frame>;
}
