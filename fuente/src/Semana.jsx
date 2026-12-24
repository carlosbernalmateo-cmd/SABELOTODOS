import React, { useEffect, useState } from 'react';
import { ChevronLeft, Trophy, Play } from 'lucide-react';
import { RoundG4 } from './Choice.jsx';
import { BASE } from './shared.jsx';
import { SITE } from './ui.jsx';
import { ShareButton } from './share.jsx';
import { markSeen } from './core.js';
import { weekKey, applyProfile } from './profile.js';
import * as NET from './net.js';
import { PREGUNTAS, SEGUNDOS, preguntasDe, puntos, casilla, semanaAnterior, tabla } from './semana.js';

const MEDALLA = ['🥇', '🥈', '🥉'];
const nombreDe = st => { const n = st.me?.nm || st.players.find(p => p.id === st.soloId)?.name || ''; return ['Tú', 'Jugador 1'].includes(n) ? '' : n.trim(); };

function Podio({ filas, titulo, vacio }) {
  if (!filas.length) return vacio ? <p className="p-4 rounded-2xl glass text-sm opacity-80">{vacio}</p> : null;
  const top = filas.slice(0, 3);
  return <section className="rounded-3xl glass p-4 sm:p-5 space-y-3">
    <h3 className="font-display text-lg font-extrabold">{titulo}</h3>
    <div className="flex items-end justify-center gap-2">{[1, 0, 2].filter(k => top[k]).map(k => { const e = top[k]; return <div key={e.pid} className="flex-1 min-w-0 max-w-40 text-center">
      <div className="text-3xl" aria-hidden="true">{MEDALLA[e.pos - 1] || MEDALLA[k]}</div>
      <div className="font-bold text-sm truncate">{e.nm}</div>
      <div className={`mt-1 rounded-t-xl text-white font-black grid place-items-center ${['h-24 bg-amber-500', 'h-[4.5rem] bg-slate-500', 'h-14 bg-orange-700'][e.pos - 1]}`}>{e.wp}</div>
    </div>; })}</div>
    {filas.length > 3 && <ol className="space-y-1.5">{filas.slice(3, 20).map(e => <li key={e.pid} className="flex items-center gap-2 px-3 h-11 rounded-xl bg-black/5 dark:bg-white/5"><span className="w-6 font-black tabular-nums">{e.pos}</span><span className="flex-1 min-w-0 truncate font-semibold">{e.nm}</span><span className="font-black tabular-nums">{e.wp}</span></li>)}</ol>}
  </section>;
}

