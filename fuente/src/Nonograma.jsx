import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eraser, PaintBucket, X as XIcon, Timer, Trophy, SearchCheck } from 'lucide-react';
import { sfx, buzz } from './core.js';
import { useFx } from './juice.jsx';
import { Frame, Stat, Chips, EndCard, BTN_MAIN, BTN_SOFT, CARD, Seguir, flechas, useRecord, useClock, fmtTime, rnd } from './arcade.jsx';
import { useSolo, usePartida } from './partida.js';

const SIZES = [[5, '5 × 5'], [8, '8 × 8'], [10, '10 × 10'], [12, '12 × 12']];
export const runs = line => { const r = []; let c = 0; for (const v of line) { if (v === 1) c++; else if (c) { r.push(c); c = 0; } } if (c) r.push(c); return r.length ? r : [0]; };

/* Todas las colocaciones posibles de una línea; devuelve qué casillas son seguras (1 llena, 2 vacía, 0 dudosa) o null si no hay ninguna */
export function solveLine(clue, known) {
  const n = known.length; const blocks = clue[0] === 0 ? [] : clue;
  let all = null;
  const merge = full => { if (!all) all = full.slice(); else for (let i = 0; i < n; i++) if (all[i] !== full[i]) all[i] = 0; };
  const rec = (bi, pos, arr) => {
    if (bi === blocks.length) {
      for (let i = pos; i < n; i++) if (known[i] === 1) return;
      merge(arr.concat(Array(n - pos).fill(2))); return;
    }
    const rest = blocks.slice(bi + 1).reduce((a, b) => a + b, 0) + (blocks.length - bi - 1);
    for (let s = pos; s + blocks[bi] + rest <= n; s++) {
      let ok = true;
      for (let i = pos; i < s; i++) if (known[i] === 1) { ok = false; break; }
      if (!ok) break;
      for (let i = s; i < s + blocks[bi]; i++) if (known[i] === 2) { ok = false; break; }
      if (!ok) continue;
      const end = s + blocks[bi];
      if (end < n && known[end] === 1) continue;
      const seg = Array(s - pos).fill(2).concat(Array(blocks[bi]).fill(1)); if (end < n) seg.push(2);
      rec(bi + 1, end < n ? end + 1 : n, arr.concat(seg));
    }
  };
  rec(0, 0, []);
  return all;
}
export function logicSolve(rows, cols) {
  const n = rows.length, m = cols.length; const g = Array.from({ length: n }, () => Array(m).fill(0));
  for (let it = 0; it < 60; it++) {
    let ch = false;
    for (let r = 0; r < n; r++) { const res = solveLine(rows[r], g[r]); if (!res) return null; for (let c = 0; c < m; c++) if (res[c] && !g[r][c]) { g[r][c] = res[c]; ch = true; } }
    for (let c = 0; c < m; c++) { const col = g.map(r => r[c]); const res = solveLine(cols[c], col); if (!res) return null; for (let r = 0; r < n; r++) if (res[r] && !g[r][c]) { g[r][c] = res[r]; ch = true; } }
    if (!ch) break;
  }
  return g.every(r => r.every(v => v)) ? g : null;
}
export function generate(n) {
  const dens = n <= 5 ? 0.6 : 0.58;
  for (let t = 0; t < 800; t++) {
    const sol = Array.from({ length: n }, () => Array.from({ length: n }, () => (Math.random() < dens ? 1 : 0)));
    if (sol.some(r => !r.includes(1)) || sol[0].map((_, c) => sol.some(r => r[c] === 1)).includes(false)) continue;
    const rows = sol.map(r => runs(r)); const cols = sol[0].map((_, c) => runs(sol.map(r => r[c])));
    if (logicSolve(rows, cols)) return { sol, rows, cols };
  }
  // sin garantía de unicidad por lógica: último recurso, un dibujo fijo
  const sol = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => ((r + c) % 2 === 0 || r === c ? 1 : 0)));
  return { sol, rows: sol.map(r => runs(r)), cols: sol[0].map((_, c) => runs(sol.map(r => r[c]))) };
}

