import React from 'react';

/* Iconos para jugar online: el dino amarillo del logo en distintas facetas. Mismo dibujo plano que el marco.
   El id viaja en «emo», que las reglas de Firebase limitan a 8 caracteres. */
const K = '#1B1F4B', Y = '#FFC928';
export const DINOS = [
  ['d:base', 'Clásico'], ['d:sol', 'Con gafas de sol'], ['d:astro', 'Astronauta'], ['d:detec', 'Detective'], ['d:pirata', 'Pirata'], ['d:chef', 'Cocinero'],
  ['d:rey', 'Rey'], ['d:mago', 'Mago'], ['d:gorra', 'Deportista'], ['d:fiesta', 'De fiesta'], ['d:ninja', 'Ninja'], ['d:navi', 'Navideño'],
];
export const DINO_IDS = DINOS.map(d => d[0]);

const line = { stroke: K, strokeWidth: 10, strokeLinejoin: 'round', strokeLinecap: 'round' };
const EXTRA = {
  'd:sol': <g {...line}><path d="M62 158H186Q188 236 124 236Q62 232 62 158ZM204 158H328Q328 232 266 236Q202 236 204 158Z" fill={K} /><path d="M186 168Q195 158 204 168" fill="none" /><path d="M90 180L112 172M232 180L254 172" stroke="#fff" /></g>,
  'd:astro': <g fill="none" {...line}><circle cx="195" cy="176" r="214" stroke="#BFE6FF" strokeWidth="18" /><circle cx="195" cy="176" r="224" strokeWidth="8" /><path d="M322 -10L352 -40" /><circle cx="356" cy="-44" r="14" fill="#F43F5E" /><path d="M96 372Q195 410 294 372" stroke="#E5E7EB" strokeWidth="34" /></g>,
  'd:detec': <g {...line}><path d="M62 112Q70 2 195 2Q320 2 328 112Z" fill="#A9713B" /><path d="M40 112Q195 70 350 112Q195 138 40 112Z" fill="#8A5A2C" /><path d="M195 4V92M128 20Q150 50 150 96M262 20Q240 50 240 96" fill="none" strokeWidth="6" /><circle cx="318" cy="296" r="38" fill="#BFE6FF" fillOpacity=".75" /><path d="M346 324L378 356" strokeWidth="22" /></g>,
  'd:pirata': <g {...line}><path d="M36 108Q80 96 92 40Q195 -28 298 40Q310 96 354 108Q195 76 36 108Z" fill={K} /><circle cx="195" cy="44" r="20" fill="#fff" stroke="none" /><path d="M170 66L220 86M220 66L170 86" stroke="#fff" /><path d="M40 122L350 214" fill="none" /><circle cx="266" cy="182" r="52" fill={K} /></g>,
  'd:chef': <g {...line} fill="#fff"><path d="M118 104V52Q70 52 80 8Q92 -30 138 -14Q154 -46 195 -46Q236 -46 252 -14Q298 -30 310 8Q320 52 272 52V104Z" /><path d="M118 72H272" fill="none" /></g>,
  'd:rey': <g {...line} fill="#FFE66D"><path d="M110 100L96 -6L150 40L195 -32L240 40L294 -6L280 100Z" /><g fill="#F43F5E" strokeWidth="6"><circle cx="195" cy="66" r="14" /><circle cx="140" cy="74" r="9" /><circle cx="250" cy="74" r="9" /></g></g>,
  'd:mago': <g {...line}><path d="M96 96L214 -52Q222 -20 262 -26Q240 -8 296 96Z" fill="#6D4BEA" /><path d="M50 100Q195 62 340 100Q195 130 50 100Z" fill="#5636C9" /><g fill="#FFE66D" stroke="none"><path d="M180 30l8 17 19 3-14 13 4 19-17-10-17 10 4-19-14-13 19-3Z" /><circle cx="232" cy="68" r="9" /></g></g>,
  'd:gorra': <g {...line}><path d="M78 108Q80 8 195 8Q310 8 312 108Z" fill="#F43F5E" /><path d="M230 100Q330 82 386 118Q310 136 240 116Z" fill="#BE123C" /><circle cx="195" cy="8" r="12" fill="#fff" /><path d="M195 20Q170 50 168 102" fill="none" strokeWidth="6" /></g>,
  'd:fiesta': <g {...line}><path d="M120 96L195 -40L270 96Q195 74 120 96Z" fill="#22C1C3" /><path d="M162 22L232 26M140 62L252 64" stroke="#FF5CA8" strokeWidth="16" /><circle cx="195" cy="-40" r="17" fill="#FF5CA8" /><g stroke="none"><circle cx="44" cy="44" r="13" fill="#FF5CA8" /><circle cx="348" cy="58" r="11" fill="#22C1C3" /><circle cx="330" cy="6" r="9" fill="#6D4BEA" /></g></g>,
  'd:ninja': <g {...line} fill="#E11D48"><path d="M44 96Q195 56 346 96L356 134Q195 94 34 134Z" /><path d="M346 104L388 82L372 122L392 152L350 132Z" /><circle cx="195" cy="96" r="17" fill="#E5E7EB" /></g>,
  'd:navi': <g {...line}><path d="M86 98Q112 -30 236 -30Q330 -22 352 92Q312 40 290 54L306 98Z" fill="#E11D48" /><rect x="66" y="82" width="260" height="38" rx="19" fill="#fff" /><circle cx="354" cy="102" r="26" fill="#fff" /></g>,
};

export function DinoIcon({ id, className = '' }) {
  return <svg viewBox="-35 -60 460 460" className={className || 'w-full h-full'} aria-hidden="true">
    <g fill="#FFF1C9" {...line} strokeWidth="11">
      <path d="M92 92C66 74 60 40 72 10C102 24 128 46 138 70Z" /><path d="M298 92C324 74 330 40 318 10C288 24 262 46 252 70Z" />
      <path d="M50 150C28 146 10 130 6 108C30 106 52 112 68 124Z" /><path d="M340 150C362 146 380 130 384 108C360 106 338 112 322 124Z" /></g>
    <path d="M14 250C14 130 80 56 195 56C310 56 376 130 376 250C376 330 300 366 195 366C90 366 14 330 14 250Z" fill={Y} stroke={K} strokeWidth="11" />
    <g fill="#fff" stroke={K} strokeWidth="14"><circle cx="124" cy="182" r="60" /><circle cx="266" cy="182" r="60" /></g>
    <path d="M184 174Q195 162 206 174M64 178L22 170M326 178L368 170" fill="none" stroke={K} strokeWidth="13" strokeLinecap="round" />
    <g fill={K}><circle cx="130" cy="186" r="31" /><circle cx="260" cy="186" r="31" /></g>
    <g fill="#fff"><circle cx="142" cy="173" r="11" /><circle cx="272" cy="173" r="11" /></g>
    <path d="M195 280C168 252 138 316 80 288C94 350 176 348 195 310C214 348 296 350 310 288C252 316 222 252 195 280Z" fill={K} />
    {EXTRA[id]}
  </svg>;
}
