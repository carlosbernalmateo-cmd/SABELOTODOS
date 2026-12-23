import React from 'react';

/* La cara propia de la trivia de fútbol: el dino amarillo del logo, vestido de futbolista.
   Dibujo plano con contorno, sin escudos, equipaciones ni marcas reales. */
const K = '#1B1F4B', Y = '#FFC928', C = '#FFF1C9', R = '#FF6B4A';

export function Balon({ x = 0, y = 0, r = 34 }) {
  return <g transform={`translate(${x} ${y}) scale(${r / 34})`} stroke={K} strokeLinejoin="round" strokeLinecap="round">
    <circle r="34" fill="#fff" strokeWidth="7" />
    <path d="M0 -12L12 -3L7 11L-7 11L-12 -3Z" fill={K} strokeWidth="4" />
    <path d="M0 -12V-32M12 -3L31 -11M7 11L19 28M-7 11L-19 28M-12 -3L-31 -11" fill="none" strokeWidth="5" />
  </g>;
}

export function DinoFutbol({ className = '' }) {
  return <svg viewBox="0 0 260 290" className={className} aria-hidden="true">
    <g stroke={K} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
      <path d="M168 232C214 244 240 224 246 190C222 204 200 200 178 190" fill={Y} />
      <path d="M226 200l16 -2M214 208l8 12" fill="none" />
      {/* piernas y botas */}
      <path d="M86 228V256H116V232M144 232V256H174V228" fill={Y} />
      <path d="M86 246H116V258H86ZM144 246H174V258H144Z" fill="#fff" />
      <path d="M118 256C118 278 60 280 62 266C64 256 80 254 92 254H118ZM142 256C142 278 200 280 198 266C196 256 180 254 168 254H142Z" fill={K} />
      {/* pantalón y camiseta */}
      <path d="M82 208H178L182 238H140L130 226L120 238H78Z" fill="#fff" />
      <path d="M90 142C70 150 56 170 52 192L76 202L84 188V214H176V188L184 202L208 192C204 170 190 150 170 142Z" fill={R} />
      <path d="M106 142Q130 166 154 142" fill={C} />
      <path d="M54 192L76 202M206 192L184 202" fill="none" />
      <circle cx="56" cy="207" r="13" fill={Y} /><circle cx="204" cy="207" r="13" fill={Y} />
      {/* cabeza */}
      <path d="M72 44C56 34 52 18 58 6C76 12 90 24 96 36ZM188 44C204 34 208 18 202 6C184 12 170 24 164 36Z" fill={C} />
      <path d="M130 24C76 24 46 58 46 98C46 136 80 156 130 156C180 156 214 136 214 98C214 58 184 24 130 24Z" fill={Y} />
      <path d="M52 62C90 46 170 46 208 62L212 78C170 62 90 62 48 78Z" fill="#fff" />
      <path d="M50 70C90 54 170 54 210 70" fill="none" stroke={R} strokeWidth="6" />
      <g fill="#fff"><circle cx="100" cy="102" r="26" /><circle cx="160" cy="102" r="26" /></g>
      <path d="M126 98Q130 92 134 98M74 100L52 94M186 100L208 94" fill="none" />
    </g>
    <g fill={K}><circle cx="103" cy="104" r="13" /><circle cx="157" cy="104" r="13" />
      <path d="M130 134C118 120 102 146 76 132C82 158 118 158 130 140C142 158 178 158 184 132C158 146 142 120 130 134Z" /></g>
    <g fill="#fff"><circle cx="108" cy="99" r="4.5" /><circle cx="162" cy="99" r="4.5" /></g>
    <g fill="#FF9F5A"><ellipse cx="66" cy="124" rx="10" ry="6" /><ellipse cx="194" cy="124" rx="10" ry="6" /></g>
    <Balon x={216} y={252} r={34} />
  </svg>;
}
