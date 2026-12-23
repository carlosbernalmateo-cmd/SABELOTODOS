import React, { useEffect, useRef } from 'react';

/* Marco del dino amarillo en los juegos: gafas arriba, juego en medio, bigote abajo. Dibujo plano, sin sombras. */
const K = '#1B1F4B', Y = '#FFC928';

export function DinoTop() {
  const pup = useRef(null);
  useEffect(() => {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const move = e => {
      const el = pup.current, r = el && el.ownerSVGElement.getBoundingClientRect(); if (!r || !r.width) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .7), d = Math.hypot(dx, dy) || 1, k = 14 * Math.min(1, d / 200);
      el.style.transform = `translate(${(dx / d * k).toFixed(1)}px,${(dy / d * k).toFixed(1)}px)`;
    };
    const ev = ['pointermove', 'pointerdown'];
    ev.forEach(n => window.addEventListener(n, move, { passive: true }));
    return () => ev.forEach(n => window.removeEventListener(n, move));
  }, []);
  return <div className="dino-top pointer-events-none select-none rounded-t-[24px] overflow-hidden" style={{ background: '#B9A7FF', borderBottom: `4px solid ${K}` }} aria-hidden="true">
    <svg viewBox="0 0 390 248" className="block mx-auto max-w-full" style={{ height: 'clamp(112px, 17vh, 172px)' }}>
      <g fill="#FFF1C9" stroke={K} strokeWidth="9" strokeLinejoin="round">
        <path d="M92 92C66 74 60 40 72 10C102 24 128 46 138 70Z" /><path d="M298 92C324 74 330 40 318 10C288 24 262 46 252 70Z" />
        <path d="M50 150C28 146 10 130 6 108C30 106 52 112 68 124Z" /><path d="M340 150C362 146 380 130 384 108C360 106 338 112 322 124Z" /></g>
      <path d="M14 270C14 140 80 56 195 56C310 56 376 140 376 270" fill={Y} stroke={K} strokeWidth="9" />
      <g fill="#E9A51C"><path d="M178 66L195 44L212 66Z" /><circle cx="195" cy="88" r="7" /><circle cx="170" cy="96" r="4" /><circle cx="220" cy="96" r="4" /></g>
      <g fill="#fff" stroke={K} strokeWidth="12"><circle cx="124" cy="182" r="60" /><circle cx="266" cy="182" r="60" /></g>
      <path d="M184 174Q195 162 206 174M64 178L22 170M326 178L368 170" fill="none" stroke={K} strokeWidth="11" strokeLinecap="round" />
      <g className="dino-eyes"><g ref={pup} style={{ transition: 'transform .12s ease-out' }}>
        <g fill={K}><circle cx="130" cy="186" r="31" /><circle cx="260" cy="186" r="31" /></g>
        <g fill="#fff"><circle cx="142" cy="173" r="11" /><circle cx="272" cy="173" r="11" /></g></g></g>
    </svg>
  </div>;
}

export function DinoBottom() {
  return <div className="dino-bottom pointer-events-none select-none rounded-b-[24px] overflow-hidden" style={{ background: Y, borderTop: `4px solid ${K}` }} aria-hidden="true">
    <svg viewBox="0 0 390 130" className="block mx-auto w-full max-w-[280px] h-[60px] sm:h-[80px]">
      <g fill="#FF9F5A"><ellipse cx="44" cy="62" rx="30" ry="17" /><ellipse cx="346" cy="62" rx="30" ry="17" /></g>
      <g fill={K}><ellipse cx="170" cy="24" rx="7" ry="10" transform="rotate(25 170 24)" /><ellipse cx="220" cy="24" rx="7" ry="10" transform="rotate(-25 220 24)" />
        <path d="M195 56C168 28 138 92 80 64C94 126 176 124 195 86C214 124 296 126 310 64C252 92 222 28 195 56Z" /></g>
    </svg>
  </div>;
}
