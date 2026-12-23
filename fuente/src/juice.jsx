import React, { useCallback, useEffect, useRef, useState } from 'react';

/* Efectos comunes de los juegos clásicos: letreros flotantes, rachas y sacudidas */
export const calm = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function useFx() {
  const [list, setList] = useState([]);
  const id = useRef(0); const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  // banner: letrero grande en el centro; sin él, número pequeño que sube
  const show = useCallback((text, { banner = false, tone = 'good' } = {}) => {
    const k = ++id.current;
    setList(l => [...l.filter(x => x.banner !== banner).slice(-2), { k, text, banner, tone }]); // uno de cada clase: no se amontonan
    timers.current.push(setTimeout(() => setList(l => l.filter(x => x.k !== k)), banner ? 1150 : 800));
  }, []);
  const clear = useCallback(() => setList([]), []);
  const node = <div className="fx-layer" aria-live="polite">{list.map(x => <span key={x.k} className={`${x.banner ? 'fx-banner' : 'fx-float'} fx-${x.tone}`}>{x.text}</span>)}</div>;
  return [node, show, clear];
}

/* Sacudida puntual: devuelve [clase, disparar] */
export function useShake() {
  const [on, setOn] = useState(false); const t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const go = useCallback(() => { clearTimeout(t.current); setOn(true); t.current = setTimeout(() => setOn(false), 450); }, []);
  return [on ? 'animate-shake' : '', go];
}
