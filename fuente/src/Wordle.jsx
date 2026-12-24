import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Delete, CornerDownLeft, RotateCcw, ChevronLeft, Lightbulb, Play, X } from 'lucide-react';
import { ANSWERS, VALID } from './words.js';
import { sfx, buzz, fmt, wordleScore } from './core.js';
import { useFx, calm } from './juice.jsx';
import { Avatar, Burst, useUI } from './ui.jsx';
import { DeepDive } from './shared.jsx';
import { WhoPlays, useTeam } from './players.jsx';
import { POSTER, PosterArt } from './art.jsx';
import { Scoreboard, Handoff, Results } from './Match.jsx';

import { Seguir } from './arcade.jsx';
import { usePartida } from './partida.js';
import { addSolo } from './profile.js';
const VALID_SET = (() => { const s = new Set(ANSWERS); for (let i = 0; i < VALID.length; i += 5) s.add(VALID.slice(i, i + 5)); return s; })();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/(?!̃)[̀-ͯ]/g, '').normalize('NFC');
const ROWS = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'];
const WORDS_EACH = 3; // palabras por jugador cuando se juega con amigos

function evaluate(guess, answer) {
  const res = Array(5).fill('absent'); const a = answer.split(''); const g = guess.split(''); const left = {};
  for (let i = 0; i < 5; i++) { if (g[i] === a[i]) res[i] = 'correct'; else left[a[i]] = (left[a[i]] || 0) + 1; }
  for (let i = 0; i < 5; i++) if (res[i] !== 'correct' && left[g[i]] > 0) { res[i] = 'present'; left[g[i]]--; }
  return res;
}
const RANK = { correct: 3, present: 2, absent: 1 };
const TILE = { correct: 'bg-emerald-500 border-emerald-500 text-white', present: 'bg-amber-400 border-amber-400 text-white', absent: 'bg-stone-500 border-stone-500 text-white dark:bg-slate-700 dark:border-slate-700' };
const KEY = { correct: 'bg-emerald-500 text-white', present: 'bg-amber-400 text-white', absent: 'bg-stone-400/80 text-white dark:bg-slate-700 dark:text-slate-300' };

