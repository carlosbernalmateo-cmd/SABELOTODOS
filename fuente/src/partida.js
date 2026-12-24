/* Partida a medias: cada juego guarda la suya en su propia clave, para poder seguir tras recargar.
   `foto`: objeto = guardar · false = la partida acabó, borrar · null = no tocar (menú). */
import { useEffect } from 'react';

const KEY = (gid) => 'sbl:partida:' + gid;
export function leerPartida(gid) {
  try { return JSON.parse(localStorage.getItem(KEY(gid))) || null; } catch (e) { return null; }
}
export function borrarPartida(gid) { try { localStorage.removeItem(KEY(gid)); } catch (e) { } }
export function guardarPartida(gid, foto) { try { localStorage.setItem(KEY(gid), JSON.stringify(foto)); } catch (e) { } }

export function usePartida(gid, foto) {
  const s = foto ? JSON.stringify(foto) : foto;
  useEffect(() => {
    if (s === null || s === undefined) return;
    try { if (s === false) localStorage.removeItem(KEY(gid)); else localStorage.setItem(KEY(gid), s); } catch (e) { }
  }, [gid, s]);
}
