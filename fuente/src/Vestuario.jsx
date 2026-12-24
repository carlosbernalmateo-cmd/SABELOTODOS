import React, { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { DinoIcon, SLOTS, outfitOf, emoOf } from './DinoIcon.jsx';

/* Vestuario: se elige una prenda por apartado y cada casilla enseña cómo quedaría el dino */
export function Vestuario({ value, onChange }) {
  const [tab, setTab] = useState(1);
  const o = outfitOf(value) || [0, 0, 0, 0];
  const put = (i, n) => onChange(emoOf(o.map((v, k) => k === i ? n : v)));
  const rnd = () => onChange(emoOf(SLOTS.map(([, items]) => Math.floor(Math.random() * items.length))));
  return <div className="space-y-2">
    <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-stone-200/70 dark:bg-white/10" role="group" aria-label="Apartado del vestuario">{SLOTS.map(([t], i) =>
      <button type="button" key={t} aria-pressed={tab === i} onClick={() => setTab(i)} className={`min-h-11 min-w-0 rounded-xl font-bold text-xs sm:text-sm truncate ${tab === i ? 'bg-white dark:bg-white/15 shadow' : 'opacity-70'}`}>{t === 'Complemento' ? 'Extras' : t}</button>)}</div>
    <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">{SLOTS[tab][1].map(([label], n) =>
      <button type="button" key={label} onClick={() => put(tab, n)} aria-label={`${SLOTS[tab][0]}: ${label}`} aria-pressed={o[tab] === n} title={label} className={`min-w-0 flex flex-col items-center rounded-xl p-1 transition active:scale-95 ${o[tab] === n ? 'bg-emerald-500/20 ring-2 ring-emerald-500' : 'bg-stone-100 dark:bg-white/5'}`}>
        <DinoIcon id={emoOf(o.map((v, k) => k === tab ? n : v))} className="w-full aspect-square max-h-16" />
        <span className="w-full truncate text-center text-[10px] font-semibold opacity-80">{label}</span></button>)}</div>
    <button type="button" onClick={rnd} className="w-full min-h-11 rounded-2xl bg-stone-100 dark:bg-white/5 font-semibold text-sm flex items-center justify-center gap-2"><Shuffle className="w-4 h-4" />Vestir al azar</button>
  </div>;
}
