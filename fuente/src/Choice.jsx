import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, X, Timer, Star, Zap, Stamp, MapPin, Newspaper, Triangle, Diamond, Circle, Square } from 'lucide-react';
import { shuffle, sfx, fmt, buzz } from './core.js';
import { Flag, Burst, Kbd } from './ui.jsx';
import { useClock, NextButton, DeepDive, AiTag } from './shared.jsx';
import { LeccionBoton } from './Leccion.jsx';
import { COUNTRIES as ALL_C } from './world.js';
import { silhouette } from './siluetas.js';

const TIMEOUT = 'timeout';
const SPEED_WINDOW = 12;
export const TRIVIA_TIME = { 'Fácil': 15, 'Media': 20, 'Difícil': 25 };
const isHard = (r) => r.difficulty === 'Alta' || r.d === 'Difícil';

/* Lógica común de las preguntas de opción múltiple */
function useChoice({ r, n, correct, limit, timed, sound, onResult, score }) {
  const order = useMemo(() => shuffle([...Array(n).keys()]), [r.id]);
  const [answer, setAnswer] = useState(null);
  const [gain, setGain] = useState(null);
  const [burst, setBurst] = useState(0); const [shake, setShake] = useState(false);
  const clock = useClock(answer === null, limit, () => choose(TIMEOUT));
  function choose(i) {
    if (answer !== null) return;
    const secs = clock.since(); const ok = i === correct;
    let pts, base = isHard(r) ? 150 : 100, speed = 0;
    if (ok) { const win = limit ? limit * 0.5 : SPEED_WINDOW; if (score) base = score(); else speed = Math.max(0, Math.round(50 * (1 - secs / win))); pts = base + speed; setBurst(b => b + 1); sfx('ok', sound); buzz(25); }
    else { pts = timed ? -50 : 0; setShake(true); setTimeout(() => setShake(false), 500); sfx('bad', sound); buzz(60) }
    if (score) { pts = base = score(ok, secs); speed = 0; }   // el reto semanal puntúa a su manera
    setAnswer(i); setGain({ ok, pts, base, speed, timeout: i === TIMEOUT });
    onResult(ok, pts);
  }
  useEffect(() => {
    const k = e => { if (answer !== null || e.target.tagName === 'INPUT') return;
      const idx = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf((e.key || '').toLowerCase());
      if (idx >= 0 && idx < order.length) choose(order[idx]); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });
  return { order, answer, gain, burst, shake, choose, elapsed: clock.elapsed };
}
function TimeBar({ frac, danger, className }) {
  return <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden"><div className={`h-full ${danger ? 'bg-rose-500' : className} transition-[width] duration-100 ease-linear`} style={{ width: `${frac * 100}%` }} /></div>;
}
const deepPromptFor = (qText, x) => `Eres un divulgador riguroso. En español de España y en 4 a 6 frases, amplía el contexto de esta pregunta de un juego de cultura general con datos interesantes y verificables. Si algún dato es discutido o ha podido cambiar, dilo claramente. No uses markdown.\n${qText}\nExplicación breve del juego: ${x}`;

/* =========== JUEGO 1 · Dos verdades y una mentira — estilo «dossier» =========== */
export function RoundG1({ tlim, r, timed, sound, onResult, onNext, nextLabel, claude, hard }) {
  const limit = tlim !== undefined ? tlim : timed ? 20 : 0;
  const c = useChoice({ r, n: 3, correct: r.lie, limit, timed, sound, onResult });
  const done = c.answer !== null; const frac = limit ? Math.max(0, 1 - c.elapsed / limit) : Math.max(0, 1 - c.elapsed / SPEED_WINDOW);
  const hide = hard && !done;
  return <div className={`relative ${c.shake ? 'animate-shake' : ''}`}>
    <Burst k={c.burst} />
    <div className="relative overflow-clip rounded-[28px] border border-emerald-900/10 dark:border-emerald-400/10 shadow-xl shadow-emerald-900/5 bg-white dark:bg-slate-900">
      {/* cabecera con la bandera */}
      <div className="relative h-40 sm:h-48 overflow-clip">
        {!hide && <div className="absolute inset-0 scale-110 blur-2xl opacity-60"><Flag iso={r.iso} className="w-full h-full !aspect-auto !rounded-none !ring-0" /></div>}
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-white/40 to-white dark:from-slate-900/10 dark:via-slate-900/50 dark:to-slate-900" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end gap-4">
          {hide ? <span aria-hidden="true" className="h-16 sm:h-20 w-24 sm:w-32 grid place-items-center rounded-lg bg-stone-200 dark:bg-slate-700 text-4xl font-black text-stone-500 dark:text-slate-300">?</span> : <Flag iso={r.iso} className="h-16 sm:h-20 shadow-xl !rounded-lg" />}
          <div className="min-w-0 pb-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-800/70 dark:text-emerald-300/70 flex items-center gap-2">Expediente · {hide ? '???' : r.continent} {r.ai && <AiTag />}</div>
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none mt-1">{hide ? 'País oculto' : r.country}</div>
          </div>
        </div>
      </div>
      <div className="p-5 sm:p-7 pt-3">
        {limit > 0 && <div className="mb-4"><TimeBar frac={done ? 0 : frac} danger={frac < .25} className="bg-emerald-500" /></div>}
        <p className="text-sm font-semibold text-stone-600 dark:text-slate-400 mb-3">Dos afirmaciones son ciertas. ¿Cuál es la <span className="text-rose-600 font-bold">mentira</span>?</p>
        <div className="space-y-3">{c.order.map((i, k) => {
          const picked = c.answer === i, isLie = i === r.lie;
          return <button type="button" key={i} disabled={done} onClick={() => c.choose(i)}
            className="quiz-opt quiz-opt-long relative overflow-clip" data-st={optSt(done, isLie, picked)}>
            <span className={`leading-snug text-[15px] sm:text-base ${done ? 'pr-24' : ''} flex-1`}>{r.s[i]}</span>
            {done && <span className={`absolute right-11 top-1/2 -translate-y-1/2 px-2.5 bg-white py-1 rounded-md border-[3px] font-black text-xs tracking-widest uppercase animate-stamp ${isLie ? 'border-rose-600 text-rose-600 -rotate-12' : 'border-emerald-600 text-emerald-700 dark:text-emerald-400 rotate-6'}`}>{isLie ? 'Mentira' : 'Verdad'}</span>}
          </button>; })}</div>
        {!done && <p className="hidden md:block text-center text-xs text-stone-600 dark:text-slate-400 mt-3">Teclas 1-3 para responder</p>}
        {done && <Result r={r} gain={c.gain} onNext={onNext} nextLabel={nextLabel} claude={claude} btn="bg-emerald-700 hover:bg-emerald-500 text-white shadow-emerald-600/25"
          deep={deepPromptFor(`País: ${r.country}. Afirmaciones: ${r.s.map((s, i) => `(${i === r.lie ? 'FALSA' : 'verdadera'}) ${s}`).join(' ')}`, r.x)} />}
      </div>
    </div>
  </div>;
}

/* =========== JUEGO 2 · ¿Dónde ocurre esto? — estilo «recorte de periódico» =========== */
export function RoundG2({ tlim, r, timed, sound, onResult, onNext, nextLabel, claude, idx }) {
  const limit = tlim !== undefined ? tlim : timed ? 20 : 0;
  const c = useChoice({ r, n: 4, correct: r.a, limit, timed, sound, onResult });
  const done = c.answer !== null; const frac = limit ? Math.max(0, 1 - c.elapsed / limit) : Math.max(0, 1 - c.elapsed / SPEED_WINDOW);
  const num = String(r.id).replace(/\D/g, '').slice(-3).padStart(3, '0');
  return <div className={`relative ${c.shake ? 'animate-shake' : ''}`}>
    <Burst k={c.burst} />
    <div className="relative rounded-[6px] bg-[#fbf8f1] dark:bg-[#141a2b] text-[#1d1b16] dark:text-[#e8e4da] shadow-[0_2px_0_rgba(0,0,0,0.04),0_20px_40px_-20px_rgba(30,27,75,0.35)] border border-[#e9e2d0] dark:border-[#26304a] p-5 sm:p-8 paper">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b-2 border-double border-current/30 pb-2 mb-4 text-[11px] uppercase tracking-[0.25em] font-semibold opacity-70">
        <span className="flex items-center gap-1.5"><Newspaper className="w-3.5 h-3.5" />Gaceta del Mundo</span><span>Expediente nº {num}</span></div>
      {r.ai && <div className="mb-3"><AiTag /></div>}
      <p className="font-serif text-[22px] sm:text-[28px] leading-[1.25] tracking-[-0.01em] mb-2">{r.q}</p>
      <p className="font-serif italic text-sm opacity-60 mb-5">¿En qué país ocurre?</p>
      {limit > 0 && <div className="mb-5"><TimeBar frac={done ? 0 : frac} danger={frac < .25} className="bg-indigo-700 dark:bg-indigo-400" /></div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans">{c.order.map((i, k) => {
        const [name, iso] = r.o[i]; const picked = c.answer === i, ok = i === r.a;
        return <button type="button" key={i} disabled={done} onClick={() => c.choose(i)}
          className="quiz-opt" data-st={optSt(done, ok, picked)}>
          <span className="flex-1 leading-snug">{name}</span>
        </button>; })}</div>
      {done && <Result r={r} gain={c.gain} onNext={onNext} nextLabel={nextLabel} claude={claude} btn="bg-indigo-800 hover:bg-indigo-700 text-white shadow-indigo-800/25"
        head={<div className="flex items-center gap-2 font-semibold text-stone-900 dark:text-white mb-1"><MapPin className="w-4 h-4 text-indigo-600" />{r.o[r.a][0]}</div>}
        deep={deepPromptFor(`Pregunta: ${r.q}. Respuesta correcta: ${r.o[r.a][0]}.`, r.x)} serif />}
    </div>
  </div>;
}

