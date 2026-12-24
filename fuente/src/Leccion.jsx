/* «Aprende esto»: al fallar una pregunta se ofrece la lección que la explica. La lección se abre ENCIMA
   de lo que haya (la partida no se desmonta), así que al cerrarla todo sigue donde estaba. */
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { leccionDe } from './lecciones_map.js';
import { Lesson } from './Aprender.jsx';

export const SinLeccion = createContext(false);      // true = ahora corre un reloj general (contrarreloj)
const ABRIR = 'sbl:leccion', CERRAR = 'sbl:leccion-cerrar';
const hayLecciones = () => location.protocol !== 'file:';          // la copia descargada no las lleva
export const cerrarLeccion = () => window.dispatchEvent(new Event(CERRAR));

export function LeccionBoton({ id, className = '' }) {
  const off = useContext(SinLeccion);
  const l = !off && hayLecciones() && leccionDe(id);
  if (!l) return null;
  return <button type="button" onClick={() => window.dispatchEvent(new CustomEvent(ABRIR, { detail: l.id }))}
    className={`w-full min-h-12 px-4 py-2 rounded-2xl bg-[#FFD23F] text-[#111] border-2 border-[#111] font-bold flex items-center justify-center gap-2 text-left active:scale-[.98] transition ${className}`}>
    <GraduationCap className="w-5 h-5 shrink-0" /><span>Aprende esto: {l.title}</span></button>;
}

/* Lista al terminar: las lecciones de lo que has fallado (sin repetir, 3 como mucho) */
export function LeccionFallos({ ids }) {
  const una = new Map();
  for (const q of ids) { const l = leccionDe(q); if (l && !una.has(l.id)) una.set(l.id, q); }
  if (!una.size || !hayLecciones()) return null;
  return <section aria-label="Aprende lo que has fallado" className="mt-4 space-y-2">
    <h3 className="font-bold text-center">Aprende lo que has fallado</h3>
    {[...una.values()].slice(0, 3).map(q => <SinLeccion.Provider key={q} value={false}><LeccionBoton id={q} /></SinLeccion.Provider>)}</section>;
}

export function LeccionHost({ st, set }) {
  const [id, setId] = useState(null); const box = useRef(null);
  useEffect(() => {
    const abrir = e => { try { history.pushState({ sbl: 1, lec: 1 }, ''); } catch (err) { } setId(e.detail); };
    const cerrar = () => { if (history.state?.lec) history.back(); setId(null); };
    const atras = () => { if (!history.state?.lec) setId(null); };
    window.addEventListener(ABRIR, abrir); window.addEventListener(CERRAR, cerrar); window.addEventListener('popstate', atras);
    return () => { window.removeEventListener(ABRIR, abrir); window.removeEventListener(CERRAR, cerrar); window.removeEventListener('popstate', atras); };
  }, []);
  useEffect(() => {
    if (!id) return;
    const antes = document.body.style.overflow; document.body.style.overflow = 'hidden'; box.current?.focus();
    // los atajos del juego de debajo (teclas 1-4, Intro) no deben actuar mientras se lee
    const tecla = e => { e.stopPropagation(); if (e.key === 'Escape') cerrarLeccion(); };
    window.addEventListener('keydown', tecla, true);
    return () => { document.body.style.overflow = antes; window.removeEventListener('keydown', tecla, true); };
  }, [id]);
  if (!id) return null;
  return <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Lección" className="fixed inset-0 z-[90] overflow-y-auto overscroll-contain bg-[#FFF3D6] dark:bg-[#0B0D14] px-4 pt-4 pb-16 outline-none">
    <div className="max-w-6xl mx-auto"><Lesson key={id} id={id} st={st} set={set} back={cerrarLeccion} top={() => box.current?.scrollTo({ top: 0 })} /></div>
  </div>;
}
