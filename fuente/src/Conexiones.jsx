import React, { useEffect, useRef, useState } from 'react';
import { Shuffle, CalendarDays } from 'lucide-react';
import { TABLEROS } from './data_conexiones.js';
import { FALLOS, numDia, fechaDia, estado, probar, clave, desorden, mosaico, resumen } from './conexiones.js';
import { sfx, buzz, dinoReacciona } from './core.js';
import { dayKey } from './progress.js';
import { Frame, Stat, BTN_MAIN, BTN_SOFT, CARD } from './arcade.jsx';
import { useShake } from './juice.jsx';
import { useUI, Burst } from './ui.jsx';
import { ShareButton } from './share.jsx';
import { addSolo } from './profile.js';

const TONOS = ['bg-amber-300 text-stone-900', 'bg-emerald-400 text-stone-900', 'bg-sky-400 text-stone-900', 'bg-violet-400 text-stone-900'];
// las palabras largas, con letra más pequeña para que no se corten en el móvil
const letra = w => w.length > 12 ? 'text-[10px] sm:text-xs' : w.length > 9 ? 'text-[11px] sm:text-sm' : w.length > 7 ? 'text-xs sm:text-base' : 'text-sm sm:text-lg';
const fechaLarga = f => new Date(f + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });

export default function ConexionesGame({ st, set, onExit }) {
  const hoy = dayKey();
  const [fecha, setFecha] = useState(hoy);
  const n = Math.max(0, numDia(fecha));
  const grupos = TABLEROS[n % TABLEROS.length];
  const palabras = grupos.flatMap(g => g[1].split(','));
  const dias = st.arc?.g29?.d || {};
  const intentos = dias[fecha]?.g || [];
  const e = estado(intentos);
  const [sel, setSel] = useState([]);
  const [orden, setOrden] = useState(() => desorden(n));
  const [burst, setBurst] = useState(0);
  const [archivo, setArchivo] = useState(false);
  const [shake, doShake] = useShake();
  const { toast } = useUI();
  const arriba = useRef(null);
  useEffect(() => { setSel([]); setOrden(desorden(n)); setBurst(0); }, [n]);

  // al terminar se enseñan los grupos que faltaban
  const visibles = e.fin ? [...e.resueltos, ...[0, 1, 2, 3].filter(i => !e.resueltos.includes(i))] : e.resueltos;
  const quedan = orden.filter(i => !visibles.includes(i >> 2));
  const r = resumen(dias, hoy);

  const tocar = i => {
    if (e.fin) return;
    if (sel.includes(i)) setSel(sel.filter(x => x !== i));
    else if (sel.length < 4) { setSel([...sel, i]); sfx('tick', st.sound); }
  };
  const comprobar = () => {
    if (e.fin || sel.length !== 4) return;
    const res = probar(intentos, sel);
    if (res === 'repetido') { toast('Ese grupo ya lo probaste.'); doShake(); return; }
    const nuevos = [...intentos, clave(sel)], ne = estado(nuevos);
    set(s => {
      const d = { ...(s.arc?.g29?.d || {}), [fecha]: { g: nuevos, ...(ne.fin ? { h: hoy } : {}) } };
      const x = { ...s, arc: { ...(s.arc || {}), g29: { ...(s.arc?.g29 || {}), d } } };
      return ne.fin ? addSolo(x, 'g29', `${ne.gana ? `Resuelto con ${ne.fallos} ${ne.fallos === 1 ? 'fallo' : 'fallos'}` : `Sin intentos: ${ne.resueltos.length} de 4 grupos`} (nº ${n + 1})`) : x;
    });
    if (res === 'bien') { setSel([]); sfx('combo', st.sound, ne.resueltos.length + 1); buzz(30); dinoReacciona(true); }
    else { sfx('bad', st.sound); buzz([40, 40, 40]); doShake(); dinoReacciona(false); if (res === 'casi' && !ne.fin) toast('Te falta una.'); if (ne.fin) setSel([]); }
    if (ne.gana) { setBurst(b => b + 1); sfx('end', st.sound); }
  };

  const titulo = e.gana ? '¡Resuelto!' : 'Sin intentos';
  const detalle = e.gana ? `${e.fallos} ${e.fallos === 1 ? 'fallo' : 'fallos'}` : `${e.resueltos.length} de 4 grupos`;
  const anteriores = Array.from({ length: Math.min(numDia(hoy) + 1, TABLEROS.length) }, (_, i) => numDia(hoy) - i).filter(i => i >= 0);

  return <Frame gid="g29" onExit={onExit} right={<button type="button" aria-expanded={archivo} onClick={() => setArchivo(a => !a)} className={BTN_SOFT}><CalendarDays className="w-4 h-4" />Otros días</button>}>
    <p ref={arriba} className="text-sm text-stone-600 dark:text-slate-400">{fecha === hoy ? 'Tablero de hoy' : 'Tablero del ' + fechaLarga(fecha)} · nº {n + 1}. Junta las 16 palabras en 4 grupos que tengan algo en común.</p>

    {archivo && <div className={CARD}>
      <div className="flex gap-2 mb-3"><Stat label="Jugados" value={r.jugados} /><Stat label="Ganados" value={r.ganados} /><Stat label="Racha" value={r.racha} /></div>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-64 overflow-y-auto" role="group" aria-label="Tableros anteriores">
        {anteriores.map(i => { const f = fechaDia(i), x = estado(dias[f]?.g);
          return <button type="button" key={f} aria-pressed={f === fecha} onClick={() => { setFecha(f); setArchivo(false); }}
            className={`min-h-11 rounded-xl border text-sm font-bold ${f === fecha ? 'border-stone-900 dark:border-white ring-2 ring-violet-500' : 'border-stone-300 dark:border-white/15'} ${x.gana ? 'bg-emerald-400 text-stone-900' : x.fin ? 'bg-rose-300 text-stone-900' : ''}`}>
            {f === hoy ? 'Hoy' : `${+f.slice(8)}/${+f.slice(5, 7)}`}</button>; })}
      </div></div>}

    <div className={`relative space-y-2 ${shake ? 'animate-shake' : ''}`}>
      <Burst k={burst} big />
      {visibles.map(k => <div key={k} className={`rounded-2xl px-3 py-3 text-center animate-pop-sm ${TONOS[k]}`}>
        <div className="font-display font-extrabold text-base sm:text-lg">{grupos[k][0]}</div>
        <div className="text-sm font-semibold uppercase">{grupos[k][1].split(',').join(' · ')}</div>
      </div>)}
      {quedan.length > 0 && <div className="grid grid-cols-4 gap-1.5 sm:gap-2" role="group" aria-label="Palabras">
        {quedan.map(i => <button type="button" key={i} data-w={i} aria-pressed={sel.includes(i)} onClick={() => tocar(i)}
          className={`h-16 sm:h-20 px-0.5 rounded-xl border-2 font-extrabold uppercase leading-tight break-words hyphens-auto active:scale-95 transition ${letra(palabras[i])} ${sel.includes(i) ? 'bg-stone-900 text-white border-stone-900 dark:bg-white dark:text-stone-900 dark:border-white' : 'bg-white dark:bg-white/10 border-stone-300 dark:border-white/15'}`}>{palabras[i]}</button>)}
      </div>}
    </div>

    {!e.fin ? <>
      <div className="text-center text-sm font-bold" role="status">Fallos que te quedan: <span aria-hidden="true">{'●'.repeat(FALLOS - e.fallos)}{'○'.repeat(e.fallos)}</span> <span className="tabular-nums">{FALLOS - e.fallos}</span></div>
      <div className="flex gap-2 justify-center flex-wrap">
        <button type="button" onClick={() => setOrden(o => [...o].sort(() => Math.random() - 0.5))} className={BTN_SOFT}><Shuffle className="w-4 h-4" />Mezclar</button>
        <button type="button" onClick={() => setSel([])} disabled={!sel.length} className={BTN_SOFT}>Quitar</button>
        <button type="button" onClick={comprobar} disabled={sel.length !== 4} className={`${BTN_MAIN} px-6`}>Comprobar</button>
      </div>
    </> : <div className={`${CARD} text-center`} role="status">
      <div className="font-display text-3xl font-extrabold">{titulo}</div>
      <div className="mt-1 text-stone-700 dark:text-slate-300">{detalle}{r.racha > 1 ? ` · ${r.racha} días seguidos` : ''}</div>
      <pre className="mt-3 text-lg leading-tight font-sans" aria-label="Tus intentos">{mosaico(intentos)}</pre>
      {fecha === hoy && <p className="mt-2 text-sm text-stone-600 dark:text-slate-400">Mañana hay un tablero nuevo.</p>}
      <div className="mt-4 flex gap-2 justify-center flex-wrap">
        <ShareButton card={{ title: `Conexiones nº ${n + 1}`, big: titulo, lines: [detalle] }} text={`🧩 Sabelotodos · Conexiones nº ${n + 1}: ${e.gana ? detalle : detalle + ' 😅'}\n${mosaico(intentos)}`} className={`${BTN_SOFT} h-12 px-5`} />
        <button type="button" onClick={() => setArchivo(true)} className={`${BTN_MAIN} h-12 px-5`}><CalendarDays className="w-4 h-4" />Otro tablero</button>
      </div>
    </div>}
  </Frame>;
}