/* =========== JUEGO 4 · Trivia — estilo «concurso de televisión» =========== */
const optSt = (done, ok, picked) => !done ? 'idle' : ok ? 'ok' : picked ? 'bad' : 'dim';
export function RoundG4({ tlim, r, timed, sound, onResult, onNext, nextLabel, claude, score }) {
  const limit = tlim !== undefined ? tlim : TRIVIA_TIME[r.d] || 20;
  const c = useChoice({ r, n: 4, correct: r.a, limit, timed, sound, onResult, score });
  const done = c.answer !== null; const left = limit ? Math.max(0, limit - c.elapsed) : 0; const frac = limit ? left / limit : 1;
  const R = 26, C = 2 * Math.PI * R;
  useEffect(() => { if (!done && left <= 5 && left > 0 && Math.abs(left - Math.round(left)) < 0.06) sfx('tick', sound); });
  return <div className={`relative ${c.shake ? 'animate-shake' : ''}`}>
    <Burst k={c.burst} />
    <div data-futbol={r.cat === 'Fútbol' || undefined} className={`relative overflow-clip rounded-[28px] bg-gradient-to-br ${r.cat === 'Fútbol' ? 'fb-pitch from-emerald-600 to-emerald-900' : 'from-violet-700 via-indigo-800 to-slate-900'} text-white shadow-2xl p-5 sm:p-8`}>
      <div className="fb-deco absolute inset-0 opacity-40 pointer-events-none bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.25),transparent_45%),radial-gradient(circle_at_100%_100%,rgba(236,72,153,0.35),transparent_45%)]" />
      <div className="relative flex items-start gap-4">
        <div className="flex-1 min-w-0">
          {r.ai && <div className="mb-3"><AiTag /></div>}
          <p className="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">{r.q}</p>
        </div>
        <div className="relative w-16 h-16 shrink-0">
          <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90"><circle cx="32" cy="32" r={R} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="6" />
            <circle cx="32" cy="32" r={R} fill="none" stroke={frac < .3 ? '#f43f5e' : '#fde047'} strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - (done ? 0 : frac))} style={{ transition: 'stroke-dashoffset .1s linear' }} /></svg>
          <span className={`absolute inset-0 grid place-items-center text-xl font-black tabular-nums ${!done && left <= 5 ? 'animate-pulse text-rose-300' : ''}`}>{done ? '—' : Math.ceil(left)}</span>
        </div>
      </div>
      <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">{c.order.map((i, k) => {
        const picked = c.answer === i, ok = i === r.a;
        return <button type="button" key={i} disabled={done} onClick={() => c.choose(i)}
          className="quiz-opt" data-st={optSt(done, ok, picked)}>
          <span className="flex-1 leading-snug">{r.o[i]}</span>
        </button>; })}</div>
      {done && <div className="relative"><Result r={r} gain={c.gain} onNext={onNext} nextLabel={nextLabel} claude={claude} dark btn={r.cat === 'Fútbol' ? 'bg-white text-emerald-900 hover:bg-emerald-50' : 'bg-white text-violet-800 hover:bg-violet-50'}
        head={<div className="font-bold text-white mb-1">{r.o[r.a]}</div>}
        deep={deepPromptFor(`Pregunta: ${r.q}. Respuesta correcta: ${r.o[r.a]}.`, r.x)} /></div>}
    </div>
  </div>;
}

