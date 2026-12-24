import React, { useState } from 'react';
import { Shuffle, Lock } from 'lucide-react';
import { DinoIcon, SLOTS, outfitOf, emoOf } from './DinoIcon.jsx';
import { tienePrenda, logroDe, PREMIOS } from './ropa.js';
import { ACHIEVEMENTS } from './profile.js';

export const prendaDe = id => { const [s, n] = (PREMIOS[id] || '').split(':').map(Number); return PREMIOS[id] ? SLOTS[s][1][n][0] : ''; };

/* Vestuario: se elige una prenda por apartado y cada casilla enseña cómo quedaría el dino */
export function Vestuario({ value, onChange, st }) {
  const [tab, setTab] = useState(1);
  const [pista, setPista] = useState(null);   // prenda cerrada que se ha tocado
  const premio = (s, n) => ACHIEVEMENTS.find(a => a.id === logroDe(s, n));
  const o = outfitOf(value) || [0, 0, 0, 0];
  const put = (i, n) => onChange(emoOf(o.map((v, k) => k === i ? n : v)));
  const rnd = () => onChange(emoOf(SLOTS.map(([, items], s) => { const mias = items.map((_, n) => n).filter(n => tienePrenda(st, s, n)); return mias[Math.floor(Math.random() * mias.length)]; })));
  const cerradas = SLOTS[tab][1].filter((_, n) => !tienePrenda(st, tab, n)).length;
  return <div className="space-y-2">
    <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-stone-200/70 dark:bg-white/10" role="group" aria-label="Apartado del vestuario">{SLOTS.map(([t], i) =>
      <button type="button" key={t} aria-pressed={tab === i} onClick={() => { setTab(i); setPista(null); }} className={`min-h-11 min-w-0 rounded-xl font-bold text-xs sm:text-sm truncate ${tab === i ? 'bg-white dark:bg-white/15 shadow' : 'opacity-70'}`}>{t === 'Complemento' ? 'Extras' : t}</button>)}</div>
    <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">{SLOTS[tab][1].map(([label], n) => {
      const puesta = o[tab] === n, mia = puesta || tienePrenda(st, tab, n);
      return <button type="button" key={label} onClick={() => { if (mia) { put(tab, n); setPista(null); } else setPista({ label, a: premio(tab, n) }); }} aria-label={`${SLOTS[tab][0]}: ${label}${mia ? '' : ' (por ganar)'}`} aria-pressed={puesta} data-cerrada={mia ? undefined : ''} title={mia ? label : `${label}: ${premio(tab, n).d}`} className={`relative min-w-0 flex flex-col items-center rounded-xl p-1 transition active:scale-95 ${puesta ? 'bg-emerald-500/20 ring-2 ring-emerald-500' : 'bg-stone-100 dark:bg-white/5'}`}>
        <DinoIcon id={emoOf(o.map((v, k) => k === tab ? n : v))} className={`w-full aspect-square max-h-16 ${mia ? '' : 'opacity-35 grayscale'}`} />
        {!mia && <Lock className="absolute top-1 right-1 w-4 h-4" aria-hidden="true" />}
        <span className="w-full truncate text-center text-[10px] font-semibold opacity-80">{label}</span></button>; })}</div>
    <p role="status" className="text-xs text-center text-stone-600 dark:text-slate-400">{pista ? <><b>{pista.label}</b>: se gana con el logro {pista.a.ico} «{pista.a.t}». {pista.a.d}</> : cerradas > 0 ? 'Las prendas con candado se ganan jugando: toca una para ver cómo.' : '¡Tienes todo este apartado!'}</p>
    <button type="button" onClick={rnd} className="w-full min-h-11 rounded-2xl bg-stone-100 dark:bg-white/5 font-semibold text-sm flex items-center justify-center gap-2"><Shuffle className="w-4 h-4" />Vestir al azar</button>
  </div>;
}
