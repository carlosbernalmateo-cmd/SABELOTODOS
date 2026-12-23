import React, { useEffect, useState } from 'react';

/* Aviso de versión nueva: compara la fecha de la página abierta (document.lastModified,
   que viene de la cabecera Last-Modified) con la que tiene ahora el servidor.
   Nunca recarga solo: lo decide quien juega. */
export const isNewer = (server, loaded) => Date.parse(server) - Date.parse(loaded) > 2000;

export function UpdateNotice({ hidden }) {
  const [found, setFound] = useState(null), [skipped, setSkipped] = useState(null);
  useEffect(() => {
    if (!location.protocol.startsWith('http') || !/(github\.io|^localhost|^127\.0\.0\.1)$/.test(location.hostname)) return;
    const loaded = document.lastModified;
    let last = 0, alive = true;
    const check = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 30000) return;
      last = Date.now();
      try {
        // HEAD: el service worker no lo toca y no descarga la página entera
        const r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' });
        const lm = r.ok && r.headers.get('last-modified');
        if (alive && lm && isNewer(lm, loaded)) setFound(lm);
      } catch (_) { /* sin conexión: no se avisa */ }
    };
    const first = setTimeout(check, 4000), every = setInterval(check, 5 * 60000);
    document.addEventListener('visibilitychange', check);
    return () => { alive = false; clearTimeout(first); clearInterval(every); document.removeEventListener('visibilitychange', check); };
  }, []);
  if (hidden || !found || found === skipped) return null;
  return <div role="status" className="fixed left-3 right-3 bottom-24 z-50 mx-auto max-w-md flex items-center gap-2 p-3 rounded-2xl border-2 border-black bg-yellow-300 text-black shadow-xl">
    <span className="flex-1 min-w-0 text-sm font-bold">Hay una versión nueva de Sabelotodos</span>
    <button type="button" onClick={() => location.reload()} className="min-h-11 px-4 rounded-xl bg-black text-white text-sm font-bold">Actualizar</button>
    <button type="button" onClick={() => setSkipped(found)} className="min-h-11 px-2 text-sm font-semibold underline">Luego</button>
  </div>;
}

export function VersionLine() {
  const b = typeof __BUILD__ === 'string' ? new Date(__BUILD__) : null;
  if (!b) return null;
  return <p className="text-center text-xs text-stone-600 dark:text-slate-400">Versión del {b.toLocaleString('es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>;
}
