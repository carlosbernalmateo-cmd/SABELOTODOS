import React, { useState } from 'react';
import { Swords, Copy } from 'lucide-react';
import { ShareButton } from './share.jsx';
import { SITE, useUI } from './ui.jsx';
import { encodeLD, compara } from './duelo.js';

const INK = 'border-[3px] border-[#111] text-[#111] shadow-[4px_4px_0_#111]';
const BTN = `w-full min-h-12 px-4 py-2 rounded-2xl font-bold ${INK} flex items-center justify-center gap-2`;
const marca = (p, q) => `${p.h} de ${q} en ${p.s} s`;
const urlDe = d => (location.protocol.startsWith('http') ? location.origin + location.pathname : SITE) + encodeLD(d);
const titular = (yo, otro) => compara(yo, otro) > 0 ? `¡Has ganado a ${otro.n}!` : compara(yo, otro) < 0 ? `Gana ${otro.n}` : `Empate con ${otro.n}`;

/* Aviso encima de la lección cuando llegas por un enlace de reto */
export function AvisoReto({ d }) {
  return <div className={`rounded-2xl bg-[#FF9ECB] p-4 ${INK}`} role="status">
    <p className="font-extrabold flex items-center gap-2"><Swords className="w-5 h-5" />{d.a.n} te reta: {marca(d.a, d.q)}</p>
    <p className="text-sm font-semibold">Lee la lección y haz el test. Cuenta tu primer intento; si empatáis en aciertos, gana quien tarde menos.</p>
  </div>;
}

/* Botones de compartir + enlace para copiar (en el ordenador no siempre hay «compartir») */
function Enviar({ d, texto, card, emo, children }) {
  const toast = useUI()?.toast, url = urlDe(d);
  const copiar = () => (navigator.clipboard?.writeText(url) || Promise.reject()).then(() => toast?.('Enlace copiado.', 'ok'), () => window.prompt('Copia este enlace:', url));
  return <div className="space-y-2">
    <ShareButton card={{ game: 'Duelo de lección', ...card }} text={texto} emo={emo} url={url} className={`${BTN} bg-[#FF9ECB]`}>{children}</ShareButton>
    <button type="button" onClick={copiar} className={`${BTN} bg-white`}><Copy className="w-4 h-4" />Copiar el enlace</button>
  </div>;
}

/* Tarjeta de duelo: tras el test (retar o responder) y al abrir una respuesta.
   d = reto recibido (o null) · mio = mi marca {h,s} · soyA = soy quien lanzó el reto */
export function TarjetaDuelo({ d, mio, soyA, id, clave, q, titulo, st, set }) {
  const [nm, setNm] = useState(st.me?.nm || '');
  const nombre = nm.trim().slice(0, 16);
  const guardar = v => { setNm(v); set(s => ({ ...s, me: { ...(s.me || {}), nm: v.slice(0, 16) } })); };
  const campo = <label className="block text-left text-sm font-bold">Tu nombre<input value={nm} maxLength={16} onChange={e => guardar(e.target.value)} placeholder="Para que sepa quién eres" className="mt-1 w-full h-11 px-3 rounded-xl bg-white text-[#111] border-2 border-[#111] text-base" /></label>;
  const caja = (t, sub, kids) => <div className={`rounded-3xl bg-white p-4 space-y-3 ${INK}`}><h2 className="font-display text-xl font-extrabold flex items-center gap-2"><Swords className="w-5 h-5" />{t}</h2>{sub}{kids}</div>;
  const filas = (x, y) => <ul className="font-bold space-y-1">{[x, y].sort((m, n) => compara(n, m)).map((p, i) => <li key={i} className="flex justify-between border-b border-[#111]/25"><span>{p.n}</span><span>{marca(p, q)}</span></li>)}</ul>;
  const emo = st.me?.emo;

  if (d && soyA && d.b) return caja(titular({ ...d.a }, d.b), filas({ ...d.a, n: 'Tú' }, d.b));
  if (d && !soyA) {
    const yo = { ...mio, n: nombre || 'Tú' };
    const resp = { id, k: clave, q, a: d.a, b: { ...mio, n: nombre } };
    return caja(titular(yo, d.a), filas(yo, d.a), <>
      {d.q !== q && <p className="text-sm">La lección ha cambiado desde que te retaron, así que la comparación no es exacta.</p>}
      {campo}
      <Enviar d={resp} emo={emo} card={{ title: titulo, big: `${mio.h} de ${q}` }} texto={`He hecho tu duelo de «${titulo}»: ${marca(yo, q)} (tú, ${marca(d.a, q)}).`}>Mandar mi resultado a {d.a.n}</Enviar>
    </>);
  }
  const reto = { id, k: clave, q, a: { ...mio, n: nombre } };
  return caja('Reta a un amigo', <p className="text-sm font-semibold">Recibe el enlace, lee la misma lección y hace el mismo test. Tu marca: {marca(mio, q)}.</p>, <>
    {campo}
    <Enviar d={reto} emo={emo} card={{ title: titulo, big: `${mio.h} de ${q}`, lines: ['¿Me ganas?'] }} texto={`Te reto en «${titulo}»: he hecho ${marca(mio, q)}. Lee la lección y gáname:`}>Retar a un amigo</Enviar>
  </>);
}
