/* Duelo de lección: el reto viaja entero en el enlace (#reto-leccion=…), sin servidor. Lógica pura. */
const NOMBRE = s => String(s ?? '').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 16) || 'Tu amigo';
const entero = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

/* d = {id, k, q, a:{n,h,s}, b?:{n,h,s}} · a = quien reta, b = quien responde */
export function encodeLD({ id, k, q, a, b }) {
  const p = x => [x.n, x.h, x.s];
  return '#reto-leccion=' + encodeURIComponent(JSON.stringify([id, k, q, p(a), ...(b ? [p(b)] : [])]));
}
export function parseLD(hash) {
  try {
    const m = /[#&]reto-leccion=([^&]+)/.exec(hash || ''); if (!m) return null;
    const [id, k, q, a, b] = JSON.parse(decodeURIComponent(m[1]));
    if (!/^[a-z0-9-]{1,60}$/.test(id) || !/^[a-z0-9]{4,12}$/.test(k) || !entero(q, 1, 40)) return null;
    const p = x => Array.isArray(x) && entero(x[1], 0, q) && entero(x[2], 0, 36000) ? { n: NOMBRE(x[0]), h: x[1], s: x[2] } : null;
    if (!p(a) || (b !== undefined && !p(b))) return null;
    return { id, k, q, a: p(a), ...(b ? { b: p(b) } : {}) };
  } catch (e) { return null; }
}
/* gana quien más acierta; a igualdad, quien tarda menos. >0 gana x, <0 gana y, 0 empate */
export const compara = (x, y) => (x.h - y.h) || (y.s - x.s);
export const nuevaClave = () => Math.random().toString(36).slice(2, 8).padEnd(6, '0');
/* segundos contestando (sin contar lo que se tarda en leer las explicaciones) */
export const segundos = res => Math.min(36000, Math.round(res.reduce((t, r) => t + (r.ms || 0), 0) / 1000));
