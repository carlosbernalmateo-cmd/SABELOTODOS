/* Preguntas, banderas y mapa. En la web publicada van en archivos aparte (window.__DATOS, lo pone publicar.mjs)
   para que la portada abra antes. En la compilación de un solo archivo van dentro de la página. */
import { useEffect, useState } from 'react';

const URLS = typeof window !== 'undefined' ? window.__DATOS : null;
let listo = !URLS, hayPreguntas = !URLS, promesa = null, preguntas = null;
const avisar = new Set();

const bajar = (url, opciones) => fetch(url, opciones).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r; });
const texto = url => bajar(url, { priority: 'low' }).then(r => r.text()).then(t => { if (t.startsWith('<')) throw new Error('archivo de datos equivocado'); return t; });

// Las preguntas van primero: con ellas ya se puede jugar a Trivia y Ojímetro sin esperar a banderas y mapa.
function cargarPreguntas() {
  if (!preguntas) preguntas = bajar(URLS.p).then(r => r.json()).then(q => {
    if (!q?.g4) throw new Error('archivo de datos equivocado');
    window.__BANKS = q; hayPreguntas = true; avisar.forEach(f => f());
  }).catch(e => { preguntas = null; throw e; });
  return preguntas;
}

export function cargarDatos() {
  if (listo) return Promise.resolve();
  if (!promesa) promesa = Promise.all([cargarPreguntas(), texto(URLS.b), texto(URLS.m)])
    .then(([, banderas, mapa]) => { window.__FLAGSZ = banderas; window.__TOPOZ = mapa; listo = true; })
    .catch(e => { promesa = null; throw e; });
  return promesa;
}

const ahora = () => listo ? 'ok' : hayPreguntas ? 'preguntas' : 'cargando';

/** ['ok' | 'preguntas' (faltan banderas y mapa) | 'sin-resto' (esas dos han fallado) | 'cargando' | 'error', reintentar] */
export function useDatos() {
  const [estado, setEstado] = useState(ahora);
  const cargar = () => { setEstado(ahora()); cargarDatos().then(() => setEstado('ok'), () => setEstado('error')); };
  useEffect(() => {
    if (listo) return;
    const llegan = () => setEstado(ahora());
    avisar.add(llegan); cargar(); window.addEventListener('online', cargar);
    return () => { avisar.delete(llegan); window.removeEventListener('online', cargar); };
  }, []);
  return [estado, cargar];
}
