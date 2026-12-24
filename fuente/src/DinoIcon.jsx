import React from 'react';

/* El dino amarillo del logo, con vestuario: color, cabeza, ojos y un complemento.
   El atuendo viaja en «emo» como «d~» + 4 letras (las reglas de Firebase limitan «emo» a 8 caracteres).
   Las prendas se guardan por su posición en la lista: añadir siempre al final, no reordenar. */
const K = '#1B1F4B';
export const SLOTS = [
  ['Color', [['Amarillo', '#FFC928'], ['Verde', '#7BD96F'], ['Azul', '#6FCBF5'], ['Rosa', '#FF9CC8'], ['Morado', '#B9A0FF'], ['Naranja', '#FF9F45'], ['Rojo', '#FF7272'], ['Turquesa', '#45D9C1'], ['Gris', '#C9CFDD']]],
  ['Cabeza', [['Nada'], ['Astronauta'], ['Detective'], ['Pirata'], ['Cocinero'], ['Corona'], ['Mago'], ['Deportista'], ['De fiesta'], ['Ninja'], ['Navideño'], ['Vaquero'], ['Auriculares'], ['Flor'], ['Casco romano'], ['Morrión'], ['Laurel'], ['Casco vikingo'], ['Antenas'], ['Boina de pintor']]],
  ['Ojos', [['Nada'], ['Gafas de sol'], ['Parche'], ['Gafas redondas'], ['Gafas de corazón'], ['Monóculo']]],
  ['Complemento', [['Nada'], ['Lupa'], ['Pajarita'], ['Bufanda'], ['Medalla'], ['Globo'], ['Corbata'], ['Capa']]],
];
// los 12 iconos de la primera versión, para quien ya tenía uno guardado
const OLD = { 'd:base': [0, 0, 0, 0], 'd:sol': [0, 0, 1, 0], 'd:astro': [0, 1, 0, 0], 'd:detec': [0, 2, 0, 1], 'd:pirata': [0, 3, 2, 0], 'd:chef': [0, 4, 0, 0],
  'd:rey': [0, 5, 0, 0], 'd:mago': [0, 6, 0, 0], 'd:gorra': [0, 7, 0, 0], 'd:fiesta': [0, 8, 0, 0], 'd:ninja': [0, 9, 0, 0], 'd:navi': [0, 10, 0, 0] };
export const DEFAULT_DINO = 'd~0000';
export function outfitOf(emo) {
  if (typeof emo !== 'string') return null;
  if (Object.hasOwn(OLD, emo)) return [...OLD[emo]];
  if (!/^d~[0-9a-z]{4}$/.test(emo)) return null;
  return SLOTS.map(([, items], i) => { const n = parseInt(emo[2 + i], 36); return n < items.length ? n : 0; });
}
export const isDino = emo => outfitOf(emo) !== null;
export const emoOf = o => 'd~' + o.map(n => n.toString(36)).join('');

