/* Trazos de «Dibuja y adivina». Son datos sueltos (se pueden enviar tal cual a otro móvil):
   { c: índice de color, g: índice de grosor, p: [x0, y0, x1, y1, …] } en un lienzo de 1000×1000.
   { c: -1 } es «borrar todo» (así Deshacer lo recupera). */
export const LADO = 1000;
export const COLORES = [['#111111', 'negro'], ['#e11d48', 'rojo'], ['#f97316', 'naranja'], ['#facc15', 'amarillo'], ['#16a34a', 'verde'], ['#2563eb', 'azul'], ['#7c3aed', 'morado'], ['#92400e', 'marrón'], ['#ffffff', 'goma']];
export const GROSORES = [[9, 'fino'], [22, 'medio'], [60, 'grueso']];

const ent = v => Math.max(0, Math.min(LADO, Math.round(v)));
export const nuevoTrazo = (c, g, x, y) => ({ c, g, p: [ent(x), ent(y)] });
/* Añade un punto si se ha movido lo bastante (menos datos que guardar y enviar) */
export function seguirTrazo(t, x, y) {
  const n = t.p.length, a = ent(x), b = ent(y);
  if (Math.abs(a - t.p[n - 2]) + Math.abs(b - t.p[n - 1]) < 4) return false;
  t.p.push(a, b); return true;
}

export function pintar(ctx, trazos, lado) {
  const k = lado / LADO;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, lado, lado);
  const desde = trazos.map(t => t.c).lastIndexOf(-1) + 1;
  for (const t of trazos.slice(desde)) {
    const color = COLORES[t.c][0], ancho = GROSORES[t.g][0] * k;
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = ancho; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    if (t.p.length === 2) { ctx.arc(t.p[0] * k, t.p[1] * k, ancho / 2, 0, Math.PI * 2); ctx.fill(); continue; }
    ctx.moveTo(t.p[0] * k, t.p[1] * k);
    for (let i = 2; i < t.p.length; i += 2) ctx.lineTo(t.p[i] * k, t.p[i + 1] * k);
    ctx.stroke();
  }
}
