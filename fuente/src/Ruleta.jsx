/* La ruleta de quesitos: gira sola, se para en el tema que ya se ha sorteado y avisa. */
import React, { useEffect, useState } from 'react';
import { CATS_RULETA, QUESITO } from './competitivo.js';
import { sfx, buzz } from './core.js';

const punto = (g, r) => [100 + r * Math.sin(g * Math.PI / 180), 100 - r * Math.cos(g * Math.PI / 180)];
const cuna = (a, b, r = 96) => { const [x1, y1] = punto(a, r), [x2, y2] = punto(b, r); return `M100 100L${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}Z`; };
const PASO = 360 / CATS_RULETA.length;
export const GIRO_MS = 3200;

export function Ruleta({ cat, sonido, onFin }) {
  const quieto = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [g, setG] = useState(0);
  const [fin, setFin] = useState(false);
  const k = Math.max(0, CATS_RULETA.indexOf(cat));
  useEffect(() => {
    const a = setTimeout(() => setG(360 * 5 - (k * PASO + PASO / 2)), 60);
    const b = setTimeout(() => { setFin(true); sfx('great', sonido); buzz(40); onFin?.(); }, quieto ? 200 : GIRO_MS + 100);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  return <div className="text-center space-y-4" role="status">
    <div className="relative mx-auto w-[min(78vw,320px)]">
      <svg viewBox="0 0 200 200" className="w-full" aria-hidden="true">
        <g style={{ transform: `rotate(${g}deg)`, transformOrigin: '100px 100px', transition: quieto ? 'none' : `transform ${GIRO_MS}ms cubic-bezier(.15,.7,.1,1)` }}>
          {CATS_RULETA.map((c, i) => { const [x, y] = punto(i * PASO + PASO / 2, 62); return <g key={c}>
            <path d={cuna(i * PASO, (i + 1) * PASO)} fill={QUESITO[c]} stroke="#111" strokeWidth="3" strokeLinejoin="round" />
            <text x={x} y={y} transform={`rotate(${i * PASO + PASO / 2} ${x} ${y})`} textAnchor="middle" fontSize="11" fontWeight="800" fill="#111">{c === 'Arte y cultura' ? 'Arte' : c}</text></g>; })}
          <circle cx="100" cy="100" r="16" fill="#fff" stroke="#111" strokeWidth="3" />
        </g>
        <path d="M88 2H112L100 24Z" fill="#111" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
    <p className="min-h-[3rem] font-display text-2xl font-extrabold">{fin ? <>Quesito de <span className="inline-block px-3 py-0.5 rounded-xl text-[#111]" style={{ background: QUESITO[cat] }}>{cat}</span></> : 'Girando la ruleta…'}</p>
  </div>;
}

/* El tablero: 15 casillas con sus puntos. celdas = [{v, d, u: null | {ok}}] */
const TONO = { 'Fácil': 'bg-emerald-600', 'Media': 'bg-amber-500 !text-[#111]', 'Difícil': 'bg-rose-600' };
export function Tablero({ cat, celdas, puede, onElegir }) {
  return <div className="space-y-2">
    <p className="text-center font-display text-xl font-extrabold"><span className="inline-block px-3 py-0.5 rounded-xl text-[#111]" style={{ background: QUESITO[cat] }}>{cat}</span></p>
    <div className="grid grid-cols-3 gap-2">{celdas.map((c, i) => <button key={i} type="button" data-casilla disabled={!puede || !!c.u} onClick={() => onElegir(i)}
      aria-label={`${c.v} puntos, ${c.d}${c.u ? c.u.ok ? ', acertada' : ', fallada' : ''}`}
      className={`min-h-16 rounded-2xl font-display font-extrabold text-2xl text-white transition active:scale-95 ${c.u ? 'bg-stone-300 dark:bg-white/10 !text-stone-600 dark:!text-slate-400' : TONO[c.d] || 'bg-violet-600'} ${!puede && !c.u ? 'opacity-70' : ''}`}>
      {c.u ? (c.u.ok ? '✔' : '✘') : c.v}<span className="block text-[11px] font-bold leading-none">{c.u ? c.v : c.d}</span></button>)}</div>
    <p className="text-xs text-center opacity-70">Cuanto más difícil, más puntos. Fallar no resta.</p>
  </div>;
}
