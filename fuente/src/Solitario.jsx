import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Undo2, Lightbulb, Wand2, Timer, Hand, Trophy, RotateCcw } from 'lucide-react';
import { sfx, buzz } from './core.js';
import { useFx, useShake } from './juice.jsx';
import { Burst } from './ui.jsx';
import { Frame, Stat, Chips, EndCard, BTN_MAIN, BTN_SOFT, CARD, Seguir, useRecord, useClock, fmtTime, shuffle } from './arcade.jsx';
import { useSolo, usePartida } from './partida.js';

const SUITS = ['♠', '♥', '♦', '♣']; const SN = ['picas', 'corazones', 'diamantes', 'tréboles'];
const RK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']; const RN = ['', 'as', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'sota', 'reina', 'rey'];
const red = s => s === 1 || s === 2;
const label = c => `${RN[c.r]} de ${SN[c.s]}`;

const clone = g => ({ stock: [...g.stock], waste: [...g.waste], found: g.found.map(a => [...a]), tab: g.tab.map(a => [...a]), moves: g.moves });
export function deal() {
  const deck = shuffle(Array.from({ length: 52 }, (_, i) => ({ id: i, s: Math.floor(i / 13), r: (i % 13) + 1, up: false })));
  const tab = []; let k = 0;
  for (let i = 0; i < 7; i++) { const col = deck.slice(k, k + i + 1).map((c, j, a) => (j === a.length - 1 ? { ...c, up: true } : c)); tab.push(col); k += i + 1; }
  return { stock: deck.slice(k), waste: [], found: [[], [], [], []], tab, moves: 0 };
}
export const fits = (c, top) => (top ? top.up && top.r === c.r + 1 && red(top.s) !== red(c.s) : c.r === 13);
const runOf = (g, sel) => sel.from === 'w' ? g.waste.slice(-1) : sel.from === 'f' ? g.found[sel.s].slice(-1) : g.tab[sel.col].slice(sel.idx);

export function tryMove(g, sel, dest) {
  const run = runOf(g, sel); if (!run.length) return null; const first = run[0];
  if (dest.to === 'f') { if (run.length !== 1 || sel.from === 'f') return null; if (g.found[first.s].length !== first.r - 1) return null; }
  else { if (sel.from === 't' && sel.col === dest.col) return null; const top = g.tab[dest.col][g.tab[dest.col].length - 1]; if (!fits(first, top)) return null; }
  const n = clone(g);
  if (sel.from === 'w') n.waste.pop(); else if (sel.from === 'f') n.found[sel.s].pop();
  else { n.tab[sel.col].splice(sel.idx); const col = n.tab[sel.col]; if (col.length && !col[col.length - 1].up) col[col.length - 1] = { ...col[col.length - 1], up: true }; }
  if (dest.to === 'f') n.found[first.s].push(first); else n.tab[dest.col].push(...run);
  n.moves++; return n;
}
function autoDest(g, sel) {
  const run = runOf(g, sel); if (!run.length) return null; const first = run[0];
  if (run.length === 1 && sel.from !== 'f' && g.found[first.s].length === first.r - 1) return { to: 'f' };
  let empty = null;
  for (let j = 0; j < 7; j++) {
    if (sel.from === 't' && sel.col === j) continue;
    const col = g.tab[j]; const top = col[col.length - 1];
    if (!top) { if (first.r === 13 && !(sel.from === 't' && sel.idx === 0) && empty === null) empty = j; continue; }
    if (fits(first, top)) return { to: 't', col: j };
  }
  return empty !== null ? { to: 't', col: empty } : null;
}
function findHint(g) {
  const sels = [];
  if (g.waste.length) sels.push({ from: 'w' });
  g.tab.forEach((col, j) => col.forEach((c, i) => { if (c.up) sels.push({ from: 't', col: j, idx: i }); }));
  let best = null, bs = -1;
  for (const sel of sels) {
    const dest = autoDest(g, sel); if (!dest) continue;
    let sc = dest.to === 'f' ? 4 : 1;
    if (sel.from === 't' && sel.idx > 0 && !g.tab[sel.col][sel.idx - 1].up) sc += 3;
    if (sel.from === 't' && sel.idx === 0) sc += 2;
    if (sel.from === 'w' && dest.to === 't') sc += 1;
    if (sc > bs) { bs = sc; best = { sel, dest }; }
  }
  return best || ((g.stock.length || g.waste.length) ? { draw: true } : null);
}
const isWon = g => g.found.every(f => f.length === 13);
const canAuto = g => !g.stock.length && !g.waste.length && g.tab.every(col => col.every(c => c.up)) && !isWon(g);

