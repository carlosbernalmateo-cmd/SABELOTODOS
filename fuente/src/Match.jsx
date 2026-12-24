import React, { useEffect, useRef } from 'react';
import { ShareButton } from './share.jsx';
import { Medal, RotateCcw, Users, Home, Smartphone, Crown } from 'lucide-react';
import { fmt, sfx, buzz } from './core.js';
import { addMatch, seriesOf, seriesText, podiumText } from './profile.js';
import { Avatar, Burst } from './ui.jsx';
import { POSTER } from './art.jsx';
import { GAMES } from './shared.jsx';

/* Marcador en vivo de la partida (solo con amigos) */
export function Scoreboard({ players, scores, current, gid }) {
  const max = Math.max(0, ...players.map(p => scores[p.id] || 0));
  return <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-3">
    {players.map(p => { const on = Array.isArray(current) ? current.includes(p.id) : p.id === current; const pts = scores[p.id] || 0; const lead = pts > 0 && pts === max;
      return <div key={p.id} className={`flex items-center gap-2 pl-1 pr-3 h-12 rounded-2xl shrink-0 transition-all duration-300 ${on ? `bg-gradient-to-r ${POSTER[gid].bg} text-white shadow-lg scale-[1.03]` : 'glass opacity-80'}`}>
        <div className="relative"><Avatar p={p} size={36} className={on ? 'ring-2 ring-white/70' : ''} />{lead && <Crown className="absolute -top-2.5 -right-1.5 w-4 h-4 text-amber-400 fill-amber-300 drop-shadow" />}</div>
        <div className="leading-tight"><div className="text-xs font-bold max-w-[6.5rem] truncate">{p.name}</div><div className="font-display text-base font-extrabold tabular-nums">{fmt(pts)}</div></div>
      </div>; })}
  </div>;
}