/* Trivia sin opciones: se contesta en voz alta, se destapa la respuesta y se marca si se ha acertado.
   Si se acaba el tiempo, la respuesta se destapa sola. */
export function RoundG4Oral({ tlim, r, timed, sound, onResult, onNext, nextLabel, claude, puntos }) {
  const limit = tlim !== undefined ? tlim : TRIVIA_TIME[r.d] || 20;
  const [seen, setSeen] = useState(false); const [gain, setGain] = useState(null); const [burst, setBurst] = useState(0);
  const clock = useClock(!seen, timed ? limit : 0, () => { setSeen(true); sfx('tick', sound); });
  const left = Math.max(0, limit - clock.elapsed);
  const mark = ok => { if (gain) return; const base = puntos ?? (isHard(r) ? 150 : 100), pts = ok ? base : 0;
    if (ok) setBurst(b => b + 1); sfx(ok ? 'ok' : 'bad', sound); buzz(ok ? 25 : 60); setGain({ ok, pts, base, speed: 0 }); onResult(ok, pts); };
  return <div className="relative">
    <Burst k={burst} />
    <div data-futbol={r.cat === 'Fútbol' || undefined} className={`relative overflow-clip rounded-[28px] bg-gradient-to-br ${r.cat === 'Fútbol' ? 'fb-pitch from-emerald-600 to-emerald-900' : 'from-violet-700 via-indigo-800 to-slate-900'} text-white shadow-2xl p-5 sm:p-8`}>
      <div className="relative flex items-start gap-4">
        <p className="flex-1 min-w-0 text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">{r.q}</p>
        {timed && limit > 0 && <span className={`w-16 h-16 shrink-0 grid place-items-center rounded-full border-4 border-yellow-300/60 text-xl font-black tabular-nums ${!seen && left <= 5 ? 'animate-pulse text-rose-300' : ''}`}>{seen ? '—' : Math.ceil(left)}</span>}
      </div>
      {!seen ? <div className="relative mt-6 space-y-3 text-center">
        <p className="text-white/80 text-sm font-semibold">Decid la respuesta en voz alta y después destapadla.</p>
        <button type="button" onClick={() => setSeen(true)} className="w-full min-h-14 rounded-2xl bg-white text-violet-800 font-display font-extrabold text-xl active:scale-[.98] transition">Ver respuesta</button>
      </div> : !gain ? <div className="relative mt-6 space-y-3 text-center animate-rise">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-white/70">La respuesta es</p>
        <p className="text-3xl font-extrabold break-words">{r.o[r.a]}</p>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button type="button" onClick={() => mark(false)} className="min-h-16 rounded-2xl bg-rose-600 font-display font-extrabold text-xl active:scale-[.98] transition">Fallada</button>
          <button type="button" onClick={() => mark(true)} className="min-h-16 rounded-2xl bg-emerald-600 font-display font-extrabold text-xl active:scale-[.98] transition">Acertada</button>
        </div>
      </div> : <div className="relative"><Result r={r} gain={gain} onNext={onNext} nextLabel={nextLabel} claude={claude} dark btn="bg-white text-violet-800 hover:bg-violet-50"
        head={<div className="font-bold text-white mb-1">{r.o[r.a]}</div>}
        deep={deepPromptFor(`Pregunta: ${r.q}. Respuesta correcta: ${r.o[r.a]}.`, r.x)} /></div>}
    </div>
  </div>;
}