const line = { stroke: K, strokeWidth: 10, strokeLinejoin: 'round', strokeLinecap: 'round' };
const HEAD = [
  null,
  <g fill="none" {...line}><circle cx="195" cy="176" r="214" stroke="#BFE6FF" strokeWidth="18" /><circle cx="195" cy="176" r="224" strokeWidth="8" /><path d="M322 -10L352 -40" /><circle cx="356" cy="-44" r="14" fill="#F43F5E" /><path d="M96 372Q195 410 294 372" stroke="#E5E7EB" strokeWidth="34" /></g>,
  <g {...line}><path d="M62 112Q70 2 195 2Q320 2 328 112Z" fill="#A9713B" /><path d="M40 112Q195 70 350 112Q195 138 40 112Z" fill="#8A5A2C" /><path d="M195 4V92M128 20Q150 50 150 96M262 20Q240 50 240 96" fill="none" strokeWidth="6" /></g>,
  <g {...line}><path d="M36 108Q80 96 92 40Q195 -28 298 40Q310 96 354 108Q195 76 36 108Z" fill={K} /><circle cx="195" cy="44" r="20" fill="#fff" stroke="none" /><path d="M170 66L220 86M220 66L170 86" stroke="#fff" /></g>,
  <g {...line} fill="#fff"><path d="M118 104V52Q70 52 80 8Q92 -30 138 -14Q154 -46 195 -46Q236 -46 252 -14Q298 -30 310 8Q320 52 272 52V104Z" /><path d="M118 72H272" fill="none" /></g>,
  <g {...line} fill="#FFE66D"><path d="M110 100L96 -6L150 40L195 -32L240 40L294 -6L280 100Z" /><g fill="#F43F5E" strokeWidth="6"><circle cx="195" cy="66" r="14" /><circle cx="140" cy="74" r="9" /><circle cx="250" cy="74" r="9" /></g></g>,
  <g {...line}><path d="M96 96L214 -52Q222 -20 262 -26Q240 -8 296 96Z" fill="#6D4BEA" /><path d="M50 100Q195 62 340 100Q195 130 50 100Z" fill="#5636C9" /><g fill="#FFE66D" stroke="none"><path d="M180 30l8 17 19 3-14 13 4 19-17-10-17 10 4-19-14-13 19-3Z" /><circle cx="232" cy="68" r="9" /></g></g>,
  <g {...line}><path d="M78 108Q80 8 195 8Q310 8 312 108Z" fill="#F43F5E" /><path d="M230 100Q330 82 386 118Q310 136 240 116Z" fill="#BE123C" /><circle cx="195" cy="8" r="12" fill="#fff" /><path d="M195 20Q170 50 168 102" fill="none" strokeWidth="6" /></g>,
  <g {...line}><path d="M120 96L195 -40L270 96Q195 74 120 96Z" fill="#22C1C3" /><path d="M162 22L232 26M140 62L252 64" stroke="#FF5CA8" strokeWidth="16" /><circle cx="195" cy="-40" r="17" fill="#FF5CA8" /><g stroke="none"><circle cx="44" cy="44" r="13" fill="#FF5CA8" /><circle cx="348" cy="58" r="11" fill="#22C1C3" /><circle cx="330" cy="6" r="9" fill="#6D4BEA" /></g></g>,
  <g {...line} fill="#E11D48"><path d="M44 96Q195 56 346 96L356 134Q195 94 34 134Z" /><path d="M346 104L388 82L372 122L392 152L350 132Z" /><circle cx="195" cy="96" r="17" fill="#E5E7EB" /></g>,
  <g {...line}><path d="M86 98Q112 -30 236 -30Q330 -22 352 92Q312 40 290 54L306 98Z" fill="#E11D48" /><rect x="66" y="82" width="260" height="38" rx="19" fill="#fff" /><circle cx="354" cy="102" r="26" fill="#fff" /></g>,
  <g {...line}><path d="M110 96Q108 -20 150 -6Q195 14 240 -6Q282 -20 280 96Z" fill="#B7793E" /><path d="M22 82Q60 140 195 112Q330 140 368 82Q372 128 300 134Q195 122 90 134Q18 128 22 82Z" fill="#8A5A2C" /><path d="M112 72Q195 94 278 72" fill="none" stroke="#FFE66D" /></g>,
  <g {...line}><path d="M34 210Q20 14 195 14Q370 14 356 210" fill="none" strokeWidth="22" /><g fill="#F43F5E"><rect x="2" y="172" width="54" height="96" rx="24" /><rect x="334" y="172" width="54" height="96" rx="24" /></g></g>,
  <g {...line} strokeWidth="7"><g fill="#FF5CA8"><circle cx="278" cy="34" r="27" /><circle cx="319" cy="64" r="27" /><circle cx="303" cy="112" r="27" /><circle cx="253" cy="112" r="27" /><circle cx="237" cy="64" r="27" /></g><circle cx="278" cy="78" r="23" fill="#FFE66D" /></g>,
  <g {...line}><path d="M108 46Q120 -52 195 -52Q270 -52 282 46Q195 14 108 46Z" fill="#E11D48" /><path d="M66 120Q70 14 195 14Q320 14 324 120Q195 92 66 120Z" fill="#E0A93B" /><path d="M66 116L14 190L46 208L84 124ZM324 116L376 190L344 208L306 124Z" fill="#E0A93B" /><path d="M134 -26L140 16M195 -46V14M256 -26L250 16" fill="none" strokeWidth="6" /></g>,
  <g {...line} fill="#C9CFDD"><path d="M88 96Q96 0 195 -8Q294 0 302 96Z" /><path d="M150 4Q195 -68 240 4Z" /><path d="M18 74Q70 140 195 108Q320 140 372 74Q382 138 300 132Q195 112 90 132Q8 138 18 74Z" /><path d="M195 -8V104" fill="none" strokeWidth="6" /></g>,
  <g {...line} fill="#3FA34D" strokeWidth="7">{[[70, 120, -70], [84, 84, -48], [112, 56, -30], [146, 38, -14], [320, 120, 70], [306, 84, 48], [278, 56, 30], [244, 38, 14]].map(([x, y, g]) => <ellipse key={x} cx={x} cy={y} rx="17" ry="32" transform={`rotate(${g} ${x} ${y})`} />)}</g>,
  <g {...line}><path d="M82 76Q14 66 24 -26Q62 24 110 34ZM308 76Q376 66 366 -26Q328 24 280 34Z" fill="#FFF1C9" /><path d="M76 112Q80 8 195 8Q310 8 314 112Z" fill="#9AA3B8" /><rect x="68" y="86" width="254" height="36" rx="16" fill="#8A5A2C" /><path d="M195 10V86" fill="none" strokeWidth="6" /></g>,
  <g {...line}><path d="M140 82Q96 40 84 -20M250 82Q294 40 306 -20" fill="none" strokeWidth="12" /><circle cx="84" cy="-26" r="24" fill="#FF5CA8" /><circle cx="306" cy="-26" r="24" fill="#22C1C3" /><path d="M96 100Q195 56 294 100" fill="none" stroke="#6D4BEA" strokeWidth="24" /></g>,
  <g {...line} fill="#1E3A8A"><path d="M50 104Q30 12 182 8Q362 4 352 74Q346 112 296 100Q180 70 82 116Q56 126 50 104Z" /><path d="M188 8Q190 -28 218 -30" fill="none" strokeWidth="14" /></g>,
];
const EYES = [
  null,
  <g {...line}><path d="M62 158H186Q188 236 124 236Q62 232 62 158ZM204 158H328Q328 232 266 236Q202 236 204 158Z" fill={K} /><path d="M186 168Q195 158 204 168" fill="none" /><path d="M90 180L112 172M232 180L254 172" stroke="#fff" /></g>,
  <g {...line}><path d="M40 122L350 214" fill="none" /><circle cx="266" cy="182" r="52" fill={K} /></g>,
  <g {...line} fill="none"><circle cx="124" cy="182" r="66" strokeWidth="18" stroke="#E11D48" /><circle cx="266" cy="182" r="66" strokeWidth="18" stroke="#E11D48" /><path d="M184 164Q195 154 206 164" stroke="#E11D48" strokeWidth="14" /></g>,
  <g {...line} fill="none" stroke="#FF2E88" strokeWidth="16"><path d="M124 228Q52 184 70 142Q98 112 124 148Q150 112 178 142Q196 184 124 228Z" /><path d="M266 228Q194 184 212 142Q240 112 266 148Q292 112 320 142Q338 184 266 228Z" /><path d="M184 164Q195 156 206 164" /></g>,
  <g {...line} fill="none"><circle cx="266" cy="182" r="66" stroke="#B8860B" strokeWidth="16" /><path d="M320 222Q350 290 318 356" stroke="#B8860B" strokeWidth="7" /></g>,
];
const ITEM = [
  null,
  <g {...line}><circle cx="318" cy="296" r="38" fill="#BFE6FF" fillOpacity=".75" /><path d="M346 324L378 356" strokeWidth="22" /></g>,
  <g {...line} fill="#E11D48"><path d="M188 366L120 334V398ZM202 366L270 334V398Z" /><rect x="176" y="348" width="38" height="36" rx="10" /></g>,
  <g {...line} fill="#22C1C3"><path d="M262 344L300 396L262 398L238 356Z" /><path d="M54 312Q195 392 336 312L348 350Q195 430 42 350Z" /><path d="M120 348L112 384M195 362V398M270 348L278 384" fill="none" stroke="#fff" /></g>,
  <g {...line}><path d="M150 330L195 372L240 330" fill="none" stroke="#2563EB" strokeWidth="22" /><circle cx="195" cy="372" r="30" fill="#FFD54A" /><path d="M195 357l5 10 11 1-8 8 2 11-10-6-10 6 2-11-8-8 11-1Z" fill="#fff" stroke="none" /></g>,
  <g {...line} strokeWidth="6"><path d="M352 130Q332 220 372 318" fill="none" /><ellipse cx="362" cy="62" rx="46" ry="62" fill="#8B5CF6" /><path d="M362 124l-12 14h24Z" fill="#8B5CF6" /><path d="M340 40Q346 22 362 18" fill="none" stroke="#fff" strokeWidth="9" /></g>,
  <g {...line} fill="#2563EB"><path d="M172 334H218L210 356L228 396L195 420L162 396L180 356Z" /></g>,
  // capa: el vuelo se dibuja detrás del cuerpo (CAPA); aquí solo el broche
  <g {...line}><path d="M92 340Q195 384 298 340" fill="none" stroke="#B91C1C" strokeWidth="20" /><circle cx="195" cy="366" r="22" fill="#FFD54A" /></g>,
];
const CAPA = <path d="M40 200Q6 300 -28 384Q30 362 62 396Q110 362 150 398Q195 366 240 398Q280 362 328 396Q360 362 418 384Q384 300 350 200Z" fill="#E11D48" {...line} />;

