/* Torneo «con amigos» en el mismo móvil: elegir jugadores y juegos, clasificación entre juegos y podio final.
   Cada juego se juega en su pantalla de siempre; App.jsx guarda el resultado en st.torneo. */
import { ShareButton } from './share.jsx';
import React, { useEffect, useState } from 'react';
import { Trophy, Play, Home, X, ChevronRight } from 'lucide-react';
import { WhoPlays, useTeam } from './players.jsx';
import { GAMES } from './shared.jsx';
import { POSTER } from './art.jsx';
import { Avatar, Burst, useUI } from './ui.jsx';
import { fmt, sfx } from './core.js';
import { addMatch, podiumText } from './profile.js';
import { TOUR_GAMES, TOUR_MIN, TOUR_MAX, newTour } from './torneo.js';

const gameOf = id => GAMES.find(g => g.id === id);
const card = 'p-5 rounded-3xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10';
const main = 'w-full min-h-14 px-4 rounded-2xl bg-stone-900 dark:bg-white dark:text-stone-900 text-white font-display text-lg sm:text-xl font-extrabold flex items-center justify-center gap-2 active:scale-[.99] transition';

export default function TorneoView({ st, set, onPlay, onExit }) {
  const T = st.torneo;
  return <div className="max-w-2xl mx-auto space-y-4 animate-rise">
    <button type="button" onClick={onExit} className="h-11 px-3 rounded-xl glass text-sm font-bold flex items-center gap-1.5"><Home className="w-4 h-4" />Inicio</button>
    {!T ? <Setup st={st} set={set} /> : <Standings st={st} set={set} T={T} onPlay={onPlay} />}
  </div>;
}

function Setup({ st, set }) {
  const Tm = useTeam(st, set);
  const [games, setGames] = useState(['g4', 'g3']);
  useEffect(() => { Tm.setMode('grupo'); }, []);
  const toggle = id => setGames(g => g.includes(id) ? g.filter(x => x !== id) : g.length < TOUR_MAX ? [...g, id] : g);
  const ok = Tm.team.length >= 2 && games.length >= TOUR_MIN;
  return <>
    <div className="rounded-[28px] bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 text-white p-6 shadow-2xl">
      <Trophy className="w-8 h-8" />
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">Torneo con amigos</h1>
      <p className="mt-2 text-white/90">Varios juegos seguidos pasando el móvil y un solo ganador. En cada juego, el primero se lleva tantos puntos como jugadores haya, y el último 1.</p>
    </div>
    <div className={card}><WhoPlays st={st} set={set} {...Tm} mode="grupo" groupOnly /></div>
    <div className={card}>
      <div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60">Juegos, en el orden en que los toques ({TOUR_MIN} a {TOUR_MAX})</div>
      <div className="mt-3 grid grid-cols-2 gap-2">{TOUR_GAMES.map(id => { const g = gameOf(id), Icon = g.icon, k = games.indexOf(id);
        return <button type="button" key={id} aria-pressed={k >= 0} onClick={() => toggle(id)} className={`relative min-h-[72px] p-3 rounded-2xl text-left text-white bg-gradient-to-br ${POSTER[id].bg} transition ${k >= 0 ? 'ring-4 ring-emerald-400' : 'opacity-55'}`}>
          <Icon className="w-5 h-5" /><div className="font-display font-extrabold text-lg leading-tight mt-1">{g.title}</div>
          {k >= 0 && <span className="absolute right-2 top-2 h-7 w-7 grid place-items-center rounded-full bg-white text-slate-900 font-black text-sm">{k + 1}</span>}</button>; })}</div>
    </div>
    <button type="button" disabled={!ok} onClick={() => { Tm.remember(); set(s => ({ ...s, torneo: newTour(Tm.team, games) })); }} className={main + ' disabled:opacity-40'}><Trophy className="w-5 h-5" />Crear torneo</button>
    {!ok && <p className="text-sm text-center opacity-70">Elige al menos dos jugadores y {TOUR_MIN} juegos.</p>}
    <p className="text-xs text-center opacity-60">Si estáis cada uno en vuestro móvil, el torneo también está en «Jugar online».</p>
  </>;
}

