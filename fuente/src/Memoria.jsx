import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Timer, Trophy, Hand } from 'lucide-react';
import { sfx, buzz, dinoReacciona } from './core.js';
import { useFx } from './juice.jsx';
import { COUNTRIES } from './world.js';
import { Flag } from './ui.jsx';
import { Frame, Stat, Chips, EndCard, BTN_MAIN, CARD, Seguir, useRecord, useClock, shuffle, fmtTime } from './arcade.jsx';
import { useSolo, usePartida } from './partida.js';

// países que casi todo el mundo reconoce
const KNOWN = 'ES FR DE IT PT GB IE NL BE CH AT SE NO DK FI PL CZ HU GR TR RU UA RO BG HR RS IS US CA MX BR AR CL CO PE VE CU UY EC BO CN JP KR IN TH VN ID PH MY SG AU NZ EG MA ZA NG KE ET DZ TN SA AE IL IR IQ PK BD'.split(' ');
const POOL = KNOWN.map(c => COUNTRIES.find(x => x.c === c)).filter(Boolean);
const SIZES = [[12, '12 cartas'], [16, '16 cartas'], [20, '20 cartas'], [24, '24 cartas']];
const MODES = [['iguales', 'Banderas iguales'], ['banderas', 'Bandera y país'], ['capitales', 'País y capital']];

function deal(mode, n) {
  const ch = shuffle(POOL).slice(0, n / 2); const cards = [];
  ch.forEach((c, i) => {
    if (mode === 'iguales') { cards.push({ pair: i, kind: 'flag', iso: c.c, label: c.es }, { pair: i, kind: 'flag', iso: c.c, label: c.es }); }
    else if (mode === 'banderas') { cards.push({ pair: i, kind: 'flag', iso: c.c, label: c.es }, { pair: i, kind: 'text', label: c.es }); }
    else { cards.push({ pair: i, kind: 'text', label: c.es }, { pair: i, kind: 'text', label: c.cap, cap: true }); }
  });
  return shuffle(cards).map((c, i) => ({ ...c, id: i }));
}