export default function WordleGame({ st, set, onExit, claude }) {
  const { toast } = useUI();
  const T = useTeam(st, set);
  const [phase, setPhase] = useState('setup'); // setup | play | done
  const [team, setTeam] = useState([]); const [turn, setTurn] = useState(0);
  const [scores, setScores] = useState({}); const [solved, setSolved] = useState({});
  const [handoff, setHandoff] = useState(false);
  const players = team.map(id => st.players.find(p => p.id === id)).filter(Boolean);
  const multi = players.length > 1;
  const player = players[turn % Math.max(1, players.length)] || st.players[0];

  const pickWord = useCallback(() => {
    const seen = new Set(st.seen.g5 || []);
    let cand = ANSWERS.filter(w => !seen.has(w)); if (!cand.length) cand = ANSWERS;
    return cand[Math.floor(Math.random() * cand.length)];
  }, [st.seen]);
  const [answer, setAnswer] = useState(() => pickWord());
  useEffect(() => { set(s => { const prev = s.seen.g5 || []; const base = prev.length >= ANSWERS.length ? [] : prev; return base.includes(answer) ? s : { ...s, seen: { ...s.seen, g5: [...base, answer] } }; }); }, [answer]); // eslint-disable-line
  const [rows, setRows] = useState([]); const [cur, setCur] = useState('');
  const [status, setStatus] = useState('play');
  const [shakeRow, setShakeRow] = useState(false); const [reveal, setReveal] = useState(-1);
  const [burst, setBurst] = useState(0); const [showEnd, setShowEnd] = useState(false);
  const [hint, setHint] = useState(null); const [lastPts, setLastPts] = useState(0);
  const busy = useRef(false);
  const [fx, say, clearFx] = useFx(); const [streak, setStreak] = useState(0);
  const timers = useRef([]); useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // partida a medias (mientras se destapa una fila no se toca)
  usePartida('g5', phase === 'done' ? false : phase === 'play' && reveal === -1 ? { team, turn, scores, solved, answer, rows, status, hint, streak } : null);
  const resume = p => { setTeam(p.team); setTurn(p.turn); setScores(p.scores); setSolved(p.solved); setAnswer(p.answer); setRows(p.rows); setCur(''); setStatus(p.status); setHint(p.hint); setStreak(p.streak); setShowEnd(p.status !== 'play'); setHandoff(p.team.length > 1 && p.status === 'play'); setPhase('play'); };

  const letters = useMemo(() => { const m = {}; rows.forEach(({ w, res }, ri) => { if (ri === reveal) return; w.split('').forEach((ch, i) => { if (!m[ch] || RANK[res[i]] > RANK[m[ch]]) m[ch] = res[i]; }); }); return m; }, [rows, reveal]);

  const submit = useCallback(() => {
    if (status !== 'play' || busy.current) return;
    if (cur.length < 5) { setShakeRow(true); setTimeout(() => setShakeRow(false), 450); buzz(30); toast('Faltan letras'); return; }
    if (!VALID_SET.has(cur)) { setShakeRow(true); setTimeout(() => setShakeRow(false), 450); toast('No está en el diccionario'); sfx('bad', st.sound); buzz([40, 40, 40]); return; }
    const res = evaluate(cur, answer); const nr = [...rows, { w: cur, res }]; const ri = rows.length;
    busy.current = true; setRows(nr); setCur(''); setReveal(ri);
    // cada casilla suena al destaparse: más aguda cuanto más acierta
    if (!calm()) res.forEach((r, i) => timers.current.push(setTimeout(() => { if (r === 'absent') sfx('tick', st.sound); else sfx('combo', st.sound, r === 'correct' ? 3 + i : i); }, i * 260 + 220)));
    setTimeout(() => {
      setReveal(-1); busy.current = false;
      const win = cur === answer;
      if (win || nr.length === 6) {
        const pts = win ? Math.max(50, wordleScore(nr.length) - (hint ? 100 : 0)) : 0;
        setStatus(win ? 'won' : 'lost'); setLastPts(pts);
        if (!multi) set(s => addSolo(s, 'g5', win ? `Acertada en ${nr.length} ${nr.length === 1 ? 'intento' : 'intentos'}` : `No acertada: ${answer.toUpperCase()}`));
        setScores(s => ({ ...s, [player.id]: (s[player.id] || 0) + pts }));
        if (win) setSolved(s => ({ ...s, [player.id]: (s[player.id] || 0) + 1 }));
        if (win) {
          const ns = multi ? 0 : streak + 1; setStreak(ns); setBurst(b => b + 1); sfx('great', st.sound); buzz([30, 40, 30, 40, 80]);
          say(ns > 1 ? `¡${ns} seguidas!` : ['¡Increíble!', '¡Genial!', '¡Brillante!', '¡Muy bien!', '¡Bien!', '¡Por los pelos!'][nr.length - 1], { banner: true });
        } else { setStreak(0); sfx('bad', st.sound); buzz(150); say('¡Casi!', { banner: true, tone: 'bad' }); }
        setTimeout(() => setShowEnd(true), win ? 1300 : 900);
      } else {
        const g = res.filter(r => r === 'correct').length; if (g >= 3) say(`¡${g} en su sitio!`);
      }
    }, 5 * 260 + 250);
  }, [cur, answer, rows, status, st.sound, player.id, toast, hint, streak, multi, say]);

  const press = useCallback((k) => {
    if (status !== 'play' || busy.current || handoff) return;
    if (k === 'enter') return submit();
    if (k === 'back') return setCur(c => c.slice(0, -1));
    const ch = norm(k); if (/^[a-zñ]$/.test(ch)) setCur(c => c.length < 5 ? c + ch : c);
  }, [status, submit, handoff]);

  const wordNo = turn + 1;
  const total = multi ? WORDS_EACH * players.length : Infinity;
  const next = () => {
    if (multi && turn + 1 >= total) { setPhase('done'); setShowEnd(false); return; }
    setTurn(t => t + 1); setAnswer(pickWord()); setRows([]); setCur(''); setStatus('play'); setShowEnd(false); setHint(null); setBurst(0); clearFx();
    if (multi) setHandoff(true);
  };
  useEffect(() => {
    const h = (e) => { if (phase !== 'play' || handoff || e.metaKey || e.ctrlKey || e.altKey || e.target.tagName === 'INPUT') return;
      if (e.key === 'Enter') { e.preventDefault(); if (status !== 'play') next(); else press('enter'); }
      else if (e.key === 'Backspace') press('back'); else if (e.key.length === 1) press(e.key); };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  });
  const giveHint = () => {
    if (hint || status !== 'play') return;
    const known = new Set(); rows.forEach(({ w, res }) => w.split('').forEach((c, i) => res[i] === 'correct' && known.add(i)));
    const pos = [0, 1, 2, 3, 4].filter(i => !known.has(i)); const i = pos[Math.floor(Math.random() * pos.length)];
    setHint({ i, ch: answer[i] }); toast(`Pista: la letra ${i + 1} es «${answer[i].toUpperCase()}» (−100 pts si aciertas)`);
  };
  const restart = (ids) => { setTeam(ids); setTurn(0); setScores({}); setSolved({}); setAnswer(pickWord()); setRows([]); setCur(''); setStatus('play'); setShowEnd(false); setHint(null); setStreak(0); setBurst(0); clearFx(); setHandoff(ids.length > 1); setPhase('play'); };

  /* ---------- Elegir jugadores ---------- */
  if (phase === 'setup') { const P = POSTER.g5; return <div className="max-w-2xl mx-auto animate-rise">
    <button type="button" onClick={onExit} className="mb-4 h-11 pl-2 pr-4 inline-flex items-center gap-1 rounded-2xl glass font-semibold text-sm" aria-label="Volver al inicio"><ChevronLeft className="w-5 h-5" />Inicio</button>
    <div className={`relative overflow-clip rounded-[32px] bg-gradient-to-br ${P.bg} text-white p-7 sm:p-10 shadow-2xl ${P.glow} grain`}>
      <PosterArt id="g5" className="absolute -right-6 -bottom-6 w-[60%] sm:w-[46%] max-w-[340px] pointer-events-none" />
      <div className="relative max-w-[58%]"><span className="inline-flex px-3 h-8 items-center rounded-full bg-white/20 backdrop-blur text-xs font-bold uppercase tracking-[0.16em]">Palabras de 5 letras</span>
        <h2 className="font-display mt-3 text-5xl sm:text-6xl font-extrabold tracking-tight leading-[0.95]">Wordle</h2>
        <p className="mt-3 text-white/90 text-lg leading-snug">Seis intentos para adivinar la palabra. Verde: en su sitio. Amarillo: está, pero en otro sitio.</p></div>
    </div>
    <div className="mt-4 rounded-[24px] border border-stone-200/80 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] backdrop-blur p-6 sm:p-8 space-y-5">
      <Seguir gid="g5" onResume={resume} />
      <WhoPlays st={st} set={set} {...T} />
      <p className="text-sm text-stone-600 dark:text-slate-400">{T.mode === 'grupo' ? `Con amigos: ${WORDS_EACH} palabras cada uno, por turnos. Más puntos cuantos menos intentos (700 a la primera, 200 a la sexta).` : 'Solo: palabras infinitas. Más puntos cuantos menos intentos.'}</p>
      <button type="button" onClick={() => { if (!T.ok) { toast('Elige al menos dos jugadores, o juega solo.'); return; } T.remember(); restart(T.ids); }} className={`w-full h-16 rounded-2xl bg-gradient-to-r ${P.bg} text-white font-display font-extrabold text-xl flex items-center justify-center gap-2 shadow-xl ${P.glow} active:scale-[.98] transition`}><Play className="w-6 h-6 fill-current" />¡A jugar!</button>
    </div></div>; }

  /* ---------- Resultado final (con amigos) ---------- */
  if (phase === 'done') return <div className="max-w-2xl mx-auto">
    <Results record gid="g5" st={st} set={set} players={players} scores={scores} extra={Object.fromEntries(players.map(p => [p.id, `${p.name}: ${solved[p.id] || 0}/${WORDS_EACH}`]))} onAgain={() => restart(team)} onChange={() => setPhase('setup')} onExit={onExit} /></div>;

  const grid = Array.from({ length: 6 }, (_, ri) => {
    const row = rows[ri]; const isCur = ri === rows.length && status === 'play';
    return <div key={ri} className={`grid grid-cols-5 gap-1.5 sm:gap-2 ${isCur && shakeRow ? 'animate-shake' : ''}`}>
      {Array.from({ length: 5 }, (_, ci) => {
        const ch = row ? row.w[ci] : isCur ? cur[ci] : '';
        const st8 = row ? row.res[ci] : null; const flipping = ri === reveal;
        const hintGhost = isCur && !cur[ci] && hint?.i === ci;
        return <div key={ci} className={`aspect-square grid place-items-center rounded-lg border-2 text-[min(8vw,34px)] font-extrabold uppercase select-none shadow-sm
          ${st8 ? (flipping ? `animate-flip ${TILE[st8]}` : `${TILE[st8]} ${status === 'won' && ri === rows.length - 1 ? 'animate-bounce-tile' : ''}`)
            : ch ? 'border-stone-500 dark:border-slate-400 animate-pop-sm bg-white dark:bg-white/10' : 'border-stone-300 dark:border-white/10 bg-white/70 dark:bg-white/[0.03]'}`}
          style={{ animationDelay: flipping ? `${ci * 260}ms` : status === 'won' ? `${ci * 90}ms` : undefined, animationFillMode: flipping ? 'backwards' : undefined }}>
          {hintGhost ? <span className="text-cyan-500/50">{hint.ch}</span> : ch}</div>; })}
    </div>; });

  return <div className="max-w-lg mx-auto relative">
    <div className="flex items-center gap-2 mb-3">
      <button type="button" onClick={onExit} className="h-11 w-11 grid place-items-center rounded-2xl glass" aria-label="Salir al inicio" title="Salir (la puntuación se borra)"><X className="w-5 h-5" /></button>
      <div className="flex-1 text-center"><h1 className="font-display text-3xl font-extrabold tracking-[0.18em] uppercase bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 bg-clip-text text-transparent">Wordle</h1>
        <p className="text-xs text-stone-600 dark:text-slate-400">{multi ? `Palabra ${wordNo} de ${total}` : `Palabra nº ${wordNo}${streak > 1 ? ` · 🔥 ${streak} seguidas` : ''}`}</p></div>
      {!multi ? <span className="h-11 px-3 grid place-items-center rounded-2xl glass text-sm font-extrabold tabular-nums">{fmt(scores[player.id] || 0)} pts</span>
        : <button type="button" onClick={giveHint} disabled={!!hint || status !== 'play' || handoff} className="h-11 w-11 grid place-items-center rounded-2xl glass disabled:opacity-30" aria-label="Pista" title="Pista (−100 pts)"><Lightbulb className="w-5 h-5" /></button>}
    </div>
    {multi && <Scoreboard players={players} scores={scores} current={player.id} gid="g5" />}
    {handoff ? <Handoff player={player} gid="g5" onReady={() => setHandoff(false)} label={`Palabra ${wordNo} de ${total}`} /> : <>
      {!multi && <div className="flex justify-end -mt-1 mb-2"><button type="button" onClick={giveHint} disabled={!!hint || status !== 'play'} className="h-11 px-4 rounded-full glass text-xs font-bold flex items-center gap-1 disabled:opacity-40"><Lightbulb className="w-3.5 h-3.5" />Pista (−100)</button></div>}
      <div className={`wordle-tablero ${multi ? 'multi' : ''} relative w-full mx-auto space-y-1.5 sm:space-y-2`} style={{ maxWidth: `min(350px, calc((100dvh - ${multi ? 520 : 470}px) * 0.84))` }}>{fx}<Burst k={burst} big />{grid}</div>
      <div className="teclado wordle-teclado movil-ancho mt-5 space-y-2 select-none">
        {ROWS.map((r, ri) => <div key={ri} className="flex justify-center gap-1 sm:gap-1.5">
          {ri === 2 && <button type="button" onClick={() => press('enter')} className="h-[min(3.5rem,7.2dvh)] px-2 sm:px-3 rounded-lg bg-stone-300 dark:bg-white/15 font-bold text-xs sm:text-sm active:scale-95 flex items-center" aria-label="Enviar"><CornerDownLeft className="w-5 h-5 sm:hidden" /><span className="hidden sm:inline">ENVIAR</span></button>}
          {r.split('').map(k => <button type="button" key={k} onClick={() => press(k)} className={`h-[min(3.5rem,7.2dvh)] flex-1 max-w-[44px] rounded-lg font-bold uppercase text-[17px] shadow-[0_2px_0_rgba(0,0,0,.12)] active:translate-y-0.5 active:shadow-none transition-colors duration-300 ${letters[k] ? KEY[letters[k]] : 'bg-white dark:bg-white/10'}`}>{k}</button>)}
          {ri === 2 && <button type="button" onClick={() => press('back')} className="h-[min(3.5rem,7.2dvh)] px-3 rounded-lg bg-stone-300 dark:bg-white/15 active:scale-95" aria-label="Borrar letra"><Delete className="w-5 h-5" /></button>}
        </div>)}
      </div>
      <p className="wordle-nota text-center text-xs text-stone-600 dark:text-slate-400 mt-4">Las tildes no cuentan; la ñ sí.</p>
    </>}

    {showEnd && <div className="fixed inset-0 z-[55] grid place-items-end sm:place-items-center bg-slate-950/50 backdrop-blur-sm animate-fade">
      <div className="w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#11112a] p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl animate-sheet">
        <div className="text-center">
          {multi && <div className="flex items-center justify-center gap-2 mb-2"><Avatar p={player} size={26} /><span className="font-bold">{player.name}</span></div>}
          <div className="text-sm font-semibold text-stone-600 dark:text-slate-400">{status === 'won' ? `¡Acertada en ${rows.length} ${rows.length === 1 ? 'intento' : 'intentos'}!` : 'Esta vez no. La palabra era:'}</div>
          <div className="mt-3 flex justify-center gap-1.5">{answer.split('').map((c, i) => <span key={i} className="h-12 w-12 grid place-items-center rounded-lg bg-emerald-500 text-white text-2xl font-black uppercase animate-flip" style={{ animationDelay: `${i * 90}ms`, animationFillMode: 'backwards' }}>{c}</span>)}</div>
          <div className={`mt-3 font-display text-4xl font-extrabold tabular-nums ${lastPts ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-600 dark:text-slate-400'}`}>+{lastPts} pts</div>
        </div>
        {claude && <div className="mt-4"><DeepDive claude={claude} prompt={`En español de España y en 3-4 frases, explica qué significa la palabra «${answer}», su origen (etimología) si es conocido y da un ejemplo de uso. Si la palabra lleva tilde en su forma correcta, escríbela con ella. Sin markdown.`} /></div>}
        <button type="button" onClick={next} className="mt-5 w-full h-12 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 text-white font-bold flex items-center justify-center gap-2"><RotateCcw className="w-4 h-4" />
          {multi ? (turn + 1 >= total ? 'Ver resultados' : `Turno de ${players[(turn + 1) % players.length].name}`) : 'Siguiente palabra'}</button>
      </div></div>}
  </div>;
}
