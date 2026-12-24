import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ShareButton } from './share.jsx';
import { ChevronLeft, Play, RotateCcw, Timer, Trophy, Settings2, Plus, Minus, X as Times, Divide } from 'lucide-react';
import { sfx } from './core.js';
import { Avatar, Burst, useUI } from './ui.jsx';
import { WhoPlays, useTeam } from './players.jsx';
import { useSolo } from './partida.js';

/* Cálculo rápido: como Zetamac. Por defecto, 120 s;
   suma (2–100) + (2–100), resta = suma al revés,
   multiplicación (2–12) × (2–100), división = multiplicación al revés. */
export const CALC_DEFAULT = {
  secs: 120,
  add: { on: true, a: [2, 100], b: [2, 100] },
  sub: { on: true },
  mul: { on: true, a: [2, 12], b: [2, 100] },
  div: { on: true },
};
const DURS = [30, 60, 120, 300];
const OPS = [
  ['add', 'Suma', Plus, '+'],
  ['sub', 'Resta', Minus, '−'],
  ['mul', 'Multiplicación', Times, '×'],
  ['div', 'División', Divide, '÷'],
];
const rnd = ([lo, hi]) => lo + Math.floor(Math.random() * (hi - lo + 1));
const cfgKey = c => [c.secs, ...OPS.map(([k]) => c[k].on ? 1 : 0), ...c.add.a, ...c.add.b, ...c.mul.a, ...c.mul.b].join('-');
const isDefault = c => cfgKey(c) === cfgKey(CALC_DEFAULT);

function makeProblem(c, prev) {
  const ops = OPS.map(([k]) => k).filter(k => c[k].on);
  for (let t = 0; t < 20; t++) {
    const op = ops[Math.floor(Math.random() * ops.length)];
    let x, y, ans;
    if (op === 'add' || op === 'sub') { const a = rnd(c.add.a), b = rnd(c.add.b); if (op === 'add') { x = a; y = b; ans = a + b; } else { x = a + b; y = a; ans = b; } }
    else { const a = rnd(c.mul.a), b = rnd(c.mul.b); if (op === 'mul') { x = a; y = b; ans = a * b; } else { x = a * b; y = a; ans = b; } }
    const p = { op, x, y, ans, sym: OPS.find(o => o[0] === op)[3] };
    if (!prev || prev.x !== p.x || prev.y !== p.y || prev.op !== p.op) return p;
  }
  return null;
}

function Range({ label, v, onChange }) {
  const fix = (i, val) => { const n = Math.max(0, Math.min(9999, parseInt(val, 10) || 0)); const r = [...v]; r[i] = n; onChange(r); };
  const cls = 'w-16 h-11 px-2 rounded-xl text-center font-bold tabular-nums bg-white dark:bg-slate-950 border border-stone-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/40';
  return <span className="inline-flex items-center gap-1.5 text-sm"><span className="sr-only">{label}</span>
    <input type="number" inputMode="numeric" aria-label={`${label}: mínimo`} value={v[0]} onChange={e => fix(0, e.target.value)} className={cls} />
    <span className="opacity-60">a</span>
    <input type="number" inputMode="numeric" aria-label={`${label}: máximo`} value={v[1]} onChange={e => fix(1, e.target.value)} className={cls} /></span>;
}

