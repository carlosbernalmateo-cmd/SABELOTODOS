import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ShareButton } from './share.jsx';
import { DinoTemas } from './DinoTemas.jsx';
import { Heart, Lightbulb, Trophy, Flame } from 'lucide-react';
import { sfx, buzz, markSeen } from './core.js';
import { freshOrder } from './antirep.js';
import { Burst } from './ui.jsx';
import { useFx, useShake } from './juice.jsx';
import { COUNTRIES } from './world.js';
import { ANSWERS } from './words.js';
import { Frame, Stat, Chips, BTN_MAIN, BTN_SOFT, CARD, Seguir, useRecord, rnd } from './arcade.jsx';
import { useSolo, usePartida } from './partida.js';

const MAX = 8;
const MODES = [['paises', 'Países'], ['capitales', 'Capitales'], ['palabras', 'Palabras']];
const ROWS = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'];
const key = ch => ch.replace(/ñ/gi, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'Ñ').toUpperCase();
const isLetter = ch => /[a-zA-ZñÑáéíóúüÁÉÍÓÚÜçÇ]/.test(ch);

function pool(mode) {
  if (mode === 'paises') return COUNTRIES.map(c => ({ w: c.es, clue: c.reg?.[0] ? `Región: ${c.reg[0]}` : '' }));
  if (mode === 'capitales') return COUNTRIES.filter(c => c.cap).map(c => ({ w: c.cap, clue: c.reg?.[0] ? `Capital de un país de ${c.reg[0]}` : '' }));
  return ANSWERS.map(w => ({ w, clue: '' }));
}

function Gallows({ n }) {
  const S = { stroke: 'currentColor', strokeWidth: 5, strokeLinecap: 'round', fill: 'none' };
  return <svg viewBox="0 0 160 170" className="w-full max-w-[170px] sm:max-w-[210px] mx-auto text-stone-800 dark:text-slate-200" role="img" aria-label={`${n} de ${MAX} fallos`}>
    <path d="M20 160h120M45 160V15M45 15h70M45 45l30-30" {...S} className="text-stone-500 dark:text-slate-500" />
    {n > 0 && <path d="M115 15v25" {...S} strokeWidth="3" />}
    {n > 1 && <circle cx="115" cy="54" r="14" {...S} className="text-rose-600" />}
    {n > 2 && <path d="M115 68v45" {...S} />}
    {n > 3 && <path d="M115 80l-22 22" {...S} />}
    {n > 4 && <path d="M115 80l22 22" {...S} />}
    {n > 5 && <path d="M115 113l-20 32" {...S} />}
    {n > 6 && <path d="M115 113l20 32" {...S} />}
    {n > 1 && n < MAX && <path d="M110 51h.01M120 51h.01" {...S} strokeWidth="4" />}
    {n >= MAX && <path d="M108 48l5 5m0-5l-5 5M118 48l5 5m0-5l-5 5" {...S} strokeWidth="2.5" />}
  </svg>;
}

