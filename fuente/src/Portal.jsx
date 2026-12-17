import React, { useMemo, useRef, useState } from 'react';
import { Home, Clock, Sparkles, Users, User, Search, Globe2, Brain, Type, Puzzle, Calculator, Play, ChevronRight, ChevronLeft, Shuffle, X, Flame, Trophy, Check } from 'lucide-react';
import { currentStreak, dailyStatus, triedCount } from './progress.js';
import { QCOUNT, GAMES } from './shared.jsx';
import { POSTER, PosterArt } from './art.jsx';

/* Portada tipo portal de juegos: barra lateral, buscador, destacado y filas temáticas */
const CATS = [
  { id: 'trivia', t: 'Trivia', I: Brain },
  { id: 'geo', t: 'Geografía', I: Globe2 },
  { id: 'palabras', t: 'Palabras', I: Type },
  { id: 'puzzle', t: 'Puzzle', I: Puzzle },
  { id: 'numeros', t: 'Números', I: Calculator },
];
const GCATS = { g1: ['geo', 'trivia'], g2: ['geo', 'trivia'], g3: ['numeros', 'trivia'], g4: ['trivia'], g5: ['palabras'], g6: ['puzzle', 'numeros'], g7: ['geo'], g8: ['geo'], g9: ['puzzle'], g10: ['geo'], g11: ['numeros', 'trivia'], g12: ['numeros'], g13: ['puzzle', 'numeros'], g14: ['puzzle', 'geo'], g15: ['palabras'], g16: ['trivia'], g17: ['puzzle'], g18: ['puzzle'], g19: ['palabras'], g20: ['geo', 'puzzle'], g21: ['puzzle'] };
const NEWG = ['g12', 'g13', 'g14', 'g15', 'g16', 'g17', 'g18', 'g19', 'g20', 'g21'];
const SOLO = ['g6', 'g12', 'g13', 'g14', 'g15', 'g16', 'g17', 'g18', 'g19', 'g20', 'g21'];
const solo = id => SOLO.includes(id);
const PRIO = ['g4', 'g3', 'g2', 'g1'];
const ROWS = [
  { t: 'Lo más jugado', d: 'Trivia, Ojímetro y preguntas sobre países', ids: ['g4', 'g3', 'g2', 'g1'] },
  { t: 'Clásicos de siempre', d: 'Solitario, buscaminas, 2048 y más', ids: ['g21', 'g18', 'g13', 'g15', 'g5'] },
  { t: 'Da la vuelta al mundo', d: 'Mapas, banderas, capitales y fronteras', ids: ['g7', 'g8', 'g10', 'g20', 'g14'] },
  { t: 'Entrena tu mente', d: 'Rompecabezas y agilidad mental', ids: ['g6', 'g17', 'g9', 'g19', 'g12'] },
  { t: 'Pon a prueba tu cultura', d: 'Preguntas contra el reloj', ids: ['g4', 'g2', 'g16', 'g3', 'g11'] },
  { t: '5 minutos de diversión', d: 'Partidas rápidas, sin complicaciones', ids: ['g13', 'g14', 'g12', 'g5', 'g11', 'g8'] },
  { t: 'Con amigos', d: 'Pasaos el móvil por turnos', ids: ['g4', 'g3', 'g2', 'g1', 'g8', 'g9'] },
];
const fold = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const byId = id => GAMES.find(g => g.id === id);
const infoOf = (g, st) => g.id === 'g5' ? '778 palabras' : g.id === 'g9' ? 'Casos infinitos' : g.id === 'g6' ? '15 niveles' : g.id === 'g12' ? 'Infinitas operaciones' : ['g13', 'g15', 'g18', 'g21'].includes(g.id) ? 'Infinitas partidas' : ['g14', 'g17', 'g19'].includes(g.id) ? 'Récord por nivel' : g.id === 'g16' ? '190 hechos' : g.id === 'g20' ? '155 países' : ['g7', 'g8', 'g10'].includes(g.id) ? '197 países' : `${(QCOUNT[g.id] || 0) + ((st.ai || {})[g.id] || []).length} rondas`;

