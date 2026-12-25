/* Lógica de El rosco (sin interfaz, para poder probarla) */
import { ROSCO } from './data_rosco.js';
import { freshOrder } from './antirep.js';

export const LETRAS = Object.keys(ROSCO);
/* minúsculas y sin tildes, conservando la ñ */
export const plano = s => String(s || '').toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ');
const junto = s => plano(s).replace(/[^a-zñ0-9]/g, '');
export const BANCO = Object.fromEntries(LETRAS.map(L => [L, ROSCO[L].split('\n').filter(Boolean).map(line => {
  const [w, d] = line.split('|'); const formas = w.split('/'); const l = plano(L);
  return { id: L + ':' + formas[0], L, w: formas[0], formas, d, empieza: plano(formas[0]).startsWith(l) };
})]));
/* Una definición por letra, primero las que no han salido; `ocultas` son las reportadas */
export function nuevoRosco(vistas = [], ocultas = []) {
  const no = new Set(ocultas), usadas = new Set();
  return LETRAS.map(L => {
    const libres = BANCO[L].filter(q => !no.has(q.id));
    const q = freshOrder(libres.length ? libres : BANCO[L], vistas, x => x.id).find(x => !usadas.has(x.w)) || BANCO[L][0];
    usadas.add(q.w); return q;
  });
}
/* Se perdonan tildes, mayúsculas, espacios, guiones y el artículo delante */
export function acierta(q, texto) {
  const t = String(texto || '').trim();
  const sin = t.replace(/^(el|la|los|las|un|una)\s+/i, '');
  return q.formas.some(f => junto(f) === junto(t) || junto(f) === junto(sin));
}
/* Siguiente letra sin contestar después de `i`, dando la vuelta; -1 si no queda ninguna */
export function siguiente(estados, i) {
  for (let k = 1; k <= estados.length; k++) { const j = (i + k) % estados.length; if (!estados[j]) return j; }
  return -1;
}
