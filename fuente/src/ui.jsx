import React, { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { X, Globe2, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { initials, PLAYER_COLORS } from './core.js';
import { DinoIcon, DINO_IDS } from './DinoIcon.jsx';

import { unzlibSync, strFromU8 } from 'fflate';
// Las banderas viajan comprimidas (deflate+base64) y se descomprimen una sola vez, la primera vez que hace falta una.
let FLAGS = null;
const loadFlags = () => {
  if (FLAGS) return FLAGS;
  if (!window.__FLAGSZ) return {};   // aún no han llegado: no se guarda el vacío
  try { const b = atob(window.__FLAGSZ || ''); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); FLAGS = JSON.parse(strFromU8(unzlibSync(u))); }
  catch (e) { FLAGS = {}; }
  return FLAGS;
};
const flagCache = {};
export const flagSrc = (iso) => { if (!loadFlags()[iso]) return null; return flagCache[iso] || (flagCache[iso] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAGS[iso])); };

export function Avatar({ p, size = 36, className = '' }) {
  if (DINO_IDS.includes(p.emo)) return <div className={`grid place-items-center rounded-full shrink-0 shadow-sm ${className}`}
    style={{ width: size, height: size, background: p.color + '30', boxShadow: `inset 0 0 0 2px ${p.color}` }}><DinoIcon id={p.emo} className="w-[92%] h-[92%]" /></div>;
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
  const caja = useRef(null);
  useEffect(() => { if (!open) return; const k = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [open, onClose]);
  useEffect(() => { if (!open) return; const antes = document.activeElement; caja.current?.focus({ preventScroll: true }); return () => antes?.focus?.({ preventScroll: true }); }, [open]);
  if (!open) return null;
  const tab = e => { if (e.key !== 'Tab') return; const f = [...caja.current.querySelectorAll('button:not(:disabled),input,select,textarea,a[href],summary')].filter(x => x.offsetParent); if (!f.length) return;
    const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } };
  return <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-sm sm:p-4 animate-fade" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div ref={caja} tabIndex={-1} onKeyDown={tab} className={`outline-none w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'} max-h-[92dvh] overflow-auto overscroll-contain rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#11112a] border border-stone-200/80 dark:border-white/10 shadow-2xl animate-sheet`} role="dialog" aria-modal="true" aria-label={title}>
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
      {toasts.map(t => <div key={t.id} className="w-full flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-slate-900/95 text-white dark:bg-white/95 dark:text-slate-900 shadow-xl backdrop-blur animate-rise text-sm">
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
const REST_ARM = 62, normDeg = a => ((a + 180) % 360 + 360) % 360 - 180;
/* [brazo derecho, brazo izquierdo] para señalar en dirección th (grados de pantalla, 0 = derecha, -90 = arriba) */
const armsFor = th => { th = normDeg(th); return Math.cos(th * Math.PI / 180) >= 0 ? [clampN(th, -100, 100), REST_ARM] : [REST_ARM, clampN(normDeg(180 - th), -100, 100)]; };
/* El muñequito del Ojímetro como mascota: señala lo que le digas (aims) y, si mueves el ratón o el dedo, te mira y te señala a ti */
export function Mascot({ className = '', style, idle = false, aims = [-150] }) {
  const delay = useMemo(() => `${-((mascotN++ * 0.9) % 3.6).toFixed(2)}s`, []);
  const svg = useRef(null), body = useRef(null), pup = useRef(null), aR = useRef(null), aL = useRef(null);
  const key = aims.join(',');
  useEffect(() => {
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const list = key.split(',').map(Number); let ai = Math.floor(Math.random() * list.length);
    const look = th => { pup.current.style.transform = `translate(${(Math.cos(th * Math.PI / 180) * 1.1).toFixed(2)}px,${(Math.sin(th * Math.PI / 180) * 1.1).toFixed(2)}px)`; };
    const setAim = () => { const th = list[ai % list.length]; const [r, l] = armsFor(th); aR.current.style.transform = `rotate(${r.toFixed(1)}deg)`; aL.current.style.transform = `rotate(${l.toFixed(1)}deg)`; look(th); };
    setAim();
    const d = {
      el: svg.current, on: false,
      apply(p, r) {
        if (reduce || !r.width || r.bottom < -80 || r.top > innerHeight + 80) return;
        if (!p) { if (!d.on) return; d.on = false; body.current.style.transform = ''; setAim(); return; }
        d.on = true;
        const s = r.width / 34, cx = r.left + 17 * s, ey = r.top + 11 * s, sy = r.top + 13 * s;
        const dx = p.x - cx, dy = p.y - ey, dist = Math.hypot(dx, dy) || 1, k = Math.min(1, dist / 150);
        pup.current.style.transform = `translate(${(dx / dist * 1.2 * k).toFixed(2)}px,${(dy / dist * 1.2 * k).toFixed(2)}px)`;
        body.current.style.transform = `rotate(${clampN(dx / r.width * 4, -7, 7).toFixed(2)}deg)`;
        const sx = r.left + (dx >= 0 ? 26.6 : 8.2) * s;
        const [ra, la] = armsFor(Math.atan2(p.y - sy, p.x - sx) / (Math.PI / 180));
        aR.current.style.transform = `rotate(${ra.toFixed(1)}deg)`; aL.current.style.transform = `rotate(${la.toFixed(1)}deg)`;
      },
      hop(x, y) {
        if (reduce) return;
        const r = d.el.getBoundingClientRect(); if (!r.width) return;
        if (Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) > 360) return;
        d.el.classList.remove('dino-hop'); void d.el.getBoundingClientRect(); d.el.classList.add('dino-hop');
      },
    };
    DINOS.add(d); dinoListen(true);
    const t = list.length > 1 && !reduce ? setInterval(() => { ai++; if (!d.on) setAim(); }, 1900 + Math.random() * 500) : 0;
    return () => { clearInterval(t); DINOS.delete(d); if (!DINOS.size) dinoListen(false); };
  }, [key]);
  const ink = '#1c1917';
  const arm = <><path d="M22.6 13 L30 13" /><circle cx="31.2" cy="13" r="1.7" fill="#fff" /><path d="M32.9 13 L35 13" /></>;
  const armStyle = { transformBox: 'fill-box', transformOrigin: '0% 50%', transition: 'transform .35s cubic-bezier(.3,1.4,.5,1)' };
  return <span className={`block pointer-events-none select-none ${className}`} style={style} aria-hidden="true">
    <span className="absolute left-[18%] right-[18%] -bottom-[2%] h-[8%] rounded-[50%] bg-black/35 blur-[4px]" />
    <span className={`mascot relative block ${idle ? 'mascot-idle' : ''}`} style={idle ? { animationDelay: delay } : undefined}>
      <svg ref={svg} viewBox="-4 -1 39 36" className="dino-svg block w-full h-auto overflow-visible" style={{ filter: 'drop-shadow(0 4px 4px rgba(0,0,0,.35))' }}>
        <g ref={body} fill="none" stroke={ink} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%', transition: 'transform .25s ease-out' }}>
          <path d="M10 24 L9 32 L7 33" /><path d="M16 24 L17 32 L19 33" />
          <g transform="translate(26.8 0) scale(-1 1)"><g ref={aL} style={armStyle}>{arm}</g></g>
          <path d="M5 4 Q4 2 7 2 L19 1.5 Q22 1.6 22 4.5 L22.5 20 Q22.6 23 19.5 23.2 L7 24 Q4.2 24 4.3 21 Z" fill="#fff" />
          <g className="dino-eyes" style={{ animationDelay: delay }}>
            <circle cx="10" cy="11" r="2.9" fill="#fff" strokeWidth="1" /><circle cx="16.5" cy="10.7" r="2.9" fill="#fff" strokeWidth="1" />
            <g ref={pup} fill={ink} stroke="none" style={{ transition: 'transform .12s ease-out' }}><circle cx="10" cy="11" r="1.4" /><circle cx="16.5" cy="10.7" r="1.4" /></g>
          </g>
          <path d="M9 17 Q13 21.5 17 17" />
          <g ref={aR} style={armStyle}>{arm}</g>
        </g>
      </svg>
    </span>
  </span>;
}
export function Logo({ size = 40 }) {
  return <img src={iconData} alt="" width={size} height={size} className="rounded-[12px] shadow-lg shadow-violet-900/40 shrink-0" style={{ width: size, height: size }} />;
}
export const Kbd = ({ children }) => <kbd className="hidden md:inline-grid place-items-center min-w-[1.4rem] h-[1.4rem] px-1 rounded-md border border-stone-300 dark:border-slate-700 bg-stone-100 dark:bg-slate-800 text-[11px] font-mono text-stone-600 dark:text-slate-400">{children}</kbd>;

/* Compartir un texto con el enlace de la web: hoja del móvil o, si no hay, WhatsApp */
export const SITE = 'https://carlosbernalmateo-cmd.github.io/SABELOTODOS/';
export function shareOut(text, url = SITE) {
  const t = text + '\n' + url;
  if (navigator.share) navigator.share({ text: t }).catch(() => { }); else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
}
