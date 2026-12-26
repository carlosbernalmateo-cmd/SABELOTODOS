import React, { useEffect, useState } from 'react';
import { Flag as FlagIcon, Check, Copy, Trash2, Lock, Loader2 } from 'lucide-react';
import { GAMES } from './shared.jsx';
import { Avatar, useUI } from './ui.jsx';
import { isDino, DEFAULT_DINO } from './DinoIcon.jsx';
import { Vestuario, prendaDe } from './Vestuario.jsx';
import { BASE } from './shared.jsx';
import { useDatos } from './datos.js';
import { SyncPanel } from './Sync.jsx';
import { fmt } from './core.js';
import * as NET from './net.js';
import { REPORT_WHY, addReport, hasReport, qKey, reportsText, ACHIEVEMENTS, totals, accuracy, emptyS, eloOf, rankRows, RANK_GAMES, matchWinner, headToHead, historial, weakCats, applyProfile, bankProgress } from './profile.js';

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

const titleOf = id => id === 'torneo' ? 'Torneo' : id === 'g31' ? 'Trivia competitiva' : GAMES.find(g => g.id === id)?.short || id;

/* Perfil: resumen, % de aciertos por juego, Elo, logros y reportes */
/* Ranking global: apodo y Elo por juego, con vistas de la semana, del mes y total */
function RankingPanel({ st }) {
  const [gid, setGid] = useState('g4'); const [view, setView] = useState('t');
  const [data, setData] = useState(undefined);   // undefined = cargando, null = sin Firebase, [] = vacío
  useEffect(() => { let alive = true; setData(undefined); NET.getRanking(gid).then(d => alive && setData(d)).catch(() => alive && setData(false)); return () => { alive = false; }; }, [gid]);
  const rows = data ? rankRows(data, view) : []; const me = NET.myPidNow();
  const pill = (on) => `min-h-11 px-3.5 rounded-full text-sm font-semibold border transition ${on ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#1E2338] dark:border-[#3B4262]' : 'bg-white dark:bg-[#141724] border-stone-300 dark:border-[#252A40]'}`;
  return <div className="space-y-4 text-sm">
    <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1" role="group" aria-label="Juego del ranking">{RANK_GAMES.map(id => <button type="button" key={id} aria-pressed={gid === id} onClick={() => setGid(id)} className={`${pill(gid === id)} shrink-0`}>{titleOf(id)}</button>)}</div>
    <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-stone-200/70 dark:bg-white/10" role="group" aria-label="Periodo">{[['w', 'Semana'], ['m', 'Mes'], ['t', 'Total']].map(([k, l]) => <button type="button" key={k} aria-pressed={view === k} onClick={() => setView(k)} className={`min-h-11 rounded-xl font-bold ${view === k ? 'bg-white dark:bg-white/15 shadow' : 'opacity-70'}`}>{l}</button>)}</div>
    {data === undefined ? <div className="py-8 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin" /></div>
      : data === null ? <p className="p-3 rounded-2xl bg-amber-500/10 text-amber-900 dark:text-amber-200">El ranking necesita el servidor online (Firebase), que aquí no está disponible.</p>
      : data === false ? <p className="p-3 rounded-2xl bg-rose-500/10 text-rose-700 dark:text-rose-300">No se pudo cargar el ranking. Comprueba la conexión e inténtalo de nuevo.</p>
      : rows.length === 0 ? <p className="p-3 rounded-2xl bg-stone-100 dark:bg-white/5 text-stone-600 dark:text-slate-400">{view === 't' ? 'Todavía nadie ha jugado online a este juego.' : `Nadie ha sumado puntos ${view === 'w' ? 'esta semana' : 'este mes'}. Juega una partida online con amigos.`}</p>
      : <><div className="flex items-end justify-center gap-2 pt-2">{[1, 0, 2].filter(i => rows[i]).map(i => <div key={rows[i].pid} className="flex-1 max-w-32 flex flex-col items-center">
          <div className="font-bold truncate max-w-full">{rows[i].nm}{rows[i].pid === me ? ' (tú)' : ''}</div>
          <div className="font-display font-extrabold tabular-nums">{view === 't' ? rows[i].score : (rows[i].score > 0 ? '+' : '') + rows[i].score}</div>
          <div className={`mt-1 w-full rounded-t-2xl grid place-items-center font-display text-3xl font-black podium-${i + 1} ${['h-28', 'h-20', 'h-14'][i]}`}>{i + 1}</div></div>)}</div>
      <ol className="space-y-1.5">{rows.slice(3, 30).map((e, i) => <li key={e.pid} className={`flex items-center gap-3 px-3 min-h-12 rounded-2xl ${e.pid === me ? 'bg-emerald-500/15 ring-1 ring-emerald-500/40' : 'bg-stone-100 dark:bg-white/5'}`}>
        <span className="w-6 text-center font-black tabular-nums">{i + 4}</span>
        <span className="flex-1 min-w-0 truncate font-bold">{e.nm}{e.pid === me ? ' (tú)' : ''}</span>
        <span className="text-xs text-stone-600 dark:text-slate-400 tabular-nums">{e.n} {e.n === 1 ? 'partida' : 'partidas'}</span>
        <span className="font-display text-lg font-extrabold tabular-nums w-16 text-right">{view === 't' ? e.score : (e.score > 0 ? '+' : '') + e.score}</span></li>)}</ol></>}
    <p className="text-xs text-stone-600 dark:text-slate-400">Semana y mes: puntos de Elo ganados o perdidos en ese periodo. Total: Elo actual (empieza en 1000). Tu apodo es el de tu perfil online y lo ve cualquiera que juegue.</p>
  </div>;
}

