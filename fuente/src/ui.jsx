import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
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

import mascotData from '../assets/mascot.webp';
import iconData from '../assets/icon-96.png';
/* la mascota se decodifica una sola vez y se reutiliza en todas las tarjetas */
const blobUrl = d => { try { const [h, b] = d.split(','); const bin = atob(b); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: h.match(/:(.*?);/)[1] })); } catch (e) { return d; } };
export const MASCOT = blobUrl(mascotData);
/* Mascota con aspecto 3D: sombra de contacto, brillo y sombreado recortados a su silueta, y respiración suave */
let mascotN = 0;
export function Mascot({ className = '', style, idle = false }) {
  const delay = useMemo(() => `${-((mascotN++ * 0.9) % 3.6).toFixed(2)}s`, []);
  const mask = { WebkitMaskImage: `url(${MASCOT})`, maskImage: `url(${MASCOT})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' };
  return <span className={`block pointer-events-none select-none ${className}`} style={style} aria-hidden="true">
    <span className="absolute left-[14%] right-[10%] -bottom-[3%] h-[9%] rounded-[50%] bg-black/35 blur-[4px]" />
    <span className={`mascot relative block ${idle ? 'mascot-idle' : ''}`} style={idle ? { animationDelay: delay } : undefined}>
      <img src={MASCOT} alt="" draggable="false" width="520" height="656" className="block w-full h-auto" style={{ filter: 'drop-shadow(0 7px 5px rgba(0,0,0,.32)) saturate(1.1) contrast(1.05)' }} />
      <span className="absolute inset-0" style={{ ...mask, background: 'radial-gradient(55% 38% at 34% 20%, rgba(255,255,255,.5), rgba(255,255,255,0) 72%), linear-gradient(155deg, rgba(255,255,255,0) 52%, rgba(60,30,110,.34) 100%)', mixBlendMode: 'soft-light' }} />
    </span>
  </span>;
}
export function Logo({ size = 40 }) {
  return <img src={iconData} alt="" width={size} height={size} className="rounded-[12px] shadow-lg shadow-violet-900/40 shrink-0" style={{ width: size, height: size }} />;
}
export const Kbd = ({ children }) => <kbd className="hidden md:inline-grid place-items-center min-w-[1.4rem] h-[1.4rem] px-1 rounded-md border border-stone-300 dark:border-slate-700 bg-stone-100 dark:bg-slate-800 text-[11px] font-mono text-stone-600 dark:text-slate-400">{children}</kbd>;