/* Bloque de resultado común (cada juego lo adapta con colores) */
function Result({ r, gain, onNext, nextLabel, claude, btn, head, deep, dark, serif }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; if (el) { const b = el.getBoundingClientRect(); if (b.top > innerHeight - 180) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, []);
  return <div ref={ref} className="mt-6 space-y-3 animate-rise">
    <div className={`flex items-center gap-3 p-4 rounded-2xl ${dark ? (gain.ok ? 'bg-emerald-400/20' : 'bg-rose-500/25') : gain.ok ? 'bg-emerald-500/10 text-emerald-900 dark:text-emerald-100' : 'bg-rose-500/10 text-rose-900 dark:text-rose-100'}`}>
      <span className={`h-11 w-11 grid place-items-center rounded-xl shrink-0 text-white ${gain.ok ? 'bg-emerald-500' : 'bg-rose-500'}`}>{gain.ok ? <Star className="w-5 h-5 fill-current" /> : gain.timeout ? <Timer className="w-5 h-5" /> : <X className="w-5 h-5" />}</span>
      <div className="flex-1 text-sm leading-snug">{gain.ok ? <><b className="text-base">¡Correcto!</b><br /><span className="opacity-80">{gain.base} pts{gain.speed ? ` + ${gain.speed} por rapidez` : ''}</span></>
        : <><b className="text-base">{gain.timeout ? '¡Se acabó el tiempo!' : 'Has fallado'}</b>{gain.pts < 0 && <><br /><span className="opacity-80">Contrarreloj: −50 pts</span></>}</>}</div>
      <div className="text-2xl font-black tabular-nums">{gain.pts > 0 ? '+' : ''}{fmt(gain.pts)}</div>
    </div>
    <div className={`p-4 rounded-2xl text-[15px] leading-relaxed ${dark ? 'bg-white/10 text-white/90' : 'bg-stone-100 dark:bg-slate-800/60 text-stone-700 dark:text-slate-300'} ${serif ? 'font-serif text-[16px]' : ''}`}>{head}{r.x}</div>
    {!gain.ok && <LeccionBoton id={r.id} />}
    <DeepDive key={r.id} claude={claude} prompt={deep} dark={dark} />
    <NextButton onClick={onNext} label={nextLabel} className={btn} />
  </div>;
}

