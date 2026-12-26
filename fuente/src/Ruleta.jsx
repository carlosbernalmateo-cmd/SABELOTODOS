/* La ruleta de quesitos: no se mueve hasta que se pulsa; entonces llega el tema sorteado (cat), gira hasta él y avisa. */
import React, { useEffect, useState } from 'react';
import { CATS_RULETA, QUESITO } from './competitivo.js';
import { sfx, buzz } from './core.js';
import { DinoTema } from './DinoTemas.jsx';

const punto = (g, r) => [100 + r * Math.sin(g * Math.PI / 180), 100 - r * Math.cos(g * Math.PI / 180)];
const cuna = (a, b, r = 96) => { const [x1, y1] = punto(a, r), [x2, y2] = punto(b, r); return `M100 100L${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}Z`; };
const PASO = 360 / CATS_RULETA.length;
export const GIRO_MS = 3200;

export function Ruleta({ cat, sonido, onFin, onGirar, quien }) {
  const quieto = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [g, setG] = useState(0);
  const [fin, setFin] = useState(false);
  const [pulsada, setPulsada] = useState(false);
  const k = Math.max(0, CATS_RULETA.indexOf(cat));
  useEffect(() => {
    if (!cat) return;
    const a = setTimeout(() => setG(360 * 5 - (k * PASO + PASO / 2)), 60);
    const b = setTimeout(() => { setFin(true); sfx('great', sonido); buzz(40); onFin?.(); }, quieto ? 200 : GIRO_MS + 100);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [cat]);
  return <div className="text-center space-y-4" role="status">
    <div className="relative mx-auto w-[min(78vw,320px)] aspect-square">
      <div className="absolute inset-0" style={{ transform: `rotate(${g}deg)`, transition: quieto ? 'none' : `transform ${GIRO_MS}ms cubic-bezier(.15,.7,.1,1)` }}>
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          {CATS_RULETA.map((c, i) => <path key={c} d={cuna(i * PASO, (i + 1) * PASO)} fill={QUESITO[c]} stroke="#111" strokeWidth="3" strokeLinejoin="round" />)}
          <circle cx="100" cy="100" r="14" fill="#fff" stroke="#111" strokeWidth="3" />
        </svg>
        {CATS_RULETA.map((c, i) => { const a = i * PASO + PASO / 2, [x, y] = punto(a, 60); return <div key={c} className="absolute w-[30%]" style={{ left: x / 2 + '%', top: y / 2 + '%', transform: `translate(-50%, -50%) rotate(${a}deg)` }}><DinoTema name={c} /></div>; })}
      </div>
      <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full" aria-hidden="true"><path d="M88 2H112L100 24Z" fill="#111" stroke="#fff" strokeWidth="2" strokeLinejoin="round" /></svg>
    </div>
    <ul className="flex flex-wrap justify-center gap-1.5">{CATS_RULETA.map(c => <li key={c} className="px-2 py-0.5 rounded-lg text-[11px] font-extrabold text-[#111]" style={{ background: QUESITO[c] }}>{c}</li>)}</ul>
    <div className="min-h-[9rem] grid place-items-center">{fin ? <div>
      <DinoTema name={cat} className="w-24 mx-auto animate-pop" />
      <p className="font-display text-2xl font-extrabold">Quesito de <span className="inline-block px-3 py-0.5 rounded-xl text-[#111]" style={{ background: QUESITO[cat] }}>{cat}</span></p>
    </div> : cat ? <p className="font-display text-2xl font-extrabold">Girando la ruleta…</p>
      : onGirar ? <button type="button" disabled={pulsada} onClick={() => { setPulsada(true); sfx('tick', sonido); onGirar(); }} className="w-full h-16 px-8 rounded-2xl bg-violet-600 text-white font-display font-extrabold text-2xl shadow-lg disabled:opacity-50 active:scale-95 transition">¡Girar la ruleta!</button>
      : <p className="font-display text-xl font-extrabold">{quien} tiene que girar la ruleta</p>}</div>
  </div>;
}

/* El tablero: 15 casillas con sus puntos. celdas = [{v, d, u: null | {ok}}] */
const TONO = { 'Fácil': 'bg-emerald-600', 'Media': 'bg-amber-500 !text-[#111]', 'Difícil': 'bg-rose-600' };
export function Tablero({ cat, celdas, puede, onElegir }) {
  return <div className="space-y-2">
    <p className="flex items-center justify-center gap-2 font-display text-xl font-extrabold"><DinoTema name={cat} className="w-14 shrink-0" /><span className="inline-block px-3 py-0.5 rounded-xl text-[#111]" style={{ background: QUESITO[cat] }}>{cat}</span></p>
    <div className="grid grid-cols-3 gap-2">{celdas.map((c, i) => <button key={i} type="button" data-casilla disabled={!puede || !!c.u} onClick={() => onElegir(i)}
      aria-label={`${c.v} puntos, ${c.d}${c.u ? c.u.ok ? ', acertada' : ', fallada' : ''}`}
      className={`min-h-16 rounded-2xl font-display font-extrabold text-2xl text-white transition active:scale-95 ${c.u ? 'bg-stone-300 dark:bg-white/10 !text-stone-600 dark:!text-slate-400' : TONO[c.d] || 'bg-violet-600'} ${!puede && !c.u ? 'opacity-70' : ''}`}>
      {c.u ? (c.u.ok ? '✔' : '✘') : c.v}<span className="block text-[11px] font-bold leading-none">{c.u ? c.v : c.d}</span></button>)}</div>
    <p className="text-xs text-center opacity-70">Cuanto más difícil, más puntos. Fallar no resta.</p>
  </div>;
}