export default function MemoriaGame({ st, set, onExit }) {
  const [mode, setMode] = useState('iguales'); const [n, setN] = useState(16);
  const key = `g14-${mode}-${n}`;
  const [rec, upd] = useRecord(st, set, key);
  const [cards, setCards] = useState(null);
  const [open, setOpen] = useState([]); const [done, setDone] = useState(new Set());
  const [moves, setMoves] = useState(0); const [lock, setLock] = useState(false);
  const [fin, setFin] = useState(false); const [burst, setBurst] = useState(0); const [isRec, setIsRec] = useState(false);
  const playing = !!cards && !fin;
  const [secs, resetClock, exact] = useClock(playing && moves > 0);
  const timer = useRef(null);
  const [fx, say, clearFx] = useFx(); const combo = useRef(0); const [last, setLast] = useState([]);
  useEffect(() => () => clearTimeout(timer.current), []);

  usePartida('g14', fin ? false : cards && moves > 0 ? { cards, done: [...done], moves, mode, n, secs } : null);
  useSolo(set, 'g14', fin, () => `${moves} movimientos en ${fmtTime(secsFinal)}`);
  const resume = p => { clearTimeout(timer.current); setMode(p.mode); setN(p.n); setCards(p.cards); setDone(new Set(p.done)); setOpen([]); setMoves(p.moves); setLock(false); setFin(false); setIsRec(false); setLast([]); resetClock(p.secs); };
  const start = () => { clearTimeout(timer.current); setCards(deal(mode, n)); setOpen([]); setDone(new Set()); setMoves(0); setLock(false); setFin(false); setIsRec(false); combo.current = 0; setLast([]); setBurst(0); clearFx(); resetClock(); };
  const flip = i => {
    if (lock || fin || open.includes(i) || done.has(i)) return;
    const o = [...open, i]; setOpen(o); sfx('tick', st.sound);
    if (o.length < 2) return;
    setMoves(m => m + 1);
    const [a, b] = o;
    if (cards[a].pair === cards[b].pair) {
      const nd = new Set(done); nd.add(a); nd.add(b); setDone(nd); setOpen([]); setLast(o);
      // parejas seguidas sin fallar: la nota sube
      combo.current += 1; sfx('combo', st.sound, combo.current); buzz(20); dinoReacciona(true); 
      if (nd.size === cards.length) say('¡Todas!', { banner: true });
      else if (combo.current >= 2) say(`¡Racha x${combo.current}!`, { banner: true });
      else say(`¡${cards[a].cap ? cards[b].label : cards[a].label}!`, { banner: true });
      if (nd.size === cards.length) {
        const t = Math.round(exact()); const mv = moves + 1;
        const better = !rec.best || mv < rec.best || (mv === rec.best && t < (rec.time ?? 1e9));
        setFin(true); setSecsFinal(t); if (better) { upd(() => ({ best: mv, time: t })); setIsRec(true); }
        setBurst(x => x + 1); sfx('end', st.sound);
      }
    } else { setLock(true); timer.current = setTimeout(() => { setOpen([]); setLock(false); }, 850); sfx('bad', st.sound); combo.current = 0; buzz(40); }
  };
  const [secsFinal, setSecsFinal] = useState(0);
  const pairs = cards ? cards.length / 2 : 0;

  if (!cards) return <Frame gid="g14" onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">Da la vuelta a las cartas de dos en dos y encuentra todas las parejas con los menos movimientos posibles.</p>
    <Seguir gid="g14" onResume={resume} />
    <div className={`${CARD} space-y-4`}>
      <Chips label="Modo" value={mode} options={MODES} onChange={setMode} />
      <Chips label="Tamaño" value={n} options={SIZES} onChange={setN} />
      <div className="flex items-center gap-3 flex-wrap pt-1">
        <button type="button" onClick={start} className={`${BTN_MAIN} h-14 px-8 text-lg`}>Jugar</button>
        {rec.best > 0 && <span className="text-sm font-semibold flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-500" />Mejor: {rec.best} movimientos · {fmtTime(rec.time || 0)}</span>}
      </div>
    </div>
  </Frame>;

  return <Frame gid="g14" onExit={onExit} right={<button type="button" onClick={() => setCards(null)} className="h-11 px-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 font-semibold text-sm">Cambiar modo</button>}>
    <div className="flex gap-2"><Stat icon={Hand} label="Movimientos" value={moves} /><Stat icon={Timer} label="Tiempo" value={fmtTime(secs)} /><Stat label="Parejas" value={`${done.size / 2}/${pairs}`} /></div>
    <div className="arcade-board relative">{fx}<div className="grid grid-cols-4 gap-2 sm:gap-3 no-select" role="group" aria-label="Cartas">
      {cards.map((c, i) => {
        const on = open.includes(i) || done.has(i); const ok = done.has(i);
        return <button key={c.id} type="button" onClick={() => flip(i)} aria-label={on ? (c.kind === 'flag' ? `Bandera de ${c.label}` : c.label) : `Carta ${i + 1}, boca abajo`} aria-pressed={on}
          className={`${last.includes(i) ? 'fx-wave' : ''} ${lock && open.includes(i) ? 'fx-miss' : ''} flip3d aspect-[3/4] [@media(max-height:700px)]:aspect-square w-full rounded-2xl focus-visible:ring-2 focus-visible:ring-violet-500`}>
          <span className={`flip-in block w-full h-full ${on ? 'on' : ''}`}>
            <span className="flip-face rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 shadow-md grid place-items-center text-white/80 font-display text-3xl font-extrabold">?</span>
            <span className={`flip-face flip-back rounded-2xl border-2 grid place-items-center p-1.5 text-center ${ok ? 'bg-emerald-100 border-emerald-500 dark:bg-emerald-500/20' : 'bg-white border-stone-300 dark:bg-slate-800 dark:border-white/20'}`}>
              {c.kind === 'flag' ? <Flag iso={c.iso} className="w-[88%] h-auto" /> : <span className={`font-bold leading-tight break-words hyphens-auto ${c.cap ? 'text-[13px] sm:text-base text-violet-800 dark:text-violet-300' : 'text-[13px] sm:text-base'}`}>{c.label}</span>}
            </span>
          </span>
        </button>;
      })}
    </div></div>
    {fin && <EndCard title="¡Todas las parejas!" big={`${moves}`} lines={[`movimientos · ${fmtTime(secsFinal)}`]} record={isRec ? '¡Nuevo récord!' : (rec.best ? `Mejor: ${rec.best} movimientos` : '')} onAgain={start} onExit={() => setCards(null)} burst={burst} />}
  </Frame>;
}
