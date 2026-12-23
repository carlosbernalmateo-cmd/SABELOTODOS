import React, { useEffect, useLayoutEffect, useRef } from 'react';

/* Marco del dino amarillo en los juegos: gafas arriba, juego en medio, bigote abajo. Dibujo plano, sin sombras. */
const K = '#1B1F4B', Y = '#FFC928';

function DinoTop() {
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
  return <div className="dino-top pointer-events-none select-none overflow-hidden" style={{ background: '#B9A7FF', borderBottom: `4px solid ${K}` }} aria-hidden="true">
    <svg viewBox="0 0 390 248" className="dino-head block mx-auto max-w-full" >
      <g fill="#FFF1C9" stroke={K} strokeWidth="9" strokeLinejoin="round">
        <path d="M92 92C66 74 60 40 72 10C102 24 128 46 138 70Z" /><path d="M298 92C324 74 330 40 318 10C288 24 262 46 252 70Z" />
        <path d="M50 150C28 146 10 130 6 108C30 106 52 112 68 124Z" /><path d="M340 150C362 146 380 130 384 108C360 106 338 112 322 124Z" /></g>
      <path d="M14 270C14 140 80 56 195 56C310 56 376 140 376 270" fill={Y} stroke={K} strokeWidth="9" />
      <g fill="#E9A51C"><path d="M178 66L195 44L212 66Z" /><circle cx="195" cy="88" r="7" /><circle cx="170" cy="96" r="4" /><circle cx="220" cy="96" r="4" /></g>
      {/* cinta de futbolista: solo con preguntas de fútbol (ver styles.css) */}
      <g className="dino-cinta" strokeLinecap="round"><path d="M50 122Q195 70 340 122" fill="none" stroke={K} strokeWidth="34" /><path d="M50 122Q195 70 340 122" fill="none" stroke="#fff" strokeWidth="20" /><path d="M54 122Q195 70 336 122" fill="none" stroke="#FF6B4A" strokeWidth="7" /></g>
      <g fill="#fff" stroke={K} strokeWidth="12"><circle cx="124" cy="182" r="60" /><circle cx="266" cy="182" r="60" /></g>
      <path d="M184 174Q195 162 206 174M64 178L22 170M326 178L368 170" fill="none" stroke={K} strokeWidth="11" strokeLinecap="round" />
      <g className="dino-eyes"><g ref={pup} style={{ transition: 'transform .12s ease-out' }}>
        <g fill={K}><circle cx="130" cy="186" r="31" /><circle cx="260" cy="186" r="31" /></g>
        <g fill="#fff"><circle cx="142" cy="173" r="11" /><circle cx="272" cy="173" r="11" /></g></g></g>
    </svg>
  </div>;
}

function DinoBottom() {
  return <div className="dino-bottom pointer-events-none select-none overflow-hidden" style={{ background: Y, borderTop: `4px solid ${K}` }} aria-hidden="true">
    <svg viewBox="0 0 390 130" className="dino-tache block mx-auto w-full max-w-[280px]" >
      <g fill="#FF9F5A"><ellipse cx="44" cy="62" rx="30" ry="17" /><ellipse cx="346" cy="62" rx="30" ry="17" /></g>
      <g fill={K}><ellipse cx="170" cy="24" rx="7" ry="10" transform="rotate(25 170 24)" /><ellipse cx="220" cy="24" rx="7" ry="10" transform="rotate(-25 220 24)" />
        <path d="M195 56C168 28 138 92 80 64C94 126 176 124 195 86C214 124 296 126 310 64C252 92 222 28 195 56Z" /></g>
    </svg>
  </div>;
}

/* Marco fijo en pantalla: cabeza y bigote se ven siempre. El juego se encoge (al 55 % jugando, al 75 % en menús) para caber
   entre los dos; si ni así cabe (menús largos), se desplaza por dentro del marco. Tras responder no se reajusta. */
