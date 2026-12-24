import React, { useState } from 'react';
import { EPOCAS, HITOS, ZONAS, anio, activas } from './linea.js';
import { PAPER, SERIF, Back, Kicker } from './Aprender.jsx';

const MIN = -3200, MAX = 2000, pos = a => 100 * (a - MIN) / (MAX - MIN);
const chip = on => `min-h-11 px-3 rounded-full border-2 border-[#111] text-sm font-bold ${on ? 'bg-[#111] text-white' : 'bg-white text-[#111]'}`;

export default function Linea({ back, open, zona, setZona, y, setY }) {
  const ahora = activas(y, zona), hitos = HITOS.filter(h => !zona || h.z === zona), epocas = EPOCAS.filter(e => !zona || e.z === zona);
  return <div className={`${PAPER} p-4 sm:p-7 space-y-5`}>
    <Back onClick={back}>Aprender</Back>
    <header className="border-b-4 border-double border-[#111] pb-3"><h1 className="text-3xl sm:text-5xl font-black" style={SERIF}>Línea del tiempo</h1>
      <p style={SERIF}>Mueve el año y mira qué pasaba a la vez en cada parte del mundo. Solo salen las historias que tienen lección.</p></header>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Zona del mundo">{[['', 'Todo'], ...Object.entries(ZONAS).map(([k, v]) => [k, v[0]])].map(([k, t]) =>
      <button type="button" key={k} aria-pressed={zona === k} onClick={() => setZona(k)} className={chip(zona === k)}>{t}</button>)}</div>
    <div className="rounded-2xl border-2 border-[#111] bg-[#FFF3D6] p-3 space-y-2">
      <p className="text-center text-3xl font-black" style={SERIF} aria-live="polite">Año {anio(y)}</p>
      <input type="range" min={MIN} max={MAX} step={1} value={y} onChange={e => setY(+e.target.value || 1)} aria-label="Año" aria-valuetext={anio(y)} className="w-full h-11 accent-[#111]" />
      <div className="flex flex-wrap justify-center gap-2">{[-2500, -450, 100, 800, 1500, 1914].map(v => <button type="button" key={v} onClick={() => setY(v)} className={chip(y === v)}>{anio(v)}</button>)}</div>
    </div>
    <section aria-label="A la vez" className="space-y-2"><Kicker>A la vez, en el año {anio(y)}</Kicker>
      {ahora.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">{ahora.map(e => <button type="button" key={e.id} onClick={() => open(e.id)} style={{ background: ZONAS[e.z][1] }} className="min-h-12 px-3 py-2 rounded-xl border-2 border-[#111] text-left">
        <span className="block font-black">{e.n}</span><span className="block text-xs font-semibold">{ZONAS[e.z][0]} · {e.siglos ? 'aprox. ' : ''}{anio(e.a)} a {anio(e.b)}</span></button>)}</div>
        : <p>Ninguna de las historias con lección ocupa ese año{zona ? ' en esa zona' : ''}. Mira los momentos de abajo.</p>}</section>
    <section aria-label="Las épocas" className="space-y-1.5"><Kicker>Cuánto duró cada una</Kicker>
      {epocas.map(e => <button type="button" key={e.id} data-epoca={e.id} onClick={() => open(e.id)} className="block w-full text-left min-h-11">
        <span className="block text-sm font-bold leading-tight">{e.n}</span>
        <span className="relative block h-3 rounded-full bg-[#111]/10">
          <span className="absolute top-0 h-3 rounded-full border-2 border-[#111]" style={{ left: `${pos(e.a)}%`, width: `${Math.max(1.5, pos(e.b) - pos(e.a))}%`, background: ZONAS[e.z][1] }} />
          <span aria-hidden="true" className="absolute -top-1 h-5 w-0.5 bg-[#E11D48]" style={{ left: `${pos(y)}%` }} /></span></button>)}</section>
    <section aria-label="Momentos en orden"><Kicker>Momentos en orden</Kicker>
      <ol className="mt-2 border-l-4 border-[#111] ml-2">{hitos.map(h => <li key={h.a + h.t} className="relative pl-4">
        <span aria-hidden="true" className="absolute -left-[10px] top-4 w-4 h-4 rounded-full border-2 border-[#111]" style={{ background: ZONAS[h.z][1] }} />
        <button type="button" onClick={() => open(h.id)} className="w-full min-h-11 py-1.5 text-left"><b className="mr-2">{anio(h.a)}</b><span style={SERIF}>{h.t}</span></button></li>)}</ol></section>
  </div>;
}