function Tile({ g, open, className = '' }) {
  const P = POSTER[g.id]; const Icon = g.icon;
  return <button type="button" onClick={() => open(g.id)} aria-label={`Jugar a ${g.title}`}
    className={`group relative block text-left overflow-clip rounded-2xl bg-gradient-to-br ${P.bg} text-white aspect-[4/3] w-full shadow-md hover:shadow-xl hover:-translate-y-1 active:scale-[.97] transition duration-200 grain ${className}`}>
    <PosterArt id={g.id} className="absolute -right-3 -top-3 w-[64%] opacity-95 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-2 origin-top-right" />
    <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/60 via-black/25 to-transparent" />
    <div className="absolute left-2.5 top-2.5 flex gap-1.5">
      <span className="h-7 w-7 grid place-items-center rounded-lg bg-white/20 backdrop-blur"><Icon className="w-4 h-4" /></span>
      {NEWG.includes(g.id) && <span className="h-7 px-2 grid place-items-center rounded-lg bg-amber-300 text-amber-950 text-[11px] font-extrabold tracking-wide">NUEVO</span>}
    </div>
    <span className="absolute right-2.5 bottom-2.5 h-9 w-9 grid place-items-center rounded-full bg-white text-slate-900 shadow-lg scale-75 opacity-0 group-hover:opacity-100 group-hover:scale-100 transition"><Play className="w-4 h-4 fill-current ml-0.5" /></span>
    <div className="absolute inset-x-0 bottom-0 p-3 pr-12">
      <div className="font-display font-extrabold leading-tight text-[15px] sm:text-base drop-shadow">{g.title}</div>
      <div className="text-[11px] text-white/90 truncate">{g.sub}</div>
    </div>
  </button>;
}

function Row({ title, desc, ids, open, onAll }) {
  const ref = useRef(null);
  const scroll = d => ref.current?.scrollBy({ left: d * Math.max(240, ref.current.clientWidth * 0.8), behavior: 'smooth' });
  return <section aria-label={title}>
    <div className="flex items-end gap-3 mb-3">
      <div className="min-w-0"><h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">{title}</h2>{desc && <p className="text-sm text-stone-600 dark:text-slate-400">{desc}</p>}</div>
      <div className="ml-auto flex items-center gap-1.5 shrink-0">
        {onAll && <button type="button" onClick={onAll} className="min-h-11 px-3 rounded-xl text-sm font-bold text-stone-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1">Ver todos<ChevronRight className="w-4 h-4" /></button>}
        <button type="button" onClick={() => scroll(-1)} aria-label="Anterior" className="hidden md:grid h-11 w-11 place-items-center rounded-xl glass hover:scale-105 transition"><ChevronLeft className="w-5 h-5" /></button>
        <button type="button" onClick={() => scroll(1)} aria-label="Siguiente" className="hidden md:grid h-11 w-11 place-items-center rounded-xl glass hover:scale-105 transition"><ChevronRight className="w-5 h-5" /></button>
      </div>
    </div>
    <div ref={ref} className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-1 px-1 [mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)] md:[mask-image:none]">
      {ids.map(id => byId(id)).filter(Boolean).map(g => <div key={g.id} className="snap-start shrink-0 w-[46vw] max-w-[230px] sm:w-[210px]"><Tile g={g} open={open} /></div>)}
    </div>
  </section>;
}

function Grid({ ids, open, st }) {
  return <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
    {ids.map(id => byId(id)).filter(Boolean).map(g => <div key={g.id}><Tile g={g} open={open} /><div className="mt-1.5 px-1 text-xs text-stone-600 dark:text-slate-400 flex items-center gap-1.5">{solo(g.id) ? <User className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}{infoOf(g, st)}</div></div>)}
  </div>;
}

