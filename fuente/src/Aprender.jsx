import React, { useEffect, useMemo, useState } from 'react';
import * as NET from './net.js';
import { ChevronLeft, Search, Star, Check, X } from 'lucide-react';
import { FAMILIAS, LISTAS, PORTADA, PUBLICADOS } from './temas.js';
import { applyAnswers, finishLesson, dueKeys, bumpStreak, starsFor } from './aprender.js';
import { addReport, hasReport } from './profile.js';
import { ReportButton } from './Perfil.jsx';
import { AvisoReto, TarjetaDuelo } from './Duelo.jsx';
import { nuevaClave, segundos } from './duelo.js';
import { Mascot, Flag, useUI } from './ui.jsx';
import { sfx } from './core.js';
import { RutasPortada, Ruta } from './Rutas.jsx';
import Linea from './Linea.jsx';
import { Escuchar } from './Escuchar.jsx';

const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const INK = 'border-[3px] border-[#111] text-[#111] shadow-[4px_4px_0_#111]';
export const CARD = `rounded-3xl bg-white ${INK}`;
export const BTN = `w-full min-h-12 px-4 py-2 rounded-2xl font-bold ${INK}`;
const cache = {};
export const loadLesson = async id => cache[id] || (cache[id] = await fetch(`aprender/lecciones/${id}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }));
export const Stars = ({ n }) => <span className="inline-flex" aria-label={`${n} de 3 estrellas`}>{[1, 2, 3].map(i => <Star key={i} className="w-4 h-4" fill={i <= n ? '#111' : 'none'} />)}</span>;
export const Back = ({ onClick, children }) => <button type="button" onClick={onClick} className="min-h-11 inline-flex items-center gap-1 font-bold"><ChevronLeft className="w-5 h-5" />{children}</button>;

/* ---------- portada ---------- */
export const PAPER = `rounded-2xl bg-[#FFFDF5] ${INK}`;
export const SERIF = { fontFamily: 'Georgia, "Times New Roman", serif' };
const lessonsOf = n => FAMILIAS.flatMap(f => f.temas).find(t => t.n === n).l.map(l => [l, LISTAS[n + '/' + l]]).filter(x => x[1]);
export const Kicker = ({ children }) => <p className="text-[11px] font-extrabold uppercase tracking-widest">{children}</p>;
/* Una cosa al día: sale de las lecciones ya publicadas (con sus fuentes); cambia a medianoche y recorre todas antes de repetir */
const ALL = PUBLICADOS.flatMap(([n]) => lessonsOf(n).map(([, id]) => [id, n]));
const gcd = (a, b) => b ? gcd(b, a % b) : a;
let STEP = 29; while (gcd(STEP, ALL.length) > 1) STEP++;
function Daily({ openLesson }) {
  const d = new Date(), day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const [id, tema] = ALL[(day * STEP) % ALL.length];
  const [item, setItem] = useState(null);
  useEffect(() => { if (location.protocol === 'file:') return; let on = true; loadLesson(id).then(l => { const ss = l.article?.sections || []; const s = ss[Math.floor(day / ALL.length) % ss.length]; if (on && s) setItem({ id, kicker: l.title, h: s.h, p: s.p[0] }); }).catch(() => {}); return () => { on = false; }; }, [id]);
  if (!item || item.id !== id) return null;
  return <section aria-label="Una cosa al día" className={`${CARD} !bg-[#FFD23F] p-4 sm:p-5`}>
    <Kicker>Una cosa al día · {item.kicker}</Kicker>
    <h2 className="text-2xl font-black leading-tight my-1" style={SERIF}>{item.h}</h2>
    <p className="text-base sm:text-lg" style={SERIF}>{item.p}</p>
    <button type="button" onClick={() => openLesson(id, tema)} className="min-h-11 font-extrabold underline">Leer la lección →</button>
  </section>;
}
function Catalog({ st, q, setQ, openTopic, openLesson, openRuta, openLinea, review, due }) {
  const f = fold(q.trim());
  const fams = FAMILIAS.map(x => ({ ...x, temas: x.temas.filter(t => !f || fold(t.n + ' ' + t.l.join(' ')).includes(f)) })).filter(x => x.temas.length);
  const done = st.learn?.done || {};
  const hoy = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return <div className={`${PAPER} p-4 sm:p-7 space-y-6`}>
    <header className="text-center border-b-4 border-double border-[#111] pb-3">
      <h1 className="text-4xl sm:text-6xl font-black tracking-tight" style={SERIF}>Aprender</h1>
      <p className="text-xs font-semibold uppercase mt-1">{hoy} · Lecciones con fuentes y mini test</p></header>
    <div className="flex flex-col sm:flex-row gap-3">
      <label className="relative block flex-1"><span className="sr-only">Buscar tema</span><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] pointer-events-none" />
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar tema..." className="w-full h-11 pl-10 pr-3 rounded-xl bg-white text-[#111] border-2 border-[#111] text-base" /></label>
      {due > 0 && <button type="button" onClick={review} className={`${BTN} sm:!w-auto bg-[#FF9ECB]`}>Repaso: {due} {due === 1 ? 'pregunta te espera' : 'preguntas te esperan'}</button>}</div>
    {!f && <>
      <Daily openLesson={openLesson} />
      <button type="button" onClick={() => openLesson(PORTADA.id, PORTADA.tema)} className="grid md:grid-cols-[3fr_2fr] gap-4 md:gap-6 text-left w-full border-b-2 border-[#111] pb-5">
        <span className="block"><Kicker>{PORTADA.kicker}</Kicker>
          <span className="block text-3xl sm:text-4xl font-black leading-tight my-1" style={SERIF}>{PORTADA.headline}</span>
          <span className="block text-base sm:text-lg" style={SERIF}>{PORTADA.standfirst}</span>
          <span className="inline-block mt-3 font-extrabold underline">Leer el reportaje →</span></span>
        <img src={PORTADA.img} alt="" className="w-full max-w-sm mx-auto rounded-lg border-2 border-[#111] self-start" /></button>
      <RutasPortada st={st} open={openRuta} />
      <button type="button" onClick={openLinea} className={`${BTN} bg-[#8FD3FF] text-left flex items-center justify-between gap-3`}><span><span className="block text-xl font-black" style={SERIF}>Línea del tiempo</span><span className="block text-sm font-semibold">¿Qué pasaba en China mientras Roma crecía?</span></span><span aria-hidden="true">→</span></button>
      <section aria-label="Ya disponibles" className="sm:columns-2 lg:columns-3 gap-6">{PUBLICADOS.map(([n, thumb]) => { const ls = lessonsOf(n);
        return <div key={n} className="break-inside-avoid mb-6">
          <button type="button" onClick={() => openTopic(n)} className="w-full text-left border-y-2 border-[#111] py-1 font-black uppercase text-sm min-h-9">{n}</button>
          {thumb && <img src={`aprender/img/${thumb}.jpg`} alt="" loading="lazy" className="w-full h-28 object-cover rounded-lg border-2 border-[#111] mt-2" />}
          <ul>{ls.map(([l, id]) => <li key={id} className="border-b border-[#111]/25"><button type="button" onClick={() => openLesson(id, n)} className="w-full min-h-11 py-1.5 flex items-center justify-between gap-2 text-left font-semibold" style={SERIF}>
            <span>{l}</span>{done[id] ? <Stars n={done[id].stars} /> : <span aria-hidden="true">→</span>}</button></li>)}</ul></div>; })}</section></>}
    <details key={f ? 'b' : 'p'} open={!!f} className="border-t-4 border-double border-[#111] pt-3 space-y-3">
      <summary className="text-2xl font-black cursor-pointer min-h-11" style={SERIF}>{f ? 'Resultados' : 'Próximamente: más temas'}</summary>
      {fams.map(fam => <div key={fam.n}><Kicker>{fam.n}</Kicker><div className="flex flex-wrap gap-2 mt-1.5">{fam.temas.filter(t => f || !lessonsOf(t.n).length).map(t =>
        <button type="button" key={t.n} onClick={() => openTopic(t.n)} style={{ background: fam.c }} className="min-h-9 px-3 rounded-full border-2 border-[#111] text-sm font-semibold">{t.n}</button>)}</div></div>)}
      {!fams.length && <p>No hay ningún tema con «{q}».</p>}</details>
  </div>;
}
function Topic({ st, name, back, start }) {
  const t = FAMILIAS.flatMap(f => f.temas).find(x => x.n === name);
  return <div className="space-y-4 max-w-md mx-auto"><Back onClick={back}>Todos los temas</Back><h1 className="font-display text-2xl font-extrabold">{t.n}</h1>
    {t.l.map((n, i) => { const id = LISTAS[t.n + '/' + n], d = id && st.learn?.done?.[id];
      return <button type="button" key={n} disabled={!id} onClick={() => start(id)} className={`${BTN} flex items-center justify-between text-left ${id ? 'bg-[#FFD23F]' : 'bg-white opacity-60'}`}>
        <span>{i + 1} · {n}</span><span className="text-sm">{d ? <Stars n={d.stars} /> : id ? 'Empezar' : 'Pronto'}</span></button>; })}
  </div>;
}

/* ---------- tarjetas de una lección ---------- */
function Picture({ image, onTap, mark }) {
  const [bad, setBad] = useState(false);
  if (bad) return <div className="rounded-2xl border-2 border-[#111] p-6 text-center text-sm">No se pudo cargar la imagen. Comprueba la conexión.</div>;
  return <figure><div className="relative w-fit mx-auto">
    <img src={image.src} alt={image.alt} onError={() => setBad(true)} onClick={onTap} className={`block w-auto max-w-full max-h-[340px] rounded-2xl border-2 border-[#111] ${onTap ? 'cursor-crosshair' : ''}`} />
    {mark && <span className="absolute rounded-full border-4 border-[#FF2D55] pointer-events-none" style={{ left: `${mark[0]}%`, top: `${mark[1]}%`, width: `${mark[2]}%`, height: `${mark[3]}%` }} />}
  </div><figcaption className="text-[11px] mt-1">{image.credit}</figcaption></figure>;
}
function LessonCard({ c, lesson, ready }) {
  const [state, setState] = useState(null);       // look: true/false · truth: respuesta · order: elegidos
  const shuffled = useMemo(() => c.type === 'order' ? [...c.items.slice(1), c.items[0]] : [], [c]);
  useEffect(() => { if (c.type === 'text') ready(); }, []);
  const tap = e => { const r = e.currentTarget.getBoundingClientRect(), x = 100 * (e.clientX - r.left) / r.width, y = 100 * (e.clientY - r.top) / r.height, [hx, hy, w, h] = c.hit;
    const ok = x >= hx && x <= hx + w && y >= hy && y <= hy + h; setState(ok); if (ok) ready(); };
  const picked = c.type === 'order' ? state || [] : [];
  return <div className={`${CARD} p-4 space-y-3`}>
    <h2 className="font-display text-xl font-extrabold">{c.title}</h2><p>{c.text}</p>
    {c.type === 'text' && lesson.image && <Picture image={lesson.image} />}
    {c.flags && <div className="flex flex-wrap gap-2">{c.flags.map(f => <Flag key={f} iso={f} className="h-12" />)}</div>}
    {c.type === 'look' && <><Picture image={lesson.image} onTap={tap} mark={state ? c.hit : null} />
      {state === false && <p className="font-bold">Ahí no. Prueba otra vez.</p>}{state && <p className="font-bold">¡Eso es! {c.done}</p>}
      {!state && <button type="button" onClick={() => { setState(true); ready(); }} className="min-h-11 underline text-sm font-semibold">No lo encuentro: enséñamelo</button>}</>}
    {c.type === 'choice' && <>{c.options.map((o, k) => <button type="button" key={o} aria-pressed={state === k} onClick={() => { setState(k); ready(); }} className={`${BTN} text-left ${state === k ? 'bg-[#C3A6FF]' : 'bg-white'}`}>{o}</button>)}
      {state !== null && <p className="font-bold">{c.reply}</p>}</>}
    {c.type === 'truth' && <><div className="grid grid-cols-2 gap-3">{[true, false].map(v => <button type="button" key={String(v)} disabled={state !== null} onClick={() => { setState(v); ready(); }} className={`${BTN} ${state === null ? 'bg-white' : v === c.answer ? 'bg-[#9BE38A]' : state === v ? 'bg-[#FF8F6B]' : 'bg-white'}`}>{v ? 'Verdadero' : 'Falso'}</button>)}</div>
      {state !== null && <p className="font-bold">{c.why}</p>}</>}
    {c.type === 'order' && <div className="space-y-2">{shuffled.map(it => { const n = picked.indexOf(it);
      return <button type="button" key={it} disabled={n >= 0} onClick={() => { if (c.items[picked.length] !== it) return setState([]); const next = [...picked, it]; setState(next); if (next.length === c.items.length) ready(); }} className={`${BTN} text-left ${n >= 0 ? 'bg-[#9BE38A]' : 'bg-white'}`}>{n >= 0 ? `${n + 1}. ` : ''}{it}</button>; })}
      <p className="text-sm">{picked.length === c.items.length ? '¡Orden correcto!' : 'Toca en orden. Si te equivocas, se vuelve a empezar.'}</p></div>}
  </div>;
}

/* ---------- test y repaso ---------- */
export function Quiz({ items, st, set, done }) {          // items: [{key, q, o, a, x, sources}]
  const { toast } = useUI();
  const [i, setI] = useState(0); const [sel, setSel] = useState(null); const [res, setRes] = useState([]);
  const it = items[i], rid = 'ap-' + it.key.replace(':', '-');
  const t0 = React.useRef(Date.now());
  const pick = k => { if (sel !== null) return; setSel(k); const ok = k === it.a; sfx(ok ? 'ok' : 'bad', st.sound); setRes(r => [...r, { key: it.key, ok, ms: Date.now() - t0.current }]); };
  return <div className="space-y-3">
    <div className="h-3 rounded-full border-2 border-[#111] bg-white overflow-hidden" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={items.length}><div className="h-full bg-[#111]" style={{ width: `${100 * (i + 1) / items.length}%` }} /></div>
    <p className="font-bold text-lg">{it.q}</p>
    {it.o.map((o, k) => <button type="button" key={o} onClick={() => pick(k)} aria-disabled={sel !== null} className={`${BTN} flex items-center justify-between text-left ${sel === null ? 'bg-white' : k === it.a ? 'bg-[#9BE38A]' : k === sel ? 'bg-[#FF8F6B]' : 'bg-white'}`}>{o}{sel !== null && k === it.a && <Check className="w-5 h-5" />}{sel === k && k !== it.a && <X className="w-5 h-5" />}</button>)}
    {sel !== null && <><p className="text-sm">{it.x}</p>
      <ReportButton key={rid} st={st} gid="aprender" id={rid} q={it.q} a={it.o[it.a]} onReport={why => { set(s => addReport(s, { g: 'aprender', id: rid, why, q: it.q, a: it.o[it.a], t: Date.now() })); NET.sendReport('g99', 'ap-' + it.key, why, it.q).then(ok => toast(ok ? 'Gracias: reporte enviado.' : 'Reporte guardado en este dispositivo.', 'ok')).catch(() => toast('Reporte guardado en este dispositivo (no se pudo enviar ahora).', 'ok')); }} />
      <button type="button" onClick={() => { if (i + 1 < items.length) { setI(i + 1); setSel(null); t0.current = Date.now(); } else done(res); }} className={`${BTN} !bg-[#111] !text-white`}>{i + 1 < items.length ? 'Siguiente' : 'Ver resultado'}</button></>}
  </div>;
}
const Sources = ({ lesson }) => <div className="text-xs space-y-1 pt-3"><p className="font-bold">Fuentes (consultadas el {lesson.checked.split('-').reverse().join('-')})</p>
  {lesson.sources.map(s => <a key={s.u} href={s.u} target="_blank" rel="noreferrer" className="block underline min-h-6">{s.t}</a>)}</div>;
/* ---------- lección en formato periódico ---------- */
function Article({ l, back, test, reto }) {
  const a = l.article, noop = () => {};
  const lead = l.cards.findIndex(c => c.type === 'look');     // si hay «búscalo», la foto de arriba es la del juego (no se repite)
  return <article className={`${PAPER} p-4 sm:p-8 space-y-5`}>
    <Back onClick={back}>Salir</Back>
    {reto && <AvisoReto d={reto} />}
    <header className="border-b-4 border-double border-[#111] pb-4"><Kicker>{a.kicker} · {l.minutes} min</Kicker>
      <h1 className="text-3xl sm:text-5xl font-black leading-tight my-2" style={SERIF}>{a.headline}</h1>
      <p className="text-lg sm:text-xl italic max-w-3xl" style={SERIF}>{a.standfirst}</p></header>
    <Escuchar textos={[a.headline, a.standfirst, ...a.sections.flatMap(s => [s.h.replace(/\.?$/, '.'), ...s.p])]} />
    <div className={l.image ? 'grid md:grid-cols-2 gap-4 md:gap-6 items-start' : ''}>
      {lead >= 0 ? <LessonCard c={l.cards[lead]} lesson={l} ready={noop} /> : l.image && <Picture image={l.image} />}
      <aside className="rounded-xl bg-[#FFD23F] border-2 border-[#111] p-3"><h2 className="font-black uppercase text-sm border-b-2 border-[#111] pb-1">En datos</h2>
        <dl className={`text-sm ${l.image ? '' : 'sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-x-4'}`}>{a.facts.map(([k, v]) => <div key={k} className="py-1.5 border-b border-[#111]/30 last:border-0"><dt className="font-extrabold">{k}</dt><dd>{v}</dd></div>)}</dl></aside></div>
    <div className="md:columns-2 gap-8 [column-rule:1px_solid_#1115]">{a.sections.map(sec => <section key={sec.h} className="mb-5">
      <h2 className="text-xl font-black mb-1.5 break-after-avoid" style={SERIF}>{sec.h}</h2>
      {sec.img && <figure className="break-inside-avoid mb-2.5 w-fit mx-auto"><img src={sec.img.src} alt={sec.img.alt} loading="lazy" className="block mx-auto w-auto max-w-full max-h-[150px] rounded-lg border-2 border-[#111]" /><figcaption className="text-[11px] mt-1 max-w-[280px] mx-auto text-center">{sec.img.credit}</figcaption></figure>}
      {sec.p.map(t => <p key={t} className="mb-2.5 leading-relaxed" style={SERIF}>{t}</p>)}
      {sec.flags && <div className="flex flex-wrap gap-2 mb-2.5">{sec.flags.map(f => <Flag key={f} iso={f} className="h-12" />)}</div>}
      {sec.card != null && sec.card !== lead && l.cards[sec.card].type !== 'text' && <div className="break-inside-avoid max-w-md"><LessonCard c={l.cards[sec.card]} lesson={l} ready={noop} /></div>}</section>)}</div>
    <button type="button" onClick={test} className={`${BTN} !bg-[#111] !text-white max-w-md mx-auto block`}>Ponte a prueba ({l.quiz.length} preguntas)</button>
    {!reto && <p className="text-center text-sm font-semibold">Al terminar el test podrás retar a un amigo con esta lección.</p>}
    <Sources lesson={l} />
  </article>;
}
export function Lesson({ id, st, set, back, reto, top = () => window.scrollTo({ top: 0 }) }) {
  const [l, setL] = useState(null); const [err, setErr] = useState(false); const [i, setI] = useState(0); const [ok, setOk] = useState(false); const [result, setResult] = useState(null); const [mio, setMio] = useState(null);
  const [clave] = useState(() => reto?.k || nuevaClave());
  const [previo] = useState(() => reto && st.learn?.retos?.[reto.k]);   // ya jugado antes de abrirlo: cuenta aquella marca
  useEffect(() => { loadLesson(id).then(setL, () => setErr(true)); }, [id]);
  if (err) return <div className="space-y-3 max-w-md mx-auto"><Back onClick={back}>Volver</Back><p>No se pudo abrir la lección. Comprueba la conexión (la copia descargada de la web no incluye las lecciones).</p></div>;
  if (!l) return <p className="text-center py-10">Cargando…</p>;
  const art = l.article, n = art ? 1 : l.cards.length, testing = i >= n;
  const finish = res => { const hits = res.filter(r => r.ok).length; setResult(hits);
    const marca = { h: hits, s: segundos(res) }; setMio(marca);
    set(s => { const learn = finishLesson(applyAnswers(s.learn, res), l.id, hits, res.length), ya = learn.retos?.[clave];
      return { ...s, learn: ya ? learn : { ...learn, retos: { ...(learn.retos || {}), [clave]: { ...marca, q: res.length, yo: !reto } } }, streak: bumpStreak(s.streak) }; }); };
  // respuesta a mi reto, o un reto que ya jugué: se ve el marcador sin repetir el test
  const soyA = !!reto && (previo?.yo || !!reto.b);
  if (reto && i === 0 && result === null && (previo || reto.b)) return <div className="space-y-4 max-w-md mx-auto"><Back onClick={back}>Salir</Back>
    <p className="text-sm font-bold">{l.title} · Duelo</p>
    {previo?.yo && !reto.b ? <TarjetaDuelo mio={previo} id={l.id} clave={clave} q={previo.q} titulo={l.title} st={st} set={set} />
      : <TarjetaDuelo d={reto} mio={previo} soyA={soyA} id={l.id} clave={clave} q={previo?.q || reto.q} titulo={l.title} st={st} set={set} />}
    <button type="button" onClick={() => setI(-1)} className={`${BTN} bg-white`}>Leer la lección</button></div>;
  if (art && !testing && result === null) return <Article l={l} back={back} reto={reto && !previo && !reto.b ? reto : null} test={() => { setI(1); top(); }} />;
  return <div className="space-y-4 max-w-md mx-auto"><Back onClick={back}>Salir</Back>
    <p className="text-sm font-bold">{l.title} · {result !== null ? 'Resultado' : testing ? 'Mini test' : `${i + 1} de ${n}`}</p>
    {result !== null ? <div className={`${CARD} p-5 text-center space-y-3`}><p className="font-display text-3xl font-extrabold">{result} de {l.quiz.length}</p><Stars n={starsFor(result, l.quiz.length)} />
        <p>{result === l.quiz.length ? '¡Todo bien!' : 'Lo que has fallado volverá mañana en Repaso.'}</p><button type="button" onClick={back} className={`${BTN} bg-[#FFD23F]`}>Terminar</button>
        {mio && <TarjetaDuelo d={reto && !previo && !reto.b ? reto : null} mio={mio} id={l.id} clave={clave} q={l.quiz.length} titulo={l.title} st={st} set={set} />}</div>
      : testing ? <Quiz items={l.quiz.map((q, k) => ({ ...q, key: l.id + ':' + k }))} st={st} set={set} done={finish} />
      : <><LessonCard key={i} c={l.cards[i]} lesson={l} ready={() => setOk(true)} />
        <button type="button" disabled={!ok} onClick={() => { setOk(false); setI(i + 1); top(); }} className={`${BTN} !bg-[#111] !text-white disabled:opacity-40`}>{i + 1 < n ? 'Siguiente' : 'Ir al test'}</button></>}
    <Sources lesson={l} />
  </div>;
}
function Review({ st, set, back }) {
  const [items, setItems] = useState(null); const [end, setEnd] = useState(false);
  useEffect(() => { (async () => { const out = [];
    for (const key of dueKeys(st.learn)) { const [id, k] = key.split(':'); try { const l = await loadLesson(id); if (l.quiz[k]) out.push({ ...l.quiz[k], key }); } catch (e) { } }
    setItems(out); })(); }, []);
  return <div className="space-y-4 max-w-md mx-auto"><Back onClick={back}>Volver</Back><h1 className="font-display text-2xl font-extrabold">Repaso</h1>
    {!items ? <p>Cargando…</p> : end || !items.length ? <p className="font-bold">{end ? 'Repaso hecho.' : 'No hay nada que repasar ahora.'}</p>
      : <Quiz items={items} st={st} set={set} done={res => { setEnd(true); set(s => ({ ...s, learn: applyAnswers(s.learn, res), streak: bumpStreak(s.streak) })); }} />}
  </div>;
}

export default function Aprender({ st, set, reto, onReto }) {
  const [page, setPage] = useState({ k: 'home' }); const [q, setQ] = useState('');
  const [linea, setLinea] = useState({ zona: '', y: 100 });
  const go = p => { setPage(p); window.scrollTo({ top: 0 }); };
  useEffect(() => { if (!reto) return; const name = (ALL.find(x => x[0] === reto.id) || [])[1];
    if (name) go({ k: 'lesson', id: reto.id, name, reto }); onReto?.(); }, [reto]);
  if (page.k === 'topic') return <Topic st={st} name={page.name} back={() => go({ k: 'home' })} start={id => go({ k: 'lesson', id, name: page.name })} />;
  if (page.k === 'lesson') return <Lesson key={page.id + (page.reto?.k || '')} reto={page.reto} id={page.id} st={st} set={set} back={() => go(page.de || { k: 'topic', name: page.name })} />;
  if (page.k === 'ruta') return <Ruta key={page.id} id={page.id} st={st} set={set} back={() => go({ k: 'home' })} start={l => go({ k: 'lesson', id: l, de: page })} />;
  if (page.k === 'linea') return <Linea back={() => go({ k: 'home' })} zona={linea.zona} y={linea.y} setZona={zona => setLinea(v => ({ ...v, zona }))} setY={y => setLinea(v => ({ ...v, y }))} open={id => go({ k: 'lesson', id, de: page })} />;
  if (page.k === 'review') return <Review st={st} set={set} back={() => go({ k: 'home' })} />;
  return <Catalog st={st} q={q} setQ={setQ} due={dueKeys(st.learn).length} openLesson={(id, name) => go({ k: 'lesson', id, name })} openTopic={name => go({ k: 'topic', name })} review={() => go({ k: 'review' })} openRuta={id => go({ k: 'ruta', id })} openLinea={() => go({ k: 'linea' })} />;
}
