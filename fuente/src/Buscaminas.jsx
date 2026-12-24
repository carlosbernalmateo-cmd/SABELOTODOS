import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Flag as FlagIcon, Bomb, Timer, Trophy, Pickaxe } from 'lucide-react';
import { sfx, buzz } from './core.js';
import { Frame, Stat, Chips, EndCard, BTN_MAIN, BTN_SOFT, CARD, Seguir, useRecord, useClock, fmtTime, shuffle } from './arcade.jsx';
import { useSolo, usePartida } from './partida.js';

const LEVELS = { 1: { n: 'Fácil', c: 8, r: 8, m: 10 }, 2: { n: 'Medio', c: 9, r: 12, m: 20 }, 3: { n: 'Difícil', c: 10, r: 16, m: 38 } };
const NUM = ['', 'text-sky-600 dark:text-sky-400', 'text-emerald-700 dark:text-emerald-400', 'text-rose-600 dark:text-rose-400', 'text-indigo-700 dark:text-indigo-300', 'text-amber-700 dark:text-amber-400', 'text-teal-700 dark:text-teal-300', 'text-stone-800 dark:text-slate-100', 'text-stone-600 dark:text-slate-300'];

export function neighbors(i, c, r) {
  const y = Math.floor(i / c), x = i % c, out = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const ny = y + dy, nx = x + dx; if (ny >= 0 && ny < r && nx >= 0 && nx < c) out.push(ny * c + nx); }
  return out;
}
export function plant(L, safe) {
  const forbid = new Set([safe, ...neighbors(safe, L.c, L.r)]);
  const free = []; for (let i = 0; i < L.c * L.r; i++) if (!forbid.has(i)) free.push(i);
  const mines = new Set(shuffle(free).slice(0, L.m));
  const num = Array.from({ length: L.c * L.r }, (_, i) => mines.has(i) ? -1 : neighbors(i, L.c, L.r).filter(j => mines.has(j)).length);
  return num;
}
// reacción en cadena: las demás minas estallan de la más cercana a la más lejana (ms desde el pisotón)
export function chain(nums, flags, hit, c) {
  const d = i => Math.hypot(i % c - hit % c, Math.floor(i / c) - Math.floor(hit / c));
  const rest = nums.map((n, i) => i).filter(i => nums[i] === -1 && i !== hit && !flags[i]).sort((a, b) => d(a) - d(b));
  const step = Math.min(90, 1100 / Math.max(1, rest.length));
  return new Map(rest.map((i, k) => [i, Math.round(350 + k * step)]));
}
const calm = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function BuscaminasGame({ st, set, onExit }) {
  const [lv, setLv] = useState(1); const L = LEVELS[lv];
  const [rec, upd] = useRecord(st, set, `g18-${lv}`);
  const [num, setNum] = useState(null); // null hasta la primera casilla
  const [shown, setShown] = useState(null); const [flags, setFlags] = useState(null);
  const [phase, setPhase] = useState('menu'); // menu | play | won | lost
  const [flagMode, setFlagMode] = useState(false); const [boom, setBoom] = useState(-1);
  const [burst, setBurst] = useState(0); const [isRec, setIsRec] = useState(false); const [fin, setFin] = useState(0);
  const [secs, resetClock, exact] = useClock(phase === 'play' && !!num);
  const press = useRef(null); const ptype = useRef('mouse');
  const [delays, setDelays] = useState(null); // ms de cada mina en cadena (null = sin animación)
  const [ripple, setRipple] = useState(-1); // casilla desde la que se abre la onda
  const [settled, setSettled] = useState(false); // la explosión ha terminado: ya se puede mostrar el resultado
  const timers = useRef([]); const endRef = useRef(null);
  const stopTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => stopTimers, []);
  useEffect(() => { // se desplaza un instante después: el marco del dino se reajusta al aparecer el resultado y cortaría el desplazamiento
    if (!settled) return; const t = setTimeout(() => endRef.current?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }), 250); return () => clearTimeout(t);
  }, [settled]);

  usePartida('g18', phase === 'won' || phase === 'lost' ? false : phase === 'play' && num ? { lv, num, shown, flags, secs } : null);
  useSolo(set, 'g18', phase === 'won' || phase === 'lost', () => `Nivel ${L.n} · ${phase === 'won' ? 'despejado en ' + fmtTime(fin) : 'pisaste una mina'}`);
  const resume = p => { stopTimers(); setLv(p.lv); setNum(p.num); setShown(p.shown); setFlags(p.flags); setPhase('play'); setBoom(-1); setIsRec(false); setDelays(null); setRipple(-1); setSettled(false); resetClock(p.secs); };
  const begin = () => { setNum(null); setShown(new Array(L.c * L.r).fill(false)); setFlags(new Array(L.c * L.r).fill(false)); setPhase('play'); setBoom(-1); setIsRec(false); setDelays(null); setRipple(-1); setSettled(false); stopTimers(); resetClock(); };

  const reveal = (i, nums = num, sh = shown) => {
    const s = sh.slice(); const stack = [i];
    while (stack.length) {
      const k = stack.pop(); if (s[k] || flags[k]) continue; s[k] = true;
      if (nums[k] === 0) neighbors(k, L.c, L.r).forEach(j => { if (!s[j]) stack.push(j); });
    }
    return s;
  };
  const finish = (s, nums) => {
    if (s.filter(Boolean).length === L.c * L.r - L.m) {
      const t = Math.round(exact()); setFin(t); const better = !rec.best || t < rec.best; if (better) upd(() => ({ best: t })); setIsRec(better);
      setFlags(f => f.map((x, i) => nums[i] === -1 ? true : false)); setPhase('won'); setSettled(true); setBurst(b => b + 1); sfx('end', st.sound);
    }
  };
  const open = i => {
    if (phase !== 'play' || flags[i]) return;
    let nums = num, sh = shown;
    if (!nums) { nums = plant(L, i); setNum(nums); }
    if (sh[i]) { // acorde: si hay tantas banderas como número, abre el resto
      const nb = neighbors(i, L.c, L.r); if (nums[i] > 0 && nb.filter(j => flags[j]).length === nums[i]) {
        let s = sh; let hit = -1; setRipple(i); nb.forEach(j => { if (!flags[j] && !s[j]) { if (nums[j] === -1) hit = j; s = reveal(j, nums, s); } });
        setShown(s); if (hit >= 0) { lose(hit, s, nums); return; } finish(s, nums);
      } return;
    }
    if (nums[i] === -1) { lose(i, sh, nums); return; }
    setRipple(i);
    const s = reveal(i, nums, sh); setShown(s); sfx('tick', st.sound); finish(s, nums);
  };
  const lose = (i, s, nums) => {
    setBoom(i); setShown(s); setPhase('lost'); sfx('boom', st.sound); buzz([120, 60, 80]);
    if (calm()) { setSettled(true); return; }
    const d = chain(nums, flags, i, L.c); setDelays(d);
    const at = [...d.values()]; const every = Math.ceil(at.length / 10); // como mucho 10 estallidos sonoros
    stopTimers();
    at.forEach((ms, k) => { if (k % every === 0) timers.current.push(setTimeout(() => sfx('pop', st.sound), ms)); });
    timers.current.push(setTimeout(() => setSettled(true), (at.at(-1) || 350) + 550));
  };
  const toggleFlag = i => { if (phase !== 'play' || shown[i]) return; setFlags(f => { const n = f.slice(); n[i] = !n[i]; return n; }); sfx('tick', st.sound); };

  const tap = i => { if (flagMode && !shown[i]) toggleFlag(i); else open(i); };
  const pdown = (e, i) => { ptype.current = e.pointerType; if (e.button === 2) return; press.current = { i, t: setTimeout(() => { press.current = { i, long: true }; if (!shown[i]) { toggleFlag(i); buzz(15); } }, 420) }; };
  const pup = (e, i) => { const p = press.current; press.current = null; if (!p) return; clearTimeout(p.t); if (p.long) return; if (p.i === i) tap(i); };
  const pcancel = () => { if (press.current) clearTimeout(press.current.t); press.current = null; };

  const left = flags ? L.m - flags.filter(Boolean).length : L.m;
  if (phase === 'menu') return <Frame gid="g18" onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">Abre todas las casillas que no tengan mina. Cada número indica cuántas minas hay alrededor. La primera casilla nunca es una mina.</p>
    <Seguir gid="g18" onResume={resume} />
    <div className={`${CARD} space-y-4`}>
      <Chips label="Nivel" value={lv} options={Object.entries(LEVELS).map(([k, v]) => [Number(k), `${v.n} · ${v.c}×${v.r}`])} onChange={setLv} />
      <div className="flex items-center gap-3 flex-wrap"><button type="button" onClick={begin} className={`${BTN_MAIN} h-14 px-8 text-lg`}>Jugar</button>
        {rec.best > 0 && <span className="text-sm font-semibold flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-500" />Mejor tiempo: {fmtTime(rec.best)}</span>}</div>
      <p className="text-xs text-stone-600 dark:text-slate-400">Móvil: toca para abrir, mantén pulsado para poner bandera (o usa el botón de bandera). Ordenador: clic izquierdo abre, clic derecho pone bandera. Tocar un número con sus banderas completas abre el resto.</p>
    </div>
  </Frame>;

  const over = phase === 'won' || phase === 'lost';
  const lost = phase === 'lost';
  const opened = lost ? shown.filter((v, i) => v && num[i] !== -1).length : 0;
  const dist = i => Math.max(Math.abs(i % L.c - ripple % L.c), Math.abs(Math.floor(i / L.c) - Math.floor(ripple / L.c)));
  const boomAt = boom >= 0 ? { left: `${(boom % L.c + 0.5) / L.c * 100}%`, top: `${(Math.floor(boom / L.c) + 0.5) / L.r * 100}%` } : null;
  return <Frame gid="g18" onExit={onExit} right={<button type="button" onClick={() => setPhase('menu')} className="h-11 px-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 font-semibold text-sm">Cambiar nivel</button>}>
    <div className="flex gap-2"><Stat icon={Bomb} label="Minas" value={left} /><Stat icon={Timer} label="Tiempo" value={fmtTime(secs)} /><Stat icon={Trophy} label="Récord" value={rec.best ? fmtTime(rec.best) : '—'} /></div>
    <div className={`movil-ancho no-select relative mx-auto w-full ${lost && delays ? 'bm-shake' : ''}`} style={{ maxWidth: Math.min(L.c * 46, 460) }}>
      <div className="grid gap-[3px] p-1.5 rounded-2xl bg-stone-300/80 dark:bg-slate-800" style={{ gridTemplateColumns: `repeat(${L.c}, minmax(0,1fr))` }} role="group" aria-label="Campo de minas">
        {Array.from({ length: L.c * L.r }, (_, i) => {
          const sh = shown[i]; const fl = flags[i]; const nn = num ? num[i] : 0; const mine = num && nn === -1;
          const showMine = lost && mine && !fl; const wrongFlag = lost && fl && !mine;
          const isHit = boom === i; const d = delays?.get(i); // ms hasta que estalla esta mina
          const wave = !over && sh && ripple >= 0 ? { animationDelay: `${Math.min(dist(i) * 35, 350)}ms` } : null;
          return <button key={i} type="button" disabled={over} onPointerDown={e => pdown(e, i)} onPointerUp={e => pup(e, i)} onPointerLeave={pcancel} onPointerCancel={pcancel} onContextMenu={e => { e.preventDefault(); if (ptype.current !== 'touch' && ptype.current !== 'pen') toggleFlag(i); }}
            onKeyDown={e => { if (e.key === 'f' || e.key === 'F') toggleFlag(i); }} onClick={e => { if (e.detail === 0) tap(i); }}
            aria-label={`Fila ${Math.floor(i / L.c) + 1}, columna ${i % L.c + 1}: ${sh ? (nn > 0 ? nn + ' minas cerca' : 'vacía') : fl ? 'bandera' : 'sin abrir'}`}
            style={d != null ? { '--bm-d': `${d}ms` } : undefined}
            className={`relative aspect-square rounded-md grid place-items-center font-extrabold text-lg sm:text-xl transition-colors ${sh && !showMine ? 'bg-stone-100 dark:bg-slate-900' : 'bg-gradient-to-b from-sky-400 to-sky-600 dark:from-sky-500 dark:to-sky-700 shadow-sm hover:brightness-110 active:brightness-95'} ${isHit ? '!bg-none !bg-rose-500' : ''} ${showMine && !isHit ? '!bg-none !bg-rose-200 dark:!bg-rose-900/60' : ''} ${d != null ? 'bm-cell' : ''}`}>
            {d != null && <span aria-hidden="true" className="bm-lid absolute inset-0 rounded-md bg-gradient-to-b from-sky-400 to-sky-600 dark:from-sky-500 dark:to-sky-700" />}
            {showMine ? <Bomb className={`w-4 h-4 ${isHit ? 'text-white bm-hit' : 'text-stone-900 dark:text-white'} ${d != null ? 'bm-bomb' : ''}`} />
              : sh ? (nn > 0 ? <span className={`${NUM[nn]} ${wave ? 'bm-open' : ''}`} style={wave || undefined}>{nn}</span> : '') : fl ? (wrongFlag ? <span className="relative"><FlagIcon className="w-4 h-4 text-white" /><span className="absolute inset-0 grid place-items-center text-rose-300 text-xl">×</span></span> : <FlagIcon className="w-4 h-4 text-white fill-white bm-open" />) : ''}
            {d != null && <span aria-hidden="true" className="bm-spark" />}
          </button>;
        })}
      </div>
      {lost && delays && boomAt && <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <span className="bm-flash" />
        <span className="bm-ring" style={boomAt} />
        <span className="bm-fire" style={boomAt} />
        {Array.from({ length: 16 }, (_, k) => { const a = k / 16 * Math.PI * 2, far = 50 + (k * 37 % 60); return <span key={k} className="bm-debris" style={{ ...boomAt, background: ['#f97316', '#facc15', '#ef4444', '#44403c'][k % 4], '--dx': `${Math.cos(a) * far}px`, '--dy': `${Math.sin(a) * far}px` }} />; })}
      </div>}
    </div>
    {!over && <div className="flex gap-2 flex-wrap">
      <button type="button" aria-pressed={flagMode} onClick={() => setFlagMode(f => !f)} className={`${BTN_SOFT} ${flagMode ? '!bg-stone-900 !text-white dark:!bg-white dark:!text-stone-900' : ''}`}><FlagIcon className="w-4 h-4" />Modo bandera</button>
      <button type="button" onClick={begin} className={BTN_SOFT}>Reiniciar</button></div>}
    {phase === 'won' && <EndCard title="¡Campo despejado!" big={fmtTime(fin)} lines={[`Nivel ${L.n}`]} record={isRec ? '¡Nuevo récord!' : ''} onAgain={begin} onExit={() => setPhase('menu')} burst={burst} />}
    {lost && settled && <div ref={endRef} className="bm-end"><EndCard win={false} title="¡Boom!" lines={['Has pisado una mina.', `Habías abierto ${opened} de ${L.c * L.r - L.m} casillas seguras.`]} onAgain={begin} onExit={() => setPhase('menu')} burst={0} againLabel="Reintentar" /></div>}
  </Frame>;
}
