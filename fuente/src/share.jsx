import React, { useEffect, useRef, useState } from 'react';
import { Share2 } from 'lucide-react';
import { DinoIcon, DEFAULT_DINO, isDino } from './DinoIcon.jsx';
import { useUI, SITE, shareOut } from './ui.jsx';

/* Lo pone App: mi dino y el juego abierto, para las pantallas que no lo saben */
export const yoShare = { emo: DEFAULT_DINO, game: '' };

const K = '#1B1F4B', W = 1080, H = 1350;
const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif', SANS = '"Inter Variable", system-ui, sans-serif';

/* escribe centrado, achicando la letra hasta que quepa */
function fit(c, text, y, size, weight = 800, family = DISPLAY, max = W - 160) {
  for (; size > 24; size -= 2) { c.font = `${weight} ${size}px ${family}`; if (c.measureText(text).width <= max) break; }
  c.fillText(text, W / 2, y, max);
}

async function drawCard(svg, { game, title, big, lines = [], rows = [] }) {
  await Promise.all([`800 60px ${DISPLAY}`, `600 40px ${SANS}`].map(f => document.fonts?.load(f))).catch(() => { });
  const s = svg.cloneNode(true);
  s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', '920'); s.setAttribute('height', '920');
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
  await img.decode();
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#FFF3D6'; c.fillRect(0, 0, W, H);
  c.lineWidth = 14; c.strokeStyle = K; c.strokeRect(30, 30, W - 60, H - 60);
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = K;
  fit(c, 'SABELOTODOS', 140, 76);
  if (game) fit(c, game, 205, 44, 600, SANS);
  const top = rows.slice(0, 5), side = top.length > 2 ? 440 : top.length ? 540 : 620;
  c.drawImage(img, (W - side) / 2, 235, side, side);
  let y = 235 + side + 80;
  if (title) { fit(c, title, y, 68); y += 50; }
  if (big) { y += 100; fit(c, big, y, 132); y += 40; }
  for (const l of lines.filter(Boolean)) { y += 52; fit(c, l, y, 40, 600, SANS); }
  top.forEach((r, i) => { y += 66; fit(c, `${['🥇', '🥈', '🥉'][i] || `${i + 1}.`}  ${r.n}  ·  ${r.s}`, y, 46, 700, SANS); });
  c.fillStyle = K; c.fillRect(30, H - 150, W - 60, 120);
  c.fillStyle = '#FFC928'; fit(c, SITE.replace('https://', '').replace(/\/$/, ''), H - 76, 38, 700, SANS);
  const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
  return new File([blob], 'sabelotodos.png', { type: 'image/png' });
}

/* Botón «Compartir»: imagen con el dino y el resultado. La imagen se prepara antes de tocar,
   porque el iPhone solo deja abrir la hoja de compartir justo al pulsar. */
export function ShareButton({ card, text, emo, url = SITE, className, children = 'Compartir' }) {
  const toast = useUI()?.toast;
  const dino = useRef(null), file = useRef(null);
  const [busy, setBusy] = useState(false);
  const who = isDino(emo) ? emo : yoShare.emo;
  const full = { game: yoShare.game, ...card }, key = JSON.stringify([who, full]);
  useEffect(() => {
    let on = true; file.current = null;
    drawCard(dino.current.querySelector('svg'), full).then(f => { if (on) file.current = f; }).catch(() => { });
    return () => { on = false; };
  }, [key]);
  const go = async () => {
    const t = text || [full.game, full.title, full.big].filter(Boolean).join(' · ');
    const f = file.current;
    if (!f) return shareOut(t, url);
    if (navigator.canShare?.({ files: [f] })) {
      setBusy(true);
      try { await navigator.share({ files: [f], text: t + '\n' + url }); }
      catch (e) { if (e?.name !== 'AbortError') shareOut(t, url); }
      return setBusy(false);
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast?.('Imagen descargada: adjúntala en WhatsApp.', 'ok');
  };
  return <button type="button" onClick={go} disabled={busy} className={className}>
    <span ref={dino} hidden><DinoIcon id={who} /></span><Share2 className="w-4 h-4" />{children}</button>;
}