function CardFace({ c, w, h, sel, hint, onClick, small }) {
  const r = red(c.s);
  return <button type="button" onClick={onClick} aria-label={label(c)} aria-pressed={sel}
    className={`absolute rounded-lg bg-white shadow-md border border-stone-300 text-left overflow-hidden active:brightness-95 ${r ? 'text-rose-600' : 'text-stone-900'} ${sel ? 'ring-4 ring-amber-400 z-30' : ''} ${hint ? 'ring-4 ring-sky-400 animate-pulse z-30' : ''}`} style={{ width: w, height: h, fontSize: w * 0.3 }}>
    <span className="absolute left-[8%] top-[2%] font-extrabold leading-none" style={{ fontSize: w * 0.3 }}>{RK[c.r]}<span className="block leading-none" style={{ fontSize: w * 0.26, marginTop: 1 }}>{SUITS[c.s]}</span></span>
    <span className="absolute right-[10%] bottom-[4%] leading-none opacity-90" style={{ fontSize: w * 0.5 }}>{SUITS[c.s]}</span>
  </button>;
}
const Back = ({ w, h, style, onClick, aria }) => onClick
  ? <button type="button" onClick={onClick} aria-label={aria} className="absolute rounded-lg shadow-md border border-white/60 bg-gradient-to-br from-indigo-600 to-violet-800 active:brightness-90" style={{ width: w, height: h, ...style }}><span className="absolute inset-[12%] rounded-md border-2 border-white/30" /></button>
  : <div className="absolute rounded-lg shadow-md border border-white/60 bg-gradient-to-br from-indigo-600 to-violet-800" style={{ width: w, height: h, ...style }}><span className="absolute inset-[12%] rounded-md border-2 border-white/30" /></div>;
const Slot = ({ w, h, children, onClick, aria, left }) => <div className="relative" style={{ width: w, height: h }}>
  <button type="button" onClick={onClick} aria-label={children ? undefined : aria} aria-hidden={children ? true : undefined} tabIndex={children ? -1 : 0} className="absolute inset-0 rounded-lg border-2 border-dashed border-white/40 grid place-items-center text-white/60 font-bold" style={{ fontSize: w * 0.4 }}>{left}</button>{children}</div>;

