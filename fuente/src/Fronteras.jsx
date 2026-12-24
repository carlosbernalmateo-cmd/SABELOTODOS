import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Undo2, Trophy, Flag as FlagIco, Route } from 'lucide-react';
import { sfx } from './core.js';
import { COUNTRIES } from './world.js';
import { BORDERS } from './data_borders.js';
import { Flag } from './ui.jsx';
import { Frame, Stat, Chips, EndCard, BTN_MAIN, BTN_SOFT, CARD, Seguir, useRecord, shuffle, pick, rnd } from './arcade.jsx';
import { useSolo, usePartida } from './partida.js';
import { markSeen } from './core.js';

const KNOWN = new Set('ES FR DE IT PT GB IE NL BE CH AT SE NO DK FI PL CZ HU GR TR RU UA RO BG HR RS IS US CA MX BR AR CL CO PE VE CU UY EC BO CN JP KR IN TH VN ID PH MY SG AU NZ EG MA ZA NG KE ET DZ TN SA AE IL IR IQ PK BD LU SK SI LT LV EE BY AF KZ MN PY PA CR GT HN NI SY JO LB LY SD SS CD AO MZ ZW ZM TZ UG'.split(' '));
const BY = Object.fromEntries(COUNTRIES.map(c => [c.c, c]));
const nb = c => BORDERS[c] || [];
const name = c => BY[c]?.es || c;
const MODES = [['intruso', 'El intruso'], ['ruta', 'Ruta por tierra']];
const POOLS = [['known', 'Países conocidos'], ['all', 'Todos los países']];

function bfs(from) {
  const d = { [from]: 0 }, prev = {}; const q = [from];
  while (q.length) { const x = q.shift(); for (const y of nb(x)) if (!(y in d)) { d[y] = d[x] + 1; prev[y] = x; q.push(y); } }
  return { d, prev };
}
const pathTo = (prev, to) => { const p = [to]; while (prev[p[0]]) p.unshift(prev[p[0]]); return p; };

function makeIntruder(poolKey) {
  const inPool = c => poolKey === 'all' || KNOWN.has(c);
  const cands = Object.keys(BORDERS).filter(c => inPool(c) && nb(c).filter(inPool).length >= 3 && nb(c).length <= 14);
  const x = pick(cands); const neigh = nb(x);
  const near = shuffle(neigh.filter(inPool)).slice(0, 3);
  const reg = BY[x].reg?.[0];
  let far = COUNTRIES.filter(c => c.c !== x && !neigh.includes(c.c) && inPool(c.c) && c.reg?.[0] === reg && nb(c.c).length);
  if (far.length < 2) far = COUNTRIES.filter(c => c.c !== x && !neigh.includes(c.c) && inPool(c.c) && nb(c.c).length);
  const bad = pick(far).c;
  return { x, bad, opts: shuffle([...near, bad]), neigh };
}
function makeRoute(poolKey) {
  const inPool = c => poolKey === 'all' || KNOWN.has(c);
  for (let t = 0; t < 200; t++) {
    const a = pick(Object.keys(BORDERS).filter(inPool)); const { d, prev } = bfs(a);
    const ends = Object.keys(d).filter(c => d[c] >= 3 && d[c] <= 6 && inPool(c));
    if (ends.length) { const b = pick(ends); return { a, b, best: d[b], opt: pathTo(prev, b) }; }
  }
  return { a: 'ES', b: 'DE', best: 2, opt: ['ES', 'FR', 'DE'] };
}

function Row({ c, onClick, state, disabled }) {
  return <button type="button" disabled={disabled} onClick={onClick}
    className={`min-h-14 p-3 rounded-2xl border-2 flex items-center gap-3 text-left font-bold transition active:scale-[.98] ${state === 'ok' ? 'border-emerald-500 bg-emerald-500/15' : state === 'bad' ? 'border-rose-500 bg-rose-500/15' : state === 'dim' ? 'border-transparent bg-stone-100 dark:bg-white/5 opacity-60' : 'border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.04] hover:bg-stone-50 dark:hover:bg-white/10'}`}>
    <Flag iso={c} className="h-7" /><span className="leading-tight">{name(c)}</span></button>;
}