/* Historial de partidas (con amigos y en solitario), guardado en este dispositivo */
function HistoryPanel({ st, set }) {
  const { confirm } = useUI();
  const hist = historial(st); const h2h = headToHead(st.history);
  const when = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + ' · ' + new Date(t).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  if (!hist.length) return <p className="p-4 rounded-2xl bg-stone-100 dark:bg-white/5 text-sm text-stone-600 dark:text-slate-400">Aún no hay partidas. Cuando termines una, sea en solitario o con amigos, aparecerá aquí.</p>;
  return <div className="space-y-6 text-sm">
    {h2h.length > 0 && <section className="space-y-2"><h3 className="font-display text-base font-bold">Tú contra cada amigo</h3>
      <div className="space-y-1.5">{h2h.map(e => <div key={e.n} className="p-3 rounded-2xl bg-stone-100 dark:bg-white/5 flex items-center gap-2"><span className="font-bold truncate flex-1">{e.n}</span>
        <span className="font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">{e.w}</span><span className="opacity-60">ganadas</span><span className="font-extrabold tabular-nums text-rose-600 ml-2">{e.l}</span><span className="opacity-60">perdidas</span>{e.d > 0 && <span className="opacity-60 ml-2">{e.d} empates</span>}</div>)}</div></section>}
    <section className="space-y-2"><h3 className="font-display text-base font-bold">Últimas partidas <span className="font-normal text-stone-600 dark:text-slate-400">({hist.length})</span></h3>
      <div className="space-y-1.5">{hist.map((r, i) => { if (r.m === 'solo') return <div key={i} className="p-3 rounded-2xl bg-stone-100 dark:bg-white/5">
          <div className="flex items-center gap-2"><span className="font-bold">{titleOf(r.g)}</span><span className="text-xs px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-800 dark:text-sky-300">En solitario</span><span className="ml-auto text-xs text-stone-600 dark:text-slate-400">{when(r.t)}</span></div>
          <div className="mt-1 text-stone-700 dark:text-slate-300">{r.d}</div></div>;
        const w = matchWinner(r);
        return <div key={i} className="p-3 rounded-2xl bg-stone-100 dark:bg-white/5">
          <div className="flex items-center gap-2"><span className="font-bold">{titleOf(r.g)}</span><span className="text-xs px-2 py-0.5 rounded-full bg-black/10 dark:bg-white/10">{r.m === 'online' ? 'Online' : r.m === 'duelo' ? 'Duelo' : 'Mismo móvil'}</span><span className="ml-auto text-xs text-stone-600 dark:text-slate-400">{when(r.t)}</span></div>
          <div className="mt-1 text-stone-700 dark:text-slate-300">{[...r.p].sort((a, b) => b.s - a.s).map((x, k) => <span key={k} className={x === w ? 'font-extrabold' : ''}>{k ? ' · ' : ''}{x === w ? '🏆 ' : ''}{x.n}{x.me ? ' (tú)' : ''} {fmt(x.s)}</span>)}{!w && <span className="opacity-70"> · empate</span>}</div></div>; })}</div></section>
    <button type="button" onClick={async () => { if (await confirm({ title: 'Borrar el historial', msg: 'Se borra el historial de partidas de este dispositivo. Las estadísticas y el Elo no cambian.', ok: 'Borrar', danger: true })) set(s => ({ ...s, history: [], solo: [] })); }} className="min-h-11 px-4 rounded-2xl bg-stone-100 dark:bg-white/5 font-semibold flex items-center gap-2"><Trash2 className="w-4 h-4" />Borrar historial</button>
  </div>;
}

