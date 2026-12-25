/* Conexiones: lógica sin React (la usan también sync.js y los tests).
   Una partida se guarda como la lista de intentos; cada intento son 4 cifras hexadecimales (0-f):
   la palabra n es la número n del tablero y su grupo es n / 4. Todo lo demás sale de ahí. */
export const FALLOS = 4;
export const INICIO = '2026-12-01';   // el día del tablero nº 1

const utc = d => { const [y, m, x] = d.split('-').map(Number); return Date.UTC(y, m - 1, x); };
export const numDia = d => Math.round((utc(d) - utc(INICIO)) / 864e5);
export const fechaDia = n => new Date(utc(INICIO) + n * 864e5).toISOString().slice(0, 10);

export const clave = ids => [...ids].sort((a, b) => a - b).map(i => i.toString(16)).join('');
const indices = g => [...g].map(c => parseInt(c, 16));
export function estado(intentos = []) {
  const resueltos = []; let fallos = 0;
  for (const g of intentos) {
    const gr = indices(g).map(i => i >> 2);
    if (gr.every(x => x === gr[0])) resueltos.push(gr[0]); else fallos++;
  }
  const gana = resueltos.length === 4;
  return { resueltos, fallos, gana, fin: gana || fallos >= FALLOS };
}
/* 'bien' · 'casi' (tres del mismo grupo) · 'mal' · 'repetido' (no gasta intento) */
export function probar(intentos, ids) {
  const k = clave(ids);
  if (intentos.includes(k)) return 'repetido';
  const n = [0, 0, 0, 0]; for (const i of ids) n[i >> 2]++;
  const m = Math.max(...n);
  return m === 4 ? 'bien' : m === 3 ? 'casi' : 'mal';
}
// mismo desorden para todos en el mismo tablero
export function desorden(n) {
  let s = (n * 2654435761 + 12345) >>> 0 || 1;
  const a = Array.from({ length: 16 }, (_, i) => i);
  for (let i = 15; i > 0; i--) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const CUADRO = ['🟨', '🟩', '🟦', '🟪'];
export const mosaico = intentos => intentos.map(g => indices(g).map(i => CUADRO[i >> 2]).join('')).join('\n');

/* d = { fecha del tablero: { g: intentos, h: día en que se terminó } } */
export function resumen(d = {}, hoy) {
  const fin = Object.entries(d).map(([f, p]) => ({ f, p, e: estado(p.g) })).filter(x => x.e.fin);
  // racha: tableros ganados en su propio día, seguidos hasta hoy o ayer
  const enDia = new Set(fin.filter(x => x.e.gana && x.p.h === x.f).map(x => x.f));
  let n = numDia(hoy), racha = 0;
  if (!enDia.has(hoy)) n--;
  while (enDia.has(fechaDia(n))) { racha++; n--; }
  return { jugados: fin.length, ganados: fin.filter(x => x.e.gana).length, racha };
}
// al juntar móvil y ordenador, de cada día manda la partida más avanzada
export function juntar(l = {}, r = {}) {
  const out = { ...r };
  for (const [f, p] of Object.entries(l)) if (!out[f] || (p.g?.length || 0) >= (out[f].g?.length || 0)) out[f] = p;
  return out;
}