function Progress({ st, open, streak }) {
  const daily = dailyStatus(st); const doneN = daily.filter(d => d.done).length;
  return <section aria-label="Tu progreso" className="rounded-3xl glass p-4 sm:p-6 space-y-5">
    <div className="flex items-center gap-3 flex-wrap">
      <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight mr-auto">Tu progreso</h2>
      <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-orange-500/15 text-orange-800 dark:text-amber-300 text-sm font-bold"><Flame className="w-4 h-4" />{streak > 0 ? `${streak} ${streak === 1 ? 'día' : 'días'} de racha` : 'Sin racha: juega hoy'}</span>
      {(st.streak?.best || 0) > 0 && <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-stone-200/70 dark:bg-white/10 text-sm font-bold"><Trophy className="w-4 h-4" />Mejor: {st.streak.best}</span>}
      <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-stone-200/70 dark:bg-white/10 text-sm font-bold">{triedCount(st)}/{GAMES.length} juegos probados</span>
    </div>
    <div>
      <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-stone-600 dark:text-slate-400 mb-2">Retos del día · {doneN}/{daily.length}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {daily.map(d => { const g = byId(d.id); return <button key={d.id} type="button" onClick={() => open(d.id)} className={`min-h-14 px-3 py-2 rounded-2xl border text-left flex items-center gap-2.5 transition active:scale-[.97] ${d.done ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-stone-300 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10'}`}>
          <span className={`h-7 w-7 shrink-0 grid place-items-center rounded-full ${d.done ? 'bg-emerald-600 text-white' : 'bg-stone-200 dark:bg-white/10'}`}>{d.done ? <Check className="w-4 h-4" /> : <g.icon className="w-4 h-4" />}</span>
          <span className="leading-tight min-w-0"><span className="block font-bold text-sm truncate">{g.short}</span><span className="block text-xs text-stone-600 dark:text-slate-400">{d.done ? 'Hecho hoy' : '5 rondas'}</span></span>
        </button>; })}
      </div>
    </div>
  </section>;
}

