import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, Lock } from 'lucide-react';
import { Burst } from './ui.jsx';
import { estimateScore, timesOff, sfx, fmt } from './core.js';
import { NextButton, DeepDive, AiTag } from './shared.jsx';

const PPD = 230; // píxeles por década (cada ×10)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// redondeo «bonito» a 2 cifras significativas
export function nice(v) { if (!(v > 0)) return 0; const e = Math.floor(Math.log10(v)) - 1; const p = Math.pow(10, e); return +(Math.round(v / p) * p).toPrecision(12); }
function stepNice(v, dir) {
  const n = nice(v); const e = Math.floor(Math.log10(n)) - 1; let p = Math.pow(10, e);
  if (dir < 0 && Math.abs(n - Math.pow(10, e + 1)) < p / 2) p /= 10; // de 10 a 9,9
  return nice(n + dir * p);
}
// número legible en español
export function human(v) {
  if (v >= 1e9) return `${fmt(v / 1e9, v >= 1e10 ? 0 : 1)} mil millones`;
  if (v >= 1e6) return `${fmt(v / 1e6, v >= 1e7 ? 0 : 1)} millones`;
  return null;
}
function full(v) { return v >= 100 ? fmt(v, 0) : v >= 10 ? fmt(v, 1) : v >= 1 ? fmt(v, 2) : fmt(v, 3); }
function tickLabel(v) {
  if (v >= 1e9) return `${fmt(v / 1e9)} mil M`;
  if (v >= 1e6) return `${fmt(v / 1e6)} M`;
  if (v >= 1e3) return `${fmt(v / 1e3)} mil`;
  return fmt(v, 3);
}
function hash(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); }

/* El muñequito: un garabato que camina, corre, salta y pone caras */
function Buddy({ mood = 'idle', walking, dir = 1, run = 0 }) {
  const face = { happy: 'M9 17 Q13 21 17 17', meh: 'M9 18 L17 18', sad: 'M9 19 Q13 15 17 19', idle: 'M10 18 Q13 19.5 16 18',
    effort: 'M9.5 18.5 Q13 17 16.5 18.5', wow: 'M11.5 17 Q13 15.6 14.5 17 Q13 21.4 11.5 17 Z', yawn: 'M10.5 16.6 Q13 15 15.5 16.6 Q15.8 22 13 22 Q10.2 22 10.5 16.6 Z',
    worry: 'M9.5 19 Q11 17.4 12.5 19 Q14 20.6 16.5 18.6', dizzy: 'M9 18.5 Q10.3 16.8 11.6 18.5 Q12.9 20.2 14.2 18.5 Q15.5 16.8 16.8 18.5', wink: 'M9 17 Q13 21.5 17 17' }[mood] || 'M10 18 Q13 19.5 16 18';
  const wide = mood === 'wow' || mood === 'worry', shut = mood === 'happy' || mood === 'yawn', x = mood === 'dizzy';
  const r = shut ? 0.9 : wide ? 1.9 : 1.4;
  const arms = run ? ['M4.5 13 L0.5 10', 'M22.6 13 L26 10'] : mood === 'happy' ? ['M4.5 12 L0.5 6', 'M22.5 12 L26 6'] : mood === 'wow' || mood === 'worry' ? ['M4.5 12 L1 5', 'M22.5 12 L26 5'] : ['M4.5 13 L1 17', 'M22.6 13 L25.5 17'];
  const legs = run === 2 ? ' fast' : '';
  return <svg viewBox="0 0 26 40" width="34" height="52" className={`overflow-visible ${mood === 'happy' ? 'animate-hop' : ''}`} style={{ transform: `scaleX(${dir})` }} aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <g className={walking || run ? 'animate-waddle' + legs : ''} style={{ transformOrigin: '13px 26px', transform: run === 2 ? 'rotate(7deg)' : undefined }}>
        <path d="M5 4 Q4 2 7 2 L19 1.5 Q22 1.6 22 4.5 L22.5 20 Q22.6 23 19.5 23.2 L7 24 Q4.2 24 4.3 21 Z" fill="var(--buddy-fill, #fff)" />
        <g className={mood === 'idle' || mood === 'effort' ? 'dino-eyes' : ''} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          {x ? <><path d="M8.6 9.6 L11.4 12.4 M11.4 9.6 L8.6 12.4 M15.1 9.2 L17.9 12 M17.9 9.2 L15.1 12" strokeWidth="1.3" /></> : mood === 'wink' ? <><circle cx="10" cy="11" r="1.4" fill="currentColor" stroke="none" /><path d="M15 10.8 Q16.5 9.6 18 10.8" /></> : <>
            <circle cx="10" cy="11" r={r} fill="currentColor" stroke="none" /><circle cx="16.5" cy="10.6" r={r} fill="currentColor" stroke="none" /></>}
        </g>
        {shut && <><path d="M8.5 10 Q10 8.6 11.5 10" /><path d="M15 9.6 Q16.5 8.2 18 9.6" /></>}
        {mood === 'sad' && <><path d="M8 8.5 L11.5 9.6" /><path d="M18.5 8.2 L15 9.4" /></>}
        {(mood === 'effort' || mood === 'worry') && <><path d="M8 8.6 L11.5 9.6" /><path d="M18.5 8.2 L15 9.4" /></>}
        {mood === 'worry' && <path d="M23.5 6 Q25 9 23.5 10.5 Q22 9 23.5 6 Z" fill="#38bdf8" stroke="none" />}
        <path d={face} fill={mood === 'wow' || mood === 'yawn' ? 'currentColor' : 'none'} fillOpacity=".15" />
        <path className={run ? 'animate-leg-b' + legs : ''} style={{ transformOrigin: '4.5px 13px' }} d={arms[0]} /><path className={run ? 'animate-leg-a' + legs : ''} style={{ transformOrigin: '22.6px 13px' }} d={arms[1]} />
      </g>
      <path className={walking || run ? 'animate-leg-a' + legs : ''} style={{ transformOrigin: '10px 24px' }} d="M10 24 L9 32 L7 33" />
      <path className={walking || run ? 'animate-leg-b' + legs : ''} style={{ transformOrigin: '16px 24px' }} d="M16 24 L17 32 L19 33" />
    </g>
  </svg>;
}