export default function DinoStage({ children }) {
  const top = useRef(null), hold = useRef(null), body = useRef(null), bot = useRef(null);
  useLayoutEffect(() => {
    // Móvil: marco pequeño y el juego se encoge lo justo para no tener que deslizar (hasta el 60 %; si ni así cabe,
    // se queda al 100 % y se desplaza). Se mide contra 100svh, que no cambia cuando Safari mueve sus barras:
    // así el marco no salta al deslizar.
    if (window.matchMedia && matchMedia('(pointer: coarse), (max-width: 899px)').matches) {
      const t = top.current, h = hold.current, b = body.current, m = bot.current;
      [t, m].forEach(x => x.classList.add('dino-small'));
      h.classList.add('dino-phone');
      const probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;top:0;width:0;visibility:hidden;height:100vh;height:100svh';
      document.body.appendChild(probe);
      let z = 1, raf = 0, width = 0, runs = 0, since = 0;
      const fit = () => {
        raf = 0;
        const turned = width !== innerWidth;
        if (!turned && b.querySelector('.quiz-opt:disabled')) return; // tras responder no se reajusta
        // hay juegos que se redimensionan solos según el zoom: tope de ajustes seguidos para que no tiemble
        if (performance.now() - since > 1000) { since = performance.now(); runs = 0; }
        if (++runs > 4) return;
        width = innerWidth;
        [t, b, m].forEach(e => e.classList.add('dino-measure'));
        b.style.zoom = 1;
        const room = probe.offsetHeight - t.offsetHeight - m.offsetHeight - 6, r = room / Math.max(1, b.offsetHeight);
        // si el contenido crece tanto que ya no cabe (p. ej. al revelar la solución), no salta de golpe al 100 %
        z = r >= 1 ? 1 : r >= .6 ? Math.floor(r * 100) / 100 : turned ? 1 : z;
        b.style.zoom = z;
        void b.offsetHeight; [t, b, m].forEach(e => e.classList.remove('dino-measure'));
      };
      const ask = () => { if (!raf) raf = requestAnimationFrame(fit); };
      fit();
      const ro = window.ResizeObserver ? new ResizeObserver(ask) : null; ro && ro.observe(b);
      window.addEventListener('resize', ask);
      return () => { ro && ro.disconnect(); window.removeEventListener('resize', ask); cancelAnimationFrame(raf); probe.remove(); };
    }
    let fits = false, z = 1, raf = 0, size = '', small = false, prev = null, when = 0;
    const fit = () => {
      raf = 0;
      const t = top.current, h = hold.current, b = body.current, m = bot.current; if (!t || !h || !b || !m) return;
      const now = innerWidth + 'x' + innerHeight, answered = !!b.querySelector('.quiz-opt:disabled');
      if (!(answered && fits && now === size)) {
        // sin transiciones mientras se mide: con «reducir movimiento» el CSS pone una de 0,01 ms a todo
        // y offsetHeight devolvía el tamaño anterior, así que el ajuste no paraba nunca (temblor).
        [t, b, m].forEach(e => e.classList.add('dino-measure'));
        b.style.zoom = 1; t.classList.remove('dino-small'); m.classList.remove('dino-small');
        const room = () => innerHeight - t.offsetHeight - m.offsetHeight - 4;
        const k = () => (room() - 16) / Math.max(1, b.offsetHeight);
        // en pantallas anchas el juego también crece para llenar el hueco
        const max = Math.max(1, Math.min(1.6, innerWidth / 960));
        let r = k();
        if (r < .85) { t.classList.add('dino-small'); m.classList.add('dino-small'); r = k(); }
        const before = { fits, z, small, size };
        fits = r >= (b.querySelector("[data-playing]") ? .55 : .75); z = fits ? Math.min(max, Math.floor(r * 100) / 100) : 1; size = now;
        small = t.classList.contains('dino-small');
        // hay juegos (Solitario) que se redimensionan solos según el zoom: si el ajuste va y vuelve entre dos
        // tamaños, se queda con el pequeño en vez de temblar.
        const back = prev && performance.now() - when < 1000 && prev.size === now && prev.z === z && prev.small === small && (before.z !== z || before.small !== small);
        if (back && before.z <= z) ({ fits, z, small } = before);
        if (z !== before.z || small !== before.small) { prev = before; when = performance.now(); }
        t.classList.toggle('dino-small', small); m.classList.toggle('dino-small', small);
        h.style.minHeight = room() + 'px';
      }
      b.style.zoom = z;
      void b.offsetHeight; [t, b, m].forEach(e => e.classList.remove('dino-measure'));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(fit); };
    fit();
    const ro = window.ResizeObserver ? new ResizeObserver(ask) : null; ro && ro.observe(body.current);
    window.addEventListener('resize', ask);
    return () => { ro && ro.disconnect(); window.removeEventListener('resize', ask); cancelAnimationFrame(raf); };
  }, []);
  const band = 'dino-band sticky z-30 -mx-4 bg-[#FFF3D6] dark:bg-[#0B0D14]';
  return <>
    <div ref={top} className={`${band} top-0 pb-0.5`}><DinoTop /></div>
    <div ref={hold} className="flex flex-col justify-center py-2"><div ref={body} className="flow-root">{children}</div></div>
    <div ref={bot} className={`${band} bottom-0 pt-0.5`}><DinoBottom /></div>
  </>;
}
