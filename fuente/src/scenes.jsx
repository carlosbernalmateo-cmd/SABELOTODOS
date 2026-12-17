import React from 'react';
import { Mascot } from './ui.jsx';

/* Ilustraciones de las tarjetas principales: la mascota + objetos temáticos */
const Chip = ({ c, d, shape, className = '' }) => <div className={`absolute rounded-2xl border border-white/20 shadow-[0_6px_0_rgba(0,0,0,.18)] flex items-center gap-2 px-3 ${className}`} style={{ background: c }}>
  <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" fill="rgba(255,255,255,.92)" aria-hidden="true">{shape}</svg><span className="h-2.5 flex-1 rounded-full bg-white/80" style={{ maxWidth: d }} /></div>;
const TRI = <path d="M12 4l9 16H3z" />, DIA = <path d="M12 2l10 10-10 10L2 12z" />, CIR = <circle cx="12" cy="12" r="9" />, PEN = <path d="M12 2l10 7-4 13H6L2 9z" />;

export function TriviaScene() {
  return <><Mascot idle aims={[-155,-140]} className="sm:hidden absolute right-[-2%] bottom-[-3%] w-[34%]" /><div className="absolute inset-y-0 right-0 w-[54%] hidden sm:block" aria-hidden="true">
    <Chip c="linear-gradient(135deg,#F43F5E,#BE123C)" d="70%" shape={TRI} className="left-[8%] top-[12%] w-[44%] h-[17%]" />
    <Chip c="linear-gradient(135deg,#3B82F6,#1D4ED8)" d="60%" shape={DIA} className="left-[58%] top-[4%] w-[44%] h-[17%]" />
    <Chip c="linear-gradient(135deg,#8B5CF6,#6D28D9)" d="64%" shape={CIR} className="left-[14%] top-[40%] w-[44%] h-[17%]" />
    <Chip c="linear-gradient(135deg,#FACC15,#CA8A04)" d="56%" shape={PEN} className="left-[64%] top-[34%] w-[44%] h-[17%]" />
    <Mascot idle aims={[-52,-36,-24,12]} className="absolute left-[0%] bottom-[3%] w-[36%]" />
    <svg viewBox="0 0 120 90" className="buzz absolute left-[44%] bottom-[2%] w-[32%]" aria-hidden="true">
      <ellipse cx="60" cy="80" rx="52" ry="8" fill="rgba(0,0,0,.28)" /><path d="M10 62h100v14c0 5-20 9-50 9S10 81 10 76z" fill="#1E2547" /><ellipse cx="60" cy="62" rx="50" ry="10" fill="#2D3566" />
      <path d="M28 60c0-22 14-36 32-36s32 14 32 36z" fill="#FACC15" /><path d="M36 54c2-14 10-24 22-26" stroke="#FEF3C7" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M30 14l6 8M60 6v10M90 14l-6 8" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" /></svg>
  </div></>;
}
export function OjiScene() {
  return <div className="absolute inset-x-0 top-0 h-[60%]" aria-hidden="true">
    <span className="absolute right-[7%] top-[9%] font-display font-black text-4xl sm:text-5xl text-white/95 drop-shadow tnum">x10</span>
    <Mascot idle aims={[-38,32,-70]} className="absolute left-1/2 -translate-x-1/2 bottom-[20%] w-[28%] max-w-[130px]" />
    <div className="absolute left-[-2%] right-[-2%] bottom-0 h-[24%] rounded-md border border-white/30 shadow-[0_6px_0_rgba(0,0,0,.18)]" style={{ background: 'linear-gradient(#FED7AA,#FDBA74)' }}>
      <div className="absolute inset-x-2 top-0 h-[40%]" style={{ background: 'repeating-linear-gradient(90deg,#9A3412 0 2px,transparent 2px 14px)', opacity: .8 }} />
      <div className="absolute inset-x-2 top-0 h-[22%]" style={{ background: 'repeating-linear-gradient(90deg,#9A3412 0 2px,transparent 2px 7px)', opacity: .8 }} /></div>
  </div>;
}
const Box = ({ children }) => <div className="absolute inset-x-0 top-0 h-[62%]" aria-hidden="true">{children}</div>;
export function GeoScene() {
  return <Box>
    <svg viewBox="0 0 120 120" className="absolute right-[6%] top-[6%] w-[48%] opacity-90" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="2.5" strokeLinecap="round">
      <circle cx="60" cy="56" r="40" /><ellipse cx="60" cy="56" rx="17" ry="40" /><path d="M20 56h80M26 36h68M26 76h68" /><path d="M42 108h36M60 96v12" strokeWidth="4" />
      <path d="M38 42c6-4 10-2 12 2s-4 8-8 6-8-4-4-8zM68 62c6-2 12 2 10 8s-8 8-10 2-2-8 0-10z" fill="rgba(255,255,255,.35)" stroke="none" /></svg>
    <Mascot idle aims={[-50,-22]} className="absolute left-[2%] bottom-[-4%] w-[30%]" />
    <svg viewBox="0 0 40 56" className="absolute left-[30%] top-[18%] w-[14%]" aria-hidden="true"><path d="M8 4v50" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" /><path d="M10 6c10-4 16 4 26 0v18c-10 4-16-4-26 0z" fill="#fff" /></svg>
  </Box>;
}
export function MinesScene() {
  const cell = (n, c) => <span className="grid place-items-center rounded-lg bg-white/10 border border-white/15 font-display font-extrabold text-xl tnum" style={{ color: c }}>{n}</span>;
  return <Box>
    <div className="absolute left-[6%] top-[8%] w-[48%] grid grid-cols-3 gap-1.5 aspect-square">
      {cell(1, '#93C5FD')}{cell(1, '#93C5FD')}{cell(2, '#86EFAC')}{cell(1, '#93C5FD')}<span className="rounded-lg bg-white/25 border border-white/30" />{cell(2, '#86EFAC')}{cell(1, '#93C5FD')}{cell(1, '#93C5FD')}{cell(2, '#86EFAC')}</div>
    <Mascot idle aims={[-155,-132,178]} className="absolute right-[4%] bottom-[-4%] w-[32%]" />
    <svg viewBox="0 0 40 56" className="absolute right-[40%] top-[14%] w-[13%]" aria-hidden="true"><path d="M8 4v50" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" /><path d="M10 6l24 9-24 9z" fill="#F87171" /></svg>
  </Box>;
}
export function WordleScene() {
  const L = ['W', 'R', 'D', 'E'];
  const t = (l, c) => <span className="grid place-items-center rounded-lg border border-white/25 font-display font-extrabold text-lg text-white aspect-square" style={{ background: c }}>{l}</span>;
  return <Box>
    <div className="absolute left-[6%] top-[8%] w-[56%] grid grid-cols-4 gap-1.5">
      {t('Q', '#34D399')}{t(L[0], '#FACC15')}{t(L[1], '#34D399')}{t(L[2], '#047857')}
      {t('', 'rgba(255,255,255,.12)')}{t('L', '#047857')}{t('B', '#34D399')}{t('U', '#FACC15')}</div>
    <Mascot idle aims={[-150,-168,172]} className="absolute right-[2%] bottom-[-4%] w-[32%]" />
    <svg viewBox="0 0 50 50" className="absolute right-[34%] bottom-[18%] w-[16%]" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"><circle cx="20" cy="20" r="13" fill="rgba(255,255,255,.2)" /><path d="M30 30l16 16" /></svg>
  </Box>;
}
export function CalcScene() {
  const t = (l, c, cls = '') => <span className={`grid place-items-center rounded-xl border border-white/30 font-display font-extrabold text-xl text-white aspect-square tnum ${cls}`} style={{ background: c }}>{l}</span>;
  return <Box>
    <div className="absolute left-[8%] top-[6%] w-[52%] grid grid-cols-3 gap-1.5">
      <span />{t('2', 'rgba(255,255,255,.22)')}{t('+/−', 'rgba(255,255,255,.3)', 'text-base')}
      {t('+', 'rgba(255,255,255,.3)')}<span />{t('×', 'rgba(255,255,255,.18)')}
      <span />{t('−', 'rgba(255,255,255,.3)')}{t('3', 'rgba(255,255,255,.22)')}</div>
    <Mascot idle aims={[-150,-172,165]} className="absolute right-[2%] bottom-[-4%] w-[32%]" />
  </Box>;
}