/* =========== JUEGO 8 · Banderas — estilo «museo» =========== */
export const FLAG_POOL = ALL_C.map(c => ({ id: 'g8-' + c.c, c: c.c, es: c.es, cap: c.cap, reg: c.reg }));
// Banderas que se confunden con facilidad: en modo difícil se mezclan entre sí.
export const LOOKALIKES = [
  ['TD', 'RO', 'AD', 'MD'], ['ID', 'MC', 'PL'], ['IE', 'CI', 'IT', 'HU'], ['NL', 'LU', 'RU', 'HR', 'SI', 'SK', 'RS'],
  ['AU', 'NZ', 'FJ', 'TV'], ['US', 'LR', 'MY', 'CU'], ['SN', 'ML', 'GN', 'CM', 'GH', 'BO'], ['VE', 'CO', 'EC'],
  ['AT', 'LV', 'PE', 'CA'], ['DK', 'NO', 'SE', 'FI', 'IS'], ['YE', 'EG', 'SY', 'IQ', 'SD'], ['HU', 'BG', 'IT', 'IR'],
  ['CZ', 'PH'], ['TH', 'CR'], ['QA', 'BH'], ['DE', 'BE', 'BW'], ['NE', 'IN', 'IE'], ['BD', 'PW', 'JP'],
  ['EE', 'BW', 'SL'], ['GM', 'GA', 'BJ', 'GQ'], ['AZ', 'TJ', 'TM', 'KG'], ['ST', 'ZW', 'ET', 'LT'], ['KP', 'VN', 'CN', 'MA'],
  ['MR', 'PK', 'KM', 'DZ', 'TN', 'TR'], ['BF', 'TG', 'SO'], ['PA', 'CL', 'CZ'], ['PY', 'AM', 'NL'], ['UY', 'AR', 'GR', 'HN', 'NI', 'SV'],
  ['GB', 'AU', 'NZ'], ['SS', 'KE', 'AF', 'JO', 'PS'], ['LY', 'AE', 'KW', 'SD', 'OM'], ['MV', 'LB', 'LA'],
];
/* Las 4 opciones de una bandera (la buena va primera). En difícil, las otras se parecen a ella. Sirve también para las salas online. */
// parejas que no se distinguen (todas se dibujan a 4:3): si una es la respuesta, la otra no se ofrece
export const GEMELAS = { ID: 'MC', MC: 'ID', TD: 'RO', RO: 'TD' };
export function flagOptions(r, hard) {
  const todas = ALL_C.filter(c => c.c !== GEMELAS[r.c]);
  if (hard) {
    const mates = new Set(); LOOKALIKES.forEach(g => { if (g.includes(r.c)) g.forEach(x => x !== r.c && mates.add(x)); });
    const look = shuffle(todas.filter(c => mates.has(c.c)));
    if (look.length) {
      const rest = shuffle(todas.filter(c => c.c !== r.c && !mates.has(c.c) && c.reg[0] === r.reg[0]));
      const picks = look.slice(0, 3); while (picks.length < 3) picks.push(rest[picks.length]);
      return [r, ...picks].map(c => ({ c: c.c, es: c.es }));
    }
  }
  const same = shuffle(todas.filter(c => c.c !== r.c && c.reg[0] === r.reg[0]));
  const other = shuffle(todas.filter(c => c.c !== r.c && c.reg[0] !== r.reg[0]));
  const picks = same.slice(0, 3); while (picks.length < 3) picks.push(other[picks.length]);
  return [r, ...picks].map(c => ({ c: c.c, es: c.es }));
}
export function RoundG8({ tlim, r, timed, sound, hard, onResult, onNext, nextLabel, claude }) {
  const opts = useMemo(() => flagOptions(r, hard), [r.id, hard]);
  const limit = tlim !== undefined ? tlim : timed ? 15 : 0;
  const c = useChoice({ r, n: 4, correct: 0, limit, timed, sound, onResult });
  const done = c.answer !== null; const frac = limit ? Math.max(0, 1 - c.elapsed / limit) : Math.max(0, 1 - c.elapsed / SPEED_WINDOW);
  return <div className={`relative ${c.shake ? 'animate-shake' : ''}`}>
    <Burst k={c.burst} />
    <div className="relative overflow-clip rounded-[28px] bg-[#16110c] text-amber-50 shadow-2xl p-5 sm:p-8">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_0%,rgba(251,191,36,0.28),transparent_60%)]" />
      <div className="relative text-center text-[11px] font-bold uppercase tracking-[0.3em] text-amber-200/70">Sala de banderas · ¿De qué país es?</div>
      <div className="relative mx-auto mt-6 w-[min(80%,250px)]">
        <div className="absolute -inset-3 rounded-[14px] bg-gradient-to-b from-amber-700 via-amber-900 to-amber-950 shadow-[0_20px_40px_-10px_rgba(0,0,0,.8)]" />
        <div className="relative rounded-md overflow-clip ring-1 ring-black/40 flag-wave"><Flag iso={r.c} className="!w-full !h-auto !rounded-none !ring-0 !shadow-none" /><div className="absolute inset-0 flag-shine pointer-events-none" /></div>
      </div>
      {limit > 0 ? <div className="relative mt-8 mb-4"><TimeBar frac={done ? 0 : frac} danger={frac < .25} className="bg-amber-400" /></div> : <div className="mt-8 mb-4" />}
      <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4">{c.order.map((i, k) => {
        const o = opts[i]; const picked = c.answer === i, ok = i === 0;
        return <button type="button" key={i} disabled={done} onClick={() => c.choose(i)}
          className="quiz-opt" data-st={optSt(done, ok, picked)}>
          <span className="flex-1 leading-snug">{o.es}</span>
        </button>; })}</div>
      {done && <div className="relative"><Result r={{ ...r, x: `${r.es} · capital: ${r.cap}. Continente: ${r.reg.join(' / ')}.` }} gain={c.gain} onNext={onNext} nextLabel={nextLabel} claude={claude} dark btn="bg-amber-300 text-amber-950 hover:bg-amber-200"
        deep={`En español de España y en 4-5 frases, explica el significado de los colores y símbolos de la bandera de ${r.es} y cuándo se adoptó. Si algún dato es discutido, dilo. Sin markdown.`} /></div>}
    </div>
  </div>;
}

