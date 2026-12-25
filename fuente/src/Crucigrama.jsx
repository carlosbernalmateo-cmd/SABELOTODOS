import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Delete, Check, Eye, Timer } from 'lucide-react';
import { CRUCIGRAMAS } from './data_crucigrama.js';
import { PALABRAS } from './data_crucigrama_palabras.js';
import { casillas, vacia, palabras, poner, llena, resuelta, malas, reloj, resumen, numDia, fechaDia } from './crucigrama.js';
import { sfx, buzz, dinoReacciona } from './core.js';
import { dayKey } from './progress.js';
import { Frame, Stat, BTN_MAIN, BTN_SOFT, CARD } from './arcade.jsx';
import { useUI, Burst } from './ui.jsx';
import { ShareButton } from './share.jsx';
import { addSolo } from './profile.js';

const DEFS = Object.fromEntries(PALABRAS.trim().split('\n').map(l => l.split('|')));
const TECLAS = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'];
const fechaLarga = f => new Date(f + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
const sinTilde = k => k.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ');

export default function CrucigramaGame({ st, set, onExit }) {
  const hoy = dayKey();
  const [fecha, setFecha] = useState(hoy);
  const [archivo, setArchivo] = useState(false);
  const n = Math.max(0, numDia(fecha));
  const dias = st.arc?.g30?.d || {};
  const r = resumen(dias, hoy);
  const anteriores = Array.from({ length: Math.min(numDia(hoy) + 1, CRUCIGRAMAS.length) }, (_, i) => numDia(hoy) - i).filter(i => i >= 0);
  return <Frame gid="g30" onExit={onExit} right={<button type="button" aria-expanded={archivo} onClick={() => setArchivo(a => !a)} className={BTN_SOFT}><CalendarDays className="w-4 h-4" />Otros días</button>}>
    {archivo && <div className={CARD}>
      <div className="flex gap-2 mb-3"><Stat label="Resueltos" value={r.resueltos} /><Stat label="Racha" value={r.racha} /><Stat label="Mejor" value={r.mejor ? reloj(r.mejor) : '—'} /></div>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-64 overflow-y-auto" role="group" aria-label="Crucigramas anteriores">
        {anteriores.map(i => { const f = fechaDia(i), p = dias[f];
          return <button type="button" key={f} aria-pressed={f === fecha} onClick={() => { setFecha(f); setArchivo(false); }}
            className={`min-h-11 rounded-xl border text-sm font-bold ${f === fecha ? 'border-stone-900 dark:border-white ring-2 ring-violet-500' : 'border-stone-300 dark:border-white/15'} ${p?.h ? 'bg-emerald-400 text-stone-900' : p ? 'bg-amber-200 text-stone-900' : ''}`}>
            {f === hoy ? 'Hoy' : `${+f.slice(8)}/${+f.slice(5, 7)}`}</button>; })}
      </div></div>}
    <Tablero key={fecha} st={st} set={set} fecha={fecha} hoy={hoy} n={n} racha={r.racha} otro={() => setArchivo(true)} />
  </Frame>;
}

function Tablero({ st, set, fecha, hoy, n, racha, otro }) {
  const sol = useMemo(() => casillas(CRUCIGRAMAS[n % CRUCIGRAMAS.length]), [n]);
  const lista = useMemo(() => palabras(sol), [sol]);
  const guardada = st.arc?.g30?.d?.[fecha];
  const v = guardada?.v?.length === 25 && vacia(guardada.v) === vacia(sol) ? guardada.v : vacia(sol);
  const hecho = !!guardada?.h && resuelta(v, sol);
  const [seg, setSeg] = useState(guardada?.s || 0);
  const [sel, setSel] = useState({ i: lista[0].celdas[0], d: 0 });
  const [rojas, setRojas] = useState([]);
  const [burst, setBurst] = useState(0);
  const { toast } = useUI();
  const de = (i, d) => lista.find(p => p.d === d && p.celdas.includes(i));
  const actual = de(sel.i, sel.d) || de(sel.i, 1 - sel.d);
  const destapadas = guardada?.a || [];

  // el reloj solo corre con la pantalla a la vista
  useEffect(() => {
    if (hecho) return;
    const t = setInterval(() => { if (!document.hidden) setSeg(s => s + 1); }, 1000);
    return () => clearInterval(t);
  }, [hecho]);

  const guardar = (nv, extra = {}) => {
    const fin = resuelta(nv, sol);
    const p = { ...guardada, v: nv, s: seg, ...extra, ...(fin ? { h: hoy } : {}) };
    set(s => {
      const x = { ...s, arc: { ...(s.arc || {}), g30: { ...(s.arc?.g30 || {}), d: { ...(s.arc?.g30?.d || {}), [fecha]: p } } } };
      const ayudas = p.a?.length || 0;
      return fin ? addSolo(x, 'g30', `Resuelto en ${reloj(seg)}${ayudas ? ` con ${ayudas} ${ayudas === 1 ? 'letra destapada' : 'letras destapadas'}` : ''} (nº ${n + 1})`) : x;
    });
    if (fin) { sfx('end', st.sound); buzz(60); dinoReacciona(true); setBurst(b => b + 1); }
    else if (llena(nv) && !llena(v)) { sfx('bad', st.sound); toast('Está completo, pero hay algo mal. Prueba con «Comprobar».'); }
  };
  // se guarda el tiempo al salir aunque no se haya escrito nada más
  const ultimo = useRef(null); ultimo.current = { v, seg, hecho };
  useEffect(() => () => {
    const u = ultimo.current;
    if (u.hecho || u.v === vacia(u.v)) return;
    set(s => { const p = s.arc?.g30?.d?.[fecha]; if (!p || p.h || p.s === u.seg) return s;
      return { ...s, arc: { ...s.arc, g30: { ...s.arc.g30, d: { ...s.arc.g30.d, [fecha]: { ...p, s: u.seg } } } } }; });
  }, []);

  const ir = (p, i) => setSel({ i: i ?? p.celdas.find(c => v[c] === '.') ?? p.celdas[0], d: p.d });
  const saltar = paso => { const k = lista.indexOf(actual); ir(lista[(k + paso + lista.length) % lista.length]); };
  const tocar = i => {
    if (i === sel.i && de(i, 1 - sel.d)) setSel({ i, d: 1 - sel.d });
    else setSel({ i, d: de(i, sel.d) ? sel.d : 1 - sel.d });
  };
  const fija = i => hecho || destapadas.includes(i);
  const escribir = ch => {
    if (hecho) return;
    const k = actual.celdas.indexOf(sel.i);
    const nv = fija(sel.i) ? v : poner(v, sel.i, ch);
    if (nv !== v) { setRojas(x => x.filter(i => i !== sel.i)); guardar(nv); sfx('tick', st.sound); }
    const despues = actual.celdas.slice(k + 1);
    if (despues.length) setSel({ i: despues[0], d: actual.d });
    else if (!resuelta(nv, sol)) {   // palabra terminada: a la siguiente con huecos
      const j = lista.indexOf(actual);
      const sig = [...lista.slice(j + 1), ...lista.slice(0, j + 1)].find(p => p.celdas.some(c => nv[c] === '.'));
      if (sig) setSel({ i: sig.celdas.find(c => nv[c] === '.'), d: sig.d });
    }
  };
  const borrar = () => {
    if (hecho) return;
    let i = sel.i;
    if (v[i] === '.' || fija(i)) { const k = actual.celdas.indexOf(i); if (k > 0) i = actual.celdas[k - 1]; setSel({ i, d: actual.d }); }
    if (!fija(i) && v[i] !== '.') { setRojas(x => x.filter(c => c !== i)); guardar(poner(v, i, '.')); }
  };
  const comprobar = () => {
    const m = malas(v, sol); setRojas(m);
    if (m.length) { sfx('bad', st.sound); toast(`${m.length} ${m.length === 1 ? 'letra mal' : 'letras mal'}, en rojo.`); }
    else toast(v === vacia(sol) ? 'Aún no has escrito nada.' : 'Todo lo que has puesto está bien.');
  };
  const destapar = () => {
    if (hecho) return;
    const i = v[sel.i] !== sol[sel.i] ? sel.i : actual.celdas.find(c => v[c] !== sol[c]);
    if (i === undefined) { toast('Esa palabra ya está bien.'); return; }
    setRojas(x => x.filter(c => c !== i)); setSel({ i, d: actual.d });
    guardar(poner(v, i, sol[i]), { a: [...destapadas, i] });
  };

  useEffect(() => {
    const h = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(e.target?.tagName)) return;
      const k = e.key;
      if (/^[a-zñáéíóúü]$/i.test(k)) { e.preventDefault(); escribir(sinTilde(k)); }
      else if (k === 'Backspace') { e.preventDefault(); borrar(); }
      else if (k === 'Tab') return;
      else if (k.startsWith('Arrow')) {
        e.preventDefault();
        const d = k === 'ArrowLeft' || k === 'ArrowRight' ? 0 : 1, paso = k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 1;
        let x = sel.i % 5, y = Math.floor(sel.i / 5);
        for (;;) { if (d) y += paso; else x += paso; if (x < 0 || y < 0 || x > 4 || y > 4) return; if (sol[y * 5 + x] !== '#') break; }
        const i = y * 5 + x; setSel({ i, d: de(i, d) ? d : 1 - d });
      }
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  });

  const numeros = {}; for (const p of lista) numeros[p.celdas[0]] = p.num;
  const def = p => DEFS[p.w];
  const detalle = `${reloj(guardada?.s || seg)}${destapadas.length ? ` · ${destapadas.length} ${destapadas.length === 1 ? 'letra destapada' : 'letras destapadas'}` : ' · sin ayudas'}`;

  return <>
    <div className="flex items-center justify-between gap-3 text-sm text-stone-600 dark:text-slate-400">
      <span>{fecha === hoy ? 'Crucigrama de hoy' : 'Crucigrama del ' + fechaLarga(fecha)} · nº {n + 1}</span>
      <span className="flex items-center gap-1 font-bold tabular-nums" aria-label="Tiempo"><Timer className="w-4 h-4" />{reloj(hecho ? guardada.s : seg)}</span>
    </div>

    <div className="relative mx-auto w-full max-w-[min(100%,22rem,38dvh)]">
      <Burst k={burst} big />
      <div className="grid grid-cols-5 gap-1 rounded-2xl bg-stone-900 dark:bg-black p-1.5" role="group" aria-label="Cuadrícula">
        {[...sol].map((s, i) => s === '#' ? <div key={i} aria-hidden="true" /> :
          <button type="button" key={i} data-c={i} onClick={() => tocar(i)} aria-pressed={sel.i === i}
            aria-label={`Fila ${Math.floor(i / 5) + 1}, columna ${i % 5 + 1}: ${v[i] === '.' ? 'vacía' : v[i]}${rojas.includes(i) ? ', mal' : ''}`}
            className={`relative aspect-square rounded-md font-display font-extrabold text-2xl sm:text-3xl ${hecho ? 'bg-emerald-300 text-stone-900' : sel.i === i ? 'bg-amber-300 text-stone-900' : actual.celdas.includes(i) ? 'bg-sky-200 text-stone-900' : 'bg-white text-stone-900'} ${rojas.includes(i) ? '!text-rose-600' : destapadas.includes(i) ? '!text-violet-700' : ''}`}>
            {numeros[i] && <span aria-hidden="true" className="absolute left-0.5 top-0 text-[10px] font-bold text-stone-600">{numeros[i]}</span>}
            {v[i] === '.' ? '' : v[i]}
          </button>)}
      </div>
    </div>

    {hecho ? <div className={`${CARD} text-center`} role="status">
      <div className="font-display text-3xl font-extrabold">¡Resuelto!</div>
      <div className="mt-1 text-stone-700 dark:text-slate-300">{detalle}{racha > 1 ? ` · ${racha} días seguidos` : ''}</div>
      {fecha === hoy && <p className="mt-2 text-sm text-stone-600 dark:text-slate-400">Mañana hay uno nuevo.</p>}
      <div className="mt-4 flex gap-2 justify-center flex-wrap">
        <ShareButton card={{ title: `Crucigrama mini nº ${n + 1}`, big: reloj(guardada.s), lines: [detalle] }} text={`✏️ Sabelotodos · Crucigrama mini nº ${n + 1} en ${detalle}. ¿Me superas?`} className={`${BTN_SOFT} h-12 px-5`} />
        <button type="button" onClick={otro} className={`${BTN_MAIN} h-12 px-5`}><CalendarDays className="w-4 h-4" />Otro día</button>
      </div>
    </div> : <>
      <div className="flex items-stretch gap-1">
        <button type="button" onClick={() => saltar(-1)} aria-label="Palabra anterior" className={`${BTN_SOFT} px-3`}><ChevronLeft className="w-5 h-5" /></button>
        <button type="button" onClick={() => tocar(sel.i)} className="flex-1 min-w-0 rounded-xl bg-sky-200 text-stone-900 px-3 py-2 min-h-14 text-left text-base font-semibold leading-snug" aria-live="polite">
          <span className="font-extrabold mr-1">{actual.num} {actual.d ? '↓' : '→'}</span>{def(actual)}
        </button>
        <button type="button" onClick={() => saltar(1)} aria-label="Palabra siguiente" className={`${BTN_SOFT} px-3`}><ChevronRight className="w-5 h-5" /></button>
      </div>
      <div className="teclado crucigrama-teclado movil-ancho space-y-1.5 no-select" role="group" aria-label="Teclado">
        {TECLAS.map((fila, f) => <div key={fila} className="flex justify-center gap-1 sm:gap-1.5">
          {[...fila].map(l => <button key={l} type="button" onClick={() => escribir(l)} className="h-12 flex-1 max-w-11 min-w-0 rounded-lg font-bold text-lg bg-white dark:bg-slate-800 border border-stone-300 dark:border-white/15 active:scale-90">{l}</button>)}
          {f === 2 && <button type="button" onClick={borrar} aria-label="Borrar" className="h-12 flex-[1.6] max-w-16 rounded-lg grid place-items-center bg-stone-200 dark:bg-slate-700 active:scale-90"><Delete className="w-5 h-5" /></button>}
        </div>)}
      </div>
      <div className="flex gap-2 justify-center flex-wrap">
        <button type="button" onClick={comprobar} className={BTN_SOFT}><Check className="w-4 h-4" />Comprobar</button>
        <button type="button" onClick={destapar} className={BTN_SOFT}><Eye className="w-4 h-4" />Destapar letra</button>
      </div>
    </>}

    <div className={`${CARD} grid sm:grid-cols-2 gap-x-4 gap-y-3`}>
      {[0, 1].map(d => <div key={d}>
        <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-slate-400 mb-1">{d ? 'Verticales' : 'Horizontales'}</h2>
        <ul>{lista.filter(p => p.d === d).map(p => <li key={p.num}>
          <button type="button" onClick={() => ir(p)} className={`w-full min-h-11 rounded-lg px-2 py-1 text-left text-sm ${p === actual && !hecho ? 'bg-sky-200 text-stone-900' : ''}`}>
            <b className="mr-1">{p.num}.</b>{def(p)}{hecho && <b className="ml-1">({p.w})</b>}</button></li>)}</ul>
      </div>)}
    </div>
  </>;
}
