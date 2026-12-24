import React, { useMemo, useState } from 'react';
import { ArrowUp, ArrowDown, Check, Trophy } from 'lucide-react';
import { sfx } from './core.js';
import { HIST } from './data_hist.js';
import { markSeen } from './core.js';
import { freshOrder } from './antirep.js';
import { Frame, Stat, Chips, EndCard, BTN_MAIN, CARD, Seguir, useRecord, shuffle } from './arcade.jsx';
import { useSolo, usePartida } from './partida.js';

const ROUNDS = 6; const PER = 5;
const GAPS = { 1: ['Fácil', 120], 2: ['Medio', 35], 3: ['Difícil', 6] };
const yr = y => (y < 0 ? `${-y} a. C.` : String(y));

// sucesos que aún no han salido primero; después, los que salieron hace más tiempo
function draw(gap, seen) {
  const out = [];
  for (const e of freshOrder(HIST, seen, e => e[0])) {
    if (out.every(x => Math.abs(x[1] - e[1]) >= gap)) out.push(e);
    if (out.length === PER) break;
  }
  return shuffle(out);
}

export default function CronologiaGame({ st, set, onExit }) {
  const [lvl, setLvl] = useState(2);
  const [rec, upd] = useRecord(st, set, `g16-${lvl}`);
  const [phase, setPhase] = useState('menu'); // menu | play | check | end
  const [rd, setRd] = useState(0); const [items, setItems] = useState([]); const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0); const [burst, setBurst] = useState(0); const [isRec, setIsRec] = useState(false);

  usePartida('g16', phase === 'end' ? false : phase === 'menu' ? null : { lvl, rd, items, score, hits, phase });
  useSolo(set, 'g16', phase === 'end', () => `${score} puntos`);
  const resume = p => { setLvl(p.lvl); setRd(p.rd); setItems(p.items); setScore(p.score); setHits(p.hits); setIsRec(false); setPhase(p.phase); };
  const deal = () => {
    const d = draw(GAPS[lvl][1], st.seen?.g16);
    set(x => ({ ...x, seen: { ...x.seen, g16: markSeen(x.seen?.g16, d.map(e => e[0])) } }));
    setItems(d.map(e => ({ t: e[0], y: e[1] }))); setPhase('play');
  };
  const begin = () => { setRd(0); setScore(0); setHits(0); setIsRec(false); deal(); };
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= items.length) return; const a = [...items]; [a[i], a[j]] = [a[j], a[i]]; setItems(a); sfx('tick', st.sound); };
  const sorted = useMemo(() => [...items].sort((a, b) => a.y - b.y), [items]);
  const okAt = i => items[i].y === sorted[i].y;
  const check = () => {
    const h = items.filter((_, i) => okAt(i)).length; const pts = h * 20 + (h === items.length ? 20 : 0);
    setScore(s => s + pts); setHits(x => x + h); setPhase('check'); sfx(h === items.length ? 'great' : h >= 3 ? 'ok' : 'bad', st.sound);
  };
  const advance = () => {
    if (rd + 1 >= ROUNDS) {
      const better = score > (rec.best || 0); if (better) upd(() => ({ best: score })); setIsRec(better); setBurst(b => b + 1); setPhase('end'); sfx('end', st.sound); return;
    }
    setRd(rd + 1); deal();
  };

  if (phase === 'menu') return <Frame gid="g16" onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">Ordena cinco sucesos históricos del más antiguo al más reciente. {ROUNDS} rondas.</p>
    <Seguir gid="g16" onResume={resume} />
    <div className={`${CARD} space-y-4`}>
      <Chips label="Nivel" value={lvl} options={Object.entries(GAPS).map(([k, v]) => [Number(k), v[0]])} onChange={setLvl} />
      <p className="text-sm text-stone-600 dark:text-slate-400">{lvl === 1 ? 'Épocas muy distintas entre sí.' : lvl === 2 ? 'Separados al menos por unas décadas.' : 'Pueden estar a pocos años de distancia.'}</p>
      <div className="flex items-center gap-3 flex-wrap"><button type="button" onClick={begin} className={`${BTN_MAIN} h-14 px-8 text-lg`}>Jugar</button>
        {rec.best > 0 && <span className="text-sm font-semibold flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-500" />Récord ({GAPS[lvl][0]}): {rec.best}</span>}</div>
    </div>
  </Frame>;

  if (phase === 'end') return <Frame gid="g16" onExit={onExit}><EndCard title={`Nivel ${GAPS[lvl][0]}`} big={score} lines={[`${hits} de ${ROUNDS * PER} sucesos bien colocados`]} record={isRec ? '¡Nuevo récord!' : `Récord: ${Math.max(rec.best || 0, score)}`} onAgain={begin} onExit={() => setPhase('menu')} burst={burst} /></Frame>;

  const chk = phase === 'check';
  return <Frame gid="g16" onExit={onExit}>
    <div className="flex gap-2"><Stat label="Ronda" value={`${rd + 1}/${ROUNDS}`} /><Stat label="Puntos" value={score} /></div>
    <div className="flex justify-between text-xs font-bold uppercase tracking-[0.14em] text-stone-600 dark:text-slate-400 px-1"><span>↑ Más antiguo</span><span>Más reciente ↓</span></div>
    <ol className="space-y-2">
      {items.map((it, i) => <li key={it.t} className={`flex items-center gap-2 rounded-2xl border-2 p-1.5 pl-3 ${chk ? (okAt(i) ? 'border-emerald-500 bg-emerald-500/10' : 'border-rose-500 bg-rose-500/10') : 'border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.04]'}`}>
        <span className="font-display font-extrabold text-stone-600 dark:text-slate-400 w-5 text-center">{i + 1}</span>
        <span className="flex-1 font-semibold leading-snug">{it.t}{chk && <span className={`block text-sm font-bold tabular-nums ${okAt(i) ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{yr(it.y)}</span>}</span>
        {!chk && <span className="flex gap-1">
          <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Subir: ${it.t}`} className="h-11 w-11 rounded-xl border border-stone-300 dark:border-white/15 grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"><ArrowUp className="w-5 h-5" /></button>
          <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Bajar: ${it.t}`} className="h-11 w-11 rounded-xl border border-stone-300 dark:border-white/15 grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"><ArrowDown className="w-5 h-5" /></button></span>}
      </li>)}
    </ol>
    {chk && <p className="text-center font-bold" role="status">{items.filter((_, i) => okAt(i)).length === items.length ? '¡Orden perfecto! +20 de bonus' : `${items.filter((_, i) => okAt(i)).length} de ${items.length} en su sitio`}</p>}
    {chk && <p className="text-sm text-center text-stone-600 dark:text-slate-400">Orden correcto: {sorted.map(s => yr(s.y)).join(' → ')}</p>}
    <button type="button" onClick={chk ? advance : check} className={`${BTN_MAIN} w-full h-14 text-lg`}>{chk ? (rd + 1 >= ROUNDS ? 'Ver resultado' : 'Siguiente ronda') : <><Check className="w-5 h-5" />Comprobar</>}</button>
  </Frame>;
}
