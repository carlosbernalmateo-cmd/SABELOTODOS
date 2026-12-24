import React, { useEffect, useRef, useState } from 'react';
import { ShareButton } from './share.jsx';
import { ChevronLeft, RotateCcw, Trophy, Timer } from 'lucide-react';
import { GAMES } from './shared.jsx';
import { Burst } from './ui.jsx';
import { leerPartida, borrarPartida } from './partida.js';

/* Piezas comunes de los juegos de tablero y arcade */
export const CARD = 'rounded-[24px] border border-stone-200/80 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] backdrop-blur p-4 sm:p-6';
export const BTN = 'min-h-11 px-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 disabled:active:scale-100';
export const BTN_MAIN = `${BTN} bg-stone-900 text-white hover:bg-stone-700 dark:bg-white dark:text-stone-900 dark:hover:bg-stone-200 shadow-lg shadow-black/10`;
export const BTN_SOFT = `${BTN} border border-stone-300 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10`;

export const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const rnd = n => Math.floor(Math.random() * n);
export function shuffle(a) { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = rnd(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; }
export const pick = a => a[rnd(a.length)];

/* Récords guardados en el estado global: st.arc[clave] */
export function useRecord(st, set, key) {
  const rec = st.arc?.[key] || {};
  const update = f => set(s => { const prev = s.arc?.[key] || {}; return { ...s, arc: { ...(s.arc || {}), [key]: { ...prev, ...f(prev) } } }; });
  return [rec, update];
}

/* Cronómetro que se puede pausar; devuelve segundos enteros */
export function useClock(running) {
  const [s, setS] = useState(0);
  const base = useRef(0); const t0 = useRef(0);
  useEffect(() => {
    if (!running) return;
    t0.current = performance.now(); const b = base.current;
    const id = setInterval(() => { const v = b + (performance.now() - t0.current) / 1000; setS(Math.floor(v)); }, 250);
    return () => { clearInterval(id); base.current = b + (performance.now() - t0.current) / 1000; };
  }, [running]);
  const reset = (v = 0) => { base.current = v; setS(Math.floor(v)); };
  return [s, reset, () => base.current + (running ? (performance.now() - t0.current) / 1000 : 0)];
}

export function Frame({ gid, onExit, right, children, wide }) {
  const meta = GAMES.find(g => g.id === gid);
  return <div className={`arcade-frame mx-auto ${wide ? 'max-w-3xl' : 'max-w-xl'} space-y-4`}>
    <div className="flex items-center gap-2">
      <button type="button" onClick={onExit} className="h-11 px-3 -ml-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1 font-semibold"><ChevronLeft className="w-5 h-5" />Inicio</button>
      <div className="ml-auto flex items-center gap-2">{right}</div>
    </div>
    <div>
      <div className="arcade-sub text-xs font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-slate-400">{meta.sub}</div>
      <h1 className="arcade-title font-display text-3xl sm:text-5xl font-extrabold tracking-tight mt-1">{meta.title}</h1>
    </div>
    {children}
  </div>;
}

export function Stat({ icon: I, label, value, tone = '' }) {
  return <div className="arcade-stat flex-1 min-w-0 rounded-2xl bg-stone-100 dark:bg-white/5 px-3 py-2 text-center">
    <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-stone-600 dark:text-slate-400 flex items-center justify-center gap-1">{I && <I className="w-3.5 h-3.5" />}{label}</div>
    <div className={`font-display text-xl sm:text-2xl font-extrabold tabular-nums ${tone}`}>{value}</div>
  </div>;
}

export function Chips({ label, value, options, onChange }) {
  return <div className="flex items-center gap-2 flex-wrap">
    {label && <span className="text-xs font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-slate-400 mr-1">{label}</span>}
    {options.map(([v, t]) => <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
      className={`min-h-11 px-3.5 rounded-xl text-sm font-bold border transition ${value === v ? 'bg-stone-900 text-white border-stone-900 dark:bg-white dark:text-stone-900 dark:border-white' : 'border-stone-300 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10'}`}>{t}</button>)}
  </div>;
}

/* Partida a medias de un juego: botón para seguir donde se dejó */
export function Seguir({ gid, onResume }) {
  const [, again] = useState(0);
  const p = leerPartida(gid);
  if (!p) return null;
  return <div className="p-4 rounded-2xl border-2 border-violet-600 bg-violet-500/10 space-y-2">
    <p className="font-bold">Tienes una partida a medias.</p>
    <div className="flex gap-2"><button type="button" onClick={() => onResume(p)} className={`${BTN_MAIN} flex-1`}>Continuar</button>
      <button type="button" onClick={() => { borrarPartida(gid); again(x => x + 1); }} className={BTN_SOFT}>Descartar</button></div>
  </div>;
}

/* Rejillas con teclado: las flechas mueven el foco entre casillas [data-rc] */
export function flechas(e, r, c) {
  const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  if (!d) return false;
  e.preventDefault(); e.currentTarget.parentElement.querySelector(`[data-rc="${r + d[0]},${c + d[1]}"]`)?.focus();
  return true;
}

/* Tarjeta de final de partida */
export function EndCard({ win = true, title, big, lines = [], record, onAgain, onExit, burst, againLabel = 'Otra partida' }) {
  return <div className={`${CARD} text-center relative overflow-clip`} role="status">
    <Burst k={burst} big />
    <div className="text-xs font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-slate-400">{title}</div>
    {big && <div className="font-display font-extrabold text-6xl mt-2 tabular-nums">{big}</div>}
    {lines.map((l, i) => <div key={i} className="mt-1 text-stone-700 dark:text-slate-300">{l}</div>)}
    {record && <div className="mt-3 inline-flex items-center gap-2 px-3 h-9 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-sm font-bold"><Trophy className="w-4 h-4" />{record}</div>}
    <div className="mt-5 flex gap-2 justify-center flex-wrap">
      <button type="button" onClick={onAgain} className={`${BTN_MAIN} h-12 px-6`}><RotateCcw className="w-5 h-5" />{againLabel}</button>
      {win && title !== 'Solución' && <ShareButton card={{ title, big: big == null ? '' : String(big), lines: lines.filter(l => typeof l === 'string') }} className={`${BTN_SOFT} h-12 px-5`} />}
      {onExit && <button type="button" onClick={onExit} className={`${BTN_SOFT} h-12 px-5`}>Menú</button>}
    </div>
  </div>;
}

export { Timer, Trophy, RotateCcw };