/* El muñequito en vivo mientras juegas: camina y corre al arrastrar, se asombra, se aburre, se agobia con el tiempo */
function LiveBuddy({ lv, dragging, dirRef, minL, maxL, worry, W }) {
  const [lvl, setLvl] = useState(0); const [idleMood, setIdleMood] = useState(null); const [pop, setPop] = useState(0); const [wow, setWow] = useState(false);
  const st = useRef({ lv, t: performance.now(), v: 0, dec: Math.floor(lv) }); const stopT = useRef(0); const wowT = useRef(0);
  useEffect(() => {
    const s = st.current, now = performance.now(), dt = Math.max(8, now - s.t);
    const v = Math.abs(lv - s.lv) / dt * 1000; s.v = s.v * 0.6 + v * 0.4; s.lv = lv; s.t = now;
    if (s.v > 0.12) { const n = s.v > 1.6 ? 2 : 1; setLvl(n); clearTimeout(stopT.current); stopT.current = setTimeout(() => setLvl(0), 160); }
    const d = Math.floor(lv); if (d !== s.dec) { s.dec = d; setPop(p => p + 1); setWow(true); clearTimeout(wowT.current); wowT.current = setTimeout(() => setWow(false), 700); }
  }, [lv]);
  useEffect(() => () => { clearTimeout(stopT.current); clearTimeout(wowT.current); }, []);
  // aburrido: si no haces nada, de vez en cuando bosteza, guiña o mira
  useEffect(() => {
    if (lvl || dragging || worry) { setIdleMood(null); return; }
    let t2; const t = setInterval(() => { setIdleMood(['yawn', 'wink', 'wow'][Math.floor(Math.random() * 3)]); clearTimeout(t2); t2 = setTimeout(() => setIdleMood(null), 1500); }, 4200 + Math.random() * 1500);
    return () => { clearInterval(t); clearTimeout(t2); };
  }, [lvl, dragging, worry]);
  const edge = (lv <= minL + 0.002 || lv >= maxL - 0.002) && (lvl > 0 || dragging);
  const mood = edge ? 'dizzy' : worry ? 'worry' : wow && lvl ? 'wow' : lvl === 2 ? 'wow' : lvl === 1 || dragging ? 'effort' : idleMood || 'idle';
  return <div className="absolute z-10 -top-[56px] pointer-events-none text-stone-900 dark:text-stone-100" style={{ left: Math.max(30, W / 2 - 92), transform: 'translateX(-50%)' }}>
    <div key={pop} className={pop && wow ? 'animate-hop-once' : ''}><Buddy mood={mood} run={edge ? 0 : lvl} dir={dirRef.current} walking={false} /></div>
  </div>;
}

