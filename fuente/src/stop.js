/* Lógica de Stop, separada de la pantalla (la usará también el modo online) */
export const LETRAS = 'ABCDEFGHIJLMNOPRSTUV'.split('');   // sin K, Ñ, Q, W, X, Y, Z: casi no dan juego
export const CATS = [['nombre', 'Nombre'], ['pais', 'País'], ['ciudad', 'Ciudad'], ['animal', 'Animal'], ['comida', 'Comida'], ['objeto', 'Objeto'],
  ['color', 'Color'], ['fruta', 'Fruta o verdura'], ['oficio', 'Profesión'], ['famoso', 'Famoso'], ['cine', 'Película o serie'], ['marca', 'Marca']];
export const CATS_BASE = ['nombre', 'pais', 'ciudad', 'animal', 'comida', 'objeto'];
export const EXTRA_RAPIDO = 5;

// minúsculas y sin tildes; la ñ se conserva
export const normal = t => String(t || '').trim().toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ').replace(/\s+/g, ' ');
export const empieza = (palabra, letra) => { const p = normal(palabra); return p.length > 1 && p[0] === normal(letra); };

/* Letra al azar sin repetir hasta que hayan salido todas */
export function sortearLetra(usadas = [], azar = Math.random) {
  let libres = LETRAS.filter(l => !usadas.includes(l));
  if (!libres.length) libres = LETRAS.filter(l => l !== usadas[usadas.length - 1]);
  const letra = libres[Math.floor(azar() * libres.length)];
  return { letra, usadas: LETRAS.some(l => !usadas.includes(l)) ? [...usadas, letra] : [letra] };
}

/* respuestas: una por jugador {categoría: texto}. marcas: lo que decide la mesa, {'jugador:categoría': 0|5|10}.
   Devuelve los puntos de cada jugador por categoría. */
export function puntuar(respuestas, cats, letra, marcas = {}) {
  const vale = (r, i, c) => { const m = marcas[`${i}:${c}`]; return normal(r[c]) !== '' && (m === undefined ? empieza(r[c], letra) : m > 0); };
  return respuestas.map((r, i) => Object.fromEntries(cats.map(c => {
    if (!vale(r, i, c)) return [c, 0];
    const m = marcas[`${i}:${c}`];
    if (m !== undefined) return [c, m];
    const repetida = respuestas.some((o, j) => j !== i && vale(o, j, c) && normal(o[c]) === normal(r[c]));
    return [c, repetida ? 5 : 10];
  })));
}

/* Quién se lleva el extra: el que antes rellenó todo con todas válidas (tiempos: segundos, o null si no completó) */
export function mejorRapido(tiempos, puntos, cats) {
  if (tiempos.length < 2) return -1;
  let mejor = -1;
  tiempos.forEach((t, i) => { if (t != null && cats.every(c => puntos[i]?.[c] > 0) && (mejor < 0 || t < tiempos[mejor])) mejor = i; });
  return mejor;
}