export function ProfilePanel({ st, set, tab: tab0 = 'perfil' }) {
  const [tab, setTab] = useState(tab0);
  useEffect(() => setTab(tab0), [tab0]);
  return <div className="space-y-4">
    <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-stone-200/70 dark:bg-white/10" role="tablist">{[['perfil', 'Mi perfil'], ['hist', 'Historial'], ['rank', 'Ranking']].map(([k, l]) => <button type="button" role="tab" aria-selected={tab === k} key={k} onClick={() => setTab(k)} className={`min-h-11 rounded-xl font-bold text-sm ${tab === k ? 'bg-white dark:bg-white/15 shadow' : 'opacity-70'}`}>{l}</button>)}</div>
    {tab === 'rank' ? <RankingPanel st={st} /> : tab === 'hist' ? <HistoryPanel st={st} set={set} /> : <ProfileBody st={st} set={set} />}
  </div>;
}
/* Nombre de usuario y vestuario */
function Identity({ st, set }) {
  const solo = st.players.find(p => p.id === st.soloId);
  const [nm, setNm] = useState(st.me?.nm || (solo && !['Tú', 'Jugador 1'].includes(solo.name) ? solo.name : ''));
  const [open, setOpen] = useState(false);
  useEffect(() => { if (st.me && st.me.nm !== nm.trim()) setNm(st.me.nm); }, [st.me?.nm]);   // puede llegar de otro dispositivo
  const emo = isDino(solo?.emo) ? solo.emo : isDino(st.me?.emo) ? st.me.emo : DEFAULT_DINO;
  return <section className="space-y-2">
    <div className="flex items-center gap-3">
      <Avatar p={{ name: nm || 'Tú', color: solo?.color || '#f43f5e', emo }} size={72} />
      <label className="flex-1 min-w-0"><span className="block text-xs font-bold text-stone-600 dark:text-slate-400 mb-1">Nombre de usuario</span>
        <input value={nm} onChange={e => { const v = e.target.value.slice(0, 16); setNm(v); set(s => applyProfile(s, { nm: v.trim(), emo })); }} placeholder="Pon tu nombre" maxLength={16} autoComplete="off" enterKeyHint="done"
          className="w-full h-12 px-4 rounded-2xl bg-stone-100 dark:bg-white/10 outline-none focus:ring-2 ring-emerald-400 text-base font-bold" /></label>
    </div>
    <button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)} className="w-full min-h-12 rounded-2xl bg-emerald-700 text-white font-bold">{open ? 'Cerrar el vestuario' : 'Vestuario: vestir a mi dino'}</button>
    {open && <Vestuario st={st} value={emo} onChange={e => set(s => applyProfile(s, { nm: s.me ? s.me.nm : nm.trim(), emo: e }))} />}
  </section>;
}