export default function AhorcadoGame({ st, set, onExit }) {
  const [mode, setMode] = useState('paises');
  const [rec, upd] = useRecord(st, set, 'g15');
  const [round, setRound] = useState(null); // {w, clue}
  const [tried, setTried] = useState([]); // letras (claves) probadas
  const [extra, setExtra] = useState(0); // fallos por pistas
  const [streak, setStreak] = useState(0);
  const seenRef = useRef(st.seen?.g15 || []);
  const [fx, say, clearFx] = useFx(); const [shake, doShake] = useShake();
  const [boom, setBoom] = useState(0); const combo = useRef(0);

  const next = useCallback(() => {
    const r = freshOrder(pool(mode), seenRef.current, x => x.w)[0];
    seenRef.current = markSeen(seenRef.current, [r.w]);
    set(x => ({ ...x, seen: { ...x.seen, g15: seenRef.current } }));
    setRound(r); setTried([]); setExtra(0); setBoom(0); combo.current = 0; clearFx();
  }, [mode]);

  const letters = useMemo(() => round ? [...new Set([...round.w].filter(isLetter).map(key))] : [], [round]);
  const wrong = tried.filter(l => !letters.includes(l)).length + extra;
  const won = !!round && letters.every(l => tried.includes(l));
  const lost = !!round && wrong >= MAX;
  const over = won || lost;
  const prev = useRef(null);
  usePartida('g15', !round ? null : over ? false : { round, tried, extra, streak, mode });
  useSolo(set, 'g15', over, () => `${won ? 'Acertada' : 'Fallada'}: ${round.w}`);
  const resume = p => { setMode(p.mode); setRound(p.round); setTried(p.tried); setExtra(p.extra); setStreak(p.streak); setBoom(0); combo.current = 0; };

  const guess = useCallback(l => {
    if (!round || over || tried.includes(l)) return;
    setTried(t => [...t, l]);
    const n = [...round.w].filter(ch => isLetter(ch) && key(ch) === l).length;
    if (n) { // aciertos seguidos: la nota sube
      combo.current += 1; sfx('combo', st.sound, combo.current - 1); buzz(12);
      if (combo.current >= 3) say(`¡Racha x${combo.current}!`, { banner: true }); else say(n > 1 ? `¡${n} letras!` : '¡Bien!');
    } else { combo.current = 0; sfx('bad', st.sound); buzz([50, 40, 50]); doShake(); say('−1 vida', { tone: 'bad' }); }
  }, [round, over, tried, letters, st.sound, say, doShake]);
  const hint = () => {
    if (over || wrong >= MAX - 1) return;
    const hid = letters.filter(l => !tried.includes(l)); if (!hid.length) return;
    setTried(t => [...t, hid[rnd(hid.length)]]); setExtra(e => e + 1); sfx('tick', st.sound);
  };

  useEffect(() => {
    if (!over || prev.current === round) return; prev.current = round;
    if (won) { const ns = streak + 1; setStreak(ns); sfx('great', st.sound); setBoom(b => b + 1); say(ns > 1 ? `¡${ns} seguidas!` : '¡Salvado!', { banner: true }); upd(p => ({ wins: (p.wins || 0) + 1, best: Math.max(p.best || 0, ns) })); }
    else { setStreak(0); sfx('bad', st.sound); say('¡Ahorcado!', { banner: true, tone: 'bad' }); upd(p => ({ losses: (p.losses || 0) + 1 })); }
  }, [over]);

  useEffect(() => {
    const h = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(e.target?.tagName)) return;
      if (e.key === 'Enter' && over) { next(); return; }
      if (e.key.length === 1 && /[a-zñ]/i.test(e.key)) guess(e.key.toUpperCase());
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [guess, over, next]);

  if (!round) return <Frame gid="g15" onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">Adivina la palabra letra a letra antes de que se complete el dibujo. Tienes {MAX} fallos.</p>
    <Seguir gid="g15" onResume={resume} />
    <div className={`${CARD} space-y-4`}>
      <DinoTemas opts={MODES} val={mode} on={setMode} />
      <div className="flex items-center gap-3 flex-wrap"><button type="button" onClick={next} className={`${BTN_MAIN} h-14 px-8 text-lg`}>Jugar</button>
        {rec.best > 0 && <span className="text-sm font-semibold flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-500" />Mejor racha: {rec.best}</span>}</div>
    </div>
  </Frame>;

  const shown = [...round.w].map((ch, i) => { if (!isLetter(ch)) return { ch, sep: true, i }; const k = key(ch); return { ch: ch.toUpperCase(), show: tried.includes(k) || lost, miss: lost && !tried.includes(k), i }; });
  return <Frame gid="g15" onExit={onExit} right={<button type="button" onClick={() => setRound(null)} className="h-11 px-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 font-semibold text-sm">Cambiar tema</button>}>
    <div className="flex gap-2"><Stat icon={Heart} label="Vidas" value={MAX - Math.min(wrong, MAX)} tone={MAX - wrong <= 2 ? 'text-rose-600' : ''} /><Stat icon={Flame} label="Racha" value={streak} /><Stat icon={Trophy} label="Mejor" value={Math.max(rec.best || 0, streak)} /></div>
    <div className={`${CARD} space-y-4 relative`}>
      {fx}<Burst k={boom} big />
      <div className={`ahorcado-dibujo ${shake}`}><Gallows n={Math.min(wrong, MAX)} /></div>
      {round.clue && <p className="text-center text-sm font-semibold text-stone-600 dark:text-slate-400">{round.clue}</p>}
      <div className="flex flex-wrap justify-center gap-x-1.5 gap-y-2" aria-label={won ? `Palabra: ${round.w}` : 'Palabra oculta'} role="img">
        {shown.map(s => s.sep ? <span key={s.i} className={s.ch === ' ' ? 'w-3' : 'self-end font-extrabold text-xl'}>{s.ch === ' ' ? '' : s.ch}</span>
          : <span key={s.i} className={`w-8 sm:w-10 h-11 sm:h-12 grid place-items-center border-b-4 text-2xl sm:text-3xl font-display font-extrabold ${s.miss ? 'border-rose-500 text-rose-600' : 'border-stone-800 dark:border-slate-300'}`}>{s.show ? <span className={`inline-block ${won ? 'animate-bounce-tile' : 'animate-pop-sm'}`} style={won ? { animationDelay: `${s.i * 60}ms` } : undefined}>{s.ch}</span> : ''}</span>)}
      </div>
      {over && <div className={`text-center rounded-2xl p-3 font-bold ${won ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'}`} role="status">
        {won ? '¡Bien! Lo has adivinado.' : `Era: ${round.w}`}
        <div className="mt-2 flex gap-2 justify-center flex-wrap"><button type="button" onClick={next} className={BTN_MAIN}>Siguiente palabra</button>
          {won && <ShareButton card={{ title: '¡Adivinada!', big: round.w }} text="He adivinado una palabra en el Ahorcado. ¿Me superas?" className={`${BTN_SOFT} h-12 px-4`} />}</div></div>}
    </div>
    <div className="teclado ahorcado-teclado movil-ancho space-y-1.5 no-select" role="group" aria-label="Teclado">
      {ROWS.map(r => <div key={r} className="flex justify-center gap-1 sm:gap-1.5">{[...r].map(l => { const t = tried.includes(l); const hit = t && letters.includes(l);
        return <button key={l} type="button" disabled={t || over} onClick={() => guess(l)} aria-label={l + (t ? (hit ? ', acierto' : ', fallo') : '')}
          className={`h-12 flex-1 max-w-11 min-w-0 rounded-lg font-bold text-lg transition active:scale-90 ${t ? (hit ? 'bg-emerald-600 text-white' : 'bg-stone-300 text-stone-500 dark:bg-slate-700 dark:text-slate-400 line-through') : 'bg-white dark:bg-slate-800 border border-stone-300 dark:border-white/15 hover:bg-stone-100 dark:hover:bg-slate-700'}`}>{l}</button>; })}</div>)}
    </div>
    <div className="flex gap-2"><button type="button" onClick={hint} disabled={over || wrong >= MAX - 1} className={BTN_SOFT}><Lightbulb className="w-4 h-4" />Pista (−1 vida)</button></div>
  </Frame>;
}