/* Pantalla entre turnos: pásale el dispositivo al siguiente */
export function Handoff({ player, pair, gid, onReady, label }) {
  useEffect(() => { const k = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onReady(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onReady]);
  const P = POSTER[gid];
  return <div className={`relative overflow-clip rounded-[32px] bg-gradient-to-br ${P.bg} text-white p-8 sm:p-12 text-center shadow-2xl ${P.glow} grain animate-rise`}>
    <div className="absolute inset-0 opacity-40 stars" />
    <Smartphone className="relative w-8 h-8 mx-auto opacity-80 animate-float" />
    <p className="relative mt-3 text-sm font-bold uppercase tracking-[0.2em] text-white/80">{pair ? 'Os toca, pareja' : 'Pásale el dispositivo a'}</p>
    <div className="relative mt-5 flex justify-center gap-4">{(pair || [player]).map(p => <Avatar key={p.id} p={p} size={96} className="ring-4 ring-white/60 shadow-2xl animate-pop" />)}</div>
    <h2 className="relative font-display mt-4 text-5xl sm:text-6xl font-extrabold tracking-tight break-words">{pair ? pair.map(p => p.name).join(' y ') : player.name}</h2>
    {label && <p className="relative mt-2 text-white/80">{label}</p>}
    <button type="button" onClick={onReady} className="relative mt-8 h-16 px-10 rounded-2xl bg-white text-slate-900 font-display font-extrabold text-xl shadow-xl hover:scale-[1.03] active:scale-95 transition">¡Estoy listo!</button>
  </div>;
}

/* Resultado final de la partida */
export function Results({ gid, players, scores, extra, onAgain, onChange, onExit, solo, st, set, shareText, record, unit = 'pts', banner }) {
  const P = POSTER[gid];
  const rows = players.map(p => ({ p, pts: scores[p.id] || 0, x: extra?.[p.id] })).sort((a, b) => b.pts - a.pts);
  const tie = rows.length > 1 && rows[0].pts === rows[1].pts;
  useEffect(() => { sfx('end', st ? st.sound : true); buzz([30, 40, 30]); }, []);
  const saved = useRef(false);
  useEffect(() => { if (!record || solo || saved.current || !set) return; saved.current = true; set(s => addMatch(s, { t: Date.now(), g: gid, m: 'local', p: players.map(pl => ({ n: pl.name, s: scores[pl.id] || 0, ...(pl.id === s.soloId ? { me: true } : {}) })) })); }, []);
  const ser = !solo && st ? seriesText(seriesOf(st.history, gid, players.map(p => p.name)), rows.map(r => r.p.name)) : '';
  const share = shareText || (!solo ? podiumText(GAMES.find(g => g.id === gid)?.short || '', rows.map(r => ({ n: r.p.name, s: r.pts }))) : '');
  return <div className={`relative overflow-clip rounded-[32px] bg-gradient-to-br ${P.bg} text-white p-7 sm:p-10 text-center shadow-2xl ${P.glow} grain animate-rise`}>
    <Burst k={1} big />
    <div className="absolute inset-0 opacity-30 stars" />
    <Medal className="relative w-14 h-14 mx-auto animate-float drop-shadow-lg" />
    <h2 className="relative font-display text-4xl sm:text-5xl font-extrabold tracking-tight mt-2">{solo ? '¡Partida terminada!' : tie ? '¡Empate!' : `¡Gana ${rows[0].p.name}!`}</h2>
    {solo && <p className="relative mt-2 text-white/85 text-lg">{rows[0].x || ''}</p>}
    {solo ? <div className="relative font-display text-7xl font-extrabold tabular-nums mt-4 drop-shadow">{fmt(rows[0].pts)}<span className="text-2xl ml-2 opacity-80">{unit}</span></div>
      : <div className="relative mt-8 flex items-end justify-center gap-3 sm:gap-5">
        {[1, 0, 2].filter(i => rows[i]).map(i => { const r = rows[i]; const H = ['h-32', 'h-24', 'h-16'][i];
          return <div key={r.p.id} className="flex flex-col items-center w-24 sm:w-32 animate-rise" style={{ animationDelay: `${(2 - i) * 120}ms` }}>
            {i === 0 && !tie && <Crown className="w-7 h-7 text-amber-300 fill-amber-200 mb-1 animate-float" />}
            <Avatar p={r.p} size={i === 0 ? 64 : 50} className="ring-2 ring-white/60" />
            <div className="mt-1.5 font-bold text-sm truncate max-w-full">{r.p.name}</div>
            <div className="font-display font-extrabold tabular-nums">{fmt(r.pts)}</div>
            <div className={`mt-2 w-full ${H} rounded-t-2xl podium-${i + 1} grid justify-center pt-2 text-3xl origin-bottom animate-grow`}>{['🥇', '🥈', '🥉'][i]}</div>
          </div>; })}
      </div>}
    {!solo && rows.length > 3 && <div className="relative mt-3 space-y-1.5 text-left">{rows.slice(3).map((r, i) => <div key={r.p.id} className="flex items-center gap-3 px-3 h-11 rounded-xl bg-white/10"><span className="w-5 font-bold">{i + 4}</span><Avatar p={r.p} size={28} /><span className="flex-1 font-semibold truncate">{r.p.name}</span><span className="font-bold tabular-nums">{fmt(r.pts)}</span></div>)}</div>}
    {ser && <div className="relative mt-4 mx-auto max-w-md px-4 py-2 rounded-2xl bg-white/15 text-sm font-bold">{ser}</div>}
    {!solo && <div className="relative mt-4 text-sm text-white/75">{rows.map(r => r.x).filter(Boolean).join(' · ')}</div>}
    {banner && <div className="relative mt-5 mx-auto max-w-md">{banner}</div>}
    <div className="relative mt-7 flex flex-col sm:flex-row sm:flex-wrap sm:[&>button]:whitespace-nowrap sm:[&>button]:px-4 gap-2">
      <button type="button" onClick={onAgain} className="sm:flex-1 shrink-0 h-12 rounded-2xl bg-white text-slate-900 font-bold flex items-center justify-center gap-2 active:scale-[.98] transition"><RotateCcw className="w-4 h-4" />{solo ? 'Otra partida' : 'Revancha'}</button>
      {share && <ShareButton text={share} emo={solo ? rows[0].p.emo : tie ? undefined : rows[0].p.emo} className="sm:flex-1 shrink-0 h-12 rounded-2xl bg-emerald-500 text-white font-bold flex items-center justify-center gap-2"
        card={{ game: GAMES.find(g => g.id === gid)?.title, title: solo ? '¡Partida terminada!' : tie ? '¡Empate!' : `¡Gana ${rows[0].p.name}!`, big: solo ? `${fmt(rows[0].pts)} ${unit}` : '', lines: solo ? [rows[0].x] : [], rows: solo ? [] : rows.map(r => ({ n: r.p.name, s: fmt(r.pts) })) }} />}
      {onChange && <button type="button" onClick={onChange} className="sm:flex-1 shrink-0 h-12 rounded-2xl bg-white/15 font-bold flex items-center justify-center gap-2"><Users className="w-4 h-4" />Cambiar jugadores</button>}
      <button type="button" onClick={onExit} className="sm:flex-1 shrink-0 h-12 rounded-2xl bg-white/15 font-bold flex items-center justify-center gap-2"><Home className="w-4 h-4" />Inicio</button>
    </div>
    <p className="relative mt-4 text-xs text-white/60">La serie y el histórico se guardan en este dispositivo (Perfil).</p>
  </div>;
}