export function DinoIcon({ id, className = '', mood }) {
  const [skin, hd, ey, it] = outfitOf(id) || [0, 0, 0, 0];
  return <svg viewBox="-35 -60 460 460" className={className || 'w-full h-full'} aria-hidden="true">
    {SLOTS[3][1][it][0] === 'Capa' && CAPA}
    <g fill="#FFF1C9" {...line} strokeWidth="11">
      <path d="M92 92C66 74 60 40 72 10C102 24 128 46 138 70Z" /><path d="M298 92C324 74 330 40 318 10C288 24 262 46 252 70Z" />
      <path d="M50 150C28 146 10 130 6 108C30 106 52 112 68 124Z" /><path d="M340 150C362 146 380 130 384 108C360 106 338 112 322 124Z" /></g>
    <path d="M14 250C14 130 80 56 195 56C310 56 376 130 376 250C376 330 300 366 195 366C90 366 14 330 14 250Z" fill={SLOTS[0][1][skin][1]} stroke={K} strokeWidth="11" />
    <g fill="#fff" stroke={K} strokeWidth="14"><circle cx="124" cy="182" r="60" /><circle cx="266" cy="182" r="60" /></g>
    <path d="M184 174Q195 162 206 174M64 178L22 170M326 178L368 170" fill="none" stroke={K} strokeWidth="13" strokeLinecap="round" />
    {mood === 'happy' ? <path d="M92 198Q124 146 156 198M234 198Q266 146 298 198" fill="none" stroke={K} strokeWidth="18" strokeLinecap="round" />
      : <><g fill={K}><circle cx="130" cy={mood === 'sad' ? 202 : 186} r="31" /><circle cx="260" cy={mood === 'sad' ? 202 : 186} r="31" /></g>
        <g fill="#fff"><circle cx="142" cy={mood === 'sad' ? 189 : 173} r="11" /><circle cx="272" cy={mood === 'sad' ? 189 : 173} r="11" /></g></>}
    <path d="M195 280C168 252 138 316 80 288C94 350 176 348 195 310C214 348 296 350 310 288C252 316 222 252 195 280Z" fill={K} />
    {EYES[ey]}{HEAD[hd]}{ITEM[it]}
    {mood === 'sad' && <g {...line}><path d="M70 122L164 92M320 122L226 92" fill="none" strokeWidth="14" /><path d="M86 232Q52 288 86 296Q120 288 86 232Z" fill="#6FCBF5" strokeWidth="8" /></g>}
  </svg>;
}
