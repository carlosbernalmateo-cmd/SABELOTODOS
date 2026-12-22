import React, { useState } from 'react';
import { Flag as FlagIcon, Check, Copy, Trash2, Lock } from 'lucide-react';
import { GAMES } from './shared.jsx';
import { useUI } from './ui.jsx';
import { fmt } from './core.js';
import * as NET from './net.js';
import { REPORT_WHY, addReport, hasReport, qKey, reportsText, ACHIEVEMENTS, totals, accuracy, emptyS, eloOf } from './profile.js';

/* Guarda el reporte en el dispositivo, oculta la pregunta para quien la reporta y la envía al servidor si hay conexión */
export function sendReportNow(set, toast, { g, id, q, a, why }) {
  const rep = { g, id: String(id), q: String(q || '').slice(0, 200), a: String(a || '').slice(0, 120), why, t: Date.now() };
  set(s => ({ ...addReport(s, rep), hidden: { ...(s.hidden || {}), [g]: [...new Set([...(s.hidden?.[g] || []), rep.id])] } }));
  NET.sendReport(g, qKey(rep.id), why, rep.q).then(ok => toast(ok ? 'Gracias: reporte enviado. Esa pregunta no te volverá a salir.' : 'Reporte guardado en este dispositivo. Esa pregunta no te volverá a salir.', 'ok'))
    .catch(() => toast('Reporte guardado en este dispositivo (no se pudo enviar ahora). Esa pregunta no te volverá a salir.', 'ok'));
}

/* Botón «Reportar pregunta errónea» que se abre en una lista de motivos */
export function ReportButton({ st, gid, id, q, a, onReport, dark }) {
  const [open, setOpen] = useState(false);
  const done = hasReport(st, gid, String(id));
  const tone = dark ? 'text-white/80 hover:text-white' : 'text-stone-700 dark:text-slate-300 hover:text-rose-700';
  if (done) return <div className={`mt-3 mx-auto flex min-h-11 px-4 items-center gap-1.5 text-sm font-semibold ${dark ? 'text-white/80' : 'text-emerald-700 dark:text-emerald-400'}`}><Check className="w-4 h-4" />Pregunta reportada. Gracias.</div>;
  if (!open) return <button type="button" onClick={() => setOpen(true)} className={`mt-3 mx-auto flex min-h-11 px-4 items-center gap-1.5 rounded-xl text-sm font-semibold underline decoration-dotted underline-offset-4 ${tone}`}><FlagIcon className="w-4 h-4" />Reportar pregunta errónea</button>;
  return <div className={`mt-3 p-3 rounded-2xl border text-sm space-y-1.5 ${dark ? 'bg-black/25 border-white/20 text-white' : 'bg-white/80 dark:bg-white/5 border-stone-200 dark:border-white/10'}`} role="group" aria-label="Motivo del reporte">
    <div className="font-bold px-1">¿Qué le pasa a esta pregunta?</div>
    {REPORT_WHY.map(([k, l]) => <button type="button" key={k} onClick={() => { onReport(k); setOpen(false); }} className={`w-full min-h-11 px-3 rounded-xl text-left font-semibold ${dark ? 'bg-white/10 hover:bg-white/20' : 'bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/15'}`}>{l}</button>)}
    <button type="button" onClick={() => setOpen(false)} className="w-full min-h-11 px-3 rounded-xl text-left opacity-70">Cancelar</button>
  </div>;
}

const titleOf = id => GAMES.find(g => g.id === id)?.short || id;

