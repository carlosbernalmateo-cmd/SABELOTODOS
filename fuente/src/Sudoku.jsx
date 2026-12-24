import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ShareButton } from './share.jsx';
import { ChevronLeft, Undo2, Eraser, Pencil, Lightbulb, Timer, Heart, Trophy, RotateCcw, Grid3x3, Play } from 'lucide-react';
import { generate, BOX, cluesForLevel, techForLevel, TECH_NAME } from './sudoku.js';
import { Wand2, Loader2 } from 'lucide-react';
import { sfx, fmt, sudokuScore, buzz } from './core.js';
import { useFx } from './juice.jsx';
import { Avatar, Burst, useUI } from './ui.jsx';
import { WhoPlays, useTeam } from './players.jsx';
import { POSTER, PosterArt } from './art.jsx';
import { X, Home } from 'lucide-react';
import { useSolo } from './partida.js';

const LEVEL_NAME = (l) => l <= 3 ? 'Iniciación' : l <= 5 ? 'Fácil' : l <= 8 ? 'Medio' : l <= 10 ? 'Difícil' : l <= 13 ? 'Experto' : 'Diabólico';
const LEVEL_COLOR = (l) => l <= 3 ? 'from-emerald-400 to-teal-500' : l <= 5 ? 'from-sky-400 to-cyan-500' : l <= 8 ? 'from-indigo-400 to-violet-500' : l <= 10 ? 'from-amber-400 to-orange-500' : l <= 13 ? 'from-rose-500 to-pink-600' : 'from-slate-800 via-red-900 to-black';
const MAX_ERR = 3, MAX_HINTS = 3;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const peers = (i) => { const r = (i / 9) | 0, c = i % 9, b = BOX(r, c); const out = []; for (let j = 0; j < 81; j++) { const rj = (j / 9) | 0, cj = j % 9; if (j !== i && (rj === r || cj === c || BOX(rj, cj) === b)) out.push(j); } return out; };
const PEERS = Array.from({ length: 81 }, (_, i) => peers(i));

function newGame(level, pid) {
  const g = generate(level);
  return { level, pid, tech: g.tech, puzzle: g.puzzle, solution: g.solution, values: g.puzzle.slice(), notes: new Array(81).fill(0), errors: 0, hints: 0, secs: 0, history: [], status: 'play', sel: g.puzzle.findIndex(v => !v) };
}