/* ---------- Formas de países ---------- */
export function Silhouette({ iso, className = '', reveal }) {
  const d = useMemo(() => silhouette(iso), [iso]);
  return <svg viewBox="0 0 200 200" className={className} role="img" aria-label={reveal ? 'Silueta del país' : 'Silueta de un país'}>
    {d ? <path d={d} fill={reveal ? '#34d399' : '#ecfdf5'} stroke="#064e3b" strokeWidth="0.8" strokeLinejoin="round" /> : <text x="100" y="110" textAnchor="middle" fontSize="60" fill="#ecfdf5">?</text>}
  </svg>;
}
export function RoundG22({ tlim, r, timed, sound, onResult, onNext, nextLabel, claude }) {
  const opts = useMemo(() => {
    const same = shuffle(ALL_C.filter(c => c.c !== r.c && c.reg[0] === r.reg[0]));
    const other = shuffle(ALL_C.filter(c => c.c !== r.c && c.reg[0] !== r.reg[0]));
    const picks = same.slice(0, 3); while (picks.length < 3) picks.push(other[picks.length]);
    return [r, ...picks].map(c => ({ c: c.c, es: c.es }));
  }, [r.id]);
  const limit = tlim !== undefined ? tlim : timed ? 20 : 0;
  const c = useChoice({ r, n: 4, correct: 0, limit, timed, sound, onResult });
  const done = c.answer !== null; const frac = limit ? Math.max(0, 1 - c.elapsed / limit) : 0;
  return <div className={`relative ${c.shake ? 'animate-shake' : ''}`}>
    <Burst k={c.burst} />
    <div className="relative overflow-clip rounded-[28px] bg-gradient-to-br from-teal-600 via-emerald-800 to-slate-900 text-white shadow-2xl p-5 sm:p-8">
      <div className="relative text-center text-[11px] font-bold uppercase tracking-[0.3em] text-emerald-100/80">Formas de países · ¿Qué país es?</div>
      <div className="relative mx-auto mt-4 w-[min(78%,300px,30dvh)] aspect-square rounded-3xl bg-black/20 ring-1 ring-white/15 p-2"><Silhouette iso={r.c} reveal={done} className="w-full h-full drop-shadow-lg" /></div>
      {limit > 0 ? <div className="relative mt-6 mb-4"><TimeBar frac={done ? 0 : frac} danger={frac < .25} className="bg-emerald-300" /></div> : <div className="mt-6 mb-4" />}
      <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4">{c.order.map((i, k) => {
        const o = opts[i]; const picked = c.answer === i, ok = i === 0;
        return <button type="button" key={i} disabled={done} onClick={() => c.choose(i)}
          className="quiz-opt" data-st={optSt(done, ok, picked)}>
          <span className="flex-1 leading-snug">{o.es}</span>
          {done && <Flag iso={o.c} className="h-6 rounded-sm" />}
        </button>; })}</div>
      {done && <div className="relative"><Result r={{ ...r, x: `${r.es} · capital: ${r.cap}. Región: ${r.reg.join(' / ')}.` }} gain={c.gain} onNext={onNext} nextLabel={nextLabel} claude={claude} dark btn="bg-emerald-300 text-emerald-950 hover:bg-emerald-200"
        deep={`En español de España y en 4-5 frases, describe la forma de ${r.es} en el mapa (con qué países y mares limita) y da un truco para reconocer su silueta. Si algún dato es discutido, dilo. Sin markdown.`} /></div>}
    </div>
  </div>;
}