function Standings({ st, set, T, onPlay }) {
  const { confirm } = useUI();
  const done = T.i >= T.games.length;
  const who = id => st.players.find(p => p.id === id) || { id, name: 'Jugador', color: '#64748b' };
  const rows = [...T.ids].sort((a, b) => T.pts[b] - T.pts[a]).map(id => ({ p: who(id), pts: T.pts[id] }));
  const place = i => rows.findIndex(r => r.pts === rows[i].pts);
  const champs = rows.filter(r => r.pts === rows[0].pts).map(r => r.p.name);
  const last = T.legs[T.legs.length - 1];
  const next = done ? null : gameOf(T.games[T.i]);
  useEffect(() => { if (done) sfx('end', st.sound); }, [done]);
  // el torneo terminado se apunta una sola vez en el historial
  useEffect(() => { if (!done || T.saved) return; set(s => ({ ...addMatch(s, { t: Date.now(), g: 'torneo', m: 'local', p: T.ids.map(id => ({ n: who(id).name, s: T.pts[id], ...(id === s.soloId ? { me: true } : {}) })) }), torneo: { ...T, saved: true } })); }, [done, T.saved]);
  const quit = async () => { if (done || await confirm({ title: '¿Abandonar el torneo?', msg: 'Se pierde la clasificación.', ok: 'Abandonar', danger: true })) set(s => ({ ...s, torneo: null })); };
  return <>
    {done && <Burst k={1} big />}
    <div className="rounded-[28px] bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 text-white p-6 shadow-2xl text-center">
      <Trophy className="w-10 h-10 mx-auto" />
      <div className="text-xs font-bold uppercase tracking-[0.25em] text-white/80 mt-2">{done ? 'Fin del torneo' : `Juego ${T.i + 1} de ${T.games.length}`}</div>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-1">{done ? (champs.length > 1 ? `¡Empate: ${champs.join(' y ')}!` : `¡Gana ${champs[0]} el torneo!`) : T.i === 0 ? '¡A por el torneo!' : 'Clasificación'}</h1>
    </div>
    <div className={card + ' space-y-1.5'}>{rows.map((r, i) => <div key={r.p.id} className={`flex items-center gap-3 px-2 min-h-12 rounded-xl ${place(i) === 0 && T.i > 0 ? 'bg-amber-400/20' : ''}`}>
      <span className="w-6 font-black text-center">{T.i === 0 ? '·' : ['🥇', '🥈', '🥉'][place(i)] || place(i) + 1}</span><Avatar p={r.p} size={34} />
      <span className="flex-1 min-w-0"><span className="block font-bold truncate">{r.p.name}</span>{last && <span className="block text-xs opacity-60">{gameOf(last.g).short}: {fmt(last.scores[r.p.id] || 0)} → +{last.won[r.p.id]}</span>}</span>
      <span className="font-display text-xl font-extrabold tabular-nums">{r.pts} <span className="text-xs opacity-60">pts</span></span></div>)}</div>
    <div className="flex flex-wrap gap-1.5 justify-center">{T.games.map((g, i) => <span key={g} className={`px-3 h-8 grid place-items-center rounded-full text-xs font-bold border ${i < T.i ? 'opacity-50 line-through' : i === T.i ? 'bg-emerald-700 border-emerald-700 text-white' : 'border-stone-300 dark:border-white/20'}`}>{gameOf(g).short}</span>)}</div>
    {done ? <>
      <ShareButton text={podiumText('Torneo (' + T.games.map(g => gameOf(g).short).join(' + ') + ')', rows.map(r => ({ n: r.p.name, s: r.pts })))} emo={champs.length > 1 ? undefined : rows[0].p.emo} className="w-full h-12 rounded-2xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-2"
        card={{ game: 'Torneo', title: champs.length > 1 ? '¡Empate!' : `¡Gana ${champs[0]}!`, rows: rows.map(r => ({ n: r.p.name, s: fmt(r.pts) })) }}>Compartir podio</ShareButton>
      <button type="button" onClick={() => set(s => ({ ...s, torneo: newTour(T.ids, T.games) }))} className={main}>Revancha<ChevronRight className="w-5 h-5" /></button>
    </> : <button type="button" onClick={() => onPlay(T)} className={main}><Play className="w-5 h-5 fill-current" />Jugar {next.title}</button>}
    <button type="button" onClick={quit} className="w-full h-12 rounded-2xl glass font-bold flex items-center justify-center gap-2"><X className="w-4 h-4" />{done ? 'Cerrar y crear otro' : 'Abandonar el torneo'}</button>
  </>;
}