export default function SudokuGame({ st, set, onExit }) {
  const { confirm, toast } = useUI();
  const T = useTeam(st, set, true);
  const saved = st.sudoku && st.players.some(p => p.id === st.sudoku.pid) ? st.sudoku : null;
  const game = saved;
  const player = (game && st.players.find(p => p.id === game.pid)) || st.players.find(p => p.id === T.ids[0]) || st.players.find(p => p.id === st.soloId) || st.players[0];
  const [pick, setPick] = useState(!game);
  const [notesMode, setNotesMode] = useState(false);
  const [burst, setBurst] = useState(0);
  const [bad, setBad] = useState(-1);
  const [fx, say, clearFx] = useFx(); const combo = React.useRef(0);
  const [wave, setWave] = useState(null); const waveT = React.useRef(0);
  useEffect(() => () => clearTimeout(waveT.current), []);
  // onda desde la casilla recién puesta por las filas, columnas o cajas que se han cerrado; devuelve cuántas
  const celebrate = (values, sol, i) => {
    const r = (i / 9) | 0, c = i % 9, b = BOX(r, c); const all = Array.from({ length: 81 }, (_, j) => j);
    const full = [all.filter(j => ((j / 9) | 0) === r), all.filter(j => j % 9 === c), all.filter(j => BOX((j / 9) | 0, j % 9) === b)].filter(u => u.every(j => values[j] === sol[j]));
    if (!full.length) return 0;
    const map = new Map(full.flat().map(j => [j, (Math.abs(((j / 9) | 0) - r) + Math.abs(j % 9 - c)) * 45]));
    clearTimeout(waveT.current); setWave(map); waveT.current = setTimeout(() => setWave(null), 1300);
    return full.length;
  };
  // acierto: racha, letreros y sonido según lo que se haya completado
  const praise = (values, sol, i) => {
    combo.current += 1; const units = celebrate(values, sol, i); const n = values[i];
    const digit = values.filter((v, k) => v === n && v === sol[k]).length === 9;
    if (units > 1) say('¡Doble!', { banner: true }); else if (digit) say(`¡Los nueve ${n}!`, { banner: true });
    else if (units) say('¡Completado!', { banner: true }); else if (combo.current >= 3 && combo.current % 3 === 0) say(`¡Racha x${combo.current}!`, { banner: true });
    if (units || digit) { sfx('great', st.sound); buzz([20, 30, 40]); } else { sfx('combo', st.sound, combo.current - 1); buzz(10); }
  };
  const upd = useCallback((f) => set(s => ({ ...s, sudoku: f(s.sudoku) })), [set]);
  useSolo(set, 'g6', !!game && game.status !== 'play', () => `Nivel ${game.level} · ${game.status === 'won' ? 'resuelto' : 'perdido'}`);

  // cronómetro
  useEffect(() => {
    if (!game || game.status !== 'play' || pick) return;
    const t = setInterval(() => { if (!document.hidden) upd(g => g && g.status === 'play' ? { ...g, secs: g.secs + 1 } : g); }, 1000);
    return () => clearInterval(t);
  }, [game?.status, pick, upd]);

  const [loading, setLoading] = useState(0);
  const start = async (level, pid) => {
    const empezado = game?.status === 'play' && (game.values.some((v, i) => v !== game.puzzle[i]) || game.notes.some(Boolean));
    if (empezado && !(await confirm({ title: '¿Empezar otro sudoku?', msg: `Se perderá el de nivel ${game.level} que tienes a medias.`, ok: 'Empezar otro' }))) return;
    const who = pid || (T.ok ? T.ids[0] : st.soloId); T.remember(); setLoading(level);
    setTimeout(() => { const g = newGame(level, who); combo.current = 0; setWave(null); setBurst(0); clearFx(); set(s => ({ ...s, sudoku: g, sudokuLevel: level })); setPick(false); setNotesMode(false); setLoading(0); }, 60); };
  const autoNotes = () => { if (!game || game.status !== 'play') return; const notes = game.values.map((v, i) => { if (v) return 0; let m = 0x3fe; PEERS[i].forEach(j => { const w = game.values[j]; if (w && w === game.solution[j]) m &= ~(1 << w); }); return m; });
    upd(g => ({ ...g, notes, history: [...g.history.slice(-200), { batch: g.notes.slice() }] })); toast('Candidatos anotados en todas las casillas vacías.'); };

  const finish = (g, won) => {
    const pts = won ? Math.max(50, sudokuScore(g.level, g.secs, g.errors) - g.hints * 50) : 0;
    if (won) { setBurst(b => b + 1); sfx('end', st.sound); } else sfx('bad', st.sound);
    return pts;
  };

  const place = useCallback((n) => {
    if (!game || game.status !== 'play') return;
    const i = game.sel; if (i < 0 || game.puzzle[i]) return;
    if (notesMode && n) {
      if (game.values[i]) return;
      upd(g => { const notes = g.notes.slice(); notes[i] ^= (1 << n); return { ...g, notes, history: [...g.history.slice(-200), { i, v: g.values[i], nt: g.notes[i] }] }; });
      sfx('tick', st.sound); return;
    }
    if (n === 0) { upd(g => { const values = g.values.slice(), notes = g.notes.slice(); const h = { i, v: values[i], nt: notes[i] }; values[i] = 0; notes[i] = 0; return { ...g, values, notes, history: [...g.history.slice(-200), h] }; }); return; }
    if (game.values[i] === n) return;
    const correct = game.solution[i] === n;
    const g = game; const values = g.values.slice(), notes = g.notes.slice();
    const h = { i, v: values[i], nt: notes[i], peersNotes: correct ? PEERS[i].map(j => [j, notes[j]]) : null };
    values[i] = n; notes[i] = 0;
    if (correct) PEERS[i].forEach(j => { notes[j] &= ~(1 << n); });
    const errors = g.errors + (correct ? 0 : 1);
    const won = values.every((v, k) => v === g.solution[k]);
    const status = won ? 'won' : errors >= MAX_ERR ? 'lost' : 'play';
    const next = { ...g, values, notes, errors, status, history: [...g.history.slice(-200), h] };
    if (!correct) { combo.current = 0; setBad(i); setTimeout(() => setBad(-1), 500); sfx('bad', st.sound); buzz([60, 40, 60]); say('−1 ♥', { tone: 'bad' }); }
    else if (!won) praise(values, g.solution, i);
    if (status !== 'play') next.pts = finish(next, status === 'won');
    upd(() => next);
  }, [game, notesMode, upd, st.sound, say]);

  const undo = () => upd(g => {
    if (!g || g.status !== 'play' || !g.history.length) return g;
    const h = g.history[g.history.length - 1];
    if (h.batch) return { ...g, notes: h.batch, history: g.history.slice(0, -1) };
    const values = g.values.slice(), notes = g.notes.slice();
    values[h.i] = h.v; notes[h.i] = h.nt; if (h.peersNotes) h.peersNotes.forEach(([j, nt]) => { notes[j] = nt; });
    return { ...g, values, notes, sel: h.i, history: g.history.slice(0, -1) };
  });
  const hint = () => {
    if (!game || game.status !== 'play') return;
    if (game.hints >= MAX_HINTS) { toast(`Máximo ${MAX_HINTS} pistas por sudoku.`); return; }
    let i = game.sel;
    if (i < 0 || game.puzzle[i] || game.values[i] === game.solution[i]) { const empties = game.values.map((v, k) => v === game.solution[k] ? -1 : k).filter(k => k >= 0); i = empties[Math.floor(Math.random() * empties.length)]; }
    if (i == null || i < 0) return;
    const n = game.solution[i]; const g = game;
    const values = g.values.slice(), notes = g.notes.slice(); const h = { i, v: values[i], nt: notes[i], peersNotes: PEERS[i].map(j => [j, notes[j]]) };
    values[i] = n; notes[i] = 0; PEERS[i].forEach(j => { notes[j] &= ~(1 << n); });
    const won = values.every((v, k) => v === g.solution[k]);
    const next = { ...g, values, notes, sel: i, hints: g.hints + 1, status: won ? 'won' : 'play', history: [...g.history, h] };
    if (won) next.pts = finish(next, true);
    upd(() => next);
    toast('Pista: −50 pts al terminar.');
  };

  useEffect(() => {
    const k = (e) => {
      if (pick || !game || e.target.tagName === 'INPUT') return;
      if (/^[1-9]$/.test(e.key)) { place(+e.key); return; }
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { place(0); return; }
      if (e.key.toLowerCase() === 'n') { setNotesMode(m => !m); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
      const mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (mv) { e.preventDefault(); upd(g => { let s = g.sel < 0 ? 0 : g.sel; const r = (s / 9) | 0, c = s % 9;
        if (mv === -1 && c === 0 || mv === 1 && c === 8 || mv === -9 && r === 0 || mv === 9 && r === 8) return g; return { ...g, sel: s + mv }; }); }
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  /* ---------- Selector de nivel ---------- */
  if (pick || !game) { const P = POSTER.g6; return <div className="max-w-3xl mx-auto animate-rise">
    <button type="button" onClick={onExit} className="mb-4 h-11 pl-2 pr-4 inline-flex items-center gap-1 rounded-2xl glass font-semibold text-sm" aria-label="Volver al inicio"><ChevronLeft className="w-5 h-5" />Inicio</button>
    <div className={`relative overflow-clip rounded-[32px] bg-gradient-to-br ${P.bg} text-white p-7 sm:p-10 shadow-2xl ${P.glow} grain mb-4`}>
      <PosterArt id="g6" className="absolute -right-6 -bottom-6 w-[58%] sm:w-[44%] max-w-[340px] pointer-events-none" />
      <div className="relative max-w-[58%] max-[420px]:max-w-[72%]"><span className="inline-flex px-3 h-8 items-center rounded-full bg-white/20 backdrop-blur text-xs font-bold uppercase tracking-[0.16em]">15 niveles · solución única</span>
        <h2 className="font-display mt-3 text-5xl sm:text-6xl font-extrabold tracking-tight leading-[0.95]">Sudoku</h2>
        <p className="mt-3 text-white/90 text-lg leading-snug">Del nivel 1 (iniciación) al 15 (diabólico). Desde el 11 hacen falta técnicas avanzadas. Con notas automáticas, deshacer y pistas.</p></div>
    </div>
    <div className="rounded-[24px] border border-stone-200/80 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] backdrop-blur p-5 sm:p-6 mb-4"><WhoPlays st={st} set={set} {...T} single /></div>
    {loading > 0 && <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/50 backdrop-blur-sm animate-fade"><div className="rounded-3xl bg-white dark:bg-[#11112a] p-8 text-center shadow-2xl"><Loader2 className="w-10 h-10 mx-auto animate-spin text-rose-500" /><div className="font-display text-xl font-extrabold mt-3">Creando sudoku de nivel {loading}</div><div className="text-sm text-stone-600 dark:text-slate-400 mt-1">Buscando uno con solución única{techForLevel(loading) ? ' y la dificultad exigida' : ''}…</div></div></div>}
    {game && game.status === 'play' && <button type="button" onClick={() => setPick(false)} className="w-full mb-4 p-4 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 flex items-center gap-3 font-semibold shadow-lg"><Play className="w-5 h-5 fill-current" />Continuar el sudoku de nivel {game.level} de {player.name} ({mmss(game.secs)})</button>}
    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
      {Array.from({ length: 15 }, (_, i) => i + 1).map(l => <button type="button" key={l} onClick={() => start(l)} style={{ animationDelay: `${l * 25}ms` }}
        className="group relative aspect-square rounded-3xl overflow-clip text-left p-3 text-white shadow-md hover:-translate-y-1 hover:shadow-xl active:scale-95 transition animate-rise">
        <div className={`absolute inset-0 bg-gradient-to-br ${LEVEL_COLOR(l)}`} />
        <svg viewBox="0 0 30 30" className="absolute -right-3 -bottom-3 w-20 h-20 opacity-20 group-hover:rotate-6 transition" fill="none" stroke="white" strokeWidth="1.5"><rect x="1" y="1" width="28" height="28" rx="2" /><path d="M10.3 1v28M19.6 1v28M1 10.3h28M1 19.6h28" /></svg>
        <div className="relative h-full flex flex-col">
          <span className="text-4xl font-black leading-none">{l}</span>
          <span className="text-xs font-semibold opacity-90 mt-1">{LEVEL_NAME(l)}</span>
          <span className="mt-auto text-[11px] opacity-80 leading-tight">{cluesForLevel(l)} números{techForLevel(l) === 2 ? <span className="max-sm:hidden"> · avanzado</span> : ''}</span>
        </div>
      </button>)}
    </div>
    <div className="mt-5 text-sm text-stone-600 dark:text-slate-400 space-y-1">
      <p>Puntuación: 200 + 100 × nivel, más un bonus si terminas rápido. Cada error resta 100 y cada pista, 50. Con {MAX_ERR} errores pierdes. La puntuación no se guarda: es solo para esta partida.</p>
      <p className="hidden md:block">Teclado: 1-9 para escribir, flechas para moverte, N para notas, Ctrl+Z para deshacer, Supr para borrar.</p>
    </div>
  </div>; }

  /* ---------- Tablero ---------- */
  const sel = game.sel; const selVal = sel >= 0 ? game.values[sel] : 0;
  const sr = (sel / 9) | 0, sc = sel % 9, sb = sel >= 0 ? BOX(sr, sc) : -1;
  const counts = Array(10).fill(0); game.values.forEach((v, i) => { if (v && v === game.solution[i]) counts[v]++; });
  const over = game.status !== 'play';
  return <div className="max-w-5xl mx-auto">
    <div className="sudoku-cab flex items-center gap-3 mb-4">
      <button type="button" onClick={onExit} className="h-11 w-11 grid place-items-center rounded-2xl glass" aria-label="Salir al inicio" title="Salir (la partida queda guardada)"><X className="w-5 h-5" /></button>
      <button type="button" onClick={() => setPick(true)} className="h-11 px-3 hidden sm:grid place-items-center rounded-2xl glass text-sm font-semibold" aria-label="Elegir nivel">Niveles</button>
      <div className="min-w-0 flex-1"><h1 className="font-display text-xl font-extrabold tracking-tight truncate">Nivel {game.level} <span className="text-sm font-bold text-rose-600">{LEVEL_NAME(game.level)}</span></h1><p className="hidden sm:block text-xs text-stone-600 dark:text-slate-400 truncate">{TECH_NAME[game.tech ?? techForLevel(game.level)]}</p></div>
      <div className="ml-auto flex items-center gap-1.5 shrink-0">
        <span className="flex items-center gap-1 h-9 px-3 rounded-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 text-sm font-bold tabular-nums"><Timer className="w-4 h-4 text-stone-600 dark:text-slate-400" />{mmss(game.secs)}</span>
        <span className="flex items-center gap-0.5 h-9 px-3 rounded-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800" title="Errores">{Array.from({ length: MAX_ERR }, (_, i) => <Heart key={i} className={`w-4 h-4 ${i < MAX_ERR - game.errors ? 'text-rose-500 fill-rose-500' : 'text-stone-300 dark:text-slate-700'}`} />)}</span>
      </div>
    </div>
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      <div className="movil-ancho relative w-full lg:w-auto lg:flex-1 max-w-[620px] mx-auto">
        {fx}<Burst k={burst} big />
        <div style={{ gridTemplateColumns: "repeat(9, minmax(0, 1fr))", gridTemplateRows: "repeat(9, minmax(0, 1fr))" }} className="grid aspect-square rounded-2xl overflow-clip border-[3px] border-stone-900 dark:border-slate-200 bg-[#fffdf8] dark:bg-slate-900 shadow-xl select-none">
          {game.values.map((v, i) => {
            const r = (i / 9) | 0, c = i % 9, given = !!game.puzzle[i], wrong = v && v !== game.solution[i];
            const inLine = sel >= 0 && (r === sr || c === sc || BOX(r, c) === sb);
            const same = selVal && v === selVal;
            const bg = i === sel ? 'bg-rose-300 dark:bg-rose-500/55 ring-2 ring-inset ring-rose-500 z-10' : same ? 'bg-rose-200 dark:bg-rose-500/30' : inLine ? 'bg-sky-100 dark:bg-sky-400/15' : (((r / 3) | 0) + ((c / 3) | 0)) % 2 ? 'bg-stone-200/60 dark:bg-white/[0.06]' : '';
            return <button type="button" key={i} onClick={() => upd(g => ({ ...g, sel: i }))} aria-label={`Fila ${r + 1}, columna ${c + 1}${v ? `, ${v}` : ', vacía'}`}
              className={`relative min-h-0 min-w-0 grid place-items-center transition-colors duration-100 ${bg} ${c % 3 === 2 && c < 8 ? 'border-r-[3px] border-r-stone-900 dark:border-r-slate-200' : c < 8 ? 'border-r border-r-stone-400 dark:border-r-slate-600' : ''} ${r % 3 === 2 && r < 8 ? 'border-b-[3px] border-b-stone-900 dark:border-b-slate-200' : r < 8 ? 'border-b border-b-stone-400 dark:border-b-slate-600' : ''} ${bad === i ? 'animate-shake' : ''} ${wave?.has(i) ? 'fx-wave' : ''}`} style={wave?.has(i) ? { animationDelay: `${wave.get(i)}ms` } : undefined}>
              {v ? <span className={`text-[min(7vw,36px)] leading-none ${given ? 'font-bold text-stone-900 dark:text-white' : wrong ? 'font-semibold text-rose-600' : 'font-semibold text-indigo-600 dark:text-indigo-300 animate-pop-sm'}`}>{v}</span>
                : game.notes[i] ? <span className="absolute inset-0.5 grid grid-cols-3 grid-rows-3">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <span key={n} className={`grid place-items-center text-[min(2.6vw,12px)] leading-none font-semibold ${game.notes[i] & (1 << n) ? (selVal === n ? 'text-rose-600' : 'text-stone-600 dark:text-slate-400') : 'text-transparent'}`}>{n}</span>)}</span> : null}
            </button>; })}
        </div>
        {over && <div className="absolute inset-0 grid place-items-center rounded-2xl bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm animate-fade">
          <div className="text-center p-6">
            {game.status === 'won' ? <><Trophy className="w-14 h-14 mx-auto text-amber-500 animate-float" /><h2 className="text-3xl font-black mt-2">¡Resuelto!</h2>
              <p className="text-stone-600 dark:text-slate-400 mt-1">Nivel {game.level} en {mmss(game.secs)} · {game.errors} {game.errors === 1 ? 'error' : 'errores'}{game.hints ? ` · ${game.hints} pistas` : ''}</p>
              <div className="text-4xl font-black text-rose-600 tabular-nums mt-3">+{fmt(game.pts || 0)} pts</div></>
              : <><h2 className="text-3xl font-black">Tres errores</h2><p className="text-stone-600 dark:text-slate-400 mt-1">Esta vez no ha podido ser.</p></>}
            <div className="mt-5 flex flex-col sm:flex-row gap-2 justify-center">
              {game.status === 'won' && game.level < 15 && <button type="button" onClick={() => start(game.level + 1, game.pid)} className="h-12 px-5 rounded-2xl bg-rose-600 text-white font-bold">Nivel {game.level + 1}</button>}
              <button type="button" onClick={() => start(game.level, game.pid)} className="h-12 px-5 rounded-2xl bg-stone-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center gap-2"><RotateCcw className="w-4 h-4" />Otro de nivel {game.level}</button>
              <button type="button" onClick={() => setPick(true)} className="h-12 px-5 rounded-2xl border border-stone-300 dark:border-slate-700 font-bold">Niveles</button>
              {game.status === 'won' && <ShareButton card={{ title: '¡Resuelto!', big: mmss(game.secs), lines: [`Nivel ${game.level} · ${fmt(game.pts || 0)} puntos`] }} className="h-12 px-5 rounded-2xl border border-stone-300 dark:border-slate-700 font-bold flex items-center justify-center gap-2" />}
            </div>
          </div></div>}
      </div>
      <div className="w-full lg:w-[300px] space-y-3">
        <div className="sudoku-utiles grid grid-cols-5 gap-1.5">
          {[[Undo2, 'Deshacer', undo, false], [Eraser, 'Borrar', () => place(0), false], [Pencil, `Notas ${notesMode ? 'ON' : 'OFF'}`, () => setNotesMode(m => !m), notesMode], [Wand2, 'Auto-notas', autoNotes, false], [Lightbulb, `Pista ${game.hints}/${MAX_HINTS}`, hint, false]].map(([I, l, f, on]) =>
            <button type="button" key={l} onClick={f} disabled={over} className={`flex flex-col items-center gap-1 py-2.5 rounded-2xl text-[11px] font-semibold transition disabled:opacity-40 ${on ? 'bg-rose-600 text-white' : 'bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 hover:bg-stone-100 dark:hover:bg-slate-800'}`}><I className="w-5 h-5" />{l}</button>)}
        </div>
        <div className="sudoku-num grid grid-cols-9 lg:grid-cols-3 gap-1.5 lg:gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <button type="button" key={n} onClick={() => place(n)} disabled={over || counts[n] >= 9}
            className={`relative h-14 lg:h-20 rounded-xl lg:rounded-2xl font-bold transition active:scale-95 disabled:opacity-25 ${notesMode ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30' : 'bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 hover:border-rose-400 text-indigo-700 dark:text-indigo-300'}`}>
            <span className="text-2xl lg:text-3xl">{n}</span><span className="absolute bottom-1 right-1.5 text-[10px] text-stone-600 dark:text-slate-400 font-semibold">{9 - counts[n]}</span></button>)}
        </div>
        <button type="button" onClick={() => setPick(true)} className="w-full h-11 rounded-2xl border border-stone-300 dark:border-slate-700 font-semibold text-sm flex items-center justify-center gap-2"><Grid3x3 className="w-4 h-4" />Cambiar de nivel</button>
      </div>
    </div>
  </div>;
}
