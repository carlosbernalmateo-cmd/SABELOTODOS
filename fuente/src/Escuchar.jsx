import React, { useEffect, useRef, useState } from 'react';
import { Volume2, Pause, RotateCcw } from 'lucide-react';
import { trozos } from './trozos.js';

/* Lee la lección con la voz del propio móvil u ordenador (Web Speech API). Sin servidor ni coste.
   Va frase a frase: así la pausa funciona igual en todos y Chrome no corta las lecturas largas. */
export function Escuchar({ textos }) {
  const [on, setOn] = useState(false); const [i, setI] = useState(0); const [fallo, setFallo] = useState(false);
  const turno = useRef(0), lista = useRef(null);
  const synth = typeof window !== 'undefined' && window.speechSynthesis;
  useEffect(() => () => { turno.current++; synth && synth.cancel(); }, []);
  if (!synth || !window.SpeechSynthesisUtterance) return null;
  if (!lista.current) lista.current = trozos(textos);
  const todo = lista.current;
  const leer = (k, t) => {
    if (t !== turno.current) return;
    if (k >= todo.length) { setOn(false); setI(0); return; }
    setI(k);
    const u = new window.SpeechSynthesisUtterance(todo[k]);
    u.lang = 'es-ES';
    const es = synth.getVoices().filter(v => /^es/i.test(v.lang)); const v = es.find(x => /es[-_]ES/i.test(x.lang)) || es[0]; if (v) u.voice = v;
    u.onend = () => leer(k + 1, t);
    u.onerror = () => { if (t !== turno.current) return; turno.current++; setOn(false); setFallo(true); };
    synth.speak(u);
  };
  const play = desde => { const t = ++turno.current; synth.cancel(); setFallo(false); setOn(true); leer(desde, t); };
  const pausa = () => { turno.current++; synth.cancel(); setOn(false); };
  const btn = 'min-h-11 px-4 rounded-2xl border-[3px] border-[#111] text-[#111] font-bold inline-flex items-center gap-2 shadow-[3px_3px_0_#111]';
  return <div className="flex flex-wrap items-center gap-2">
    <button type="button" onClick={() => on ? pausa() : play(i)} className={`${btn} ${on ? 'bg-[#FF9ECB]' : 'bg-[#8FD3FF]'}`}>{on ? <Pause className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}{on ? 'Pausar' : i ? 'Seguir escuchando' : 'Escuchar la lección'}</button>
    {i > 0 && <button type="button" onClick={() => play(0)} className={`${btn} bg-white`}><RotateCcw className="w-4 h-4" />Desde el principio</button>}
    {(on || i > 0) && <span className="text-xs font-semibold">Frase {i + 1} de {todo.length}</span>}
    {fallo && <span className="text-sm font-semibold" role="status">Tu navegador no ha podido leer en voz alta. Comprueba que tiene una voz en español instalada.</span>}
  </div>;
}
