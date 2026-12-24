import React, { useEffect, useState } from 'react';
import { Lock, Check } from 'lucide-react';
import { RUTAS, EXAMEN, aprobado, hechas, montarExamen, apuntarExamen } from './rutas.js';
import { applyAnswers, bumpStreak } from './aprender.js';
import { PREMIOS } from './ropa.js';
import { DinoIcon, SLOTS, outfitOf, emoOf, DEFAULT_DINO, isDino } from './DinoIcon.jsx';
import { ShareButton } from './share.jsx';
import { applyProfile } from './profile.js';
import { INK, CARD, BTN, SERIF, Back, Stars, Kicker, Quiz, loadLesson } from './Aprender.jsx';

const premioDe = ruta => { const [s, n] = PREMIOS['ruta_' + ruta.id].split(':').map(Number); return { s, n, nombre: SLOTS[s][1][n][0] }; };
const miDino = st => { const solo = (st.players || []).find(p => p.id === st.soloId); return isDino(solo?.emo) ? solo.emo : isDino(st.me?.emo) ? st.me.emo : DEFAULT_DINO; };
const conPremio = (st, ruta) => { const p = premioDe(ruta), o = outfitOf(miDino(st)) || [0, 0, 0, 0]; return emoOf(o.map((v, i) => i === p.s ? p.n : v)); };
const Barra = ({ n, total }) => <span className="block h-3 rounded-full border-2 border-[#111] bg-white overflow-hidden" role="progressbar" aria-valuenow={n} aria-valuemin={0} aria-valuemax={total}><span className="block h-full bg-[#111]" style={{ width: `${100 * n / total}%` }} /></span>;

export function RutasPortada({ st, open }) {
  return <section aria-label="Rutas con examen" className="border-b-2 border-[#111] pb-5">
    <h2 className="text-2xl font-black" style={SERIF}>Rutas con examen</h2>
    <p className="text-sm mb-3">Sigue las lecciones en orden, aprueba el examen y gana un diploma y una prenda para tu dino.</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{RUTAS.map(r => { const n = hechas(st.learn, r), ok = st.learn?.rutas?.[r.id];
      return <button type="button" key={r.id} data-ruta={r.id} onClick={() => open(r.id)} className={`flex items-center gap-3 text-left rounded-2xl p-3 ${INK}`} style={{ background: r.c }}>
        <DinoIcon id={conPremio(st, r)} className="w-16 h-16 shrink-0" />
        <span className="flex-1 min-w-0"><span className="block font-black leading-tight" style={SERIF}>{r.t}</span>
          <span className="block text-xs font-semibold mb-1">{ok ? '🎓 Diploma conseguido' : `${n} de ${r.ls.length} lecciones`}</span>
          <Barra n={ok ? r.ls.length : n} total={r.ls.length} /></span></button>; })}</div>
  </section>;
}

