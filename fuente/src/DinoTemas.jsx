import React from 'react';
import { DinoIcon, SLOTS, emoOf } from './DinoIcon.jsx';

/* Elegir tema con dibujos: una tarjeta de color por tema, con el dino caracterizado y el nombre debajo. */
const K = '#1B1F4B';
const l = { stroke: K, strokeWidth: 10, strokeLinejoin: 'round', strokeLinecap: 'round' };
const slot = (i, name) => Math.max(0, SLOTS[i][1].findIndex(x => x[0] === name));
const dino = (head = 'Nada', eyes = 'Nada') => emoOf([0, slot(1, head), slot(2, eyes), 0]);

// objetos que el dino lleva abajo a la derecha
const P = {
  claqueta: <g {...l}><rect x="232" y="290" width="164" height="104" rx="12" fill="#fff" /><path d="M232 290L224 254L382 224L390 260Z" fill="#111" /><path d="M262 247L292 276M308 238L338 267M352 230L380 258" fill="none" stroke="#fff" /><path d="M254 326H374M254 358H338" fill="none" /></g>,
  dado: <g {...l}><rect x="262" y="268" width="128" height="128" rx="24" fill="#fff" transform="rotate(10 326 332)" /><g fill={K} stroke="none">{[[296, 300], [358, 312], [327, 332], [294, 352], [356, 364]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="11" />)}</g></g>,
  mapa: <g {...l}><path d="M198 262L262 240L330 262L396 240V368L330 392L262 368L198 392Z" fill="#FFF1C9" /><path d="M262 240V368M330 262V392" fill="none" strokeWidth="6" /><path d="M218 340Q250 280 290 318T360 300" fill="none" stroke="#E11D48" strokeDasharray="2 20" /><path d="M350 286l22 22M372 286l-22 22" stroke="#E11D48" /><path d="M214 290Q232 272 250 292Q234 312 214 290Z" fill="#7BD96F" strokeWidth="6" /></g>,
  columna: <g {...l} fill="#fff"><path d="M270 266H394V292H270ZM286 292H378V370H286ZM262 370H402V398H262Z" /><path d="M310 298V364M332 298V364M354 298V364" fill="none" strokeWidth="6" /></g>,
  matraz: <g {...l}><path d="M306 236H362M316 236V286L268 378Q260 398 282 398H386Q408 398 400 378L352 286V236" fill="#E6F7FF" /><path d="M290 338H378L400 378Q408 398 386 398H282Q260 398 268 378Z" fill="#7BD96F" /><g fill="#fff" strokeWidth="6"><circle cx="318" cy="366" r="10" /><circle cx="350" cy="350" r="7" /></g></g>,
  paleta: <g {...l}><path d="M308 244C240 244 196 290 208 340C220 392 284 404 306 384C326 366 298 346 326 336C356 326 398 350 404 306C408 268 362 244 308 244Z" fill="#E8B26A" /><g strokeWidth="5"><circle cx="248" cy="318" r="17" fill="#E11D48" /><circle cx="284" cy="278" r="17" fill="#2563EB" /><circle cx="338" cy="274" r="17" fill="#FFE66D" /><circle cx="262" cy="362" r="15" fill="#22C55E" /></g></g>,
  duda: <g {...l}><circle cx="326" cy="320" r="78" fill="#fff" /><path d="M300 296Q302 270 328 270Q356 270 354 296Q352 312 328 322V340" fill="none" strokeWidth="18" /><circle cx="328" cy="370" r="10" fill={K} /></g>,
  balon: <g {...l}><circle cx="322" cy="322" r="76" fill="#fff" /><path d="M322 292L352 314L340 348H304L292 314Z" fill={K} /><path d="M322 292V248M352 314L394 300M340 348L366 384M304 348L278 384M292 314L250 300" fill="none" strokeWidth="7" /></g>,
  chincheta: <g {...l}><path d="M322 398C276 346 254 318 254 290C254 252 284 224 322 224C360 224 390 252 390 290C390 318 368 346 322 398Z" fill="#E11D48" /><circle cx="322" cy="288" r="26" fill="#fff" /></g>,
  huella: <g {...l} fill="#8A5A2C"><path d="M322 318C286 318 264 356 278 380C290 400 308 386 322 386C336 386 354 400 366 380C380 356 358 318 322 318Z" /><ellipse cx="256" cy="312" rx="20" ry="26" /><ellipse cx="298" cy="270" rx="20" ry="28" /><ellipse cx="348" cy="270" rx="20" ry="28" /><ellipse cx="390" cy="312" rx="20" ry="26" /></g>,
  planeta: <g {...l}><circle cx="322" cy="322" r="60" fill="#FF9F45" /><ellipse cx="322" cy="326" rx="102" ry="24" fill="none" stroke="#6D4BEA" strokeWidth="16" transform="rotate(-18 322 326)" /></g>,
  libro: <g {...l} fill="#fff"><path d="M200 280Q258 256 310 290Q362 256 402 280V386Q362 364 310 396Q258 364 200 386Z" /><path d="M310 290V396" fill="none" /><path d="M224 312L284 322M224 342L284 352M336 322L380 312M336 352L380 342" fill="none" strokeWidth="7" /></g>,
  globo: <g {...l}><circle cx="322" cy="320" r="80" fill="#6FCBF5" /><g fill="#7BD96F" strokeWidth="6"><path d="M272 270Q316 250 330 284Q304 296 310 322Q276 336 254 302Z" /><path d="M344 322Q388 314 392 344Q372 386 346 376Q352 350 344 322Z" /></g></g>,
  torre: <g {...l} fill="#C9CFDD"><path d="M268 398V262H288V284H312V262H336V284H360V262H380V398Z" /><path d="M306 398V356Q324 330 342 356V398Z" fill="#8A5A2C" /></g>,
  pagoda: <g {...l} fill="#E11D48"><path d="M322 224L386 268H258ZM248 318L278 284H366L396 318ZM236 368L268 334H376L408 368Z" /><path d="M292 268V284M352 268V284M292 318V334M352 318V334M284 368V398M360 368V398" fill="none" /></g>,
  palmera: <g {...l}><path d="M318 398Q308 330 326 282" fill="none" stroke="#8A5A2C" strokeWidth="24" /><g fill="#22C55E"><path d="M326 282Q268 244 234 296Q284 278 326 282ZM326 282Q380 236 410 292Q372 272 326 282ZM326 282Q288 214 238 236Q296 244 326 282ZM326 282Q362 212 406 232Q354 244 326 282Z" /></g></g>,
  cactus: <g {...l} fill="#22C55E"><path d="M302 398V248Q302 226 324 226Q346 226 346 248V316H362V282Q362 266 378 266Q394 266 394 282V326Q394 348 372 348H346V398Z" /><path d="M302 356H274Q252 356 252 334V304Q252 288 268 288Q284 288 284 304V326H302Z" /></g>,
  ola: <g {...l}><path d="M222 398Q214 300 292 262Q372 232 396 298Q350 278 332 312Q324 346 362 352Q392 358 408 338V398Z" fill="#2563EB" /><path d="M250 372Q286 348 316 372T388 376" fill="none" stroke="#fff" strokeWidth="9" /></g>,
};