/* La regla logarítmica */
function Ruler({ lv, setLv, minL, maxL, ppd, done, guessL, realL, realLabel, dragging, setDragging, dirRef, mood, onWidth, buddyL, walking, reaction, bubble, showReal, unit, onTick, worry, frozen }) {
  const box = useRef(null); const [W, setW] = useState(600);
  useLayoutEffect(() => { const el = box.current; if (!el) return; const upd = () => { setW(el.clientWidth); onWidth?.(el.clientWidth); }; const ro = new ResizeObserver(upd); ro.observe(el); upd(); return () => ro.disconnect(); }, []);
  const drag = useRef(null); const inertia = useRef(0);
  const X = (l) => W / 2 + (l - lv) * ppd;
  const onDown = (e) => {
    if (done || frozen) return; cancelAnimationFrame(inertia.current);
    drag.current = { x: e.clientX, lv, t: performance.now(), v: 0 }; setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x; const now = performance.now();
    const nl = clamp(d.lv - dx / ppd, minL, maxL);
    d.v = (nl - lv) / Math.max(8, now - d.t); d.t = now;
    if (Math.abs(nl - lv) > 1e-6) dirRef.current = nl > lv ? 1 : -1;
    if (Math.floor(nl * 4) !== Math.floor(lv * 4)) onTick?.();
    setLv(nl);
  };
  const onUp = () => {
    const d = drag.current; drag.current = null; if (!d) return;
    let v = d.v * 16; let cur = lv;
    const step = () => { v *= 0.9; cur = clamp(cur + v, minL, maxL); setLv(cur); if (Math.abs(v) > 0.0005) inertia.current = requestAnimationFrame(step); else setDragging(false); };
    if (Math.abs(v) > 0.002) inertia.current = requestAnimationFrame(step); else setDragging(false);
  };
  useEffect(() => () => cancelAnimationFrame(inertia.current), []);
  const onWheel = (e) => { if (done || frozen) return; const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / ppd * 0.8; dirRef.current = d > 0 ? 1 : -1; setLv(clamp(lv + d, minL, maxL)); };
  // marcas visibles
  const from = Math.floor(lv - W / 2 / ppd) - 1, to = Math.ceil(lv + W / 2 / ppd) + 1;
  const ticks = [];
  for (let d = from; d <= to; d++) for (const k of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9]) {
    const l = d + Math.log10(k); if (l < minL - 1e-9 || l > maxL + 1e-9) continue;
    const x = X(l); if (x < -30 || x > W + 30) continue;
    const major = k === 1, mid = [2, 3, 5, 7].includes(k);
    // las marcas se atenúan hacia los extremos (campana centrada en el pulgar)
    const dx = (x - W / 2) / (W * 0.34); const bell = done ? 0.85 : Math.exp(-dx * dx);
    const hgt = (major ? 52 : mid ? 40 : 28) * (0.5 + 0.5 * bell);
    const op = (major ? 0.85 : mid ? 0.55 : 0.38) * (0.2 + 0.8 * bell);
    const showLabel = major || ((k === 2 || k === 5) && ppd >= 150) || ((k === 3 || k === 7) && ppd >= 330);
    ticks.push(<g key={d + '-' + k}><line x1={x} x2={x} y1={46 - hgt / 2} y2={46 + hgt / 2} stroke="currentColor" strokeWidth={3} strokeLinecap="round" opacity={op} />
      {showLabel && !(major && ppd < 40 && d % 2) && <text x={x} y={92} textAnchor="middle" fontSize={major ? 12 : 10.5} fontWeight={major ? 800 : 600} fill="currentColor" opacity={(major ? 0.7 : 0.45) * (0.25 + 0.75 * bell)}>{tickLabel(Math.pow(10, d) * k)}</text>}</g>);
  }
  const xMin = X(minL), xMax = X(maxL);
  const gv = nice(Math.pow(10, lv));
  const thumbTxt = gv >= 1e9 ? `${fmt(gv / 1e9)} mil M` : gv >= 1e6 ? `${fmt(gv / 1e6)} M` : full(gv);
  return <div ref={box} className={`relative select-none touch-none ${done ? '' : 'cursor-grab active:cursor-grabbing'}`} onWheel={onWheel} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
    {!done && <LiveBuddy lv={lv} dragging={dragging} dirRef={dirRef} minL={minL} maxL={maxL} worry={worry} W={W} />}
    {/* pulgar: píldora negra con el valor en vivo + vástago */}
    {!done && <div className="absolute z-20 pointer-events-none flex flex-col items-center" style={{ left: W / 2, top: -52, transform: 'translateX(-50%)' }}>
      <div className={`h-10 min-w-[56px] px-4 grid place-items-center rounded-full bg-stone-900 text-white dark:bg-white dark:text-stone-900 text-[19px] font-black tabular-nums whitespace-nowrap shadow-[0_6px_14px_-4px_rgba(0,0,0,.45)] transition-transform duration-150 ${dragging ? 'scale-110' : ''}`} aria-hidden="true">{thumbTxt}</div>
      <div className="w-1 rounded-full bg-stone-900 dark:bg-white" style={{ height: 52 + 104 - 28 }} /></div>}
    <div className="relative h-[104px] overflow-clip text-stone-900 dark:text-stone-100"
      role="slider" aria-label="Arrastra la regla para estimar" aria-valuenow={nice(Math.pow(10, lv))} tabIndex={0}
      onKeyDown={e => { if (done || frozen) return; if (e.key === 'ArrowRight') { dirRef.current = 1; setLv(clamp(Math.log10(stepNice(Math.pow(10, lv), 1)), minL, maxL)); } if (e.key === 'ArrowLeft') { dirRef.current = -1; setLv(clamp(Math.log10(stepNice(Math.pow(10, lv), -1)), minL, maxL)); } }}>
      {xMin > 0 && <div className="absolute inset-y-0 left-0 bg-stone-200/70 dark:bg-stone-800/70" style={{ width: xMin }} />}
      {xMax < W && <div className="absolute inset-y-0 right-0 bg-stone-200/70 dark:bg-stone-800/70" style={{ left: xMax }} />}
      <svg width={W} height={104} className="absolute inset-0"><text x="10" y="16" fontSize="10" fontWeight="800" letterSpacing="1.5" fill="currentColor" opacity=".28">{String(unit || '').toUpperCase()}</text>{ticks}
      </svg>
      {done && guessL != null && <div className="absolute top-0 bottom-0 w-[3px] -ml-[1.5px] bg-stone-900 dark:bg-white z-10" style={{ left: X(guessL) }} />}
      {done && guessL != null && buddyL != null && <div className="absolute top-0 bottom-0 bg-amber-400/25" style={{ left: Math.min(X(guessL), X(buddyL)), width: Math.abs(X(guessL) - X(buddyL)) }} />}
      {done && showReal && realL != null && <div className="absolute top-0 -bottom-2 w-[4px] -ml-[2px] bg-emerald-700 z-10 oji-real" style={{ left: X(realL) }} />}
    </div>
    {done && guessL != null && <>
      <div className="absolute z-20 -top-[58px] pointer-events-none" style={{ left: X(buddyL ?? guessL), transform: 'translateX(-50%)' }}>
        <div className={`text-stone-900 dark:text-stone-100 origin-bottom ${reaction === 'flip' ? 'oji-flip' : reaction === 'hop' ? 'animate-hop' : reaction === 'shrug' ? 'oji-shrug' : reaction === 'faint' ? 'oji-faint' : ''}`}><Buddy mood={mood} walking={walking} dir={dirRef.current} /></div>
        {bubble && <div className="absolute left-1/2 -top-9 -translate-x-1/2 whitespace-nowrap rounded-full bg-stone-900 text-white dark:bg-white dark:text-stone-900 px-3 py-1 text-xs font-extrabold shadow oji-pop">{bubble}</div>}</div>
      <div className="absolute z-20 -top-7 pointer-events-none flex items-center gap-1.5 oji-fade" style={{ left: X(guessL), transform: 'translateX(-100%) translateX(-8px)' }}>
        <span className="text-[11px] font-black tracking-widest text-stone-600 dark:text-slate-400">TÚ</span><span className="h-5 w-5 grid place-items-center rounded-full bg-stone-900 text-white dark:bg-white dark:text-stone-900 text-[10px] font-black">T</span></div>
      {showReal && <div className="absolute z-30 pointer-events-none" style={{ left: X(realL), top: 'calc(100% + 8px)', transform: X(realL) > W - 100 ? 'translateX(-100%) translateX(12px)' : X(realL) < 100 ? 'translateX(-12px)' : 'translateX(-50%)' }}>
        <span className="block px-2.5 py-1 rounded bg-emerald-700 text-white text-xs font-bold whitespace-nowrap shadow oji-pop-s">{realLabel}</span></div>}
    </>}
  </div>;
}

