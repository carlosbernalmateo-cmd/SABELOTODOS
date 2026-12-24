/* Ropa del dino que se gana jugando. Lógica pura (sin React) para probarla en Node.
   Cada prenda es «apartado:posición» (ver SLOTS en DinoIcon.jsx). Colores: todos libres.
   st.ropa = prendas que ya se llevaban puestas antes de que hubiera que ganarlas: siguen siendo suyas. */
export const PREMIOS = {
  primer: '1:8', c100: '2:3', c500: '1:6', c2000: '2:5', run10: '2:1', run25: '1:9', perfecta: '3:4', perfecta5: '2:4',
  dia3: '3:3', dia7: '3:7', retos: '1:4', prueba10: '1:2', prueba21: '1:1', formas10: '3:1', online1: '3:5', ganador: '1:3',
  ganador10: '1:5', elo1200: '3:6', elo1400: '1:11', reporte: '2:2',
  ruta_civ: '1:14', ruta_espana: '1:15', ruta_filo: '1:16', ruta_mito: '1:17', ruta_espacio: '1:18', ruta_arte: '1:19',
};
const GANABLES = new Set(Object.values(PREMIOS));
/* logro que da esa prenda (null si es libre) */
export const logroDe = (slot, i) => Object.keys(PREMIOS).find(id => PREMIOS[id] === `${slot}:${i}`) || null;
export const libre = (slot, i) => !GANABLES.has(`${slot}:${i}`);
export const tienePrenda = (st, slot, i) => libre(slot, i) || (st?.ropa || []).includes(`${slot}:${i}`) || !!st?.ach?.[logroDe(slot, i)];
/* una sola vez: se apunta lo que ya llevaba puesto cada jugador. outfit = emo → [color, cabeza, ojos, complemento] o null */
export function guardarRopaPuesta(st, outfit) {
  if (st.ropa) return st;
  const puesta = [...(st.players || []).map(p => p.emo), st.me?.emo].flatMap(e => (outfit(e) || []).map((i, slot) => `${slot}:${i}`)).filter(k => GANABLES.has(k));
  return { ...st, ropa: [...new Set(puesta)].sort() };
}