/* ---------- Capitales ---------- */
export function RoundG10({ tlim, r, timed, sound, onResult, onNext, nextLabel, claude }) {
  const opts = useMemo(() => {
    const ok = c => c.c !== r.c && c.cap && c.cap !== r.cap;
    const same = shuffle(ALL_C.filter(c => ok(c) && c.reg[0] === r.reg[0]));
    const other = shuffle(ALL_C.filter(c => ok(c) && c.reg[0] !== r.reg[0]));
    const picks = same.slice(0, 3); while (picks.length < 3) picks.push(other[picks.length]);
    return [r, ...picks].map(c => ({ c: c.c, es: c.cap }));
  }, [r.id]);
  const limit = tlim !== undefined ? tlim : timed ? 15 : 0;
  const c = useChoice({ r, n: 4, correct: 0, limit, timed, sound, onResult });
  const done = c.answer !== null; const frac = limit ? Math.max(0, 1 - c.elapsed / limit) : 0;
  return <div className={`relative ${c.shake ? 'animate-shake' : ''}`}>
    <Burst k={c.burst} />
    <div className="relative overflow-clip rounded-[28px] bg-gradient-to-br from-sky-700 via-blue-800 to-slate-900 text-white shadow-2xl p-5 sm:p-8">
      <div className="relative text-center text-[11px] font-bold uppercase tracking-[0.3em] text-sky-200/80">Capitales del mundo</div>
      <div className="relative mt-5 flex flex-col items-center gap-3 text-center">
        <Flag iso={r.c} className="h-12 rounded-md ring-1 ring-white/30" />
        <p className="text-3xl sm:text-4xl font-extrabold leading-tight">¿Cuál es la capital de {r.es}?</p>
      </div>
      {limit > 0 ? <div className="relative mt-6 mb-4"><TimeBar frac={done ? 0 : frac} danger={frac < .25} className="bg-sky-300" /></div> : <div className="mt-6 mb-4" />}
      <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4">{c.order.map((i, k) => {
        const o = opts[i]; const picked = c.answer === i, ok = i === 0;
        return <button type="button" key={i} disabled={done} onClick={() => c.choose(i)}
          className="quiz-opt" data-st={optSt(done, ok, picked)}>
          <span className="flex-1 leading-snug">{o.es}</span>
        </button>; })}</div>
      {done && <div className="relative"><Result r={{ ...r, x: `La capital de ${r.es} es ${r.cap}. Región: ${r.reg.join(' / ')}.` }} gain={c.gain} onNext={onNext} nextLabel={nextLabel} claude={claude} dark btn="bg-sky-300 text-sky-950 hover:bg-sky-200"
        deep={`En español de España y en 4-5 frases, cuenta algo interesante de ${r.cap}, capital de ${r.es}, y un truco para recordar que es la capital. Si algún dato es discutido, dilo. Sin markdown.`} /></div>}
    </div>
  </div>;
}