export default function NonogramaGame({ st, set, onExit }) {
  const [size, setSize] = useState(8);
  const [rec, upd] = useRecord(st, set, `g17-${size}`);
  const [pz, setPz] = useState(null); const [grid, setGrid] = useState(null);
  const [tool, setTool] = useState('fill'); const [started, setStarted] = useState(false);
  const [win, setWin] = useState(false); const [burst, setBurst] = useState(0); const [isRec, setIsRec] = useState(false); const [fin, setFin] = useState(0);
  const [bad, setBad] = useState([]); const [busy, setBusy] = useState(false);
  const [secs, resetClock, exact] = useClock(!!pz && started && !win);
  const drag = useRef(null);
  const [fx, say, clearFx] = useFx(); const seen = useRef(null);

  usePartida('g17', win ? false : pz ? { pz, grid, size, secs, started } : null);
  useSolo(set, 'g17', win && fin >= 0, () => `${grid.length} × ${grid.length} resuelto en ${fmtTime(fin)}`);
  const resume = p => { setSize(p.size); setPz(p.pz); setGrid(p.grid); setStarted(p.started); setWin(false); setBad([]); setIsRec(false); resetClock(p.secs); };
  const start = () => { setBusy(true); setTimeout(() => { const p = generate(size); setPz(p); setGrid(Array.from({ length: size }, () => Array(size).fill(0))); setStarted(false); setWin(false); setBad([]); setBurst(0); clearFx(); seen.current = null; resetClock(); setBusy(false); }, 30); };

  const apply = (r, c, v) => {
    setGrid(g => {
      if (g[r][c] === v) return g;
      const ng = g.map(x => x.slice()); ng[r][c] = v;
      if (pz && ng.every((row, i) => row.every((x, j) => (x === 1) === (pz.sol[i][j] === 1)))) { const t = Math.round(exact()); setFin(t); const better = !rec.best || t < rec.best; if (better) upd(() => ({ best: t })); setIsRec(better); setWin(true); setBurst(b => b + 1); sfx('end', st.sound); }
      return ng;
    });
  };
  const cellAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-rc]'); if (!el) return null; const [r, c] = el.dataset.rc.split(',').map(Number); return [r, c]; };
  const down = e => {
    if (win || !grid) return; const rc = cellAt(e); if (!rc) return; e.preventDefault();
    const [r, c] = rc; const cur = grid[r][c]; const t = e.button === 2 ? 'mark' : tool;
    const v = t === 'fill' ? (cur === 1 ? 0 : 1) : (cur === 2 ? 0 : 2);
    drag.current = { v, t, last: `${r},${c}` }; setStarted(true); setBad([]); apply(r, c, v); sfx('tick', st.sound);
  };
  const move = e => {
    const d = drag.current; if (!d) return; const rc = cellAt(e); if (!rc) return; const k = rc.join(','); if (k === d.last) return; d.last = k;
    const cur = grid[rc[0]][rc[1]]; if (d.t === 'fill' && cur === 2) return; if (d.t === 'mark' && cur === 1) return; apply(rc[0], rc[1], d.v);
  };
  const up = () => { drag.current = null; };
  const tecla = (e, r, c) => {
    if (flechas(e, r, c) || win) return;
    const t = e.key === 'x' || e.key === 'X' ? 'mark' : e.key === 'Enter' || e.key === ' ' ? tool : null; if (!t) return;
    e.preventDefault(); const cur = grid[r][c]; setStarted(true); setBad([]); apply(r, c, t === 'fill' ? (cur === 1 ? 0 : 1) : (cur === 2 ? 0 : 2)); sfx('tick', st.sound);
  };
  useEffect(() => { window.addEventListener('pointerup', up); return () => window.removeEventListener('pointerup', up); }, []);

  const ok = useMemo(() => {
    if (!grid || !pz) return null;
    return { r: pz.rows.map((cl, i) => JSON.stringify(runs(grid[i])) === JSON.stringify(cl)), c: pz.cols.map((cl, j) => JSON.stringify(runs(grid.map(r => r[j]))) === JSON.stringify(cl)) };
  }, [grid, pz]);
  // al cuadrar una fila o columna nueva: sonido (la nota sube según avanzas) y aviso
  useEffect(() => {
    if (!ok) { seen.current = null; return; }
    const now = [...ok.r.map((v, i) => v && `r${i}`), ...ok.c.map((v, j) => v && `c${j}`)].filter(Boolean);
    const before = seen.current; seen.current = new Set(now);
    if (!before || win) return;
    const fresh = now.filter(k => !before.has(k)); if (!fresh.length) return;
    sfx('combo', st.sound, Math.round(now.length / (pz.rows.length * 2) * 12)); buzz(15);
    say(fresh.length > 1 ? '¡Doble!' : fresh[0][0] === 'r' ? '¡Fila!' : '¡Columna!');
  }, [ok]);
  const check = () => { const b = []; grid.forEach((row, i) => row.forEach((v, j) => { if (v === 1 && pz.sol[i][j] !== 1) b.push(`${i},${j}`); })); setBad(b); sfx(b.length ? 'bad' : 'ok', st.sound); };
  const reveal = () => { setGrid(pz.sol.map(r => r.map(v => (v ? 1 : 2)))); setWin(true); setFin(-1); };

  if (!pz) return <Frame gid="g17" onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">Los números de cada fila y columna indican los bloques seguidos de casillas que hay que pintar. Todos los puzzles se pueden resolver con lógica, sin adivinar.</p>
    <Seguir gid="g17" onResume={resume} />
    <div className={`${CARD} space-y-4`}>
      <Chips label="Tamaño" value={size} options={SIZES} onChange={setSize} />
      <div className="flex items-center gap-3 flex-wrap"><button type="button" onClick={start} disabled={busy} className={`${BTN_MAIN} h-14 px-8 text-lg`}>{busy ? 'Preparando…' : 'Jugar'}</button>
        {rec.best > 0 && <span className="text-sm font-semibold flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-500" />Mejor tiempo: {fmtTime(rec.best)}</span>}</div>
    </div>
  </Frame>;

  const n = pz.rows.length; const maxR = Math.max(...pz.rows.map(r => r.length)); const maxC = Math.max(...pz.cols.map(c => c.length));
  const cs = n >= 12 ? 'text-[10px]' : 'text-[11px] sm:text-sm';
  return <Frame gid="g17" onExit={onExit} wide right={<button type="button" onClick={() => setPz(null)} className="h-11 px-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 font-semibold text-sm">Cambiar tamaño</button>}>
    <div className="flex gap-2 max-w-xl"><Stat icon={Timer} label="Tiempo" value={fmtTime(secs)} /><Stat icon={Trophy} label="Récord" value={rec.best ? fmtTime(rec.best) : '—'} /></div>
    <div className="movil-ancho arcade-board max-w-xl no-select relative">{fx}
      <div className="grid gap-px" style={{ gridTemplateColumns: `${maxR * 1.1 + 0.4}em repeat(${n}, minmax(0,1fr))`, fontSize: n >= 10 ? 11 : 13 }}>
        <div />
        {pz.cols.map((cl, j) => <div key={j} className={`flex flex-col justify-end items-center pb-1 font-bold tabular-nums leading-[1.15] ${ok?.c[j] ? 'text-stone-400 dark:text-slate-600' : 'text-stone-800 dark:text-slate-100'}`}>{cl.map((x, i) => <span key={i}>{x}</span>)}</div>)}
        {pz.rows.map((cl, i) => <React.Fragment key={i}>
          <div className={`flex items-center justify-end gap-1 pr-1.5 font-bold tabular-nums ${ok?.r[i] ? 'text-stone-400 dark:text-slate-600' : 'text-stone-800 dark:text-slate-100'}`}>{cl.map((x, k) => <span key={k}>{x}</span>)}</div>
          {grid[i].map((v, j) => {
            const thickR = (j + 1) % 5 === 0 && j < n - 1, thickB = (i + 1) % 5 === 0 && i < n - 1;
            return <div key={j} tabIndex={i === 0 && j === 0 ? 0 : -1} onKeyDown={e => tecla(e, i, j)} style={{ touchAction: 'none', animationDelay: win ? `${(i + j) * 45}ms` : undefined }} onPointerDown={down} onPointerMove={move} onContextMenu={e => e.preventDefault()} data-rc={`${i},${j}`} role="button" aria-label={`Fila ${i + 1}, columna ${j + 1}: ${v === 1 ? 'pintada' : v === 2 ? 'marcada' : 'vacía'}`}
              className={`${win && v === 1 && fin >= 0 ? 'fx-wave' : ''} aspect-square grid place-items-center cursor-pointer ${thickR ? 'border-r-2 border-r-stone-500' : ''} ${thickB ? 'border-b-2 border-b-stone-500' : ''} ${v === 1 ? (bad.includes(`${i},${j}`) ? 'bg-rose-500' : 'bg-stone-900 dark:bg-slate-100') : 'bg-white dark:bg-slate-800/80'} border border-stone-300 dark:border-white/15`}>
              {v === 2 && <XIcon className="w-3/5 h-3/5 text-stone-500 dark:text-slate-400" strokeWidth={3} />}</div>;
          })}
        </React.Fragment>)}
      </div>
    </div>
    {!win && <div className="flex items-center gap-2 flex-wrap max-w-xl">
      <div className="flex rounded-2xl border border-stone-300 dark:border-white/15 overflow-hidden" role="group" aria-label="Herramienta">
        <button type="button" aria-pressed={tool === 'fill'} onClick={() => setTool('fill')} className={`min-h-11 px-4 font-bold flex items-center gap-2 ${tool === 'fill' ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900' : ''}`}><PaintBucket className="w-4 h-4" />Pintar</button>
        <button type="button" aria-pressed={tool === 'mark'} onClick={() => setTool('mark')} className={`min-h-11 px-4 font-bold flex items-center gap-2 ${tool === 'mark' ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900' : ''}`}><XIcon className="w-4 h-4" />Marcar</button></div>
      <button type="button" onClick={check} className={BTN_SOFT}><SearchCheck className="w-4 h-4" />Comprobar</button>
      <button type="button" onClick={() => { setGrid(Array.from({ length: n }, () => Array(n).fill(0))); setBad([]); }} className={BTN_SOFT}><Eraser className="w-4 h-4" />Borrar</button>
      <button type="button" onClick={reveal} className="text-sm font-semibold underline px-2 min-h-11 text-stone-600 dark:text-slate-400">Rendirme</button>
    </div>}
    {!win && <p className="nono-nota text-xs text-stone-600 dark:text-slate-400 max-w-xl">Arrastra para pintar varias casillas. En ordenador, el botón derecho marca una X.</p>}
    {win && <div className="max-w-xl"><EndCard title={fin < 0 ? 'Solución' : '¡Resuelto!'} big={fin < 0 ? '' : fmtTime(fin)} lines={[fin < 0 ? 'Aquí tienes el dibujo completo.' : `Puzzle de ${n} × ${n}`]} record={isRec ? '¡Nuevo récord!' : ''} onAgain={start} onExit={() => setPz(null)} burst={burst} /></div>}
  </Frame>;
}