export default function CalculoGame({ st, set, onExit }) {
  const { toast } = useUI();
  const T = useTeam(st, set, true);
  const cfg = st.calcCfg || CALC_DEFAULT;
  const setCfg = f => set(s => ({ ...s, calcCfg: f(s.calcCfg || CALC_DEFAULT) }));
  const [phase, setPhase] = useState('setup'); // setup | play | end
  const [prob, setProb] = useState(null);
  const [val, setVal] = useState('');
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(cfg.secs);
  const [log, setLog] = useState([]); // {op,x,y,sym,ms}
  const [burst, setBurst] = useState(0);
  const [pid, setPid] = useState(null);
  const inp = useRef(null);
  const t0 = useRef(0); const bestBefore = useRef(0); const endAt = useRef(0); const pStart = useRef(0);
  const player = st.players.find(p => p.id === (pid || T.ids[0])) || st.players.find(p => p.id === st.soloId) || st.players[0];
  const rec = st.calcRec || {}; // { [pid]: { [cfgKey]: { best, games, hist: [score...] } } }
  const mine = rec[player?.id]?.[cfgKey(cfg)] || { best: 0, games: 0, hist: [] };
  useSolo(set, 'g12', phase === 'end', () => `${score} aciertos en ${cfg.secs} s${player && player.id !== st.soloId ? ' · ' + player.name : ''}`);

  const valid = useMemo(() => {
    const ops = OPS.filter(([k]) => cfg[k].on);
    if (!ops.length) return 'Activa al menos una operación.';
    for (const r of [cfg.add.a, cfg.add.b, cfg.mul.a, cfg.mul.b]) if (r[0] > r[1]) return 'En cada rango, el mínimo no puede ser mayor que el máximo.';
    if ((cfg.div.on) && cfg.mul.a[0] === 0) return 'Para dividir, el primer rango de la multiplicación debe empezar en 1 o más.';
    return '';
  }, [cfg]);

  const start = () => {
    if (valid) { toast(valid); return; }
    const who = T.ok ? T.ids[0] : st.soloId; setPid(who); T.remember();
    bestBefore.current = (st.calcRec || {})[who]?.[cfgKey(cfg)]?.best || 0;
    const p = makeProblem(cfg, null); setProb(p); setVal(''); setScore(0); setLog([]); setLeft(cfg.secs);
    t0.current = performance.now(); endAt.current = t0.current + cfg.secs * 1000; pStart.current = t0.current;
    setPhase('play'); setTimeout(() => inp.current?.focus(), 30);
  };

  // reloj: cuenta con el reloj real, no con los ticks
  useEffect(() => {
    if (phase !== 'play') return;
    const id = setInterval(() => {
      const ms = endAt.current - performance.now();
      if (ms <= 0) { clearInterval(id); setLeft(0); setPhase('end'); } else setLeft(Math.ceil(ms / 1000));
    }, 100);
    return () => clearInterval(id);
  }, [phase]);

  // al terminar, guardar el récord
  const saved = useRef(false);
  useEffect(() => {
    if (phase === 'play') saved.current = false;
    if (phase !== 'end' || saved.current || !player) return;
    saved.current = true;
    const k = cfgKey(cfg); const prevBest = bestBefore.current;
    set(s => { const r = { ...(s.calcRec || {}) }; const pr = { ...(r[player.id] || {}) }; const o = pr[k] || { best: 0, games: 0, hist: [] };
      pr[k] = { best: Math.max(o.best, score), games: o.games + 1, hist: [...o.hist, score].slice(-30) }; r[player.id] = pr; return { ...s, calcRec: r }; });
    if (score > prevBest && score > 0) { setBurst(b => b + 1); sfx('end', st.sound); } else sfx('tick', st.sound);
  }, [phase]);

  const onType = e => {
    const v = e.target.value.replace(/[^0-9]/g, '').slice(0, 7); setVal(v);
    if (prob && v !== '' && Number(v) === prob.ans) {
      const now = performance.now(); const ms = now - pStart.current; pStart.current = now;
      setLog(l => [...l, { ...prob, ms }]);
      setScore(s => s + 1); setVal(''); setProb(p => makeProblem(cfg, p)); sfx('tick', st.sound);
    }
  };

  const stop = () => setPhase('setup');
  const card = 'rounded-[24px] border border-stone-200/80 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] backdrop-blur p-5 sm:p-6';
  const pct = phase === 'play' ? left / cfg.secs : 1;

  if (phase === 'play') return <div className="max-w-xl mx-auto">
    <div className="flex items-center gap-3 mb-4">
      <button type="button" onClick={stop} className="h-11 px-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1 font-semibold" aria-label="Salir de la partida"><ChevronLeft className="w-5 h-5" />Salir</button>
      <div className="ml-auto flex items-center gap-4 font-display font-extrabold text-xl tabular-nums">
        <span className={`flex items-center gap-1.5 ${left <= 10 ? 'text-rose-600' : ''}`}><Timer className="w-5 h-5" />{left}s</span>
        <span className="flex items-center gap-1.5 text-orange-600 dark:text-orange-400"><Trophy className="w-5 h-5" />{score}</span>
      </div>
    </div>
    <div className="h-2 rounded-full bg-stone-200 dark:bg-white/10 overflow-hidden mb-6"><div className="h-full bg-gradient-to-r from-orange-400 to-rose-500 transition-[width] duration-100 ease-linear" style={{ width: `${pct * 100}%` }} /></div>
    <div className={`${card} text-center py-10 sm:py-14`} onClick={() => inp.current?.focus()}>
      <div className="font-display font-extrabold tabular-nums tracking-tight text-5xl sm:text-7xl" aria-live="polite">{prob ? `${prob.x} ${prob.sym} ${prob.y}` : ''}</div>
      <input ref={inp} value={val} onChange={onType} inputMode="numeric" pattern="[0-9]*" autoComplete="off" autoCorrect="off" spellCheck={false} aria-label="Tu respuesta"
        onKeyDown={e => { if (e.key === 'Escape') stop(); }}
        className="mt-8 w-56 max-w-full h-16 rounded-2xl text-center text-4xl font-extrabold tabular-nums bg-white dark:bg-slate-950 border-2 border-stone-300 dark:border-slate-700 focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/20" />
      <p className="mt-4 text-xs text-stone-600 dark:text-slate-400">Escribe el resultado: si es correcto, pasa solo a la siguiente. Esc para salir.</p>
    </div>
  </div>;

  if (phase === 'end') {
    const avg = log.length ? log.reduce((a, b) => a + b.ms, 0) / log.length / 1000 : 0;
    const slow = [...log].sort((a, b) => b.ms - a.ms).slice(0, 3);
    const byOp = OPS.map(([k, name, , sym]) => { const l = log.filter(p => p.op === k); return { k, name, sym, n: l.length, avg: l.length ? l.reduce((a, b) => a + b.ms, 0) / l.length / 1000 : 0 }; }).filter(o => o.n);
    const best = Math.max(bestBefore.current, score); const record = score > 0 && score > bestBefore.current;
    const hist = mine.hist.slice(-10);
    const mx = Math.max(1, ...hist);
    return <div className="max-w-xl mx-auto space-y-4">
      <Burst k={burst} />
      <div className={`${card} text-center`}>
        <div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60">Tiempo · {cfg.secs} s</div>
        <div className="font-display font-extrabold text-7xl mt-2 tabular-nums">{score}</div>
        <div className="mt-1 text-stone-600 dark:text-slate-300">{score === 1 ? 'operación correcta' : 'operaciones correctas'}{log.length ? ` · ${avg.toFixed(1).replace('.', ',')} s de media` : ''}</div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 h-9 rounded-full bg-orange-500/10 text-orange-700 dark:text-orange-300 text-sm font-bold">
          {player && <Avatar p={player} size={24} />}{record ? '¡Nuevo récord!' : `Récord: ${best}`}{!isDefault(cfg) && <span className="font-normal opacity-80">· con estos ajustes</span>}</div>
        <div className="mt-5 flex gap-2 justify-center flex-wrap">
          <button type="button" onClick={start} className="h-12 px-6 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold flex items-center gap-2"><RotateCcw className="w-5 h-5" />Otra vez</button>
          <button type="button" onClick={() => setPhase('setup')} className="h-12 px-5 rounded-2xl border border-stone-300 dark:border-white/15 font-bold flex items-center gap-2"><Settings2 className="w-5 h-5" />Ajustes</button>
          <ShareButton emo={player?.emo} card={{ title: `Tiempo · ${cfg.secs} s`, big: String(score), lines: [score === 1 ? 'operación correcta' : 'operaciones correctas'] }} className="h-12 px-5 rounded-2xl border border-stone-300 dark:border-white/15 font-bold flex items-center gap-2" />
        </div>
      </div>
      {byOp.length > 0 && <div className={card}>
        <div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60 mb-3">Por operación</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{byOp.map(o => <div key={o.k} className="rounded-2xl bg-stone-100 dark:bg-white/5 p-3 text-center">
          <div className="text-2xl font-extrabold">{o.sym}</div><div className="font-bold tabular-nums">{o.n}</div><div className="text-xs text-stone-600 dark:text-slate-400">{o.avg.toFixed(1).replace('.', ',')} s/op.</div></div>)}</div>
        {slow.length > 0 && <div className="mt-4 text-sm"><span className="font-semibold">Las que más te costaron:</span> {slow.map((p, i) => <span key={i} className="inline-block mr-3 tabular-nums">{p.x} {p.sym} {p.y} = {p.ans} <span className="text-stone-600 dark:text-slate-400">({(p.ms / 1000).toFixed(1).replace('.', ',')} s)</span></span>)}</div>}
      </div>}
      {hist.length > 1 && <div className={card}>
        <div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60 mb-3">Tus últimas {hist.length} partidas con estos ajustes</div>
        <div className="flex items-end gap-1.5 h-28" role="img" aria-label={`Puntuaciones: ${hist.join(', ')}`}>{hist.map((h, i) => <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
          <span className="text-[10px] font-bold tabular-nums">{h}</span><div className={`w-full rounded-t-md ${i === hist.length - 1 ? 'bg-orange-500' : 'bg-stone-300 dark:bg-white/20'}`} style={{ height: `${(h / mx) * 80}%`, minHeight: 3 }} /></div>)}</div>
      </div>}
    </div>;
  }

  // ajustes
  return <div className="max-w-2xl mx-auto space-y-4">
    <div className="flex items-center gap-2">
      <button type="button" onClick={onExit} className="h-11 px-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1 font-semibold"><ChevronLeft className="w-5 h-5" />Inicio</button>
    </div>
    <div>
      <div className="text-xs font-bold uppercase tracking-[0.16em] text-orange-600 dark:text-orange-400">Agilidad mental</div>
      <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight mt-1">Cálculo rápido</h1>
      <p className="mt-2 text-stone-600 dark:text-slate-400">Resuelve todas las operaciones que puedas antes de que acabe el tiempo. Cada acierto, un punto.</p>
    </div>
    <div className={card}><WhoPlays st={st} set={set} {...T} single /></div>
    <div className={`${card} space-y-4`}>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-bold uppercase tracking-[0.16em] opacity-60 mr-2">Duración</span>
        {DURS.map(d => <button key={d} type="button" aria-pressed={cfg.secs === d} onClick={() => setCfg(c => ({ ...c, secs: d }))}
          className={`h-11 min-w-14 px-3 rounded-xl font-bold border ${cfg.secs === d ? 'bg-orange-600 text-white border-orange-600' : 'border-stone-300 dark:border-white/15'}`}>{d < 60 ? `${d} s` : `${d / 60} min`}</button>)}
      </div>
      {OPS.map(([k, name, Icon]) => <div key={k} className="flex items-center gap-3 flex-wrap">
        <label className="flex items-center gap-3 min-h-11 cursor-pointer min-w-[180px]">
          <input type="checkbox" checked={cfg[k].on} onChange={e => setCfg(c => ({ ...c, [k]: { ...c[k], on: e.target.checked } }))} className="w-5 h-5 accent-orange-600" />
          <span className="h-8 w-8 grid place-items-center rounded-lg bg-orange-500/10 text-orange-600"><Icon className="w-4 h-4" /></span><span className="font-semibold">{name}</span></label>
        {k === 'add' && <span className="flex items-center gap-2 flex-wrap pl-8 sm:pl-0"><Range label="Primer número" v={cfg.add.a} onChange={r => setCfg(c => ({ ...c, add: { ...c.add, a: r } }))} /><span className="font-bold">+</span><Range label="Segundo número" v={cfg.add.b} onChange={r => setCfg(c => ({ ...c, add: { ...c.add, b: r } }))} /></span>}
        {k === 'mul' && <span className="flex items-center gap-2 flex-wrap pl-8 sm:pl-0"><Range label="Primer factor" v={cfg.mul.a} onChange={r => setCfg(c => ({ ...c, mul: { ...c.mul, a: r } }))} /><span className="font-bold">×</span><Range label="Segundo factor" v={cfg.mul.b} onChange={r => setCfg(c => ({ ...c, mul: { ...c.mul, b: r } }))} /></span>}
        {k === 'sub' && <span className="text-sm text-stone-600 dark:text-slate-400">Sumas al revés</span>}
        {k === 'div' && <span className="text-sm text-stone-600 dark:text-slate-400">Multiplicaciones al revés</span>}
      </div>)}
      {valid && <p className="text-sm text-rose-600">{valid}</p>}
      <div className="flex items-center gap-3 flex-wrap pt-1">
        <button type="button" onClick={start} disabled={!!valid} className="h-14 px-8 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-display text-xl font-extrabold flex items-center gap-2 shadow-lg shadow-orange-500/25 disabled:opacity-50"><Play className="w-5 h-5 fill-current" />¡A jugar!</button>
        {!isDefault(cfg) && <button type="button" onClick={() => setCfg(() => CALC_DEFAULT)} className="text-sm font-semibold underline text-stone-600 dark:text-slate-300">Volver a los ajustes por defecto</button>}
        {mine.best > 0 && <span className="ml-auto text-sm font-semibold flex items-center gap-1.5"><Trophy className="w-4 h-4 text-orange-500" />Récord de {player?.name}: {mine.best}</span>}
      </div>
    </div>
  </div>;
}