export default function Portal({ st, open }) {
  const [tab, setTab] = useState('inicio');
  const [q, setQ] = useState('');
  const recent = (st.recent || []).filter(id => byId(id));
  const day = Math.floor(Date.now() / 864e5);
  const featured = byId(PRIO[day % PRIO.length]);
  const side = [byId(PRIO[(day + 1) % PRIO.length]), GAMES[4 + (day % (GAMES.length - 4))]].filter(g => g.id !== featured.id);
  const streak = currentStreak(st);

  const NAV = [{ id: 'inicio', t: 'Inicio', I: Home }, { id: 'recientes', t: 'Recientes', I: Clock }, { id: 'nuevos', t: 'Nuevos', I: Sparkles }, { id: 'multi', t: 'Con amigos', I: Users }];
  const page = useMemo(() => {
    const nq = fold(q).trim();
    if (nq) return { title: `Resultados para «${q.trim()}»`, ids: GAMES.filter(g => fold(`${g.title} ${g.sub} ${g.blurb}`).includes(nq)).map(g => g.id) };
    if (tab === 'recientes') return { title: 'Recientes', ids: recent, empty: 'Aún no has jugado a nada. Elige un juego y aparecerá aquí.' };
    if (tab === 'nuevos') return { title: 'Nuevos', ids: NEWG };
    if (tab === 'multi') return { title: 'Con amigos', ids: GAMES.filter(g => !solo(g.id)).map(g => g.id) };
    if (tab.startsWith('row:')) { const r = ROWS[+tab.slice(4)]; return { title: r.t, ids: r.ids }; }
    const c = CATS.find(x => x.id === tab); if (c) return { title: c.t, ids: GAMES.filter(g => (GCATS[g.id] || []).includes(c.id)).map(g => g.id) };
    return null;
  }, [q, tab, recent.join()]);
  const pick = id => { setQ(''); setTab(id); };
  const item = (n, active, onClick, I, label) => <button type="button" key={n} onClick={onClick} aria-current={active ? 'page' : undefined}
    className={`shrink-0 min-h-11 px-3.5 rounded-xl flex items-center gap-2.5 text-sm font-bold transition ${active ? 'bg-stone-900 text-white dark:bg-white dark:text-slate-900 shadow' : 'text-stone-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10'}`}><I className="w-[18px] h-[18px]" />{label}</button>;
  const active = q ? '' : tab;

  return <div className="lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-8">
    <aside className="hidden lg:block">
      <nav aria-label="Categorías" className="sticky top-24 space-y-1">
        {NAV.map(n => item(n.id, active === n.id, () => pick(n.id), n.I, n.t))}
        <p className="px-3.5 pt-5 pb-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-stone-600 dark:text-slate-400">Categorías</p>
        {CATS.map(c => item(c.id, active === c.id, () => pick(c.id), c.I, c.t))}
      </nav>
    </aside>

    <div className="min-w-0 space-y-7">
      <div className="px-1">
        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight leading-[1.05]">¿Cuánto <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-500 bg-clip-text text-transparent">sabes</span>?</h1>
        <p className="mt-1.5 text-sm sm:text-base font-medium text-stone-600 dark:text-slate-400">Trivia, banderas, estimaciones y lógica. Solo, en el mismo móvil o con amigos online.</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2.5">
        <label className="relative flex-1">
          <span className="sr-only">Buscar juegos</span>
          <Search className="absolute z-10 left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500 dark:text-slate-400 pointer-events-none" />
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar juegos…" className="w-full h-12 pl-12 pr-11 rounded-2xl glass-strong text-base font-semibold placeholder:text-stone-500 dark:placeholder:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" />
          {q && <button type="button" onClick={() => setQ('')} aria-label="Borrar búsqueda" className="absolute right-1 top-1/2 -translate-y-1/2 h-11 w-11 grid place-items-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10"><X className="w-4 h-4" /></button>}
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={() => open(GAMES[Math.floor(Math.random() * GAMES.length)].id)} className="flex-1 sm:flex-none h-12 px-4 rounded-2xl glass-strong font-bold flex items-center justify-center gap-2 hover:scale-[1.03] active:scale-95 transition whitespace-nowrap"><Shuffle className="w-5 h-5" />Sorpréndeme</button>
          <button type="button" onClick={() => open('online')} className="flex-1 sm:flex-none h-12 px-4 rounded-2xl bg-emerald-700 text-white font-bold flex items-center justify-center gap-2 hover:scale-[1.03] active:scale-95 transition shadow-lg shadow-emerald-600/25 whitespace-nowrap"><Users className="w-5 h-5" />Jugar online</button>
        </div>
      </div>

      <div className="lg:hidden -mx-1 px-1 flex gap-2 overflow-x-auto no-scrollbar [mask-image:linear-gradient(to_right,black_calc(100%-36px),transparent)]">
        {NAV.map(n => item(n.id, active === n.id, () => pick(n.id), n.I, n.t))}
        {CATS.map(c => item(c.id, active === c.id, () => pick(c.id), c.I, c.t))}
      </div>

      {page ? <section aria-live="polite">
        <div className="flex items-end gap-3 mb-4"><h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">{page.title}</h1><span className="text-sm text-stone-600 dark:text-slate-400 pb-1">{page.ids.length} {page.ids.length === 1 ? 'juego' : 'juegos'}</span></div>
        {page.ids.length ? <Grid ids={page.ids} open={open} st={st} /> : <p className="p-8 rounded-2xl glass text-center text-stone-600 dark:text-slate-400">{page.empty || 'No hay juegos que coincidan. Prueba con otra palabra.'}</p>}
      </section> : <>
        <section aria-label="Juego destacado" className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <button type="button" onClick={() => open(featured.id)} className={`poster group relative text-left overflow-clip rounded-3xl bg-gradient-to-br ${POSTER[featured.id].bg} text-white p-5 sm:p-8 min-h-[250px] sm:min-h-[320px] shadow-xl ${POSTER[featured.id].glow} hover:shadow-2xl transition duration-300 grain`}>
            <PosterArt id={featured.id} className="absolute -right-6 -top-6 w-[52%] sm:w-[48%] opacity-95 transition-transform duration-700 group-hover:scale-105 group-hover:-rotate-2 origin-top-right" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
            <div className="relative flex flex-col h-full min-h-[210px] sm:min-h-[260px]">
              <span className="self-start h-7 px-3 grid place-items-center rounded-full bg-white/25 backdrop-blur text-[11px] font-extrabold tracking-[0.16em]">JUEGO DEL DÍA</span>
              <div className="mt-auto max-w-[78%] sm:max-w-[60%]">
                <div className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[0.95] drop-shadow">{featured.title}</div>
                <p className="mt-2 text-sm sm:text-base text-white/95 leading-snug">{featured.blurb}</p>
                <span className="mt-4 inline-flex h-12 px-6 items-center gap-2 rounded-2xl bg-white text-slate-900 font-extrabold shadow-lg group-hover:scale-105 transition"><Play className="w-4 h-4 fill-current" />Jugar ahora</span>
              </div>
            </div>
          </button>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">{side.map(g => <Tile key={g.id} g={g} open={open} className="lg:!aspect-auto lg:h-full" />)}</div>
        </section>

        <Progress st={st} open={open} streak={streak} />

        {recent.length > 0 && <Row title="Seguir jugando" desc="Lo último que has jugado" ids={recent} open={open} onAll={() => pick('recientes')} />}
        {ROWS.map((r, i) => <Row key={r.t} title={r.t} desc={r.d} ids={r.ids} open={open} onAll={() => pick('row:' + i)} />)}
      </>}
    </div>
  </div>;
}
