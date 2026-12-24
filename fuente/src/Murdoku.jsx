import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ShareButton } from './share.jsx';
import { HelpCircle, X, Heart, Timer, Lightbulb, Users, Copy, Wifi, WifiOff, Play, Home, RotateCcw, Fingerprint, Check, Ban, Crown, Loader2 } from 'lucide-react';
import { generate, clueText, LEVELS, OBJECTS, inRoomText, lowerArt } from './murdoku.js';
import { sfx, fmt, buzz } from './core.js';
import { Seguir } from './arcade.jsx';
import { useSolo, usePartida } from './partida.js';
import { Burst, useUI, Modal } from './ui.jsx';
import { POSTER, PosterArt } from './art.jsx';

const MAX_ERR = 3, MAX_HINTS = 2;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const BASE_PTS = { 1: 400, 2: 650, 3: 1000 };
const score = (lv, secs, err, hints) => Math.max(50, Math.round(BASE_PTS[lv] - secs * (lv === 3 ? 1.5 : 2) - err * 120 - hints * 150));
const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const newCode = (lv) => Array.from({ length: 4 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join('') + lv;
const codeLevel = (code) => { const d = Number(code.slice(-1)); return [1, 2, 3].includes(d) ? d : 1; };
const cleanCode = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

/* ---------- conexión en tiempo real (capacidad «room») ---------- */

const HOW = [
  ['Mira el plano', 'Es una cuadrícula con varias habitaciones (cada una de un color) y algunos muebles u objetos dibujados.'],
  ['Una persona por fila y por columna', 'Cada sospechoso ocupa una casilla distinta y no puede haber dos en la misma fila ni en la misma columna, como en un sudoku.'],
  ['Elige a alguien y toca su casilla', 'Pulsa a un sospechoso en la tira de personas; debajo del plano salen sus pistas («está en la cocina», «junto a…», «solo en su habitación»…). Luego toca la casilla donde crees que está.'],
  ['Casillas con objetos', 'Las que tienen un objeto que ocupa sitio (piano, planta, libros…) están bloqueadas: nadie puede estar ahí. Las pistas del tipo «sentado en…» se refieren a sillas, sofás o camas.'],
  ['Deduce paso a paso', 'Empieza por las pistas más concretas. Si una persona solo puede ir en una casilla, colócala y tacha mentalmente el resto de su fila y su columna. Con el botón de tachar (✕) puedes marcar las casillas imposibles sin colocar a nadie.'],
  ['Vidas y pistas', 'Tienes 3 corazones: cada colocación equivocada te quita uno. Dos bombillas te colocan a alguien bien si te atascas.'],
  ['Encuentra al asesino', 'Cuando todos estén bien colocados se descubre el caso: el asesino es la única persona que estaba a solas con la víctima en la misma habitación.'],
];
function HowTo() {
  return <ol className="space-y-3 text-sm">{HOW.map(([t, d], i) => <li key={t} className="flex gap-3"><span className="h-7 w-7 shrink-0 grid place-items-center rounded-full bg-rose-600 text-white font-bold text-xs">{i + 1}</span><div><b>{t}</b><div className="opacity-80 mt-0.5 leading-relaxed">{d}</div></div></li>)}</ol>;
}

function useRoom(code, me) {
  const [status, setStatus] = useState(code ? 'connecting' : 'idle'); // idle | connecting | on | off
  const [peers, setPeers] = useState([]);
  const roomRef = useRef(null);
  useEffect(() => {
    if (!code) return; let alive = true, unsub = null, g = null;
    setStatus('connecting');
    const timer = setTimeout(() => { if (alive && !roomRef.current) setStatus('off'); }, 15000);
    (async () => {
      try {
        const room = window.claude?.use ? await window.claude.use('room') : null;
        if (!alive) return; if (!room) { setStatus('off'); return; }
        g = await room.join('mdk-' + code.toLowerCase());
        if (!alive) { g.leave(); return; }
        roomRef.current = g; setStatus('on');
        unsub = g.onPeers(ch => setPeers(ch.peers), () => setStatus('off'));
        g.presence(me.current).catch(() => { });
      } catch (e) { if (alive) setStatus('off'); }
    })();
    return () => { alive = false; clearTimeout(timer); unsub?.(); roomRef.current?.leave?.().catch?.(() => { }); roomRef.current = null; };
  }, [code]);
  const say = (patch) => { me.current = { ...me.current, ...patch }; roomRef.current?.presence(patch).catch(() => { }); };
  return { status, peers, say };
}
const txt = (v, n = 18) => typeof v === 'string' ? v.slice(0, n) : '';
const num = (v) => typeof v === 'number' && isFinite(v) ? v : 0;

export default function MurdokuGame({ st, set, onExit }) {
  const { confirm, toast } = useUI();
  const [phase, setPhase] = useState('menu'); // menu | lobby | play
  const [game, setGame] = useState(null);
  const [online, setOnline] = useState(null); // {code}
  const me = useRef({ nm: st.onlineName || '', ph: 'lobby' });
  const R = useRoom(online?.code, me);

  const start = (level, seed, code) => {
    const G = generate(level, seed);
    if (!G) { toast('No se pudo generar el caso, prueba otra vez'); return; }
    setGame({ G, seed, code, placed: Array(G.N).fill(-1), marks: {}, sel: G.cast.findIndex(() => true), errors: 0, hints: 0, secs: 0, status: 'play', key: seed + Date.now() });
    setPhase('play');
    if (code) R.say({ ph: 'play', pl: 0, er: 0, t: 0, done: null });
  };
  // partida a medias, solo en solitario (el caso se vuelve a generar con su semilla)
  const solo = game && !game.code ? game : null;
  usePartida('g9', !solo ? null : solo.status !== 'play' ? false : { level: solo.G.level, seed: solo.seed, placed: solo.placed, marks: solo.marks, sel: solo.sel, errors: solo.errors, hints: solo.hints, secs: solo.secs });
  useSolo(set, 'g9', solo?.status === 'won' || solo?.status === 'lost', () => `Nivel ${solo.G.level} · ${solo.status === 'won' ? 'caso resuelto' : 'sin resolver'}`);
  const resume = p => { const G = generate(p.level, p.seed); if (!G) return; setOnline(null); setGame({ G, seed: p.seed, code: null, placed: p.placed, marks: p.marks, sel: p.sel, errors: p.errors, hints: p.hints, secs: p.secs, status: 'play', key: p.seed + Date.now() }); setPhase('play'); };
  const exit = async () => {
    if (phase === 'play' && game?.status === 'play' && !(await confirm({ title: '¿Abandonar el caso?', msg: game.code ? 'Se perderá este caso.' : 'Podrás continuarlo más tarde.', ok: 'Salir' }))) return;
    setOnline(null); onExit();
  };

  // quien pulse «Empezar» arranca la partida para todos los de la sala
  useEffect(() => {
    if (!online || phase !== 'lobby') return;
    const goes = R.peers.map(p => num(p.presence?.go)).filter(Boolean);
    if (goes.length) { const go = Math.max(...goes); if (go !== online.startedGo) { setOnline(o => ({ ...o, startedGo: go })); start(codeLevel(online.code), online.code + ':' + go, online.code); } }
  }, [R.peers, phase, online]);

  if (phase === 'menu') return <Menu st={st} set={set} onExit={exit} onResume={resume} onSolo={lv => { setOnline(null); start(lv, Math.random().toString(36).slice(2), null); }}
    onOnline={(code, nm) => { set(s => ({ ...s, onlineName: nm })); me.current = { nm, ph: 'lobby', go: null }; setOnline({ code }); setPhase('lobby'); }} />;
  if (phase === 'lobby') return <Lobby code={online.code} R={R} me={me} onBack={() => { setOnline(null); setPhase('menu'); }}
    onGo={() => R.say({ go: Date.now() })} onSoloStart={() => start(codeLevel(online.code), online.code, online.code)} />;
  return <Board key={game.key} game={game} setGame={setGame} sound={st.sound} onExit={exit} online={online} R={R}
    onAgain={() => { if (online) { R.say({ ph: 'lobby', go: null, done: null }); setPhase('lobby'); } else start(game.G.level, Math.random().toString(36).slice(2), null); }}
    onMenu={() => { setOnline(null); setPhase('menu'); }} />;
}

function Menu({ st, onExit, onSolo, onOnline, onResume }) {
  const directo = !!window.claude?.use;
  const P = POSTER.g9;
  const [nm, setNm] = useState(st.onlineName || '');
  const [code, setCode] = useState('');
  const [lv, setLv] = useState(2);
  return <div className="max-w-3xl mx-auto animate-rise">
    <div className={`relative overflow-clip rounded-[28px] bg-gradient-to-br ${P.bg} text-white p-6 sm:p-8 shadow-2xl ${P.glow}`}>
      <div className="absolute -right-4 top-6 w-48 sm:w-64 opacity-90 pointer-events-none"><PosterArt id="g9" className="w-full" /></div>
      <button type="button" onClick={onExit} className="relative h-11 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-bold flex items-center gap-1.5"><Home className="w-4 h-4" />Inicio</button>
      <div className="relative mt-10 max-w-md">
        <div className="text-xs font-bold uppercase tracking-[0.25em] text-rose-200/80">Expediente secreto</div>
        <h1 className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight leading-none mt-2">Murdoku</h1>
        <p className="mt-3 text-white/80 leading-relaxed">Hay un muerto en la casa. Coloca a cada persona en el plano siguiendo las pistas: <b>una por fila y una por columna</b>, como en un sudoku. El asesino es <b>el único que estaba a solas con la víctima</b> en la misma habitación.</p>
      </div>
    </div>
    <div className="mt-5 empty:hidden"><Seguir gid="g9" onResume={onResume} /></div>
    <div className="mt-5 grid sm:grid-cols-3 gap-3">{LEVELS.map(L => <button type="button" key={L.id} onClick={() => onSolo(L.id)}
      className={`group text-left p-5 rounded-3xl text-white shadow-lg hover:-translate-y-1 transition bg-gradient-to-br ${L.id === 1 ? 'from-emerald-500 to-teal-700' : L.id === 2 ? 'from-indigo-500 to-violet-700' : 'from-slate-800 via-rose-900 to-black'}`}>
      <div className="text-xs font-bold uppercase tracking-[0.2em] opacity-70">Nivel {L.id}</div>
      <div className="font-display text-2xl font-extrabold mt-1">{L.name}</div>
      <div className="text-sm opacity-80 mt-1">{L.desc}</div>
      <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold bg-white/15 group-hover:bg-white/25 rounded-xl px-3 h-9"><Play className="w-4 h-4" />Caso nuevo</div>
    </button>)}</div>
    <details className="mt-5 p-5 sm:p-6 rounded-3xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10 shadow-sm group" open>
      <summary className="flex items-center gap-3 cursor-pointer list-none min-h-11"><span className="h-11 w-11 grid place-items-center rounded-2xl bg-rose-500/10 text-rose-600"><HelpCircle className="w-5 h-5" /></span><span className="font-display text-xl font-extrabold flex-1">Cómo se juega</span><span className="text-xs opacity-60 group-open:hidden">Mostrar</span><span className="text-xs opacity-60 hidden group-open:inline">Ocultar</span></summary>
      <div className="mt-4"><HowTo /></div>
    </details>
    <div className="mt-5 p-5 sm:p-6 rounded-3xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10 shadow-sm">
      <div className="flex items-center gap-3"><span className="h-11 w-11 grid place-items-center rounded-2xl bg-rose-500/10 text-rose-600"><Users className="w-5 h-5" /></span>
        <div><div className="font-display text-xl font-extrabold">{directo ? 'Con amigos, cada uno en su móvil' : 'Con amigos: el mismo caso con un código'}</div><div className="text-sm opacity-70">{directo ? 'Todos resolvéis el mismo caso a la vez. Gana quien lo resuelva antes.' : 'Cada uno en su móvil. Comparad vuestros tiempos al acabar.'}</div></div></div>
      <label className="block mt-4 text-xs font-bold uppercase tracking-[0.16em] opacity-60">Tu nombre</label>
      <input value={nm} onChange={e => setNm(e.target.value.slice(0, 18))} placeholder="Ej.: Carlos" className="mt-1.5 w-full h-12 px-4 rounded-2xl bg-stone-100 dark:bg-white/10 outline-none focus:ring-2 ring-rose-400 font-semibold" />
      <div className="mt-4 grid sm:grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-stone-100 dark:bg-white/5">
          <div className="font-bold">{directo ? 'Crear sala' : 'Crear código'}</div>
          <div className="flex gap-1.5 mt-2">{LEVELS.map(L => <button type="button" key={L.id} onClick={() => setLv(L.id)} className={`flex-1 h-11 rounded-xl text-sm font-bold border ${lv === L.id ? 'bg-rose-600 border-rose-600 text-white' : 'border-stone-300 dark:border-white/15'}`}>{L.name}</button>)}</div>
          <button type="button" disabled={!nm.trim()} onClick={() => onOnline(newCode(lv), nm.trim())} className="mt-3 w-full h-11 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold">{directo ? 'Crear sala' : 'Crear código'}</button>
        </div>
        <div className="p-4 rounded-2xl bg-stone-100 dark:bg-white/5">
          <div className="font-bold">Unirme con un código</div>
          <input value={code} onChange={e => setCode(cleanCode(e.target.value))} placeholder="ABCD2" className="mt-2 w-full h-11 px-3 rounded-xl bg-white dark:bg-white/10 outline-none focus:ring-2 ring-rose-400 font-mono font-bold tracking-[0.3em] uppercase" />
          <button type="button" disabled={!nm.trim() || code.length !== 5} onClick={() => onOnline(code, nm.trim())} className="mt-3 w-full h-11 rounded-xl bg-stone-900 dark:bg-white dark:text-stone-900 disabled:opacity-40 text-white font-bold">Unirme</button>
        </div>
      </div>
      <p className="mt-3 text-xs opacity-60 leading-relaxed">El mismo código genera siempre el mismo caso, así que aunque falle la conexión podéis jugar igual y comparar tiempos.</p>
    </div>
  </div>;
}

function Lobby({ code, R, me, onBack, onGo, onSoloStart }) {
  const { toast } = useUI();
  const people = R.peers.filter(p => p.kind === 'viewer');
  return <div className="max-w-xl mx-auto animate-rise">
    <button type="button" onClick={onBack} className="h-11 px-3 rounded-xl glass text-sm font-bold flex items-center gap-1.5 mb-4"><X className="w-4 h-4" />Salir de la sala</button>
    <div className="rounded-[28px] bg-gradient-to-br from-slate-900 via-rose-950 to-black text-white p-6 sm:p-8 shadow-2xl text-center">
      <div className="text-xs font-bold uppercase tracking-[0.25em] text-rose-200/70">Código de la sala</div>
      <button type="button" onClick={() => { try { navigator.clipboard.writeText(code); toast('Código copiado'); } catch (e) { } }} className="mt-2 font-mono text-5xl sm:text-6xl font-black tracking-[0.25em] inline-flex items-center gap-3">{code}<Copy className="w-6 h-6 opacity-60" /></button>
      <div className="mt-2 text-sm text-white/70">Nivel {LEVELS[codeLevel(code) - 1].name} · pásales este código a tus amigos</div>
      <div className={`mt-5 flex items-center justify-center gap-2 text-sm ${window.claude?.use ? '' : 'hidden'}`}>
        {R.status === 'on' ? <><Wifi className="w-4 h-4 text-emerald-400" />Conectado</> : R.status === 'connecting' ? <><Loader2 className="w-4 h-4 animate-spin" />Conectando…</> : <><WifiOff className="w-4 h-4 text-amber-400" />Sin conexión en directo</>}
      </div>
      {R.status === 'on' && <div className="mt-4 flex flex-wrap justify-center gap-2">{people.map(p => <span key={p.peer} className={`px-3 h-9 grid place-items-center rounded-full text-sm font-bold ${p.isMe && p.sameTab ? 'bg-rose-500' : 'bg-white/10'}`}>{txt(p.presence?.nm) || 'Detective'}{p.isMe && p.sameTab ? ' (tú)' : ''}</span>)}</div>}
      {R.status === 'on' ? <>
        <button type="button" onClick={onGo} className="mt-6 w-full h-14 rounded-2xl bg-white text-stone-900 font-display text-xl font-extrabold hover:scale-[1.01] active:scale-[.99] transition">¡Empezar para todos!</button>
        <div className="mt-2 text-xs text-white/50">{people.length < 2 ? 'Esperando a que entre alguien más…' : `${people.length} detectives en la sala`}</div>
      </> : R.status === 'off' ? <>
        <p className="mt-4 text-sm text-white/75 leading-relaxed">{window.claude?.use ? 'No se ha podido conectar en directo. ' : ''}Podéis jugar así: con el mismo código todos tendréis <b>el mismo caso</b>. Empezad a la vez y comparad tiempos.</p>
        <button type="button" onClick={onSoloStart} className="mt-5 w-full h-14 rounded-2xl bg-white text-stone-900 font-display text-xl font-extrabold">Empezar el caso {code}</button>
      </> : null}
    </div>
  </div>;
}

function Board({ game, setGame, sound, onExit, online, R, onAgain, onMenu }) {
  const { G } = game; const N = G.N;
  const [bad, setBad] = useState(-1);
  const [burst, setBurst] = useState(0);
  const [markMode, setMarkMode] = useState(false);
  const [verTodo, setVerTodo] = useState(false);
  const [help, setHelp] = useState(false);
  const upd = (f) => setGame(g => ({ ...g, ...f(g) }));
  useEffect(() => { if (game.status !== 'play') return; const t = setInterval(() => upd(g => ({ secs: g.secs + 1 })), 1000); return () => clearInterval(t); }, [game.status]);
  const placedCount = game.placed.filter(x => x >= 0).length;
  useEffect(() => { if (online) R.say({ ph: game.status === 'play' ? 'play' : 'done', pl: placedCount, er: game.errors, t: game.secs, done: game.status === 'won' ? game.secs : game.status === 'lost' ? -1 : null }); }, [placedCount, game.errors, game.status, game.secs % 5 === 0]);

  const nextSel = (placed, from) => { for (let k = 1; k <= N; k++) { const p = (from + k) % N; if (placed[p] < 0) return p; } return -1; };
  const tap = (i) => {
    if (game.status !== 'play') return;
    if (markMode || game.sel < 0) { if (game.placed.includes(i)) return; upd(g => ({ marks: { ...g.marks, [i]: !g.marks[i] } })); sfx('tick', sound); return; }
    const o = G.obj[i]; if (o && !OBJECTS[o].a) { sfx('tick', sound); return; }
    if (game.placed.includes(i)) return;
    const p = game.sel;
    if (G.sol[p] === i) {
      const placed = game.placed.slice(); placed[p] = i;
      const done = placed.every(x => x >= 0);
      upd(g => ({ placed, sel: nextSel(placed, p), status: done ? 'won' : 'play' }));
      sfx(done ? 'end' : 'ok', sound); if (done) setBurst(b => b + 1);
    } else {
      setBad(i); setTimeout(() => setBad(-1), 500); sfx('bad', sound); buzz(60)
      upd(g => ({ errors: g.errors + 1, status: g.errors + 1 >= MAX_ERR ? 'lost' : 'play' }));
    }
  };
  const hint = () => {
    if (game.hints >= MAX_HINTS || game.status !== 'play') return;
    const p = game.sel >= 0 && game.placed[game.sel] < 0 ? game.sel : game.placed.findIndex(x => x < 0);
    const placed = game.placed.slice(); placed[p] = G.sol[p]; const done = placed.every(x => x >= 0);
    upd(g => ({ placed, hints: g.hints + 1, sel: nextSel(placed, p), status: done ? 'won' : 'play' })); sfx('ok', sound);
  };
  const who = (i) => (game.status === 'lost' || game.status === 'seenlost') ? G.sol.indexOf(i) : game.placed.indexOf(i);
  const border = (i) => { const r = Math.floor(i / N), c = i % N, w = 'rgba(15,23,42,.85)', th = '3px', tn = '1px solid rgba(15,23,42,.15)';
    const b = (cond) => cond ? `${th} solid ${w}` : tn;
    return { borderTop: b(r === 0 || G.rooms[i - N] !== G.rooms[i]), borderBottom: b(r === N - 1 || G.rooms[i + N] !== G.rooms[i]), borderLeft: b(c === 0 || G.rooms[i - 1] !== G.rooms[i]), borderRight: b(c === N - 1 || G.rooms[i + 1] !== G.rooms[i]) }; };
  // etiqueta de cada habitación en su primera casilla libre
  const labels = useMemo(() => { const m = {}; G.roomNames.forEach((_, k) => { const i = G.rooms.findIndex((x, j) => x === k && !G.obj[j]); m[i >= 0 ? i : G.rooms.indexOf(k)] = G.roomNames[k].n; }); return m; }, [G]);
  const pts = game.status === 'won' ? score(G.level, game.secs, game.errors, game.hints) : 0;
  const others = online ? R.peers.filter(p => p.kind === 'viewer' && !(p.isMe && p.sameTab)) : [];

  return <div className="max-w-5xl mx-auto">
    <Burst k={burst} big />
    <Modal open={help} onClose={() => setHelp(false)} title="Cómo se juega" icon={<HelpCircle className="w-5 h-5 text-rose-600" />}><HowTo /></Modal>
    <div className="flex items-center gap-2 mb-3">
      <button type="button" onClick={onExit} aria-label="Salir al inicio" className="h-11 w-11 shrink-0 grid place-items-center rounded-xl glass"><X className="w-5 h-5" /></button>
      <div className="flex-1 min-w-0 h-11 px-4 rounded-xl glass flex items-center gap-2 font-bold text-sm"><Fingerprint className="w-4 h-4 text-rose-500 shrink-0" /><span className="truncate">Murdoku · {LEVELS[G.level - 1].name}{game.code ? ` · sala ${game.code}` : ''}</span></div>
      <button type="button" onClick={() => setHelp(true)} aria-label="Cómo se juega" className="h-11 w-11 shrink-0 grid place-items-center rounded-xl glass"><HelpCircle className="w-5 h-5" /></button>
      <div className="h-11 px-3 rounded-xl glass flex items-center gap-1.5 font-bold tabular-nums text-sm"><Timer className="w-4 h-4 opacity-60" />{mmss(game.secs)}</div>
      <div className="h-11 px-3 rounded-xl glass flex items-center gap-0.5">{Array.from({ length: MAX_ERR }, (_, k) => <Heart key={k} className={`w-4 h-4 ${k < MAX_ERR - game.errors ? 'fill-rose-500 text-rose-500' : 'text-stone-300 dark:text-white/20'}`} />)}</div>
    </div>
    {online && others.length > 0 && <div className="flex gap-2 overflow-x-auto pb-2 mb-1">{others.map(p => { const pr = p.presence || {}; const d = num(pr.done);
      return <div key={p.peer} className="shrink-0 px-3 h-9 rounded-full glass flex items-center gap-2 text-sm font-bold"><span className="truncate max-w-[110px]">{txt(pr.nm) || 'Detective'}</span>
        {pr.done === -1 ? <span className="text-rose-500">✕</span> : d > 0 ? <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1"><Check className="w-4 h-4" />{mmss(d)}</span> : <span className="opacity-60 tabular-nums">{num(pr.pl)}/{N}</span>}</div>; })}</div>}

    <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
      <div>
        <div className="relative mx-auto w-full max-w-[min(100%,560px)] rounded-2xl overflow-clip shadow-xl ring-1 ring-black/10 bg-white" style={{ display: 'grid', gridTemplateColumns: `repeat(${N}, minmax(0,1fr))` }}>
          {Array.from({ length: N * N }, (_, i) => { const p = who(i); const o = G.obj[i]; const P = p >= 0 ? G.cast[p] : null;
            const blocked = o && !OBJECTS[o].a; const wrongShow = (game.status === 'lost' || game.status === 'seenlost') && game.placed[p] !== i;
            return <button type="button" key={i} onClick={() => tap(i)} aria-label={`Casilla fila ${Math.floor(i / N) + 1}, columna ${i % N + 1}${P ? ', ' + P.n : ''}`}
              className={`relative aspect-square grid place-items-center select-none ${bad === i ? 'animate-shake !bg-rose-300' : ''} ${blocked ? 'cursor-default' : 'active:brightness-95'}`}
              style={{ background: G.roomNames[G.rooms[i]].c, ...border(i) }}>
              {labels[i] && <span className="absolute left-1 top-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-900/80 leading-none max-w-full truncate pr-1">{labels[i]}</span>}
              {o && <span className={`${P ? 'absolute right-0.5 bottom-0.5 text-[11px] sm:text-sm opacity-80' : blocked ? 'text-xl sm:text-3xl opacity-90' : 'text-xl sm:text-3xl opacity-60'}`}>{OBJECTS[o].e}</span>}
              {P && <span className={`text-2xl sm:text-4xl animate-pop ${wrongShow ? 'opacity-50' : ''} ${P.victim ? 'grayscale' : ''}`}>{P.e}</span>}
              {!P && game.marks[i] && !blocked && <span className="text-rose-600 font-black text-lg sm:text-2xl">✕</span>}
            </button>; })}
        </div>
        {game.status === 'play' && <div className="lg:hidden mx-auto max-w-[560px] mt-3 p-3 rounded-2xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10">
          <div className="flex gap-1.5 overflow-x-auto pb-1">{G.cast.map((P, p) => <button type="button" key={p} onClick={() => { setMarkMode(false); upd(() => ({ sel: p })); }} aria-label={P.n}
            className={`relative h-12 w-12 shrink-0 grid place-items-center rounded-xl text-2xl border-2 ${game.sel === p && !markMode ? 'border-rose-500 bg-rose-500/10' : 'border-transparent bg-stone-100 dark:bg-white/10'} ${game.placed[p] >= 0 ? 'opacity-40' : ''}`}>{P.e}{game.placed[p] >= 0 && <Check className="absolute -right-1 -bottom-1 w-4 h-4 text-white bg-emerald-500 rounded-full p-0.5" />}</button>)}</div>
          {game.sel >= 0 && !markMode ? <div className="mt-2 text-sm"><b>{G.cast[game.sel].n}</b>{G.cast[game.sel].victim ? ' (víctima)' : ''}{G.clues.filter(c => c.p === game.sel).map((c, k) => <span key={k} className="block opacity-80 leading-snug">· {clueText(G, c)}</span>)}</div>
            : <div className="mt-2 text-sm opacity-70">{markMode ? 'Modo tachar: toca casillas para marcarlas con ✕.' : 'Elige a alguien y toca su casilla.'}</div>}
        </div>}
        <div className="mx-auto max-w-[560px] mt-3 flex gap-2">
          <button type="button" onClick={() => setMarkMode(m => !m)} className={`flex-1 h-12 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 border ${markMode ? 'bg-rose-600 text-white border-rose-600' : 'glass border-transparent'}`}><Ban className="w-4 h-4" />Tachar casillas{markMode ? ': SÍ' : ''}</button>
          <button type="button" onClick={hint} disabled={game.hints >= MAX_HINTS || game.status !== 'play'} className="flex-1 h-12 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 glass disabled:opacity-40"><Lightbulb className="w-4 h-4" />Pista ({MAX_HINTS - game.hints})</button>
        </div>
      </div>
      <div className="space-y-2">
        {/* en el móvil la lista entera va plegada para no tener que deslizar: la de la persona elegida ya sale encima */}
        <button type="button" onClick={() => setVerTodo(v => !v)} aria-expanded={verTodo} className="lg:hidden w-full min-h-11 px-4 rounded-2xl glass text-sm font-bold flex items-center justify-center gap-2">{verTodo ? 'Ocultar las declaraciones' : 'Ver todas las declaraciones'}</button>
        <div className={`${verTodo ? '' : 'hidden'} lg:block space-y-2`}>
        <div className="text-xs font-bold uppercase tracking-[0.18em] opacity-60 px-1">Declaraciones · toca a alguien y luego su casilla</div>
        {G.cast.map((P, p) => { const done = game.placed[p] >= 0; const sel = game.sel === p && game.status === 'play';
          const isKiller = game.status !== 'play' && p === G.killer;
          return <button type="button" key={p} onClick={() => { setMarkMode(false); upd(() => ({ sel: p })); }} disabled={game.status !== 'play'}
            className={`w-full text-left p-3 rounded-2xl border-2 transition flex gap-3 items-start ${sel ? 'border-rose-500 bg-rose-500/10 shadow-md' : isKiller ? 'border-rose-600 bg-rose-600/10' : 'border-transparent bg-white/70 dark:bg-white/5'} ${done && !sel ? 'opacity-60' : ''}`}>
            <span className={`h-11 w-11 shrink-0 grid place-items-center rounded-xl text-2xl ${P.victim ? 'bg-stone-800' : 'bg-stone-100 dark:bg-white/10'}`}>{P.e}</span>
            <span className="flex-1 min-w-0"><span className="font-bold flex items-center gap-1.5">{P.n}{P.victim && <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-stone-800 text-white">víctima</span>}{isKiller && <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-rose-600 text-white">asesin{P.f ? 'a' : 'o'}</span>}{done && <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />}</span>
              {G.clues.filter(c => c.p === p).map((c, k) => <span key={k} className="block text-sm leading-snug opacity-80">· {clueText(G, c)}</span>)}</span>
          </button>; })}
        <p className="text-xs opacity-60 px-1 leading-relaxed">Los muebles (📚 🎹 🪴 🕰️ 🛢️) no se pueden ocupar; sillas, sofás y camas sí. «Junto a» significa en la casilla de al lado (arriba, abajo, izquierda o derecha) dentro de la misma habitación.</p>
        </div>
      </div>
    </div>

    {(game.status === 'won' || game.status === 'lost') && <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/60 backdrop-blur-sm animate-rise">
      <div className="w-full max-w-md rounded-[28px] bg-gradient-to-br from-slate-900 via-rose-950 to-black text-white p-6 sm:p-8 shadow-2xl text-center">
        <div className="text-6xl">{game.status === 'won' ? G.cast[G.killer].e : '🕵️'}</div>
        <div className="mt-3 text-xs font-bold uppercase tracking-[0.25em] text-rose-200/70">{game.status === 'won' ? 'Caso resuelto' : 'Caso cerrado sin resolver'}</div>
        <h2 className="font-display text-3xl font-extrabold mt-1">{G.cast[G.killer].n} {game.status === 'won' ? 'lo hizo' : 'era quien lo hizo'}</h2>
        <p className="mt-2 text-white/75 text-sm">Estaba a solas con {lowerArt(G.cast[G.victim].n)} en {inRoomText(G.roomNames[G.rooms[G.sol[G.victim]]].n)}.</p>
        {game.status === 'won' && <div className="mt-4 font-display text-5xl font-black">+{fmt(pts)}</div>}
        <div className="mt-2 text-sm text-white/60">{mmss(game.secs)} · {game.errors} {game.errors === 1 ? 'error' : 'errores'}{game.hints ? ` · ${game.hints} pista${game.hints > 1 ? 's' : ''}` : ''}</div>
        {online && <Ranking R={R} N={N} />}
        <div className="mt-6 grid gap-2">
          <button type="button" onClick={onAgain} className="h-12 rounded-2xl bg-white text-stone-900 font-bold flex items-center justify-center gap-2"><RotateCcw className="w-4 h-4" />{online ? 'Revancha (volver a la sala)' : 'Otro caso'}</button>
          {game.status === 'won' && <ShareButton card={{ title: 'Caso resuelto', big: `${fmt(pts)} puntos`, lines: [`Nivel ${G.level} en ${mmss(game.secs)}`] }} className="h-12 rounded-2xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-2" />}
          <button type="button" onClick={() => { setGame(g => ({ ...g, status: g.status === 'won' ? 'seen' : 'seenlost' })); }} className="h-12 rounded-2xl bg-white/10 hover:bg-white/15 font-bold">Ver el plano</button>
          <button type="button" onClick={onMenu} className="h-12 rounded-2xl bg-white/10 hover:bg-white/15 font-bold">Menú de Murdoku</button>
        </div>
      </div>
    </div>}
    {(game.status === 'seen' || game.status === 'seenlost') && <div className="mt-5 max-w-[560px] mx-auto grid grid-cols-2 gap-2">
      <button type="button" onClick={onMenu} className="h-12 rounded-2xl glass font-bold">Menú de Murdoku</button>
      <button type="button" onClick={onAgain} className="h-12 rounded-2xl bg-rose-600 text-white font-bold">{online ? 'Volver a la sala' : 'Otro caso'}</button>
    </div>}
  </div>;
}

function Ranking({ R, N }) {
  const rows = R.peers.filter(p => p.kind === 'viewer').map(p => ({ k: p.peer, me: p.isMe && p.sameTab, nm: txt(p.presence?.nm) || 'Detective', d: num(p.presence?.done), lost: p.presence?.done === -1, pl: num(p.presence?.pl), er: num(p.presence?.er) }))
    .sort((a, b) => (b.d > 0) - (a.d > 0) || (a.d - b.d) || (b.pl - a.pl));
  if (rows.length < 2) return null;
  return <div className="mt-5 text-left rounded-2xl bg-white/5 p-3 space-y-1.5">{rows.map((r, k) => <div key={r.k} className={`flex items-center gap-2 px-3 h-10 rounded-xl ${r.me ? 'bg-rose-500/25' : 'bg-white/5'}`}>
    <span className="w-6 font-black">{r.d > 0 && k === 0 ? <Crown className="w-4 h-4 text-amber-300" /> : k + 1}</span>
    <span className="flex-1 font-bold truncate">{r.nm}{r.me ? ' (tú)' : ''}</span>
    <span className="text-sm tabular-nums opacity-80">{r.lost ? 'eliminado' : r.d > 0 ? mmss(r.d) : `${r.pl}/${N}…`}</span></div>)}</div>;
}
