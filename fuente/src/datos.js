/* Preguntas, banderas y mapa. En la web publicada van en archivos aparte (window.__DATOS, lo pone publicar.mjs)
   para que la portada abra antes. En la compilación de un solo archivo van dentro de la página. */
import { useEffect, useState } from 'react';

const URLS = typeof window !== 'undefined' ? window.__DATOS : null;
let listo = !URLS, promesa = null;

const bajar = url => fetch(url).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r; });

export function cargarDatos() {
  if (listo) return Promise.resolve();
  if (!promesa) promesa = Promise.all([bajar(URLS.p).then(r => r.json()), bajar(URLS.b).then(r => r.text()), bajar(URLS.m).then(r => r.text())])
    .then(([preguntas, banderas, mapa]) => {
      if (!preguntas?.g4 || banderas.startsWith('<') || mapa.startsWith('<')) throw new Error('archivo de datos equivocado');
      window.__BANKS = preguntas; window.__FLAGSZ = banderas; window.__TOPOZ = mapa; listo = true;
    })
    .catch(e => { promesa = null; throw e; });
  return promesa;
}

/** ['ok' | 'cargando' | 'error', reintentar] */
export function useDatos() {
  const [estado, setEstado] = useState(listo ? 'ok' : 'cargando');
  const cargar = () => { setEstado(listo ? 'ok' : 'cargando'); cargarDatos().then(() => setEstado('ok'), () => setEstado('error')); };
  useEffect(() => {
    if (listo) return;
    cargar(); window.addEventListener('online', cargar);
    return () => window.removeEventListener('online', cargar);
  }, []);
  return [estado, cargar];
}