export default function SolitarioGame({ st, set, onExit }) {
  const [draw3, setDraw3] = useState(false);
  const [rec, upd] = useRecord(st, set, `g21-${draw3 ? 3 : 1}`);
  const [g, setG] = useState(null); const [hist, setHist] = useState([]); const [sel, setSel] = useState(null); const [hint, setHint] = useState(null);
  const [auto, setAuto] = useState(false); const [win, setWin] = useState(false); const [fin, setFin] = useState(0); const [isRec, setIsRec] = useState(false); const [burst, setBurst] = useState(0);
  const [secs, resetClock, exact] = useClock(!!g && !win);
  const [fx, say, clearFx] = useFx(); const [shake, doShake] = useShake();
  const combo = useRef(0); const [pop, setPop] = useState(0);
  const box = useRef(null); const [W, setW] = useState(340);
  useEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth); return () => ro.disconnect(); }, [g]);
  const gap = 4; const cw = Math.max(36, Math.min(92, Math.floor((W - gap * 6 - 8) / 7))); const ch = Math.round(cw * 1.4);
  const offUp = Math.max(20, Math.round(cw * 0.36)); const offDn = Math.max(8, Math.round(cw * 0.16));

  usePartida('g21', win ? false : g ? { g, hist: hist.slice(-30), draw3, secs } : null);
  useSolo(set, 'g21', win, () => `Resuelto en ${fmtTime(fin)}`);
  const resume = p => { setDraw3(p.draw3); setG(p.g); setHist(p.hist); setSel(null); setHint(null); setWin(false); setAuto(false); setIsRec(false); resetClock(p.secs); };
  const start = () => { setG(deal()); setHist([]); setSel(null); setHint(null); setWin(false); setAuto(false); setIsRec(false); combo.current = 0; setBurst(0); setPop(0); clearFx(); resetClock(); };
  const commit = ng => {
    setHist(h => [...h.slice(-150), g]); setG(ng); setSel(null); setHint(null);
    if (isWon(ng)) { const t = Math.round(exact()); setFin(t); const better = !rec.best || t < rec.best; if (better) upd(() => ({ best: t })); setIsRec(better); setWin(true); setBurst(b => b + 1); sfx('end', st.sound); buzz([30, 40, 30, 40, 100]); say('¡Resuelto!', { banner: true }); return; }
    // cartas que suben a las familias: nota que sube; familia cerrada: fiesta
    const s = ng.found.findIndex((f, i) => f.length > g.found[i].length);
    if (s >= 0) {
      combo.current += 1; sfx('combo', st.sound, combo.current - 1); buzz(12);
      if (ng.found[s].length === 13) { say(`¡${SN[s]} completas!`, { banner: true }); setPop(p => p + 1); sfx('great', st.sound); }
      else if (!auto && combo.current >= 3) say(`¡Racha x${combo.current}!`, { banner: true });
    } else {
      combo.current = 0; sfx('tick', st.sound);
      if (ng.tab.some((c, i) => c.length === 0 && g.tab[i].length > 0)) say('¡Hueco libre!');
    }
  };
  const undo = () => { if (!hist.length || win) return; combo.current = 0; setG(hist[hist.length - 1]); setHist(hist.slice(0, -1)); setSel(null); setHint(null); };

  const drawCard = () => {
    const n = clone(g);
    if (n.stock.length) { const k = Math.min(draw3 ? 3 : 1, n.stock.length); for (let i = 0; i < k; i++) { const c = n.stock.pop(); n.waste.push({ ...c, up: true }); } }
    else if (n.waste.length) { n.stock = n.waste.reverse().map(c => ({ ...c, up: false })); n.waste = []; }
    else return;
    n.moves++; commit(n);
  };
  const same = (a, b) => a && b && a.from === b.from && a.col === b.col && a.idx === b.idx && a.s === b.s;
  const attempt = (s, d) => { const n = tryMove(g, s, d); if (n) { commit(n); return true; } sfx('bad', st.sound); buzz(40); doShake(); return false; };

  const tapCard = s => {
    if (win || auto) return;
    if (sel && same(sel, s)) { const d = autoDest(g, s); if (d) attempt(s, d); else setSel(null); return; }
    if (sel) { // ¿es destino válido?
      if (s.from === 't') { const col = g.tab[s.col]; if (s.idx === col.length - 1 && tryMove(g, sel, { to: 't', col: s.col })) { attempt(sel, { to: 't', col: s.col }); return; } }
      if (s.from === 'f') { if (tryMove(g, sel, { to: 'f', s: s.s })) { attempt(sel, { to: 'f' }); return; } }
    }
    setSel(s); setHint(null);
  };
  const tapCol = j => { if (win || auto || !sel) return; if (g.tab[j].length === 0 && tryMove(g, sel, { to: 't', col: j })) attempt(sel, { to: 't', col: j }); else setSel(null); };
  const tapFound = s => { if (win || auto || !sel) return; if (tryMove(g, sel, { to: 'f' })) attempt(sel, { to: 'f' }); else setSel(null); };

  const doHint = () => { if (!g || win) return; setSel(null); const h = findHint(g); setHint(h); sfx('tick', st.sound); if (h) setTimeout(() => setHint(x => (x === h ? null : x)), 2600); };
  useEffect(() => {
    if (!auto || !g) return;
    const id = setTimeout(() => {
      for (let j = 0; j < 7; j++) { const col = g.tab[j]; if (!col.length) continue; const s = { from: 't', col: j, idx: col.length - 1 }; const n = tryMove(g, s, { to: 'f' }); if (n) { commit(n); return; } }
      setAuto(false);
    }, 110);
    return () => clearTimeout(id);
  }, [auto, g]);

  if (!g) return <Frame gid="g21" onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">El solitario clásico (Klondike): lleva las cuatro familias de la A al Rey a las casillas de arriba. Toca una carta para elegirla y toca el sitio al que quieres llevarla; si la tocas otra vez, se mueve sola al mejor sitio.</p>
    <Seguir gid="g21" onResume={resume} />
    <div className={`${CARD} space-y-4`}>
      <Chips label="Robar" value={draw3} options={[[false, 'De 1 en 1'], [true, 'De 3 en 3']]} onChange={setDraw3} />
      <div className="flex items-center gap-3 flex-wrap"><button type="button" onClick={start} className={`${BTN_MAIN} h-14 px-8 text-lg`}>Jugar</button>
        {rec.best > 0 && <span className="text-sm font-semibold flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-500" />Mejor tiempo: {fmtTime(rec.best)}</span>}</div>
      <p className="text-xs text-stone-600 dark:text-slate-400">Algunas manos no tienen solución: es normal en el solitario. Puedes deshacer sin límite.</p>
    </div>
  </Frame>;

  const colH = i => { const col = g.tab[i]; let h = ch; for (let k = 1; k < col.length; k++) h += col[k - 1].up ? offUp : offDn; return h; };
  const maxH = Math.max(ch, ...g.tab.map((_, i) => colH(i)));
  const hs = hint?.sel; const hd = hint?.dest;
  const wasteShow = g.waste.slice(-(draw3 ? 3 : 1));
  const x = i => i * (cw + gap);

  return <Frame gid="g21" onExit={onExit} wide right={<button type="button" onClick={() => setG(null)} className="h-11 px-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 font-semibold text-sm">Menú</button>}>
    <div className="flex gap-2 max-w-xl"><Stat icon={Timer} label="Tiempo" value={fmtTime(secs)} /><Stat icon={Hand} label="Movimientos" value={g.moves} /><Stat icon={Trophy} label="Récord" value={rec.best ? fmtTime(rec.best) : '—'} /></div>
    <div ref={box} className={`${shake} relative rounded-2xl bg-gradient-to-b from-emerald-700 to-emerald-900 p-1 shadow-xl no-select select-none -mx-2 sm:mx-0`} style={{ maxWidth: 7 * 92 + 6 * gap + 8 }}>
      {fx}<Burst k={pop} />
      <div className="relative" style={{ height: ch + 12 }}>
        <div className="absolute" style={{ left: x(0), top: 0 }}>
          <Slot w={cw} h={ch} onClick={drawCard} aria={g.stock.length ? 'Robar carta' : 'Volver a barajar los descartes'} left={g.stock.length ? '' : '↻'}>
            {g.stock.length > 0 && <Back w={cw} h={ch} style={{ left: 0, top: 0 }} onClick={drawCard} aria="Robar carta" />}</Slot></div>
        <div className="absolute" style={{ left: x(1), top: 0 }}><Slot w={cw} h={ch} aria="Descartes">
          {wasteShow.map((c, i) => { const top = i === wasteShow.length - 1; return <div key={c.id} className="absolute" style={{ left: i * Math.round(cw * 0.3), top: 0 }}>
            {top ? <CardFace c={c} w={cw} h={ch} sel={sel?.from === 'w'} hint={hs?.from === 'w'} onClick={() => tapCard({ from: 'w' })} /> : <CardFace c={c} w={cw} h={ch} onClick={() => {}} />}</div>; })}</Slot></div>
        {[0, 1, 2, 3].map(s => { const f = g.found[s]; const top = f[f.length - 1]; return <div key={s} className="absolute" style={{ left: x(3 + s), top: 0 }}>
          <Slot w={cw} h={ch} onClick={() => tapFound(s)} aria={`Casilla de ${SN[s]}`} left={<span className="opacity-70">{SUITS[s]}</span>}>
            {top && <div key={top.id} className={`fx-land absolute inset-0 ${hd?.to === 'f' && hs && runOf(g, hs)[0]?.s === s ? 'ring-4 ring-sky-400 rounded-lg animate-pulse' : ''}`}><CardFace c={top} w={cw} h={ch} sel={sel?.from === 'f' && sel.s === s} onClick={() => tapCard({ from: 'f', s })} /></div>}</Slot></div>; })}
      </div>
      <div className="relative" style={{ height: maxH + 8 }}>
        {g.tab.map((col, j) => { let y = 0; return <div key={j} className="absolute" style={{ left: x(j), top: 0, width: cw, height: colH(j) }}>
          <button type="button" onClick={() => tapCol(j)} aria-label={`Columna vacía ${j + 1}`} className={`absolute top-0 left-0 rounded-lg border-2 border-dashed ${col.length ? 'border-transparent pointer-events-none' : 'border-white/30'} ${hd?.to === 't' && hd.col === j && !col.length ? 'ring-4 ring-sky-400 animate-pulse' : ''}`} style={{ width: cw, height: ch }} tabIndex={col.length ? -1 : 0} />
          {col.map((c, i) => { const top = y; y += c.up ? offUp : offDn; const isSel = sel?.from === 't' && sel.col === j && i >= sel.idx;
            const hintHere = (hs?.from === 't' && hs.col === j && i === hs.idx) || (hd?.to === 't' && hd.col === j && i === col.length - 1);
            if (!c.up) return <Back key={c.id} w={cw} h={ch} style={{ left: 0, top }} />;
            return <div key={c.id} className="fx-turn absolute" style={{ left: 0, top }}><CardFace c={c} w={cw} h={ch} sel={isSel} hint={hintHere} onClick={() => tapCard({ from: 't', col: j, idx: i })} /></div>; })}
        </div>; })}
      </div>
    </div>
    {hint?.draw && <p className="text-sm font-semibold text-sky-700 dark:text-sky-300" role="status">No veo jugadas en el tablero: roba una carta del mazo.</p>}
    {hint === null && false}
    {!win && <div className="flex gap-2 flex-wrap max-w-xl">
      <button type="button" onClick={undo} disabled={!hist.length} className={BTN_SOFT}><Undo2 className="w-4 h-4" />Deshacer</button>
      <button type="button" onClick={doHint} className={BTN_SOFT}><Lightbulb className="w-4 h-4" />Pista</button>
      {canAuto(g) && <button type="button" onClick={() => setAuto(true)} disabled={auto} className={BTN_MAIN}><Wand2 className="w-4 h-4" />Terminar solo</button>}
      <button type="button" onClick={start} className={BTN_SOFT}><RotateCcw className="w-4 h-4" />Nueva mano</button></div>}
    {win && <div className="max-w-xl"><EndCard title="¡Solitario resuelto!" big={fmtTime(fin)} lines={[`${g.moves} movimientos · ${draw3 ? 'robando de 3' : 'robando de 1'}`]} record={isRec ? '¡Nuevo récord!' : ''} onAgain={start} onExit={() => setG(null)} burst={burst} /></div>}
  </Frame>;
}
