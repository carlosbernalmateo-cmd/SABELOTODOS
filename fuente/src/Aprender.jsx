import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Search, Star, Check, X } from 'lucide-react';
import { FAMILIAS, LISTAS } from './temas.js';
import { applyAnswers, finishLesson, dueKeys, bumpStreak, starsFor } from './aprender.js';
import { addReport, hasReport } from './profile.js';
import { ReportButton } from './Perfil.jsx';
import { Mascot, Flag } from './ui.jsx';
import { sfx } from './core.js';

const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const INK = 'border-[3px] border-[#111] text-[#111] shadow-[4px_4px_0_#111]';
const CARD = `rounded-3xl bg-white ${INK}`;
const BTN = `w-full min-h-12 px-4 py-2 rounded-2xl font-bold ${INK}`;
const cache = {};
const loadLesson = async id => cache[id] || (cache[id] = await fetch(`aprender/lecciones/${id}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }));
const Stars = ({ n }) => <span className="inline-flex" aria-label={`${n} de 3 estrellas`}>{[1, 2, 3].map(i => <Star key={i} className="w-4 h-4" fill={i <= n ? '#111' : 'none'} />)}</span>;
const Back = ({ onClick, children }) => <button type="button" onClick={onClick} className="min-h-11 inline-flex items-center gap-1 font-bold"><ChevronLeft className="w-5 h-5" />{children}</button>;

/* ---------- catálogo ---------- */
function Catalog({ st, q, setQ, openTopic, review, due }) {
  const f = fold(q.trim());
  const fams = FAMILIAS.map(x => ({ ...x, temas: x.temas.filter(t => !f || fold(t.n + ' ' + t.l.join(' ')).includes(f)) })).filter(x => x.temas.length);
  const done = st.learn?.done || {};
  return <div className="space-y-6">
    <div className="flex items-end justify-between gap-3"><div><h1 className="font-display text-3xl font-extrabold">Aprender</h1>
      <p className="text-sm">Lecciones cortas, con fuentes y un mini test.</p></div><Mascot aims={[-150, -130]} className="w-20 shrink-0" /></div>
    <label className="relative block"><span className="sr-only">Buscar tema</span><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] pointer-events-none" />
      <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar tema..." className="w-full h-11 pl-10 pr-3 rounded-xl bg-white text-[#111] border-2 border-[#111] text-base" /></label>
    {due > 0 && <button type="button" onClick={review} className={`${BTN} bg-[#FF9ECB]`}>Repaso: {due} {due === 1 ? 'pregunta te espera' : 'preguntas te esperan'}</button>}
    {!f && <section aria-label="Ya disponibles" className="space-y-2"><h2 className="text-xs font-bold uppercase">Ya disponibles</h2><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">{['Grandes civilizaciones', 'Sudamérica', 'Mirar un cuadro', 'Filosofía: grandes preguntas', 'Sistema solar', 'Cuerpo humano', 'Mitología'].map(n => { const ids = Object.entries(LISTAS).filter(([k]) => k.startsWith(n + '/')).map(([, id]) => id);
      return <button type="button" key={n} onClick={() => openTopic(n)} className={`${CARD} p-4 text-left`}><span className="block font-display text-lg font-extrabold">{n}</span><span className="text-sm">{ids.filter(id => done[id]).length} de {ids.length} hechas</span></button>; })}</div></section>}
    {fams.map(fam => <section key={fam.n}><h2 className="font-display text-xl font-extrabold mb-3">{fam.n}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">{fam.temas.map(t => {
        const ready = t.l.filter(n => LISTAS[t.n + '/' + n]).length;
        return <button type="button" key={t.n} onClick={() => openTopic(t.n)} style={{ background: fam.c }} className={`rounded-2xl p-3 text-left min-h-24 flex flex-col justify-between gap-2 ${INK}`}>
          <span className="font-extrabold leading-tight">{t.n}</span><span className="text-xs font-semibold">{ready ? `${ready} de ${t.l.length} listas` : 'Pronto'}</span></button>;
      })}</div></section>)}
    {!fams.length && <p>No hay ningún tema con «{q}».</p>}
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
  return <figure><div className="relative">
    <img src={image.src} alt={image.alt} onError={() => setBad(true)} onClick={onTap} className={`w-full rounded-2xl border-2 border-[#111] ${onTap ? 'cursor-crosshair' : ''}`} />
    {mark && <span className="absolute rounded-full border-4 border-[#FF2D55] pointer-events-none" style={{ left: `${mark[0]}%`, top: `${mark[1]}%`, width: `${mark[2]}%`, height: `${mark[3]}%` }} />}
  </div><figcaption className="text-[11px] mt-1">{image.credit}</figcaption></figure>;
}
function LessonCard({ c, lesson, ready }) {
  const [state, setState] = useState(null);       // look: true/false · truth: respuesta · order: elegidos
  const shuffled = useMemo(() => c.type === 'order' ? [c.items[1], c.items[2], c.items[0]] : [], [c]);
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
function Quiz({ items, st, set, done }) {          // items: [{key, q, o, a, x, sources}]
  const [i, setI] = useState(0); const [sel, setSel] = useState(null); const [res, setRes] = useState([]);
  const it = items[i], rid = 'ap-' + it.key.replace(':', '-');
  const pick = k => { if (sel !== null) return; setSel(k); const ok = k === it.a; sfx(ok ? 'ok' : 'bad', st.sound); setRes(r => [...r, { key: it.key, ok }]); };
  return <div className="space-y-3">
    <div className="h-3 rounded-full border-2 border-[#111] bg-white overflow-hidden" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={items.length}><div className="h-full bg-[#111]" style={{ width: `${100 * (i + 1) / items.length}%` }} /></div>
    <p className="font-bold text-lg">{it.q}</p>
    {it.o.map((o, k) => <button type="button" key={o} onClick={() => pick(k)} aria-disabled={sel !== null} className={`${BTN} flex items-center justify-between text-left ${sel === null ? 'bg-white' : k === it.a ? 'bg-[#9BE38A]' : k === sel ? 'bg-[#FF8F6B]' : 'bg-white'}`}>{o}{sel !== null && k === it.a && <Check className="w-5 h-5" />}{sel === k && k !== it.a && <X className="w-5 h-5" />}</button>)}
    {sel !== null && <><p className="text-sm">{it.x}</p>
      <ReportButton key={rid} st={st} gid="aprender" id={rid} q={it.q} a={it.o[it.a]} onReport={why => set(s => addReport(s, { g: 'aprender', id: rid, why, q: it.q, a: it.o[it.a], t: Date.now() }))} />
      <button type="button" onClick={() => { if (i + 1 < items.length) { setI(i + 1); setSel(null); } else done(res); }} className={`${BTN} !bg-[#111] !text-white`}>{i + 1 < items.length ? 'Siguiente' : 'Ver resultado'}</button></>}
  </div>;
}
const Sources = ({ lesson }) => <div className="text-xs space-y-1 pt-3"><p className="font-bold">Fuentes (consultadas el {lesson.checked.split('-').reverse().join('-')})</p>
  {lesson.sources.map(s => <a key={s.u} href={s.u} target="_blank" rel="noreferrer" className="block underline min-h-6">{s.t}</a>)}</div>;
function Lesson({ id, st, set, back }) {
  const [l, setL] = useState(null); const [err, setErr] = useState(false); const [i, setI] = useState(0); const [ok, setOk] = useState(false); const [result, setResult] = useState(null);
  useEffect(() => { loadLesson(id).then(setL, () => setErr(true)); }, [id]);
  if (err) return <div className="space-y-3 max-w-md mx-auto"><Back onClick={back}>Volver</Back><p>No se pudo abrir la lección. Comprueba la conexión (la copia descargada de la web no incluye las lecciones).</p></div>;
  if (!l) return <p className="text-center py-10">Cargando…</p>;
  const n = l.cards.length, testing = i >= n;
  const finish = res => { const hits = res.filter(r => r.ok).length; setResult(hits);
    set(s => ({ ...s, learn: finishLesson(applyAnswers(s.learn, res), l.id, hits, res.length), streak: bumpStreak(s.streak) })); };
  return <div className="space-y-4 max-w-md mx-auto"><Back onClick={back}>Salir</Back>
    <p className="text-sm font-bold">{l.title} · {result !== null ? 'Resultado' : testing ? 'Mini test' : `${i + 1} de ${n}`}</p>
    {result !== null ? <div className={`${CARD} p-5 text-center space-y-3`}><p className="font-display text-3xl font-extrabold">{result} de {l.quiz.length}</p><Stars n={starsFor(result, l.quiz.length)} />
        <p>{result === l.quiz.length ? '¡Todo bien!' : 'Lo que has fallado volverá mañana en Repaso.'}</p><button type="button" onClick={back} className={`${BTN} bg-[#FFD23F]`}>Terminar</button></div>
      : testing ? <Quiz items={l.quiz.map((q, k) => ({ ...q, key: l.id + ':' + k }))} st={st} set={set} done={finish} />
      : <><LessonCard key={i} c={l.cards[i]} lesson={l} ready={() => setOk(true)} />
        <button type="button" disabled={!ok} onClick={() => { setOk(false); setI(i + 1); window.scrollTo({ top: 0 }); }} className={`${BTN} !bg-[#111] !text-white disabled:opacity-40`}>{i + 1 < n ? 'Siguiente' : 'Ir al test'}</button></>}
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

export default function Aprender({ st, set }) {
  const [page, setPage] = useState({ k: 'home' }); const [q, setQ] = useState('');
  const go = p => { setPage(p); window.scrollTo({ top: 0 }); };
  if (page.k === 'topic') return <Topic st={st} name={page.name} back={() => go({ k: 'home' })} start={id => go({ k: 'lesson', id, name: page.name })} />;
  if (page.k === 'lesson') return <Lesson id={page.id} st={st} set={set} back={() => go({ k: 'topic', name: page.name })} />;
  if (page.k === 'review') return <Review st={st} set={set} back={() => go({ k: 'home' })} />;
  return <Catalog st={st} q={q} setQ={setQ} due={dueKeys(st.learn).length} openTopic={name => go({ k: 'topic', name })} review={() => go({ k: 'review' })} />;
}