export default function Semana({ st, set, onExit, claude }) {
  const hoy = new Date(), wk = weekKey(hoy);
  const sm = st.semana;
  const mia = sm?.wk === wk ? sm : null;
  const [jugando, setJugando] = useState(null);      // {wk, i} mientras hay preguntas en pantalla
  const [filas, setFilas] = useState(undefined); const [antes, setAntes] = useState([]);
  const [nm, setNm] = useState(() => nombreDe(st));
  const [recarga, setRecarga] = useState(0);
  const hecho = !!mia && mia.n >= PREGUNTAS, terminado = sm?.n >= PREGUNTAS ? sm.wk : null;   // se sube aunque pase la medianoche del domingo

  // si se cerró la página con una pregunta a la vista, esa cuenta como fallada
  useEffect(() => { if (sm?.abierta) set(s => ({ ...s, semana: { ...s.semana, n: s.semana.n + 1, abierta: false } })); }, []);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const pend = st.semana;
        if (pend && !pend.sub && pend.n >= PREGUNTAS && [wk, semanaAnterior()].includes(pend.wk) && nombreDe(st)) {
          const r = await NET.putSemana(casilla(pend.wk), pend.wk, nombreDe(st), pend.pts);
          if (r !== false) set(s => ({ ...s, semana: { ...s.semana, sub: true, pts: typeof r === 'number' ? r : s.semana.pts } }));
        }
        const prev = semanaAnterior();
        const [a, b] = await Promise.all([NET.getRanking(casilla(wk)), NET.getRanking(casilla(prev))]);
        if (vivo) { setFilas(a === null ? null : tabla(a, wk)); setAntes(tabla(b || [], prev)); }
      } catch (e) { if (vivo) setFilas(false); }
    })();
    return () => { vivo = false; };
  }, [terminado, recarga]);

  const empezar = () => {
    const n = mia?.n || 0, w = mia?.wk || wk;
    set(s => { let out = s; if (nm.trim() !== nombreDe(s)) out = applyProfile(s, { ...(s.me || {}), nm: nm.trim().slice(0, 16) });
      return { ...out, semana: { wk: w, n, pts: mia?.pts || 0, ok: mia?.ok || 0, abierta: true } }; });
    setJugando({ wk: w, i: n }); window.scrollTo({ top: 0 });
  };
  const lista = preguntasDe(jugando?.wk || wk, BASE.g4);
  const r = jugando && lista[jugando.i];
  useEffect(() => { if (r) set(s => ({ ...s, seen: { ...s.seen, g4: markSeen(s.seen.g4, [r.id]) } })); }, [r?.id]);
  const responder = (ok, pts) => set(s => ({ ...s, semana: { ...s.semana, n: jugando.i + 1, pts: s.semana.pts + pts, ok: s.semana.ok + (ok ? 1 : 0), abierta: false } }));
  const seguir = () => {
    const i = jugando.i + 1;
    if (i >= PREGUNTAS) { setJugando(null); window.scrollTo({ top: 0 }); return; }
    set(s => ({ ...s, semana: { ...s.semana, abierta: true } })); setJugando({ ...jugando, i }); window.scrollTo({ top: 0 });
  };

  const atras = <button type="button" onClick={onExit} className="min-h-11 inline-flex items-center gap-1 font-bold text-sm opacity-80"><ChevronLeft className="w-5 h-5" />Inicio</button>;
  if (r) return <div className="max-w-2xl mx-auto space-y-3">
    {atras}
    <p className="font-bold text-sm">Reto de la semana · {jugando.i + 1}/{PREGUNTAS} · {st.semana?.pts || 0} puntos</p>
    <RoundG4 key={r.id} r={r} tlim={SEGUNDOS} timed={false} sound={st.sound} claude={claude} score={puntos} onResult={responder} onNext={seguir} nextLabel={jugando.i + 1 >= PREGUNTAS ? 'Ver la clasificación' : 'Siguiente'} />
  </div>;

  const domingo = hoy.getDay() === 0, faltan = (7 - hoy.getDay()) % 7;
  return <div className="max-w-2xl mx-auto space-y-4">
    {atras}
    <div className="rounded-3xl p-5 sm:p-7 text-white bg-gradient-to-br from-indigo-600 to-violet-800 space-y-3">
      <h2 className="font-display text-2xl sm:text-3xl font-extrabold flex items-center gap-2"><Trophy className="w-7 h-7" />Reto de la semana</h2>
      <p className="text-sm text-white/90">10 preguntas, las mismas para todos. Un solo intento. Acertar rápido da más puntos (máximo 60). {domingo ? 'Hoy es domingo: último día, el podio se cierra a medianoche.' : `El podio se cierra el domingo (${faltan === 1 ? 'mañana' : `faltan ${faltan} días`}).`}</p>
      {hecho ? <>
        <p className="text-xl font-extrabold">Tu resultado: {mia.pts} puntos · {mia.ok} de {PREGUNTAS}</p>
        <ShareButton url={SITE + '#semana'} text={`🏆 Sabelotodos · Reto de la semana: ${mia.pts} puntos (${mia.ok}/${PREGUNTAS}). ¿Me superas?`} card={{ game: 'Reto de la semana', title: 'Mi resultado', big: `${mia.pts} puntos`, lines: [`${mia.ok} de ${PREGUNTAS} aciertos`] }} className="w-full min-h-12 rounded-2xl bg-white text-violet-900 font-extrabold inline-flex items-center justify-center gap-2">Retar a mis amigos</ShareButton>
      </> : <>
        <label className="block text-sm font-bold">Tu nombre en la clasificación
          <input value={nm} onChange={e => setNm(e.target.value)} maxLength={16} placeholder="Tu nombre" className="mt-1 w-full h-12 px-3 rounded-xl text-base text-stone-900 bg-white outline-none focus-visible:ring-2 focus-visible:ring-amber-300" /></label>
        <button type="button" disabled={!nm.trim()} onClick={empezar} className="w-full h-14 rounded-2xl bg-white text-violet-900 font-extrabold text-lg inline-flex items-center justify-center gap-2 disabled:opacity-50"><Play className="w-5 h-5 fill-current" />{mia?.n ? `Seguir (pregunta ${mia.n + 1})` : '¡A jugar!'}</button>
        <p className="text-xs text-white/80">Si cierras la página con una pregunta a la vista, esa cuenta como fallada.</p>
      </>}
    </div>
    {filas === undefined ? <p className="text-sm opacity-70">Cargando la clasificación…</p>
      : filas === null ? <p className="p-3 rounded-2xl bg-amber-500/10 text-sm">La clasificación necesita el servidor online, que aquí no está disponible.</p>
        : filas === false ? <p className="p-3 rounded-2xl bg-rose-500/10 text-sm">No se pudo cargar la clasificación. <button type="button" className="underline font-bold min-h-11" onClick={() => setRecarga(x => x + 1)}>Reintentar</button></p>
          : <Podio filas={filas} titulo={domingo ? '🏆 Podio de la semana' : 'Así va esta semana'} vacio="Todavía no hay nadie en la clasificación de esta semana." />}
    <Podio filas={antes} titulo="Podio de la semana pasada" />
  </div>;
}
