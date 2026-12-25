import React, { useEffect, useRef, useState } from 'react';
import { Check, X as Equis, Trophy, Timer } from 'lucide-react';
import { sfx, buzz, markSeen } from './core.js';
import { Burst, useUI } from './ui.jsx';
import { useFx, useShake } from './juice.jsx';
import { ReportButton, sendReportNow } from './Perfil.jsx';
import { Frame, Stat, BTN_MAIN, BTN_SOFT, CARD, Seguir, EndCard, Chips, useRecord, useClock, fmtTime } from './arcade.jsx';
import { useSolo, usePartida } from './partida.js';
import { nuevoRosco, acierta, siguiente } from './rosco.js';

const GID = 'g28';
const TIEMPOS = [['180', '3 minutos'], ['300', '5 minutos'], ['420', '7 minutos']];
const COLOR = { ok: 'bg-emerald-600 text-white border-emerald-800', mal: 'bg-rose-600 text-white border-rose-800' };

/* El círculo de letras: verde acertada, rojo fallada, amarillo la que toca */
function Anillo({ letras, estados, actual, children }) {
  return <div className="relative mx-auto aspect-square" style={{ width: 'min(100%, 340px, 46dvh)', minWidth: 250 }}>
    {letras.map((q, i) => {
      const a = (i / letras.length) * 2 * Math.PI - Math.PI / 2, e = estados[i];
      return <span key={q.L} aria-label={`${q.L}: ${e === 'ok' ? 'acertada' : e === 'mal' ? 'fallada' : i === actual ? 'te toca' : 'pendiente'}`} role="img"
        className={`absolute -translate-x-1/2 -translate-y-1/2 w-[9.6%] aspect-square grid place-items-center rounded-full border-2 text-[13px] sm:text-sm font-extrabold transition ${i === actual ? 'bg-amber-300 text-black border-black scale-125 z-10' : COLOR[e] || 'bg-white text-stone-900 border-stone-400 dark:bg-slate-800 dark:text-white dark:border-white/30'}`}
        style={{ left: `${50 + 45 * Math.cos(a)}%`, top: `${50 + 45 * Math.sin(a)}%` }}>{q.L}</span>;
    })}
    <div className="absolute inset-[18%] grid place-content-center text-center">{children}</div>
  </div>;
}