export function Ruta({ id, st, set, back, start }) {
  const r = RUTAS.find(x => x.id === id), premio = premioDe(r);
  const [ls, setLs] = useState(null); const [err, setErr] = useState(false);
  const [examen, setExamen] = useState(null); const [nota, setNota] = useState(null);
  useEffect(() => { Promise.all(r.ls.map(loadLesson)).then(setLs, () => setErr(true)); }, [id]);
  const n = hechas(st.learn, r), lista = n === r.ls.length, ok = st.learn?.rutas?.[id], siguiente = r.ls.find(l => !st.learn?.done?.[l]);
  const empezar = () => { setNota(null); setExamen(montarExamen(ls)); window.scrollTo({ top: 0 }); };
  const fin = res => { const hits = res.filter(x => x.ok).length; setExamen(null); setNota({ hits, total: res.length }); window.scrollTo({ top: 0 });
    set(s => ({ ...s, learn: apuntarExamen(applyAnswers(s.learn, res), id, hits, res.length), streak: bumpStreak(s.streak) })); };
  if (examen) return <div className="space-y-4 max-w-md mx-auto"><Back onClick={() => setExamen(null)}>Dejar el examen</Back>
    <p className="text-sm font-bold">Examen final · {r.t} · apruebas con {Math.ceil(examen.length * 0.8)} de {examen.length}</p>
    <Quiz items={examen} st={st} set={set} done={fin} /></div>;
  const solo = (st.players || []).find(p => p.id === st.soloId);
  const propio = st.me?.nm || (solo && !['Tú', 'Jugador 1'].includes(solo.name) ? solo.name : '');
  const nombre = propio || 'Sabelotodo';
  const puesta = outfitOf(miDino(st))?.[premio.s] === premio.n;
  const ponerme = () => set(s => applyProfile(s, { nm: propio, emo: conPremio(s, r) }));
  return <div className="space-y-4 max-w-md mx-auto"><Back onClick={back}>Aprender</Back>
    <header><Kicker>Ruta</Kicker><h1 className="text-3xl font-black leading-tight" style={SERIF}>{r.t}</h1><p style={SERIF}>{r.d}</p></header>
    <div><p className="text-sm font-bold mb-1">{n} de {r.ls.length} lecciones</p><Barra n={n} total={r.ls.length} /></div>
    {nota && !aprobado(nota.hits, nota.total) && <div className={`${CARD} p-4 text-center space-y-1`} role="status"><p className="font-display text-2xl font-extrabold">{nota.hits} de {nota.total}</p>
      <p>Casi. Para aprobar necesitas {Math.ceil(nota.total * 0.8)}. Lo que has fallado volverá mañana en Repaso y puedes repetir el examen cuando quieras.</p></div>}
    {ok && <section aria-label="Diploma" className="rounded-2xl bg-[#FFF3D6] border-[6px] border-double border-[#111] text-[#111] p-4 text-center space-y-1">
      <p className="text-xs font-extrabold uppercase tracking-widest">Sabelotodos · Diploma</p>
      <DinoIcon id={conPremio(st, r)} className="w-36 h-36 mx-auto" />
      <p className="text-2xl font-black" style={SERIF}>{nombre}</p>
      <p style={SERIF}>ha completado la ruta <b>{r.t}</b></p>
      <p className="text-sm">Examen: {ok.hits} de {ok.total} · {ok.d.split('-').reverse().join('-')}</p>
      <p className="text-sm font-semibold">Prenda ganada: {premio.nombre}</p>
      <div className="flex flex-col gap-2 pt-2">
        <button type="button" onClick={ponerme} disabled={puesta} className={`${BTN} bg-[#FFD23F]`}>{puesta ? 'La llevas puesta ✓' : 'Ponérmela'}</button>
        <ShareButton emo={conPremio(st, r)} card={{ game: 'Diploma', title: nombre, big: `${ok.hits}/${ok.total}`, lines: [r.t] }} text={`Tengo el diploma «${r.t}» en Sabelotodos (${ok.hits}/${ok.total}).`} className={`${BTN} bg-white flex items-center justify-center gap-2`}>Compartir diploma</ShareButton>
      </div></section>}
    <ol className="space-y-3">{r.ls.map((l, i) => { const d = st.learn?.done?.[l], titulo = ls?.[i]?.title || '…';
      return <li key={l}><button type="button" data-leccion={l} onClick={() => start(l)} className={`${BTN} flex items-center gap-3 text-left ${d ? 'bg-[#9BE38A]' : l === siguiente ? 'bg-[#FFD23F]' : 'bg-white'}`}>
        <span className="w-7 h-7 shrink-0 rounded-full border-2 border-[#111] bg-white grid place-items-center text-sm font-black">{d ? <Check className="w-4 h-4" /> : i + 1}</span>
        <span className="flex-1">{titulo}</span>{d ? <Stars n={d.stars} /> : <span className="text-sm">{l === siguiente ? 'Sigue aquí →' : 'Leer'}</span>}</button></li>; })}</ol>
    {err && <p className="font-bold">No se pudieron cargar las lecciones. Comprueba la conexión.</p>}
    <button type="button" data-examen disabled={!lista || !ls} onClick={empezar} className={`${BTN} flex items-center justify-center gap-2 !bg-[#111] !text-white disabled:opacity-40`}>
      {!lista && <Lock className="w-4 h-4" />}{ok ? 'Repetir el examen' : `Examen final (${EXAMEN} preguntas)`}</button>
    {!lista && <p className="text-sm text-center">El examen se abre al terminar el mini test de las {r.ls.length} lecciones.</p>}
    {!ok && <p className="text-sm text-center">Premio: diploma y «{premio.nombre}» para tu dino.</p>}
  </div>;
}