/* Ronda completa del Ojímetro. Con `ext` se juega online: el valor real no se conoce hasta que lo revela el anfitrión.
   ext = { locked: mi respuesta enviada (o 0), left, tl, real (0 hasta revelar), onLock(v), onShown() } */
const REDUCED = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const REACT = [[1000, 'flip', '¡CLAVADO!'], [800, 'hop', '¡Casi!'], [500, 'hop', 'Nada mal'], [250, 'shrug', 'Mmm…'], [0, 'faint', '¡Ouch!']];
export function RoundG3({ tlim, r, idx, total, sound, onResult, onNext, nextLabel, claude, timed, ext }) {
  const real = ext ? ext.real : r.a;
  const L = Math.log10(real || 1);
  const { minL, maxL, startL } = useMemo(() => {
    if (ext) return { minL: -3, maxL: 15, startL: 0 };   // online: el mismo rango para todas, para no dar pistas
    // como en Ojímetro: la regla siempre empieza en 1 y abarca de sobra el valor real
    const h = hash(r.id); const base = Math.floor(L);
    const minL = Math.min(0, base) - 2 - (h % 2), maxL = Math.max(0, base) + 3 + ((h >> 2) % 2);
    const startL = 0;
    return { minL, maxL, startL };
  }, [r.id]);
  const [lv, setLv] = useState(startL);
  const [dragging, setDragging] = useState(false); const dirRef = useRef(1);
  const [result, setResult] = useState(null);
  const [stage, setStage] = useState(0); // 0 jugando · 1 zoom · 2 el muñeco camina · 3 reacción · 4 resultado
  const [shown, setShown] = useState(0);
  const [view, setView] = useState({ ppd: PPD, center: null });
  const [typed, setTyped] = useState(null);
  const [secs, setSecs] = useState(0);
  const [buddyL, setBuddyL] = useState(null);
  const [burst, setBurst] = useState(0);
  const [react, setReact] = useState(null);
  const timers = useRef([]); const raf = useRef(0); const widthRef = useRef(600);
  useEffect(() => () => { timers.current.forEach(clearTimeout); cancelAnimationFrame(raf.current); }, [r.id]);
  const guess = nice(Math.pow(10, lv));
  const limit = ext ? 0 : tlim !== undefined ? tlim : timed ? 30 : 0;
  const sent = ext?.locked > 0 ? ext.locked : 0, frozen = !!ext && (!!sent || ext.real > 0 || (ext.tl > 0 && ext.left <= 0));
  const worry = ext ? !result && !sent && ext.tl > 0 && ext.left < ext.tl * 0.3 : limit > 0 && !result && secs > limit * 0.7;
  const touched = useRef(false);
  useEffect(() => { if (lv !== startL) touched.current = true; }, [lv]);
  useEffect(() => { if (sent && !result) setLv(Math.log10(sent)); }, [sent]);
  // online: al acabar el tiempo se bloquea tu marca (si la has movido)
  useEffect(() => { if (ext && ext.tl > 0 && !frozen && ext.left < 0.6 && touched.current) ext.onLock(guess); }, [ext?.left]);
  useEffect(() => { if (ext?.real > 0 && sent && !result) reveal(sent); }, [ext?.real, sent]);
  useEffect(() => { if (result || !limit) return; const t0 = Date.now(); const t = setInterval(() => setSecs((Date.now() - t0) / 1000), 200); return () => clearInterval(t); }, [result, limit]);
  useEffect(() => { if (limit && !result && secs >= limit) lock(); });

  function lock() {
    if (result) return;
    if (ext) { if (!frozen) ext.onLock(guess); return; }
    reveal(guess);
  }
  function reveal(g) {
    const pts = estimateScore(g, real); const f = timesOff(g, real);
    const gl = Math.log10(g); const res = { g, pts, f, under: g < real };
    setResult(res); setBuddyL(gl); dirRef.current = L >= gl ? 1 : -1;
    try { navigator.vibrate?.(18); } catch (e) { /* sin vibración */ }
    setStage(1);
    // alejar la regla para ver tu marca y el valor real
    const lo = Math.min(gl, L), hi = Math.max(gl, L);
    const span = Math.max(0.35, hi - lo); const targetPpd = clamp((widthRef.current - 90) / (span + 0.5), 18, 420);
    const c0 = gl, c1 = (lo + hi) / 2, p0 = PPD, t0 = performance.now();
    const anim = (t) => { const k = Math.min(1, (t - t0) / 1100); const e = 1 - Math.pow(1 - k, 3);
      setView({ ppd: p0 + (targetPpd - p0) * e, center: c0 + (c1 - c0) * e }); if (k < 1) raf.current = requestAnimationFrame(anim); };
    raf.current = requestAnimationFrame(anim);
    const fast = REDUCED(); const T = (ms, fn) => timers.current.push(setTimeout(fn, fast ? 0 : ms));
    const finish = () => {
      setStage(4); onResult?.(pts >= 700, pts); ext?.onShown();
      const t1 = performance.now(); const up = (t) => { const k = Math.min(1, (t - t1) / 800); setShown(Math.round(pts * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf.current = requestAnimationFrame(up); };
      raf.current = requestAnimationFrame(up);
    };
    const arrive = () => {
      const [, kind, phrase] = REACT.find(x => pts >= x[0]);
      setBuddyL(L); setStage(3); setReact({ kind, phrase }); sfx(pts >= 900 ? 'great' : pts >= 500 ? 'ok' : 'bad', sound);
      if (pts >= 850) setBurst(b => b + 1);
      T(1300, finish);
    };
    T(1200, () => {
      if (fast) { arrive(); return; }
      setStage(2);
      const D = clamp(900 + Math.abs(L - gl) * 450, 900, 2400); const w0 = performance.now(); let last = 0;
      const step = (t) => { const k = Math.min(1, (t - w0) / D); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        setBuddyL(gl + (L - gl) * e); if (t - last > 260) { sfx('tick', sound); last = t; }
        if (k < 1) raf.current = requestAnimationFrame(step); else arrive(); };
      raf.current = requestAnimationFrame(step);
    });
  }
  const skip = () => { if (stage > 0 && stage < 4) { timers.current.forEach(clearTimeout); timers.current = []; cancelAnimationFrame(raf.current); setBuddyL(L); setReact(x => x || (() => { const [, kind, phrase] = REACT.find(y => result.pts >= y[0]); return { kind, phrase }; })()); setStage(4); onResult?.(result.pts >= 700, result.pts); ext?.onShown(); setShown(result.pts); } };
  useEffect(() => { const k = e => { if (!result && e.key === 'Enter' && e.target.tagName !== 'INPUT') { e.preventDefault(); lock(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); });
  const mood = stage < 3 ? 'idle' : result.pts >= 800 ? 'happy' : result.pts >= 350 ? 'meh' : 'sad';
  const shownLv = result && view.center != null ? view.center : lv;
  const hv = human(result ? result.g : guess);
  const setFromTyped = (txt) => {
    setTyped(txt);
    const n = parseFloat(String(txt).replace(/\./g, '').replace(',', '.'));
    if (n > 0) { const l = Math.log10(n); dirRef.current = l > lv ? 1 : -1; setLv(clamp(l, minL, maxL)); }
  };
  const verdict = result && (result.f <= 1.05 ? '¡Clavado!' : `te has quedado ×${fmt(result.f, result.f < 10 ? 1 : 0)} ${result.under ? 'por debajo' : 'por encima'}`);
  const narr = stage === 1 ? 'Alejando la regla…' : stage === 2 ? 'Vamos a ver dónde está de verdad…' : '';
  return <div className={`oji relative rounded-[20px] bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-800 shadow-sm px-5 sm:px-10 ${ext ? 'pt-3 pb-4 sm:pt-5 sm:pb-6' : 'pt-5 pb-7 sm:pb-9'} ${stage === 3 && react?.kind === 'faint' ? 'oji-shake' : ''}`} onClick={skip}>
    <Burst k={burst} big />
    <div className="flex items-center justify-between text-[11px] font-bold tracking-[0.18em] uppercase text-stone-600 dark:text-slate-400">
      <span>Pregunta {idx + 1} de {total}</span>
      <span className="flex flex-wrap justify-end gap-1.5 max-w-[55%]">{Array.from({ length: total }, (_, i) => <span key={i} className={`h-1.5 w-1.5 rounded-full ${i <= idx ? 'bg-stone-900 dark:bg-white' : 'bg-stone-300 dark:bg-stone-700'}`} />)}</span>
    </div>
    <div className={`text-center ${ext ? 'mt-2 sm:mt-3' : 'mt-5'}`}>
      <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-amber-700 dark:text-amber-400 mb-2 flex items-center justify-center gap-2">{r.ai && <AiTag />}</div>
      <h2 className={`${ext ? 'text-[22px] sm:text-[30px]' : 'text-[26px] sm:text-[34px]'} font-extrabold tracking-tight leading-[1.12] max-w-xl mx-auto`}>{r.q}</h2>
    </div>
    <div className={`flex flex-col items-center mb-14 ${ext ? 'mt-3' : 'mt-7'}`}>
      <div className="flex items-baseline gap-2">
        <input value={typed ?? full(result ? result.g : guess)} onChange={e => !frozen && setFromTyped(e.target.value)} onBlur={() => setTyped(null)} onFocus={e => { setTyped(full(guess)); setTimeout(() => e.target.select(), 0); }}
          onKeyDown={e => { if (e.key === 'Enter') { e.target.blur(); lock(); } }} disabled={!!result || frozen} inputMode="decimal" aria-label="Tu estimación (también puedes escribirla)"
          className="text-center bg-transparent text-5xl sm:text-6xl font-black tabular-nums tracking-tight border-b-2 border-stone-300 dark:border-stone-700 focus:border-stone-900 dark:focus:border-white focus:outline-none pb-1 disabled:border-transparent"
          style={{ width: `${Math.max(3, String(typed ?? full(result ? result.g : guess)).length + 0.5)}ch` }} />
        <span className="text-base font-semibold text-stone-600 dark:text-slate-400">{r.u}</span>
      </div>
      <div className="h-5 mt-1 text-sm text-stone-600 dark:text-slate-400">{hv ? `≈ ${hv}` : ''}</div>
      {(ext ? ext.tl > 0 : limit > 0) && !result && <div className="mt-2 text-xs font-bold tabular-nums text-stone-600 dark:text-slate-400">{ext ? Math.ceil(Math.max(0, ext.left)) : Math.max(0, Math.ceil(limit - secs))} s</div>}
    </div>
    <Ruler frozen={frozen} worry={worry} lv={shownLv} setLv={setLv} minL={result ? -99 : minL} maxL={result ? 99 : maxL} ppd={result ? view.ppd : PPD} done={!!result} unit={r.u} showReal={stage >= 3}
      buddyL={buddyL} walking={stage === 2} reaction={stage >= 3 ? react?.kind : null} bubble={stage >= 3 ? react?.phrase : null}
      guessL={result ? Math.log10(result.g) : null} realL={L} realLabel={`${full(real)} ${r.u}`} dragging={dragging} setDragging={setDragging} dirRef={dirRef} mood={mood} onWidth={w => { widthRef.current = w; }} onTick={() => sfx('tick', sound)} />
    {!result ? <>
      <div className={`flex items-center justify-center gap-3 ${ext ? 'mt-4' : 'mt-6'}`}>
        <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-stone-600 dark:text-slate-400 mr-1">Arrastra la regla</span>
        <button type="button" aria-label="Un paso menos" disabled={frozen} onClick={() => { dirRef.current = -1; setLv(clamp(Math.log10(stepNice(guess, -1)), minL, maxL)); }} className="h-12 w-12 grid place-items-center rounded-md border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-900 active:scale-95 disabled:opacity-30"><Minus className="w-5 h-5" /></button>
        <button type="button" aria-label="Un paso más" disabled={frozen} onClick={() => { dirRef.current = 1; setLv(clamp(Math.log10(stepNice(guess, 1)), minL, maxL)); }} className="h-12 w-12 grid place-items-center rounded-md border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-900 active:scale-95 disabled:opacity-30"><Plus className="w-5 h-5" /></button>
      </div>
      <button type="button" onClick={lock} disabled={frozen} className={`disabled:opacity-60 ${ext ? 'mt-4 h-14' : 'mt-6 h-16'} w-full rounded-md bg-stone-900 text-white dark:bg-white dark:text-stone-900 font-extrabold tracking-[0.15em] uppercase text-sm flex items-center justify-center gap-2 active:scale-[.99] transition`}><Lock className="w-4 h-4" />{sent ? '¡Respuesta enviada!' : frozen ? 'Tiempo' : 'Bloquear respuesta'}</button>
    </> : stage < 4 ? <div className="mt-10 space-y-3" aria-live="polite">
      <p className="text-center text-sm font-semibold text-stone-600 dark:text-slate-400 h-5">{narr}</p>
      <button type="button" disabled className="w-full h-16 rounded-md bg-stone-400 dark:bg-stone-700 text-white font-extrabold tracking-[0.15em] uppercase text-sm">Bloqueando…</button>
      <p className="text-center text-[11px] text-stone-600 dark:text-slate-400">Toca para saltar la animación</p>
    </div> : <div className="mt-10 space-y-4 animate-rise" onClick={e => e.stopPropagation()}>
      <div className="text-center"><span className="text-5xl font-black tabular-nums">+{fmt(ext ? Math.round(shown / 5) : shown)}</span> <span className="block sm:inline text-stone-700 dark:text-slate-300 sm:ml-2">{verdict}</span></div>
      <p className="border-l-2 border-stone-300 dark:border-stone-700 pl-4 text-[15px] leading-relaxed text-stone-600 dark:text-stone-300">{r.x}</p>
      {!ext && <><DeepDive key={r.id} claude={claude} prompt={`Eres un divulgador riguroso. En español de España y en 4 a 6 frases, da contexto interesante y verificable sobre este dato y ofrece trucos para estimarlo a ojo (comparaciones, órdenes de magnitud). Si el dato es aproximado o discutido, dilo. Sin markdown.\nPregunta: ${r.q}. Valor: ${full(r.a)} ${r.u}. Nota: ${r.x}`} />
      <NextButton onClick={onNext} label={nextLabel} className="!rounded-md bg-stone-900 text-white dark:bg-white dark:text-stone-900 !shadow-none uppercase tracking-[0.12em] text-sm font-extrabold" /></>}
    </div>}
  </div>;
}