export default function FronterasGame({ st, set, onExit }) {
  const [mode, setMode] = useState('intruso'); const [poolK, setPoolK] = useState('known');
  const [rec, upd] = useRecord(st, set, `g20-${mode}`);
  const [phase, setPhase] = useState('menu'); const [rd, setRd] = useState(0); const [score, setScore] = useState(0);
  const [q, setQ] = useState(null); const [ans, setAns] = useState(null);
  const [path, setPath] = useState([]); const [gave, setGave] = useState(false); const [roundPts, setRoundPts] = useState(0);
  const [burst, setBurst] = useState(0); const [isRec, setIsRec] = useState(false); const [right, setRight] = useState(0);
  const ROUNDS = mode === 'intruso' ? 10 : 5;
  const seen = useRef(new Set());

  const fresh = () => {
    if (mode === 'intruso') { let r; let t = 0; do { r = makeIntruder(poolK); t++; } while ((seen.current.has(r.x) || (t < 30 && (st.seen?.g20 || []).includes(r.x))) && t < 60); seen.current.add(r.x); set(x => ({ ...x, seen: { ...x.seen, g20: markSeen(x.seen?.g20, [r.x]).slice(-150) } })); setQ(r); setAns(null); }
    else { const r = makeRoute(poolK); setQ(r); setPath([r.a]); setGave(false); setRoundPts(0); }
  };
  usePartida('g20', phase === 'end' ? false : phase === 'play' && q ? { mode, poolK, rd, score, right, q, ans, path, gave, roundPts, vistas: [...seen.current] } : null);
  useSolo(set, 'g20', phase === 'end', () => `${score} puntos`);
  const resume = p => { seen.current = new Set(p.vistas); setMode(p.mode); setPoolK(p.poolK); setRd(p.rd); setScore(p.score); setRight(p.right); setQ(p.q); setAns(p.ans); setPath(p.path); setGave(p.gave); setRoundPts(p.roundPts); setIsRec(false); setPhase('play'); };
  const begin = () => { seen.current.clear(); setRd(0); setScore(0); setRight(0); setIsRec(false); setPhase('play'); fresh(); };
  const done = mode === 'intruso' ? ans !== null : (path[path.length - 1] === q?.b || gave);

  const answer = c => { if (ans !== null) return; setAns(c); const ok = c === q.bad; if (ok) { setScore(s => s + 100); setRight(r => r + 1); } sfx(ok ? 'ok' : 'bad', st.sound); };
  const step = c => { if (done) return; const np = [...path, c]; setPath(np); sfx('tick', st.sound);
    if (c === q.b) { const extra = np.length - 1 - q.best; const pts = Math.max(0, 100 - extra * 25); setRoundPts(pts); setScore(s => s + pts); if (extra === 0) setRight(r => r + 1); sfx(extra === 0 ? 'great' : 'ok', st.sound); } };
  const back = () => { if (path.length > 1 && !done) setPath(path.slice(0, -1)); };
  const giveUp = () => { setGave(true); setRoundPts(0); sfx('bad', st.sound); };
  const next = () => {
    if (rd + 1 >= ROUNDS) { const best = rec.best || 0; const better = score > best; if (better) upd(() => ({ best: score })); setIsRec(better); setBurst(b => b + 1); setPhase('end'); sfx('end', st.sound); return; }
    setRd(rd + 1); fresh();
  };

  if (phase === 'menu') return <Frame gid="g20" onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">{mode === 'intruso' ? 'Te doy un país y cuatro opciones: tres comparten frontera terrestre con él y una no. ¿Cuál es el intruso?' : 'Ve de un país a otro cruzando solo fronteras terrestres, país a país, con el menor número de pasos posible.'}</p>
    <Seguir gid="g20" onResume={resume} />
    <div className={`${CARD} space-y-4`}>
      <Chips label="Modo" value={mode} options={MODES} onChange={setMode} />
      <Chips label="Países" value={poolK} options={POOLS} onChange={setPoolK} />
      <div className="flex items-center gap-3 flex-wrap"><button type="button" onClick={begin} className={`${BTN_MAIN} h-14 px-8 text-lg`}>Jugar</button>
        {rec.best > 0 && <span className="text-sm font-semibold flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-500" />Récord: {rec.best}</span>}</div>
      <p className="text-xs text-stone-600 dark:text-slate-400">Cuentan solo las fronteras terrestres, según el mapa de esta web: las islas y los territorios de ultramar no cuentan. Si ves algún caso discutible, avísame.</p>
    </div>
  </Frame>;

  if (phase === 'end') return <Frame gid="g20" onExit={onExit}><EndCard title={mode === 'intruso' ? 'El intruso' : 'Ruta por tierra'} big={score} lines={[mode === 'intruso' ? `${right} de ${ROUNDS} aciertos` : `${right} de ${ROUNDS} rutas perfectas`]} record={isRec ? '¡Nuevo récord!' : `Récord: ${Math.max(rec.best || 0, score)}`} onAgain={begin} onExit={() => setPhase('menu')} burst={burst} /></Frame>;

  const cur = path[path.length - 1];
  return <Frame gid="g20" onExit={onExit} right={<button type="button" onClick={() => setPhase('menu')} className="h-11 px-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 font-semibold text-sm">Menú</button>}>
    <div className="flex gap-2"><Stat label="Ronda" value={`${rd + 1}/${ROUNDS}`} /><Stat icon={Trophy} label="Puntos" value={score} /></div>
    {mode === 'intruso' ? <div className="space-y-3">
      <div className={`${CARD} flex items-center gap-4`}><Flag iso={q.x} className="h-14" /><div><div className="text-xs font-bold uppercase tracking-[0.14em] text-stone-600 dark:text-slate-400">¿Cuál NO limita con…</div><div className="font-display text-3xl font-extrabold leading-tight">{name(q.x)}?</div></div></div>
      <div className="grid gap-2 sm:grid-cols-2">{q.opts.map(c => <Row key={c} c={c} disabled={ans !== null} onClick={() => answer(c)} state={ans === null ? '' : c === q.bad ? 'ok' : c === ans ? 'bad' : 'dim'} />)}</div>
      {ans !== null && <div className={`${CARD} space-y-2`} role="status"><div className="font-bold">{ans === q.bad ? '¡Correcto!' : `Era ${name(q.bad)}.`} {name(q.x)} limita con {q.neigh.length} {q.neigh.length === 1 ? 'país' : 'países'}:</div><div className="text-sm text-stone-700 dark:text-slate-300">{q.neigh.map(name).join(', ')}.</div>
        <button type="button" onClick={next} className={`${BTN_MAIN} mt-2`}>{rd + 1 >= ROUNDS ? 'Ver resultado' : 'Siguiente'}<ArrowRight className="w-4 h-4" /></button></div>}
    </div> : <div className="space-y-3">
      <div className={`${CARD} flex items-center gap-3 flex-wrap`}>
        <div className="flex items-center gap-2"><Flag iso={q.a} className="h-8" /><span className="font-bold">{name(q.a)}</span></div><ArrowRight className="w-5 h-5 opacity-60" />
        <div className="flex items-center gap-2"><Flag iso={q.b} className="h-8" /><span className="font-bold">{name(q.b)}</span></div>
        <span className="ml-auto text-sm font-semibold text-stone-600 dark:text-slate-400">Mínimo: {q.best} pasos</span></div>
      <div className="flex flex-wrap gap-1.5 items-center" aria-label="Tu ruta">{path.map((c, i) => <React.Fragment key={i}>{i > 0 && <ArrowRight className="w-3.5 h-3.5 opacity-50" />}<span className="px-2.5 py-1 rounded-full bg-stone-900 text-white dark:bg-white dark:text-stone-900 text-sm font-bold">{name(c)}</span></React.Fragment>)}</div>
      {!done && <><p className="text-sm font-semibold text-stone-600 dark:text-slate-400">Estás en <b>{name(cur)}</b>. Elige a qué país vecino pasas:</p>
        <div className="grid gap-2 sm:grid-cols-2">{nb(cur).filter(c => c !== path[path.length - 2] || true).map(c => <Row key={c} c={c} onClick={() => step(c)} state={path.includes(c) ? 'dim' : ''} />)}</div>
        <div className="flex gap-2"><button type="button" onClick={back} disabled={path.length < 2} className={BTN_SOFT}><Undo2 className="w-4 h-4" />Deshacer paso</button><button type="button" onClick={giveUp} className="text-sm font-semibold underline px-2 min-h-11 text-stone-600 dark:text-slate-400">Ver la solución</button></div></>}
      {done && <div className={`${CARD} space-y-2`} role="status"><div className="font-bold">{gave ? 'Una ruta mínima:' : path.length - 1 === q.best ? `¡Ruta perfecta en ${q.best} pasos! +${roundPts}` : `Llegaste en ${path.length - 1} pasos (el mínimo era ${q.best}). +${roundPts}`}</div>
        <div className="text-sm text-stone-700 dark:text-slate-300">{q.opt.map(name).join(' → ')}</div>
        <button type="button" onClick={next} className={`${BTN_MAIN} mt-2`}>{rd + 1 >= ROUNDS ? 'Ver resultado' : 'Siguiente'}<ArrowRight className="w-4 h-4" /></button></div>}
    </div>}
  </Frame>;
}