/* Cuántas preguntas distintas de cada banco le han salido ya */
function BankPanel({ st }) {
  const [datos] = useDatos();
  if (datos === 'cargando' || datos === 'error') return null;
  const rows = ['g4', 'g3', 'g2', 'g1', 'g11', 'g23'].map(g => ({ g, ...bankProgress(BASE[g], st.seen?.[g]) })).filter(r => r.total > 0);
  const seen = rows.reduce((a, r) => a + r.n, 0), total = rows.reduce((a, r) => a + r.total, 0);
  const pct = (n, t) => n > 0 && n * 100 < t ? '<1%' : Math.floor(100 * n / t) + '%';
  return <section className="space-y-2">
    <h3 className="font-display text-base font-bold">Preguntas que ya te han salido <span className="font-normal text-stone-600 dark:text-slate-400">({pct(seen, total)})</span></h3>
    <div className="space-y-1.5">{rows.map(r => <div key={r.g} className="p-3 rounded-2xl bg-stone-100 dark:bg-white/5">
      <div className="flex items-center gap-2"><span className="font-bold truncate">{titleOf(r.g)}</span><span className="ml-auto text-xs text-stone-600 dark:text-slate-400 tabular-nums">{fmt(r.n)} de {fmt(r.total)}</span><span className="font-extrabold tabular-nums">{pct(r.n, r.total)}</span></div>
      <div className="mt-1.5 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-clip"><div className="h-full bg-sky-500" style={{ width: 100 * r.n / r.total + '%' }} /></div></div>)}</div>
  </section>;
}

function ProfileBody({ st, set }) {
  const { toast, confirm } = useUI();
  const T = totals(st); const acc = T.q ? Math.round(100 * T.c / T.q) : null;
  const rows = GAMES.map(g => ({ g, s: { ...emptyS(), ...(st.stats?.[g.id] || {}) }, e: st.elo?.[g.id] })).filter(r => r.s.q > 0 || r.s.og > 0 || r.e);
  const ach = st.ach || {}; const got = ACHIEVEMENTS.filter(a => ach[a.id]).length;
  const nrep = (st.reports || []).length;
  const copy = async () => { try { await navigator.clipboard.writeText(reportsText(st)); toast('Lista de reportes copiada.', 'ok'); } catch (e) { toast('No se pudo copiar.'); } };
  return <div className="space-y-6 text-sm">
    <Identity st={st} set={set} />
    <SyncPanel st={st} set={set} />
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
    <BankPanel st={st} />
    {weakCats(st.stats).length > 0 && <section className="space-y-2">
      <h3 className="font-display text-base font-bold">En qué fallas más</h3>
      <div className="space-y-1.5">{weakCats(st.stats).slice(0, 6).map(w => <div key={w.g + w.cat} className="p-3 rounded-2xl bg-stone-100 dark:bg-white/5 flex items-center gap-2">
        <div className="flex-1 min-w-0"><div className="font-bold truncate">{w.cat}</div><div className="text-xs text-stone-600 dark:text-slate-400">{titleOf(w.g)} · {w.c} de {w.q} ({w.a}%)</div></div>
        {(st.missed?.[w.g] || []).length > 0 && <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('sbl:repasar', { detail: w.g }))} className="min-h-11 px-3 rounded-xl bg-violet-600 text-white font-bold text-xs">Repasar fallos</button>}</div>)}</div>
    </section>}
    <section className="space-y-2">
      <h3 className="font-display text-base font-bold">Logros <span className="font-normal text-stone-600 dark:text-slate-400">({got}/{ACHIEVEMENTS.length})</span></h3>
      <div className="grid grid-cols-2 gap-2">{ACHIEVEMENTS.map(a => { const on = !!ach[a.id];
        return <div key={a.id} className={`p-3 rounded-2xl border ${on ? 'border-amber-400/60 bg-amber-400/10' : 'border-transparent bg-stone-100 dark:bg-white/5 opacity-60'}`}>
          <div className="flex items-center gap-2"><span className="text-2xl" aria-hidden="true">{on ? a.ico : <Lock className="w-5 h-5" />}</span><span className="font-bold leading-tight">{a.t}</span></div>
          <p className="mt-1 text-xs text-stone-600 dark:text-slate-400">{a.d}</p>
          <p className="mt-1 text-xs font-bold">🎁 {prendaDe(a.id)}</p></div>; })}</div>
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
