import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Undo2, Trophy } from 'lucide-react';
import { sfx, buzz } from './core.js';
import { Burst } from './ui.jsx';
import { useFx } from './juice.jsx';
import { Frame, Stat, EndCard, BTN_SOFT, BTN_MAIN, CARD, useRecord, rnd } from './arcade.jsx';
import { useSolo, usePartida, leerPartida } from './partida.js';

const SIZE = 4;
let uidn = 1;
const COLORS = {
  2: 'bg-stone-200 text-stone-800 dark:bg-slate-600 dark:text-white', 4: 'bg-amber-100 text-stone-800 dark:bg-slate-500 dark:text-white',
  8: 'bg-orange-400 text-white', 16: 'bg-orange-500 text-white', 32: 'bg-rose-500 text-white', 64: 'bg-rose-600 text-white',
  128: 'bg-yellow-400 text-stone-900', 256: 'bg-yellow-500 text-stone-900', 512: 'bg-lime-500 text-stone-900', 1024: 'bg-emerald-600 text-white', 2048: 'bg-emerald-500 text-white ring-4 ring-yellow-300',
};
const colorOf = v => COLORS[v] || 'bg-violet-700 text-white';
const sizeOf = v => (v >= 1024 ? 'text-[min(6.4vw,1.9rem)]' : v >= 128 ? 'text-[min(7.4vw,2.2rem)]' : 'text-[min(8.6vw,2.6rem)]');

export function spawn(tiles) {
  const occ = new Set(tiles.filter(t => !t.gone).map(t => t.r * SIZE + t.c));
  const free = []; for (let i = 0; i < SIZE * SIZE; i++) if (!occ.has(i)) free.push(i);
  if (!free.length) return tiles;
  const k = free[rnd(free.length)];
  return [...tiles, { id: uidn++, r: Math.floor(k / SIZE), c: k % SIZE, v: Math.random() < 0.9 ? 2 : 4, born: true }];
}
function fresh() { return spawn(spawn([])); }

/* dir: 0 izquierda, 1 arriba, 2 derecha, 3 abajo */
export function slide(tiles, dir) {
  const live = tiles.filter(t => !t.gone).map(t => ({ ...t, born: false, pop: false }));
  const horiz = dir === 0 || dir === 2; const rev = dir === 2 || dir === 3;
  let moved = false, gained = 0; const out = [];
  for (let line = 0; line < SIZE; line++) {
    const ts = live.filter(t => (horiz ? t.r : t.c) === line).sort((a, b) => { const x = horiz ? a.c - b.c : a.r - b.r; return rev ? -x : x; });
    let k = 0; let last = null;
    for (const t of ts) {
      const pos = rev ? SIZE - 1 - k : k;
      if (last && last.v === t.v && !last.pop) {
        // se funde con la anterior: viaja hasta su casilla y desaparece
        const tr = horiz ? last.r : last.r, tc = last.c;
        if (t.r !== tr || t.c !== tc) moved = true;
        last.v *= 2; last.pop = true; gained += last.v;
        out.push({ ...t, r: tr, c: tc, gone: true });
        continue;
      }
      const nr = horiz ? t.r : pos, nc = horiz ? pos : t.c;
      if (nr !== t.r || nc !== t.c) moved = true;
      t.r = nr; t.c = nc; last = t; k++; out.push(t);
    }
  }
  return { tiles: out, moved, gained };
}
export function canMove(tiles) {
  const g = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  tiles.filter(t => !t.gone).forEach(t => { g[t.r][t.c] = t.v; });
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
    if (!g[r][c]) return true;
    if (c + 1 < SIZE && g[r][c] === g[r][c + 1]) return true;
    if (r + 1 < SIZE && g[r][c] === g[r + 1][c]) return true;
  }
  return false;
}