/* Perfil: resumen, % de aciertos por juego, Elo, logros y reportes */
export function ProfilePanel({ st, set }) {
  const { toast, confirm } = useUI();
  const T = totals(st); const acc = T.q ? Math.round(100 * T.c / T.q) : null;
  const rows = GAMES.map(g => ({ g, s: { ...emptyS(), ...(st.stats?.[g.id] || {}) }, e: st.elo?.[g.id] })).filter(r => r.s.q > 0 || r.s.og > 0 || r.e);
  const ach = st.ach || {}; const got = ACHIEVEMENTS.filter(a => ach[a.id]).length;
  const nrep = (st.reports || []).length;
  const copy = async () => { try { await navigator.clipboard.writeText(reportsText(st)); toast('Lista de reportes copiada.', 'ok'); } catch (e) { toast('No se pudo copiar.'); } };
  return <div className="space-y-6 text-sm">
    <section className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
      {[[fmt(T.q), 'preguntas'], [acc === null ? '–' : acc + '%', 'de aciertos'], [fmt(T.best), 'mejor racha'], [`${T.ow}/${T.og}`, 'victorias online']].map(([v, l]) =>
        <div key={l} className="p-3 rounded-2xl bg-stone-100 dark:bg-white/5"><div className="font-display text-2xl font-extrabold tabular-nums">{v}</div><div className="text-xs text-stone-600 dark:text-slate-400">{l}</div></div>)}
    </section>
    <section className="space-y-2">
      <h3 className="font-display text-base font-bold">Aciertos y Elo por juego</h3>
      {rows.length === 0 ? <p className="p-3 rounded-2xl bg-stone-100 dark:bg-white/5 text-stone-600 dark:text-slate-400">Aún no hay datos. Juega alguna partida de preguntas y aparecerán aquí.</p>
        : <div className="space-y-1.5">{rows.map(({ g, s, e }) => { const a = accuracy(s);
          return <div key={g.id} className="p-3 rounded-2xl bg-stone-100 dark:bg-white/5">
            <div className="flex items-center gap-2"><span className="font-bold truncate">{g.short}</span>
              {e && <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 tabular-nums" title={`${e.n} partidas puntuadas contra amigos`}>Elo {e.r}</span>}
              <span className={`${e ? '' : 'ml-auto'} font-extrabold tabular-nums`}>{a === null ? '–' : a + '%'}</span></div>
            {a !== null && <div className="mt-1.5 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-clip"><div className="h-full bg-emerald-500" style={{ width: a + '%' }} /></div>}
            <div className="mt-1 text-xs text-stone-600 dark:text-slate-400">{fmt(s.c)} de {fmt(s.q)} preguntas · mejor racha {s.best}{s.g ? ` · ${s.g} partidas` : ''}{s.og ? ` · ${s.ow}/${s.og} online ganadas` : ''}</div></div>; })}</div>}
      <p className="text-xs text-stone-600 dark:text-slate-400">Datos de este dispositivo. El Elo empieza en 1000 y solo cambia al jugar online contra otros jugadores.</p>
    </section>
    <section className="space-y-2">
      <h3 className="font-display text-base font-bold">Logros <span className="font-normal text-stone-600 dark:text-slate-400">({got}/{ACHIEVEMENTS.length})</span></h3>
      <div className="grid grid-cols-2 gap-2">{ACHIEVEMENTS.map(a => { const on = !!ach[a.id];
        return <div key={a.id} className={`p-3 rounded-2xl border ${on ? 'border-amber-400/60 bg-amber-400/10' : 'border-transparent bg-stone-100 dark:bg-white/5 opacity-60'}`}>
          <div className="flex items-center gap-2"><span className="text-2xl" aria-hidden="true">{on ? a.ico : <Lock className="w-5 h-5" />}</span><span className="font-bold leading-tight">{a.t}</span></div>
          <p className="mt-1 text-xs text-stone-600 dark:text-slate-400">{a.d}</p></div>; })}</div>
    </section>
    <section className="space-y-2">
      <h3 className="font-display text-base font-bold">Preguntas reportadas ({nrep})</h3>
      {nrep === 0 ? <p className="text-stone-600 dark:text-slate-400">Si ves una pregunta con un dato erróneo, pulsa «Reportar pregunta errónea» tras responderla.</p>
        : <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={copy} className="min-h-11 px-3 rounded-2xl bg-stone-100 dark:bg-white/5 font-semibold flex items-center justify-center gap-2"><Copy className="w-4 h-4" />Copiar lista</button>
          <button type="button" onClick={async () => { if (await confirm({ title: 'Borrar la lista', msg: 'Se borra la lista de este dispositivo (las preguntas siguen ocultas).', ok: 'Borrar', danger: true })) set(s => ({ ...s, reports: [] })); }} className="min-h-11 px-3 rounded-2xl bg-stone-100 dark:bg-white/5 font-semibold flex items-center justify-center gap-2"><Trash2 className="w-4 h-4" />Vaciar</button></div>}
    </section>
  </div>;
}