// nombre del tema → color de la tarjeta, dino y objeto
const T = {
  'Arte, Literatura y Cine': ['#C98A4B', dino('Boina de pintor'), 'claqueta'],
  'Ciencias y Naturaleza': ['#5FD36A', dino('Nada', 'Gafas redondas'), 'matraz'],
  'Deportes y Pasatiempos': ['#FF9F45', dino('Deportista'), 'balon'],
  'Mixto': ['#FFB4C9', dino('De fiesta'), 'dado'],
  'Geografía': ['#9BE38A', dino('Vaquero'), 'mapa'],
  'Historia': ['#FF8F6B', dino('Corona'), 'columna'],
  'Ciencia': ['#8FD3FF', dino('Nada', 'Gafas redondas'), 'matraz'],
  'Arte y cultura': ['#FFD23F', dino('Flor'), 'paleta'],
  'Curiosidades': ['#C3A6FF', dino('Detective', 'Monóculo'), 'duda'],
  'Fútbol': ['#5FD08A', dino('Deportista'), 'balon'],
  'Países': ['#9BE38A', dino('Vaquero'), 'mapa'],
  'Capitales': ['#FF8F6B', dino('Corona'), 'chincheta'],
  'Animales': ['#FFD23F', dino('Vaquero'), 'huella'],
  'Espacio': ['#C3A6FF', dino('Astronauta'), 'planeta'],
  'Deportes': ['#8FD3FF', dino('Deportista'), 'balon'],
  'Palabras': ['#C3A6FF', dino('Mago'), 'libro'],
  'Mundo': ['#8FD3FF', dino('Astronauta'), 'globo'],
  'Europa': ['#C3A6FF', dino('Corona'), 'torre'],
  'Asia': ['#FFB4C9', dino(), 'pagoda'],
  'África': ['#FFD23F', dino('Vaquero'), 'palmera'],
  'América': ['#FF8F6B', dino('Vaquero'), 'cactus'],
  'Oceanía': ['#5FE0D0', dino('Nada', 'Gafas de sol'), 'ola'],
};

/* opts: [valor, nombre]; el nombre decide el dibujo */
export function DinoTemas({ label = 'Tema', opts, val, on }) {
  return <div><div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60 mb-2">{label}</div>
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5" role="group" aria-label={label}>{opts.map(o => {
      const [v, name] = Array.isArray(o) ? o : [o, o]; const [bg, emo, prop] = T[name] || T.Mixto; const sel = val === v;
      return <button type="button" key={String(v)} disabled={!on} aria-pressed={sel} onClick={() => on?.(v)} style={{ background: bg, color: '#111' }}
        className={`tema-card relative flex flex-col items-center p-1.5 pb-2 rounded-2xl transition active:scale-95 ${sel ? 'tema-on' : ''} ${!on ? 'opacity-60' : ''}`}>
        <span className="relative block w-full max-w-[96px] aspect-square">
          <DinoIcon id={emo} />
          <svg viewBox="-35 -60 460 460" className="absolute inset-0 w-full h-full" aria-hidden="true">{P[prop]}</svg>
        </span>
        <span className="mt-1 text-[13px] font-extrabold leading-tight text-center min-h-[2lh] grid place-items-center">{name}</span>
        {sel && <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 h-6 w-6 grid place-items-center rounded-full bg-[#111] text-white text-sm font-black">✓</span>}
      </button>;
    })}</div></div>;
}

/* El dino disfrazado de un tema, solo (para la ruleta del modo competitivo) */
export function DinoTema({ name, className = '' }) {
  const [, emo, prop] = T[name] || T.Mixto;
  return <span aria-hidden="true" className={`relative block aspect-square ${className}`}><DinoIcon id={emo} /><svg viewBox="-35 -60 460 460" className="absolute inset-0 w-full h-full">{P[prop]}</svg></span>;
}