export default function Game2048({ st, set, onExit }) {
  const [rec, upd] = useRecord(st, set, 'g13');
  const [s0] = useState(() => { const s = leerPartida('g13'); if (s?.tiles?.length) { uidn = Math.max(uidn, ...s.tiles.map(t => t.id + 1)); return s; } return null; });
  const [tiles, setTiles] = useState(() => s0 ? s0.tiles : fresh());
  const [score, setScore] = useState(s0?.score || 0);
  const [hist, setHist] = useState([]);
  const [won, setWon] = useState(!!s0?.won); const [keep, setKeep] = useState(!!s0?.keep);
  const [over, setOver] = useState(false);
  const [burst, setBurst] = useState(0);
  const [msg, setMsg] = useState('');
  const [fx, say, clearFx] = useFx();
  const [boom, setBoom] = useState(0); const [bump, setBump] = useState(null); const bumpT = useRef(0);
  const combo = useRef(0); const top0 = useRef(s0 ? Math.max(0, ...s0.tiles.map(t => t.v)) : 0); const beat = useRef(false);
  const best = Math.max(rec.best || 0, score);
  usePartida('g13', over ? false : { tiles: tiles.filter(t => !t.gone).map(({ id, r, c, v }) => ({ id, r, c, v })), score, won, keep });
  useSolo(set, 'g13', over || won, () => `${score} puntos`);
  const ref = useRef({}); ref.current = { tiles, score, over, won, keep };

  const move = useCallback(dir => {
    const { tiles, score, over, won, keep } = ref.current;
    if (over || (won && !keep)) return;
    const r = slide(tiles, dir);
    if (!r.moved) { // contra la pared: empujoncito y vibración corta
      clearTimeout(bumpT.current); setBump(dir); buzz(20); bumpT.current = setTimeout(() => setBump(null), 160); return;
    }
    const next = spawn(r.tiles);
    const ns = score + r.gained;
    setHist(h => [...h.slice(-9), { tiles, score }]);
    setTiles(next); setScore(ns);
    setMsg(r.gained ? `+${r.gained}` : '');
    // racha: jugadas seguidas en las que se junta algo
    combo.current = r.gained ? combo.current + 1 : 0;
    if (r.gained) { sfx('combo', st.sound, combo.current - 1); say(`+${r.gained}`); buzz(r.gained >= 64 ? [25, 30, 25] : 12); } else sfx('tick', st.sound);
    setTimeout(() => setTiles(ts => ts.filter(t => !t.gone).map(t => (t.pop || t.born) ? { ...t, pop: false, born: false } : t)), 170);
    const top = Math.max(...next.filter(t => !t.gone).map(t => t.v));
    const record = rec.best > 0 && ns > rec.best && !beat.current;
    if (top >= 128 && top > top0.current && top < 2048) { say(`¡Ficha ${top}!`, { banner: true }); setBoom(b => b + 1); sfx('great', st.sound); }
    else if (record) { say('¡Nuevo récord!', { banner: true }); setBoom(b => b + 1); sfx('great', st.sound); }
    else if (combo.current >= 4 && combo.current % 2 === 0) say(`¡Racha x${combo.current}!`, { banner: true });
    top0.current = Math.max(top0.current, top); if (record) beat.current = true;
    if (top >= 2048 && !won && !keep) { setWon(true); setBurst(b => b + 1); sfx('end', st.sound); }
    if (!canMove(next)) { setOver(true); sfx('bad', st.sound); }
    if (ns > (rec.best || 0)) upd(() => ({ best: ns }));
  }, [rec.best, st.sound]);

  useEffect(() => {
    const h = e => {
      const k = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3, a: 0, w: 1, d: 2, s: 3, A: 0, W: 1, D: 2, S: 3 }[e.key];
      if (k === undefined || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/input|textarea/i.test(e.target?.tagName)) return;
      e.preventDefault(); move(k);
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [move]);

  const start = useRef(null);
  const down = e => { start.current = { x: e.clientX, y: e.clientY }; };
  const up = e => {
    const s = start.current; start.current = null; if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 2) : (dy < 0 ? 1 : 3));
  };
  const undo = () => { if (!hist.length) return; const h = hist[hist.length - 1]; setHist(hist.slice(0, -1)); setTiles(h.tiles.filter(t => !t.gone).map(t => ({ ...t, born: false, pop: false }))); setScore(h.score); setOver(false); setMsg(''); combo.current = 0; clearFx(); };
  const again = () => { setTiles(fresh()); setScore(0); setHist([]); setWon(false); setKeep(false); setOver(false); setMsg(''); combo.current = 0; top0.current = 0; beat.current = false; setBoom(0); clearFx(); };
  const maxTile = Math.max(0, ...tiles.filter(t => !t.gone).map(t => t.v));

  return <Frame gid="g13" onExit={onExit}>
    <div className="flex gap-2"><Stat label="Puntos" value={score} /><Stat icon={Trophy} label="Récord" value={best} /><Stat label="Mayor" value={maxTile} /></div>
    <p className="text-sm text-stone-600 dark:text-slate-400 [@media(max-height:700px)]:hidden">Desliza el dedo (o usa las flechas) para juntar fichas iguales. Llega al <b>2048</b>.</p>
    <div className="relative no-select">
      {fx}<Burst k={boom} big />
      <div onPointerDown={down} onPointerUp={up} onPointerCancel={() => { start.current = null; }} style={{ touchAction: 'none', transition: 'transform 120ms', transform: bump === null ? undefined : `translate(${[-8, 0, 8, 0][bump]}px, ${[0, -8, 0, 8][bump]}px)` }}
        className="relative w-full max-w-[max(280px,46dvh)] mx-auto aspect-square rounded-[20px] bg-stone-300/80 dark:bg-slate-800 p-2" role="group" aria-label="Tablero del 2048">
        <div className="relative w-full h-full">
          {Array.from({ length: SIZE * SIZE }, (_, i) => <div key={i} className="absolute p-[3px]" style={{ width: '25%', height: '25%', left: `${(i % SIZE) * 25}%`, top: `${Math.floor(i / SIZE) * 25}%` }}>
            <div className="w-full h-full rounded-xl bg-stone-400/40 dark:bg-slate-700/70" /></div>)}
          {tiles.map(t => <div key={t.id} className="absolute p-[3px]" style={{ width: '25%', height: '25%', transform: `translate(${t.c * 100}%, ${t.r * 100}%)`, transition: 'transform 120ms ease-in-out', zIndex: t.gone ? 1 : 2 }}>
            <div className={`w-full h-full rounded-xl grid place-items-center font-display font-extrabold shadow-sm ${colorOf(t.v)} ${sizeOf(t.v)} ${t.born ? 't-born' : ''} ${t.pop ? 't-pop' : ''}`} aria-label={`${t.v}`}>{t.v}</div></div>)}
        </div>
      </div>
      {(over || (won && !keep)) && <div className="absolute inset-0 rounded-[20px] bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm grid place-items-center p-4 animate-fade">
        {over ? <EndCard title="Sin movimientos" big={score} lines={[`Ficha más alta: ${maxTile}`]} record={score >= best && score > 0 ? '¡Nuevo récord!' : `Récord: ${best}`} onAgain={again} onExit={onExit} burst={0} />
          : <EndCard title="¡Has llegado al 2048!" big="2048" lines={[`${score} puntos`]} onAgain={() => setKeep(true)} againLabel="Seguir jugando" onExit={again} burst={burst} />}
      </div>}
    </div>
    <div className="flex items-center gap-2 flex-wrap">
      <button type="button" onClick={undo} disabled={!hist.length} className={BTN_SOFT}><Undo2 className="w-4 h-4" />Deshacer</button>
      <button type="button" onClick={again} className={BTN_MAIN}>Nueva partida</button>
      <span className="ml-auto text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums" aria-live="polite">{msg}</span>
    </div>
    <div className="grid grid-cols-4 gap-2 max-w-xs" role="group" aria-label="Mover con botones">
      {[[0, ArrowLeft, 'Izquierda'], [1, ArrowUp, 'Arriba'], [3, ArrowDown, 'Abajo'], [2, ArrowRight, 'Derecha']].map(([d, I, n]) => <button key={d} type="button" onClick={() => move(d)} aria-label={n} className={`${BTN_SOFT} h-12`}><I className="w-5 h-5" /></button>)}
    </div>
  </Frame>;
}
