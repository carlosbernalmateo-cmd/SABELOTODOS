import React, { useEffect, useRef, useState } from 'react';
import { Check, SkipForward, Ban, Pause, Play, Timer } from 'lucide-react';
import { sfx, buzz } from './core.js';
import { Burst } from './ui.jsx';
import { Frame, Chips, Seguir, BTN, BTN_MAIN, BTN_SOFT, CARD, useRecord } from './arcade.jsx';
import { usePartida, borrarPartida } from './partida.js';
import { ShareButton } from './share.jsx';
import { TABU, TABU_CATS } from './data_tabu.js';
import * as J from './tabu.js';

const POR_W = new Map(TABU.map(c => [c.w, c]));
const NOMBRES = ['Equipo 1', 'Equipo 2', 'Equipo 3', 'Equipo 4'];
const RES = { bien: ['Acierto', 'bg-emerald-700 text-white'], paso: ['Pasada', 'bg-stone-300 text-stone-900'], falta: ['Falta', 'bg-rose-700 text-white'] };
const SIG = { bien: 'paso', paso: 'falta', falta: 'bien' };

export default function TabuGame({ st, set, onExit }) {
  const [rec, upd] = useRecord(st, set, 'tabu');
  const [n, setN] = useState(rec.n || 2);
  const [nombres, setNombres] = useState(() => NOMBRES.map((x, i) => rec.nombres?.[i] || x));
  const [seg, setSeg] = useState(rec.seg || 60);
  const [turnos, setTurnos] = useState(rec.turnos || 3);
  const [cat, setCat] = useState(rec.cat || 'Mixto');
  const [p, setP] = useState(null);
  const [quedan, setQuedan] = useState(0);
  const [pausa, setPausa] = useState(false);
  const fin = useRef(0); const libre = useRef(0);

  // a medias se guarda solo entre turnos: si se recarga en pleno turno, se repite ese turno
  usePartida('g25', !p ? null : p.fase === 'fin' ? false : p.fase === 'juego' ? { ...p, fase: 'pasa', jugadas: [] } : p);

  const corriendo = p?.fase === 'juego' && !pausa;
  useEffect(() => {
    if (!corriendo) return;
    fin.current = Date.now() + quedan * 1000;
    let ultimo = Math.ceil(quedan);
    const id = setInterval(() => {
      const q = Math.max(0, (fin.current - Date.now()) / 1000);
      setQuedan(q);
      const s = Math.ceil(q);
      if (s !== ultimo) { ultimo = s; if (s <= 5 && s > 0) sfx('tick', st.sound); }
      if (q <= 0) { clearInterval(id); sfx('end', st.sound); buzz([80, 60, 80]); setP(x => J.acabarTurno(x)); }
    }, 100);
    return () => clearInterval(id);
  }, [corriendo]);
  useEffect(() => {
    const f = () => { if (document.hidden) setPausa(true); };
    document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f);
  }, []);

  // cada carta que sale en pantalla queda como vista
  const actual = p?.fase === 'juego' ? J.carta(p) : null;
  useEffect(() => { if (actual) upd(r => ({ vistas: J.recordar(r.vistas || [], actual) })); }, [actual]);

  const jugar = () => {
    const equipos = nombres.slice(0, n).map((x, i) => x.trim() || NOMBRES[i]);
    const cartas = cat === 'Mixto' ? TABU : TABU.filter(c => c.cat === cat);
    borrarPartida('g25');
    upd(() => ({ n, nombres, seg, turnos, cat }));
    setP(J.nuevaPartida({ equipos, segundos: seg, turnos, mazo: J.mazo(cartas, rec.vistas) }));
  };
  const empezar = () => { setQuedan(p.segundos); setPausa(false); setP(J.empezarTurno(p)); };
  const marcar = r => {
    const ahora = Date.now(); if (ahora - libre.current < 350) return; libre.current = ahora;   // evita el doble toque
    sfx(r === 'bien' ? 'ok' : r === 'falta' ? 'bad' : 'tick', st.sound); buzz(r === 'falta' ? 80 : 20);
    setP(x => J.marcar(x, r));
  };

  if (!p) return <Frame gid="g25" onExit={onExit}>
    <Seguir gid="g25" onResume={x => setP(x)} />
    <div className={`${CARD} space-y-4`}>
      <p className="text-stone-700 dark:text-slate-300">Por equipos y con un solo móvil. Quien tiene el móvil hace que su equipo adivine la palabra <b>sin decir ninguna de las cinco prohibidas</b>.</p>
      <ul className="text-sm text-stone-600 dark:text-slate-400 list-disc pl-5 space-y-1">
        <li>Acierto: +1. Pasar: 0. Decir una prohibida (o la propia palabra): −1.</li>
        <li>Tampoco valen partes de la palabra, gestos ni traducciones.</li>
        <li>Alguien del equipo contrario mira la pantalla y vigila.</li>
      </ul>
      <Chips label="Equipos" value={n} onChange={setN} options={[[2, '2'], [3, '3'], [4, '4']]} />
      <div className="grid grid-cols-2 gap-2">
        {nombres.slice(0, n).map((x, i) => <input key={i} value={x} maxLength={18} aria-label={`Nombre del equipo ${i + 1}`} onChange={e => setNombres(a => a.map((v, k) => (k === i ? e.target.value : v)))}
          className="min-w-0 h-11 px-3 rounded-xl bg-white dark:bg-white/5 border border-stone-300 dark:border-white/15 text-base font-semibold" />)}
      </div>
      <Chips label="Tiempo" value={seg} onChange={setSeg} options={[[30, '30 s'], [60, '60 s'], [90, '90 s'], [120, '2 min']]} />
      <Chips label="Turnos por equipo" value={turnos} onChange={setTurnos} options={[[1, '1'], [3, '3'], [5, '5']]} />
      <Chips label="Categoría" value={cat} onChange={setCat} options={['Mixto', ...TABU_CATS].map(c => [c, c])} />
      <button type="button" onClick={jugar} className={`${BTN_MAIN} w-full h-14 text-lg`}>Jugar</button>
    </div>
  </Frame>;

  const e = J.equipoDe(p);
  const marcador = <div className="flex gap-2 flex-wrap justify-center">
    {p.equipos.map((x, i) => <div key={i} className={`rounded-2xl px-3 py-2 text-center min-w-[5.5rem] ${p.fase !== 'fin' && i === e ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900' : 'bg-stone-100 dark:bg-white/5'}`}>
      <div className="text-xs font-bold truncate max-w-[8rem]">{x}</div><div className="font-display text-2xl font-extrabold tabular-nums">{p.puntos[i]}</div></div>)}
  </div>;
  const ronda = <span className="text-sm font-bold">Ronda {Math.min(J.rondaDe(p), p.turnos)}/{p.turnos}</span>;

  if (p.fase === 'pasa') return <Frame gid="g25" onExit={onExit} right={ronda}>
    {marcador}
    <div className={`${CARD} text-center space-y-4`}>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-slate-400">Pasad el móvil</p>
      <p className="font-display text-3xl font-extrabold break-words">Turno de {p.equipos[e]}</p>
      <p>Que lo coja quien vaya a dar las pistas. El resto del equipo no puede mirar.</p>
      <button type="button" onClick={empezar} className={`${BTN_MAIN} w-full h-14 text-lg`}><Play className="w-5 h-5" />Empezar turno</button>
    </div>
  </Frame>;

  if (p.fase === 'juego') {
    const c = POR_W.get(J.carta(p));
    const s = Math.ceil(quedan);
    return <Frame gid="g25" onExit={onExit} right={<span className={`h-11 px-3 rounded-xl flex items-center gap-1.5 font-display text-2xl font-extrabold tabular-nums ${s <= 10 ? 'bg-rose-700 text-white' : 'bg-stone-100 dark:bg-white/10'}`}><Timer className="w-5 h-5" />{s}</span>}>
      <div className="h-2 rounded-full bg-stone-200 dark:bg-white/10 overflow-hidden"><div className="h-full bg-emerald-600" style={{ width: `${(quedan / p.segundos) * 100}%` }} /></div>
      {pausa ? <div className={`${CARD} text-center space-y-4`}>
        <p className="font-display text-2xl font-extrabold">En pausa</p>
        <button type="button" onClick={() => setPausa(false)} className={`${BTN_MAIN} w-full h-14 text-lg`}><Play className="w-5 h-5" />Seguir</button>
      </div> : <>
        <div className={`${CARD} text-center !p-0 overflow-clip`}>
          <p className="bg-stone-900 text-white dark:bg-white dark:text-stone-900 font-display text-3xl sm:text-4xl font-extrabold px-3 py-4 break-words" data-palabra>{c.w}</p>
          <p className="pt-3 text-xs font-bold uppercase tracking-[0.16em] text-rose-700 dark:text-rose-400">No puedes decir</p>
          <ul className="pb-3">{c.no.map(x => <li key={x} className="py-1 text-xl font-bold">{x}</li>)}</ul>
        </div>
        <button type="button" onClick={() => marcar('bien')} className={`${BTN} w-full h-16 text-xl bg-emerald-700 text-white`}><Check className="w-6 h-6" />¡Acierto!</button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => marcar('falta')} className={`${BTN} h-14 bg-rose-700 text-white`}><Ban className="w-5 h-5" />Prohibida</button>
          <button type="button" onClick={() => marcar('paso')} className={`${BTN_SOFT} h-14`}><SkipForward className="w-5 h-5" />Pasar</button>
        </div>
        <button type="button" onClick={() => setPausa(true)} className={`${BTN_SOFT} w-full`}><Pause className="w-4 h-4" />Pausa</button>
      </>}
    </Frame>;
  }

  if (p.fase === 'resumen') {
    const t = J.puntosTurno(p.jugadas);
    return <Frame gid="g25" onExit={onExit} right={ronda}>
      <div className={`${CARD} space-y-3`} role="status">
        <p className="text-center font-display text-2xl font-extrabold">¡Tiempo! {p.equipos[e]}: {t > 0 ? '+' : ''}{t}</p>
        {p.jugadas.length ? <>
          <p className="text-sm text-center text-stone-600 dark:text-slate-400">Si alguno se ha marcado mal, tocadlo para cambiarlo.</p>
          <ul className="space-y-1.5">{p.jugadas.map((j, i) => <li key={i}><button type="button" onClick={() => setP(J.corregir(p, i, SIG[j.r]))} className="w-full min-h-11 px-3 rounded-xl bg-stone-100 dark:bg-white/5 flex items-center gap-2 text-left font-bold">
            <span className="min-w-0 truncate">{j.w}</span><span className={`ml-auto shrink-0 px-2 py-0.5 rounded-full text-xs ${RES[j.r][1]}`}>{RES[j.r][0]}</span></button></li>)}</ul>
        </> : <p className="text-center">Ninguna carta marcada.</p>}
        <button type="button" onClick={() => setP(J.confirmarTurno(p))} className={`${BTN_MAIN} w-full h-14 text-lg`}>Continuar</button>
      </div>
    </Frame>;
  }

  const tabla = J.clasificacion(p);
  const empate = tabla[0].s === tabla[1].s;
  const titulo = empate ? '¡Empate!' : `¡Gana ${tabla[0].n}!`;
  return <Frame gid="g25" onExit={onExit}>
    <div className={`${CARD} text-center relative overflow-clip space-y-4`} role="status">
      <Burst k={1} big />
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-slate-400">Fin de la partida</p>
      <p className="font-display text-3xl font-extrabold break-words">{titulo}</p>
      <ol className="space-y-1.5">{tabla.map((x, i) => <li key={i} className="flex gap-2 px-3 min-h-11 items-center rounded-xl bg-stone-100 dark:bg-white/5 font-bold"><span className="min-w-0 truncate">{x.n}</span><span className="ml-auto tabular-nums">{x.s}</span></li>)}</ol>
      <div className="flex gap-2 justify-center flex-wrap">
        <button type="button" onClick={jugar} className={`${BTN_MAIN} h-12 px-6`}>Otra partida</button>
        <ShareButton card={{ title: titulo, rows: tabla }} className={`${BTN_SOFT} h-12 px-5`} />
        <button type="button" onClick={onExit} className={`${BTN_SOFT} h-12 px-5`}>Menú</button>
      </div>
    </div>
  </Frame>;
}