export default function RoscoGame({ st, set, onExit }) {
  const { toast } = useUI();
  const [dur, setDur] = useState('300');
  const [rec, upd] = useRecord(st, set, GID);
  const [game, setGame] = useState(null); // {letras, total}
  const [estados, setEstados] = useState([]);
  const [i, setI] = useState(0);
  const [texto, setTexto] = useState('');
  const [aviso, setAviso] = useState(null); // {ok, w}
  const [fin, setFin] = useState(false);
  const [boom, setBoom] = useState(0);
  const [record, setRecord] = useState(false);
  const [fx, say, clearFx] = useFx(); const [shake, doShake] = useShake();
  const input = useRef(null);
  const [pasados, resetClock] = useClock(!!game && !fin);
  const quedan = game ? Math.max(0, game.total - pasados) : 0;
  const hits = estados.filter(e => e === 'ok').length, fallos = estados.filter(e => e === 'mal').length;

  const limpiar = () => { setTexto(''); setAviso(null); setFin(false); setRecord(false); setBoom(0); clearFx(); };
  const empezar = () => {
    const letras = nuevoRosco(st.seen?.[GID], st.hidden?.[GID]);
    set(x => ({ ...x, seen: { ...x.seen, [GID]: markSeen(x.seen?.[GID], letras.map(q => q.id)) } }));
    limpiar(); resetClock(0); setGame({ letras, total: Number(dur) }); setEstados(Array(letras.length).fill(null)); setI(0);
  };
  const resume = p => { limpiar(); resetClock(p.pasados); setGame(p.game); setEstados(p.estados); setI(p.i); };
  usePartida(GID, !game ? null : fin ? false : { game, estados, i, pasados });
  useSolo(set, GID, fin, () => `${hits} de ${game.letras.length} letras`);

  const terminar = finales => {
    if (fin) return;
    const n = finales.filter(e => e === 'ok').length, k = 't' + game.total;
    const nuevo = n > (rec[k] || 0);
    setRecord(nuevo); setFin(true);
    upd(p => ({ plays: (p.plays || 0) + 1, [k]: Math.max(p[k] || 0, n) }));
    if (n === finales.length) { sfx('great', st.sound); setBoom(b => b + 1); say('¡Rosco completo!', { banner: true }); }
    else { sfx(nuevo ? 'great' : 'tick', st.sound); if (nuevo) setBoom(b => b + 1); }
  };
  useEffect(() => { if (game && !fin && quedan <= 0) terminar(estados); }, [quedan, game, fin]);
  useEffect(() => { if (game && !fin) input.current?.focus({ preventScroll: true }); }, [game, i, fin]);

  const pasar = () => {
    if (fin) return;
    setTexto(''); setAviso(null); sfx('tick', st.sound);
    const j = siguiente(estados, i); if (j >= 0) setI(j);
    input.current?.focus({ preventScroll: true });
  };
  const responder = e => {
    e?.preventDefault();
    if (fin) return;
    if (!texto.trim()) return pasar();
    const q = game.letras[i], ok = acierta(q, texto);
    const nuevos = estados.map((v, k) => (k === i ? (ok ? 'ok' : 'mal') : v));
    setEstados(nuevos); setTexto(''); setAviso({ ok, w: q.w, L: q.L });
    if (ok) { sfx('combo', st.sound, hits % 8); buzz(12); say('¡Bien!'); }
    else { sfx('bad', st.sound); buzz([50, 40, 50]); doShake(); }
    const j = siguiente(nuevos, i);
    if (j < 0) terminar(nuevos); else setI(j);
    input.current?.focus({ preventScroll: true });
  };

  if (!game) return <Frame gid={GID} onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">Una definición por cada letra, de la A a la Z. Si no la sabes, di «Pasapalabra» y volverá en la siguiente vuelta.</p>
    <Seguir gid={GID} onResume={resume} />
    <div className={`${CARD} space-y-4`}>
      <Chips label="Tiempo" value={dur} options={TIEMPOS} onChange={setDur} />
      <div className="flex items-center gap-3 flex-wrap"><button type="button" onClick={empezar} className={`${BTN_MAIN} h-14 px-8 text-lg`}>Jugar</button>
        {rec['t' + dur] > 0 && <span className="text-sm font-semibold flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-500" />Tu récord: {rec['t' + dur]} letras</span>}</div>
    </div>
  </Frame>;

  const q = game.letras[i];
  if (fin) return <Frame gid={GID} onExit={onExit}>
    <EndCard title="Rosco terminado" big={`${hits}/${game.letras.length}`} lines={[`${fallos} ${fallos === 1 ? 'fallo' : 'fallos'} · ${game.letras.length - hits - fallos} sin contestar`, quedan > 0 ? `Te han sobrado ${fmtTime(quedan)}` : 'Se acabó el tiempo']}
      record={record && hits > 0 ? '¡Nuevo récord!' : null} burst={boom} onAgain={empezar} onExit={() => setGame(null)} />
    <div className={CARD}>
      <h2 className="font-display text-xl font-extrabold mb-2">Las respuestas</h2>
      <ul className="divide-y divide-stone-200 dark:divide-white/10">{game.letras.map((x, k) => <li key={x.L} className="py-2 flex gap-3">
        <span className={`shrink-0 w-8 h-8 grid place-items-center rounded-full border-2 font-extrabold text-sm ${COLOR[estados[k]] || 'border-stone-400'}`}>{x.L}</span>
        <div className="min-w-0 flex-1"><div className="font-bold">{x.w}<span className="sr-only">{estados[k] === 'ok' ? ', acertada' : estados[k] === 'mal' ? ', fallada' : ', sin contestar'}</span></div>
          <div className="text-sm text-stone-600 dark:text-slate-400">{x.d}</div>
          {estados[k] !== 'ok' && <ReportButton st={st} gid={GID} id={x.id} q={x.d} a={x.w} onReport={why => sendReportNow(set, toast, { g: GID, id: x.id, q: x.d, a: x.w, why })} />}</div>
      </li>)}</ul>
    </div>
  </Frame>;

  return <Frame gid={GID} onExit={onExit}>
    <div className="flex gap-2"><Stat icon={Timer} label="Tiempo" value={fmtTime(quedan)} tone={quedan <= 20 ? 'text-rose-600' : ''} /><Stat icon={Check} label="Aciertos" value={hits} /><Stat icon={Equis} label="Fallos" value={fallos} /></div>
    <div className={`${CARD} space-y-3 relative`} data-playing>
      {fx}<Burst k={boom} big />
      <Anillo letras={game.letras} estados={estados} actual={i}><span className="font-display text-6xl font-extrabold">{q.L}</span></Anillo>
      <form onSubmit={responder} className={`space-y-3 ${shake}`}>
        <div className="text-center" aria-live="polite">
          <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-stone-600 dark:text-slate-400">{q.empieza ? 'Empieza por' : 'Contiene la'} {q.L}</div>
          <p className="mt-1 text-lg font-bold leading-snug">{q.d}</p>
        </div>
        <input ref={input} value={texto} onChange={e => setTexto(e.target.value)} aria-label="Tu respuesta" placeholder="Escribe la palabra" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck="false" enterKeyHint="send"
          className="w-full h-13 min-h-12 px-4 rounded-2xl bg-white text-stone-900 dark:bg-slate-800 dark:text-white border-2 border-stone-400 dark:border-white/20 text-lg font-semibold text-center outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]" />
        <div className="flex gap-2">
          <button type="button" onPointerDown={e => e.preventDefault()} onClick={pasar} className={`${BTN_SOFT} flex-1 h-12`}>Pasapalabra</button>
          <button type="submit" onPointerDown={e => e.preventDefault()} className={`${BTN_MAIN} flex-1 h-12`}>Responder</button>
        </div>
        <p role="status" className={`min-h-6 text-center text-sm font-bold ${aviso?.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{aviso ? (aviso.ok ? `${aviso.L}: ¡correcto!` : `${aviso.L}: era «${aviso.w}»`) : ''}</p>
      </form>
    </div>
    <button type="button" onClick={() => terminar(estados)} className={`${BTN_SOFT} mx-auto`}>Terminar partida</button>
  </Frame>;
}
