import React, { useEffect, useState } from 'react';
import { Download, Share, SquarePlus } from 'lucide-react';
import { Modal } from './ui.jsx';

/* Android y Chrome de ordenador avisan con este evento de que se puede instalar; se guarda para el botón */
let prompt = null; const subs = new Set(), tell = () => subs.forEach(f => f());
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; tell(); });
  window.addEventListener('appinstalled', () => { prompt = null; tell(); });
}
const installed = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = () => /Android/.test(navigator.userAgent);

const STEPS = () => isIOS() ? [
  <>Abre la web en <b>Safari</b>.</>,
  <>Toca <b>Compartir</b> <Share className="inline w-4 h-4 align-text-bottom" /> (en algunos iPhone está dentro del botón <b>···</b>).</>,
  <>Baja y toca <b>Añadir a pantalla de inicio</b> <SquarePlus className="inline w-4 h-4 align-text-bottom" />.</>,
  <>Toca <b>Añadir</b>. Ya tienes el icono.</>,
] : isAndroid() ? [
  <>Abre la web en <b>Chrome</b>.</>,
  <>Toca el menú <b>⋮</b> arriba a la derecha.</>,
  <>Toca <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</>,
  <>Confirma. Ya tienes el icono.</>,
] : [
  <>En <b>Chrome</b> o <b>Edge</b>: icono de instalar en la barra de direcciones, o en el menú <b>⋮</b> / <b>···</b>.</>,
  <>En <b>Safari</b> de Mac: menú <b>Archivo</b> → <b>Añadir al Dock</b>.</>,
];

/* home: solo se enseña donde tiene sentido (móvil, o el navegador ofrece instalar) */
export function InstallButton({ home, className }) {
  const [, redraw] = useState(0), [open, setOpen] = useState(false);
  useEffect(() => { const f = () => redraw(n => n + 1); subs.add(f); return () => subs.delete(f); }, []);
  if (window.claude?.use || installed() || (home && !prompt && !isIOS() && !isAndroid())) return null;
  const go = async () => {
    if (!prompt) return setOpen(true);
    const p = prompt; prompt = null; p.prompt(); await p.userChoice.catch(() => { }); tell();
  };
  return <>
    <button type="button" onClick={go} className={className || 'w-full min-h-12 rounded-2xl bg-emerald-700 text-white font-bold flex items-center justify-center gap-2'}><Download className="w-5 h-5" />Instalar app</button>
    <Modal open={open} onClose={() => setOpen(false)} title="Instalar Sabelotodos" icon={<span className="h-9 w-9 grid place-items-center rounded-xl bg-emerald-500/10 text-emerald-700"><Download className="w-5 h-5" /></span>}>
      <ol className="space-y-3">{STEPS().map((s, i) => <li key={i} className="flex gap-3 items-start"><span className="h-7 w-7 shrink-0 grid place-items-center rounded-full bg-emerald-700 text-white font-bold text-sm">{i + 1}</span><span className="pt-0.5">{s}</span></li>)}</ol>
      <p className="mt-4 p-3 rounded-2xl bg-amber-500/10 text-amber-900 dark:text-amber-200 text-sm">Puede que la app instalada empiece sin tus récords. Antes, en Safari o Chrome, abre tu <b>Perfil</b> → «Móvil y ordenador», copia tu código y escríbelo luego en la app.</p>
    </Modal>
  </>;
}
