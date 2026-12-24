import React, { useEffect, useRef, useState } from 'react';
import { DinoIcon } from './DinoIcon.jsx';

/* Tu dino, vestido, asoma un momento al acertar (contento) o al fallar (triste) */
export function Reaccion({ emo }) {
  const [r, setR] = useState(null);
  const t = useRef(0);
  useEffect(() => {
    const h = e => { clearTimeout(t.current); setR({ ok: e.detail.ok, emo: e.detail.emo, k: Date.now() }); t.current = setTimeout(() => setR(null), 1300); };
    window.addEventListener('sbl:dino', h);
    return () => { window.removeEventListener('sbl:dino', h); clearTimeout(t.current); };
  }, []);
  if (!r) return null;
  return <div key={r.k} className={`dino-reaccion ${r.ok ? 'dino-contento' : 'dino-triste'}`} data-dino={r.ok ? 'contento' : 'triste'} aria-hidden="true">
    <DinoIcon id={r.emo || emo} mood={r.ok ? 'happy' : 'sad'} /></div>;
}
