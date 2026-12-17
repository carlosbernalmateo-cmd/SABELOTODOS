import React, { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { X, Globe2, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { initials, PLAYER_COLORS } from './core.js';

import { unzlibSync, strFromU8 } from 'fflate';
// Las banderas viajan comprimidas (deflate+base64) y se descomprimen una sola vez, la primera vez que hace falta una.
let FLAGS = null;
const loadFlags = () => {
  if (FLAGS) return FLAGS;
  try { const b = atob(window.__FLAGSZ || ''); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); FLAGS = JSON.parse(strFromU8(unzlibSync(u))); }
  catch (e) { FLAGS = {}; }
  return FLAGS;
};
const flagCache = {};
export const flagSrc = (iso) => { if (!loadFlags()[iso]) return null; return flagCache[iso] || (flagCache[iso] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAGS[iso])); };

export function Avatar({ p, size = 36, className = '' }) {
  return <div className={`grid place-items-center rounded-full font-semibold text-white shrink-0 shadow-sm ${className}`}
    style={{ width: size, height: size, background: `linear-gradient(135deg, ${p.color}, ${p.color}cc)`, fontSize: Math.max(10, size * 0.38) }}>
    {initials(p.name)}</div>;
}
export function Flag({ iso, className = 'h-6' }) {
  const s = flagSrc(iso);
  if (!s) return <span className={`inline-grid place-items-center aspect-[4/3] rounded bg-stone-200 dark:bg-slate-800 shrink-0 ${className}`}><Globe2 className="w-3/5 h-3/5 opacity-50" /></span>;
  return <img src={s} alt="" className={`aspect-[4/3] rounded-[4px] object-cover shadow-sm ring-1 ring-black/10 shrink-0 ${className}`} />;
}
export function Modal({ open, onClose, title, children, wide, icon }) {
  useEffect(() => { if (!open) return; const k = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [open, onClose]);
  if (!open) return null;
  return <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-sm sm:p-4 animate-fade" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className={`w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'} max-h-[92dvh] overflow-auto overscroll-contain rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#11112a] border border-stone-200/80 dark:border-white/10 shadow-2xl animate-sheet`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="sm:hidden mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-stone-300 dark:bg-slate-700" />
      <div className="flex items-center gap-3 px-5 sm:px-6 pt-4 sm:pt-6 pb-3">
        {icon}<h2 className="font-display text-xl font-extrabold tracking-tight flex-1">{title}</h2>
        <button type="button" onClick={onClose} className="h-11 w-11 grid place-items-center rounded-xl hover:bg-stone-100 dark:hover:bg-slate-800" aria-label="Cerrar"><X className="w-5 h-5" /></button></div>
      <div className="px-5 sm:px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">{children}</div>
    </div></div>;
}
export function Burst({ k, big }) {
  const parts = useMemo(() => Array.from({ length: big ? 36 : 22 }, (_, i) => {
    const a = (i / (big ? 36 : 22)) * Math.PI * 2 + Math.random() * 0.4, d = (big ? 90 : 60) + Math.random() * (big ? 120 : 70);
    return { dx: Math.cos(a) * d, dy: Math.sin(a) * d - 20, c: PLAYER_COLORS[i % PLAYER_COLORS.length], s: 5 + Math.random() * 7, r: Math.random() * 540, round: i % 3 === 0 };
  }), [k, big]);
  if (!k) return null;
  return <div key={k} className="pointer-events-none absolute inset-0 overflow-visible z-10">
    {parts.map((p, i) => <span key={i} className={`absolute left-1/2 top-1/3 animate-burst ${p.round ? 'rounded-full' : 'rounded-[2px]'}`}
      style={{ width: p.s, height: p.s * (p.round ? 1 : 0.6), background: p.c, '--dx': p.dx + 'px', '--dy': p.dy + 'px', '--r': p.r + 'deg' }} />)}
  </div>;
}

/* ---- diálogos y avisos propios (alert/confirm del navegador pueden estar bloqueados) ---- */
const UICtx = createContext(null);
export const useUI = () => useContext(UICtx);
export function UIProvider({ children }) {
  const [dlg, setDlg] = useState(null);
  const [toasts, setToasts] = useState([]);
  const confirm = useCallback((o) => new Promise(res => setDlg({ ...o, res })), []);
  const toast = useCallback((msg, kind = 'info') => { const id = Math.random(); setToasts(t => [...t.filter(x => x.msg !== msg).slice(-1), { id, msg, kind }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3800); }, []);
  const close = (v) => { dlg?.res(v); setDlg(null); };
  const value = useMemo(() => ({ confirm, toast }), [confirm, toast]);
  return <UICtx.Provider value={value}>{children}
    <Modal open={!!dlg} onClose={() => close(false)} title={dlg?.title || '¿Seguro?'} icon={dlg?.danger ? <span className="h-9 w-9 grid place-items-center rounded-xl bg-rose-500/10 text-rose-600"><AlertTriangle className="w-5 h-5" /></span> : null}>
      <p className="text-stone-600 dark:text-slate-300 mb-5">{dlg?.msg}</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => close(false)} className="flex-1 h-12 rounded-2xl border border-stone-300 dark:border-slate-700 font-medium hover:bg-stone-100 dark:hover:bg-slate-800">Cancelar</button>
        <button type="button" onClick={() => close(true)} className={`flex-1 h-12 rounded-2xl font-semibold text-white ${dlg?.danger ? 'bg-rose-600 hover:bg-rose-500' : 'bg-slate-900 dark:bg-white dark:text-slate-900'}`}>{dlg?.ok || 'Aceptar'}</button>
      </div>
    </Modal>
    <div className="fixed z-[70] left-1/2 -translate-x-1/2 top-[88px] sm:top-auto sm:bottom-6 flex flex-col gap-2 items-center w-[min(92vw,420px)] pointer-events-none">
      {toasts.map(t => <div key={t.id} className="pointer-events-auto w-full flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-slate-900/95 text-white dark:bg-white/95 dark:text-slate-900 shadow-xl backdrop-blur animate-rise text-sm">
        {t.kind === 'ok' ? <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-400 dark:text-emerald-700 dark:text-emerald-400 shrink-0" /> : t.kind === 'bad' ? <AlertTriangle className="w-4 h-4 mt-0.5 text-rose-400 shrink-0" /> : <Info className="w-4 h-4 mt-0.5 shrink-0 opacity-70" />}
        <span>{t.msg}</span></div>)}
    </div>
  </UICtx.Provider>;
}

/* ---- Claude (capacidad sample) ---- */
export function useClaude() {
  const [s, setS] = useState(undefined); // undefined = comprobando, null = no disponible
  useEffect(() => {
    let alive = true;
    const c = window.claude;
    if (!c || typeof c.use !== 'function') { setS(null); return; }
    const t = setTimeout(() => alive && setS(v => v === undefined ? null : v), 20000);
    c.use("sample").then(x => { if (alive) setS(() => x || null); }).catch(() => alive && setS(null));
    return () => { alive = false; clearTimeout(t); };
  }, []);
  return s;
}

import iconData from '../assets/icon-96.png';
/* la mascota se decodifica una sola vez y se reutiliza en todas las tarjetas */
/* Dino interactivo (SVG propio): los ojos, la cabeza y el brazo siguen al cursor/dedo; al pulsar, salta. */
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
const DINOS = new Set();
let ptr = null, raf = 0, lastMove = 0, relaxT = 0, listening = false;
function dinoFrame() {
  raf = 0;
  const active = ptr && Date.now() - lastMove < 4500;
  const list = [...DINOS], rects = list.map(d => d.el.getBoundingClientRect());
  list.forEach((d, i) => d.apply(active ? ptr : null, rects[i]));
}
function dinoMove(e) {
  ptr = { x: e.clientX, y: e.clientY }; lastMove = Date.now();
  if (!raf) raf = requestAnimationFrame(dinoFrame);
  clearTimeout(relaxT); relaxT = setTimeout(() => { if (!raf) raf = requestAnimationFrame(dinoFrame); }, 4600);
}
function dinoDown(e) { dinoMove(e); DINOS.forEach(d => d.hop(e.clientX, e.clientY)); }
function dinoListen(on) {
  if (on === listening) return; listening = on;
  const f = on ? 'addEventListener' : 'removeEventListener';
  window[f]('pointermove', dinoMove, { passive: true }); window[f]('pointerdown', dinoDown, { passive: true });
}
let mascotN = 0;
export function Mascot({ className = '', style, idle = false }) {
  const uid = useId().replace(/:/g, '');
  const delay = useMemo(() => `${-((mascotN++ * 0.9) % 3.6).toFixed(2)}s`, []);
  const svg = useRef(null), body = useRef(null), pup = useRef(null), aR = useRef(null), aL = useRef(null);
  useEffect(() => {
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const d = {
      el: svg.current, on: false,
      apply(p, r) {
        if (reduce || !r.width || r.bottom < -80 || r.top > innerHeight + 80) return;
        if (!p) {
          if (!d.on) return; d.on = false;
          pup.current.style.transform = ''; body.current.style.transform = '';
          for (const a of [aR.current, aL.current]) { a.style.animation = ''; a.style.transform = idle && a === aR.current ? '' : 'rotate(62deg)'; }
          return;
        }
        d.on = true;
        const s = r.width / 200, cx = r.left + 100 * s, ey = r.top + 88 * s, sy = r.top + 150 * s;
        const dx = p.x - cx, dy = p.y - ey, dist = Math.hypot(dx, dy) || 1, k = Math.min(1, dist / 150);
        pup.current.style.transform = `translate(${(dx / dist * 5 * k).toFixed(2)}px,${(dy / dist * 5 * k).toFixed(2)}px)`;
        body.current.style.transform = `rotate(${clampN(dx / r.width * 4, -7, 7).toFixed(2)}deg)`;
        const right = dx >= 0, deg = Math.PI / 180;
        const angR = right ? clampN(Math.atan2(p.y - sy, p.x - (r.left + 150 * s)) / deg, -88, 85) : 62;
        const angL = right ? 62 : clampN(Math.atan2(p.y - sy, (r.left + 50 * s) - p.x) / deg, -88, 85);
        aR.current.style.animation = 'none'; aL.current.style.animation = 'none';
        aR.current.style.transform = `rotate(${angR.toFixed(1)}deg)`; aL.current.style.transform = `rotate(${angL.toFixed(1)}deg)`;
      },
      hop(x, y) {
        if (reduce) return;
        const r = d.el.getBoundingClientRect(); if (!r.width) return;
        if (Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) > 360) return;
        d.el.classList.remove('dino-hop'); void d.el.getBoundingClientRect(); d.el.classList.add('dino-hop');
      },
    };
    DINOS.add(d); dinoListen(true);
    return () => { DINOS.delete(d); if (!DINOS.size) dinoListen(false); };
  }, [idle]);
  const fill = `url(#b${uid})`, spike = `url(#s${uid})`, edge = { stroke: '#B97800', strokeOpacity: .55, strokeWidth: 2, strokeLinejoin: 'round' };
  const origin = { transformBox: 'view-box', transformOrigin: '150px 150px' };
  const arm = <>
    <path d="M144 141 Q170 136 190 145 L190 159 Q170 164 144 159 Z" fill={fill} {...edge} />
    <circle cx="192" cy="152" r="10" fill={fill} {...edge} />
    <rect x="198" y="147" width="17" height="8" rx="4" fill={fill} {...edge} />
  </>;
  return <span className={`block pointer-events-none select-none ${className}`} style={style} aria-hidden="true">
    <span className="absolute left-[14%] right-[10%] -bottom-[3%] h-[9%] rounded-[50%] bg-black/35 blur-[4px]" />
    <span className={`mascot relative block ${idle ? 'mascot-idle' : ''}`} style={idle ? { animationDelay: delay } : undefined}>
      <svg ref={svg} viewBox="0 0 200 250" className="dino-svg block w-full h-auto overflow-visible" style={{ filter: 'drop-shadow(0 6px 5px rgba(0,0,0,.3))' }}>
        <defs>
          <radialGradient id={`b${uid}`} cx=".36" cy=".24" r=".9"><stop offset="0" stopColor="#FFF4A8" /><stop offset=".4" stopColor="#FFD43B" /><stop offset="1" stopColor="#EE9A00" /></radialGradient>
          <linearGradient id={`s${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFB84D" /><stop offset="1" stopColor="#F26A00" /></linearGradient>
          <radialGradient id={`v${uid}`} cx=".5" cy=".25" r=".85"><stop offset="0" stopColor="#FFFEEA" /><stop offset="1" stopColor="#FFE47A" /></radialGradient>
        </defs>
        <g ref={body} style={{ transformBox: 'view-box', transformOrigin: '100px 232px', transition: 'transform .25s ease-out' }}>
          <path d="M54 190 C14 204 0 172 10 144 C22 168 40 174 62 166 Z" fill={fill} {...edge} />
          <path d="M72 38 L80 10 L95 32 Z M94 30 L106 2 L119 30 Z M118 34 L131 12 L139 40 Z" fill={spike} {...edge} />
          <ellipse cx="76" cy="233" rx="22" ry="11" fill="#F5B300" {...edge} /><ellipse cx="124" cy="233" rx="22" ry="11" fill="#F5B300" {...edge} />
          <g transform="translate(200 0) scale(-1 1)"><g ref={aL} style={{ ...origin, transform: 'rotate(62deg)', transition: 'transform .22s ease-out' }}>{arm}</g></g>
          <path d="M100 26 C140 26 164 58 160 98 C176 130 172 196 142 224 C124 238 76 238 58 224 C28 196 24 130 40 98 C36 58 60 26 100 26 Z" fill={fill} {...edge} />
          <ellipse cx="100" cy="170" rx="38" ry="48" fill={`url(#v${uid})`} opacity=".9" />
          <path d="M70 58 Q96 36 124 52" stroke="#fff" strokeOpacity=".5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <g className="dino-eyes" style={{ animationDelay: delay }}>
            <ellipse cx="74" cy="86" rx="15" ry="18" fill="#fff" {...edge} /><ellipse cx="126" cy="86" rx="15" ry="18" fill="#fff" {...edge} />
            <g ref={pup} style={{ transition: 'transform .12s ease-out' }}>
              <circle cx="75" cy="88" r="8.5" fill="#1b1209" /><circle cx="125" cy="88" r="8.5" fill="#1b1209" />
              <circle cx="78" cy="84" r="3" fill="#fff" /><circle cx="128" cy="84" r="3" fill="#fff" />
            </g>
          </g>
          <ellipse cx="55" cy="110" rx="9" ry="6" fill="#FF8FA3" opacity=".55" /><ellipse cx="145" cy="110" rx="9" ry="6" fill="#FF8FA3" opacity=".55" />
          <circle cx="94" cy="104" r="1.8" fill="#9A5B00" /><circle cx="106" cy="104" r="1.8" fill="#9A5B00" />
          <path d="M82 114 Q100 142 118 114 Q100 120 82 114 Z" fill="#7A2E12" /><ellipse cx="100" cy="124" rx="8" ry="4.5" fill="#FF7A8A" />
          <g ref={aR} className={idle ? 'dino-wave' : undefined} style={{ ...origin, transform: idle ? undefined : 'rotate(62deg)', transition: 'transform .22s ease-out' }}>{arm}</g>
        </g>
      </svg>
    </span>
  </span>;
}
export function Logo({ size = 40 }) {
  return <img src={iconData} alt="" width={size} height={size} className="rounded-[12px] shadow-lg shadow-violet-900/40 shrink-0" style={{ width: size, height: size }} />;
}
export const Kbd = ({ children }) => <kbd className="hidden md:inline-grid place-items-center min-w-[1.4rem] h-[1.4rem] px-1 rounded-md border border-stone-300 dark:border-slate-700 bg-stone-100 dark:bg-slate-800 text-[11px] font-mono text-stone-600 dark:text-slate-400">{children}</kbd>;