/* ---------- Mayor o menor ---------- */
export function RoundG11({ tlim, r, timed, sound, onResult, onNext, nextLabel, claude, pool }) {
  const p = useMemo(() => {
    const ratio = o => Math.max(o.a, r.a) / Math.min(o.a, r.a);
    const all = pool.filter(o => o.id !== r.id && o.g === r.g && ratio(o) >= 1.3 && ratio(o) <= 100);
    const near = all.filter(o => ratio(o) <= 8); const c = near.length >= 3 ? near : all;
    return c[Math.floor(Math.random() * c.length)] || pool.find(o => o.id !== r.id && o.g === r.g);
  }, [r.id]);
  const items = [r, p];
  const limit = tlim !== undefined ? tlim : timed ? 15 : 0;
  const win = r.a > p.a ? 0 : 1;
  const c = useChoice({ r, n: 2, correct: win, limit, timed, sound, onResult });
  const done = c.answer !== null; const frac = limit ? Math.max(0, 1 - c.elapsed / limit) : 0;
  const show = o => `${fmt(o.a, o.a < 10 && o.a % 1 ? 2 : o.a < 100 && o.a % 1 ? 1 : 0)} ${o.u}`.trim();
  return <div className={`relative ${c.shake ? 'animate-shake' : ''}`}>
    <Burst k={c.burst} />
    <div className="relative overflow-clip rounded-[28px] bg-gradient-to-br from-amber-500 via-orange-600 to-rose-700 text-white shadow-2xl p-5 sm:p-8">
      <div className="relative text-center text-[11px] font-bold uppercase tracking-[0.3em] text-amber-100/90">Mayor o menor</div>
      <p className="relative mt-3 text-center text-2xl sm:text-3xl font-extrabold leading-tight">{r.ask}</p>
      {limit > 0 ? <div className="relative mt-5 mb-4"><TimeBar frac={done ? 0 : frac} danger={frac < .25} className="bg-white" /></div> : <div className="mt-5 mb-4" />}
      <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4">{c.order.map((i, k) => {
        const o = items[i]; const picked = c.answer === i; const ok = i === win;
        return <button type="button" key={i} disabled={done} onClick={() => c.choose(i)}
          className="quiz-opt" data-st={optSt(done, ok, picked)}>
          <span className="flex-1 min-w-0"><span className="block text-xl leading-snug">{o.q}</span>{done && <span className="block text-lg font-black tabular-nums">{show(o)}</span>}</span>
        </button>; })}</div>
      {done && <div className="relative"><Result r={{ ...r, x: `${items[win].q} (${show(items[win])}) supera a ${items[1 - win].q} (${show(items[1 - win])}).` }} gain={c.gain} onNext={onNext} nextLabel={nextLabel} claude={claude} dark btn="bg-white text-orange-700 hover:bg-amber-100"
        deep={`En español de España y en 3-4 frases, compara estos dos datos y da una pista para recordar cuál es mayor: «${r.q}» y «${p.q}» (${r.ask}). Sin markdown.`} /></div>}
    </div>
  </div>;
}

/* =========== JUEGO 23 · ¿Quién soy? =========== */
export const PTS_PISTA = [200, 170, 140, 120, 100];
export function Pistas({ h, n }) {
  return <ol className="space-y-2 text-left">{h.slice(0, n).map((t, i) => <li key={i} className="flex gap-3 items-start p-3 rounded-2xl bg-white/10 animate-rise">
    <span className="h-7 w-7 shrink-0 grid place-items-center rounded-full bg-white text-purple-900 font-black text-sm">{i + 1}</span>
    <span className="flex-1 text-base sm:text-lg leading-snug">{t}</span></li>)}</ol>;
}
export function RoundG23({ tlim, r, timed, sound, onResult, onNext, nextLabel, claude }) {
  const limit = tlim !== undefined ? tlim : timed ? 30 : 0;
  const [n, setN] = useState(1);
  const c = useChoice({ r, n: 4, correct: r.a, limit, timed, sound, onResult, score: () => PTS_PISTA[n - 1] });
  const done = c.answer !== null; const frac = limit ? Math.max(0, 1 - c.elapsed / limit) : 0;
  return <div className={`relative ${c.shake ? 'animate-shake' : ''}`}>
    <Burst k={c.burst} />
    <div className="relative overflow-clip rounded-[28px] bg-gradient-to-br from-pink-600 via-purple-700 to-slate-900 text-white shadow-2xl p-5 sm:p-8">
      <div className="relative flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-pink-100/90"><span>¿Quién soy? · {r.cat}{r.ai ? ' · IA' : ''}</span>{!done && <span className="shrink-0 px-2 py-1 rounded-lg bg-black/25 tabular-nums">{PTS_PISTA[n - 1]} pts</span>}</div>
      <div className="relative mt-4"><Pistas h={r.h} n={done ? 5 : n} /></div>
      {!done && n < 5 && <button type="button" onClick={() => setN(n + 1)} className="relative mt-3 w-full h-12 rounded-2xl border-2 border-white/40 font-bold hover:bg-white/10 active:scale-[.98] transition">Otra pista (quedarán {PTS_PISTA[n]} pts)</button>}
      {limit > 0 ? <div className="relative mt-4 mb-4"><TimeBar frac={done ? 0 : frac} danger={frac < .25} className="bg-pink-300" /></div> : <div className="mt-5 mb-4" />}
      <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4">{c.order.map(i => {
        const picked = c.answer === i, ok = i === r.a;
        return <button type="button" key={i} disabled={done} onClick={() => c.choose(i)} className="quiz-opt" data-st={optSt(done, ok, picked)}>
          <span className="flex-1 leading-snug">{r.o[i]}</span>
        </button>; })}</div>
      {done && <div className="relative"><Result r={r} gain={c.gain} onNext={onNext} nextLabel={nextLabel} claude={claude} dark btn="bg-pink-300 text-purple-950 hover:bg-pink-200"
        deep={`En español de España y en 4-5 frases, cuenta quién fue ${r.o[r.a]} y un dato curioso para recordarlo. Si algún dato es discutido, dilo. Sin markdown.`} /></div>}
    </div>
  </div>;
}
