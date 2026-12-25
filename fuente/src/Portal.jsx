import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Home, Clock, Sparkles, Users, User, Search, Globe2, Brain, Type, Puzzle, Calculator, Play, ChevronRight, ChevronLeft, Shuffle, X, Flame, Trophy, Check } from 'lucide-react';
import { weekKey } from './profile.js';
import { currentStreak, dailyStatus, triedCount } from './progress.js';
import { GAMES } from './shared.jsx';
import { POSTER, PosterArt } from './art.jsx';
import { DinoFutbol } from './Futbol.jsx';
import { Mascot } from './ui.jsx';
import { TriviaScene, OjiScene, GeoScene, MinesScene, WordleScene, CalcScene } from './scenes.jsx';

/* Portada tipo portal de juegos: barra lateral, buscador, destacado y filas temáticas */
const CATS = [
  { id: 'trivia', t: 'Trivia', I: Brain },
  { id: 'geo', t: 'Geografía', I: Globe2 },
  { id: 'palabras', t: 'Palabras', I: Type },
  { id: 'puzzle', t: 'Puzzle', I: Puzzle },
  { id: 'numeros', t: 'Números', I: Calculator },
];
const GCATS = { g1: ['geo', 'trivia'], g2: ['geo', 'trivia'], g3: ['numeros', 'trivia'], g4: ['trivia'], g23: ['trivia'], g24: ['palabras'], g26: ['palabras'], g5: ['palabras'], g28: ['palabras', 'trivia'], g6: ['puzzle', 'numeros'], g7: ['geo'], g8: ['geo'], g9: ['puzzle'], g10: ['geo'], g11: ['numeros', 'trivia'], g12: ['numeros'], g13: ['puzzle', 'numeros'], g14: ['puzzle', 'geo'], g15: ['palabras'], g16: ['trivia'], g17: ['puzzle'], g18: ['puzzle'], g19: ['palabras'], g20: ['geo', 'puzzle'], g22: ['geo'], g21: ['puzzle'], g27: ['palabras'], g25: ['palabras'], g29: ['palabras', 'puzzle'], g30: ['palabras', 'puzzle'] };
const NEWG = ['g30', 'g29', 'g28', 'g24', 'g27', 'g26', 'g25', 'g23', 'g22', 'g12', 'g13', 'g14', 'g15', 'g16', 'g17', 'g18', 'g19', 'g20', 'g21'];
const SOLO = ['g30', 'g29', 'g28', 'g6', 'g12', 'g13', 'g14', 'g15', 'g16', 'g17', 'g18', 'g19', 'g20', 'g21'];
const solo = id => SOLO.includes(id);
const PRIO = ['g4', 'g3', 'g2', 'g1'];
const ROWS = [
  { t: 'Lo más jugado', d: 'Trivia, Ojímetro y preguntas sobre países', ids: ['g4', 'g3', 'g2', 'g1', 'g23'] },
  { t: 'Clásicos de siempre', d: 'Solitario, buscaminas, 2048 y más', ids: ['g21', 'g18', 'g13', 'g15', 'g5'] },
  { t: 'Da la vuelta al mundo', d: 'Mapas, banderas, capitales y fronteras', ids: ['g7', 'g8', 'g22', 'g10', 'g20', 'g14'] },
  { t: 'Entrena tu mente', d: 'Rompecabezas y agilidad mental', ids: ['g30', 'g29', 'g28', 'g6', 'g17', 'g9', 'g19', 'g12'] },
  { t: 'Pon a prueba tu cultura', d: 'Preguntas contra el reloj', ids: ['g23', 'g4', 'g2', 'g16', 'g3', 'g11'] },
  { t: '5 minutos de diversión', d: 'Partidas rápidas, sin complicaciones', ids: ['g13', 'g14', 'g12', 'g5', 'g28', 'g11', 'g8'] },
  { t: 'Con amigos', d: 'Pasaos el móvil por turnos', ids: ['g24', 'g26', 'g27', 'g25', 'g4', 'g3', 'g23', 'g2', 'g1', 'g8', 'g22', 'g9'] },
];
const fold = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const byId = id => GAMES.find(g => g.id === id);
// texto bajo cada ficha: sin cuántas preguntas o palabras hay (lo pidió Carlos)
const infoOf = g => g.id === 'g24' ? 'De 3 a 12 jugadores' : g.id === 'g25' ? 'Por equipos' : g.id === 'g26' ? '2 o más jugadores' : g.id === 'g9' ? 'Casos infinitos' : g.id === 'g29' || g.id === 'g30' ? 'Uno nuevo cada día' : g.id === 'g6' ? '15 niveles' : g.id === 'g12' ? 'Infinitas operaciones' : ['g5', 'g13', 'g15', 'g18', 'g21'].includes(g.id) ? 'Infinitas partidas' : ['g14', 'g17', 'g19'].includes(g.id) ? 'Récord por nivel' : solo(g.id) ? 'En solitario' : 'Solo o con amigos';

function Tile({ g, open, className = '' }) {
  const P = POSTER[g.id]; const Icon = g.icon;
  return <button type="button" onClick={() => open(g.id)} aria-label={`Jugar a ${g.title}`}
    className={`hub-card group relative block text-left overflow-clip rounded-[20px] bg-gradient-to-br ${P.bg} text-white aspect-[4/3] w-full shadow-md grain ${className}`}>
    <PosterArt id={g.id} className="absolute -right-3 -top-3 w-[58%] opacity-90 transition-transform duration-500 group-hover:scale-105 origin-top-right" />
    <Mascot aims={[-155,-135]} className="absolute right-1 -bottom-2 w-[24%]" />
    <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />
    <div className="absolute left-2.5 top-2.5 flex gap-1.5">
      <span className="h-7 w-7 grid place-items-center rounded-lg bg-black/25 backdrop-blur border border-white/15"><Icon className="w-4 h-4" /></span>
      {NEWG.includes(g.id) && <span className="h-7 px-2 grid place-items-center rounded-lg bg-amber-300 text-amber-950 text-[11px] font-extrabold tracking-wide">NUEVO</span>}
    </div>
    <div className="absolute inset-x-0 bottom-0 p-3 pr-[31%]">
      <div className="font-display font-extrabold leading-tight text-[15px] sm:text-base drop-shadow">{g.title}</div>
      <div className="text-[11px] text-white/90 leading-snug line-clamp-2">{g.sub}</div>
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
    {ids.map(id => byId(id)).filter(Boolean).map(g => <div key={g.id}><Tile g={g} open={open} /><div className="mt-1.5 px-1 text-xs text-stone-600 dark:text-slate-400 flex items-center gap-1.5">{solo(g.id) ? <User className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}{infoOf(g)}</div></div>)}
  </div>;
}

function Progress({ st, open, streak }) {
  const daily = dailyStatus(st); const doneN = daily.filter(d => d.done).length;
  return <section id="reto" aria-label="Reto diario y progreso" className="scroll-mt-28 rounded-3xl glass p-4 sm:p-6 space-y-5">
    <div className="flex items-center gap-3 flex-wrap">
      <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight mr-auto">Reto diario</h2>
      <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-orange-500/15 text-orange-800 dark:text-amber-300 text-sm font-bold"><Flame className="w-4 h-4" />{streak > 0 ? `${streak} ${streak === 1 ? 'día' : 'días'} de racha` : 'Sin racha: juega hoy'}</span>
      {(st.streak?.best || 0) > 0 && <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-stone-200/70 dark:bg-white/10 text-sm font-bold"><Trophy className="w-4 h-4" />Mejor: {st.streak.best}</span>}
      <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-stone-200/70 dark:bg-white/10 text-sm font-bold">{triedCount(st)}/{GAMES.length} juegos probados</span>
      <button type="button" onClick={() => window.dispatchEvent(new Event('sbl:profile'))} className="inline-flex items-center gap-1.5 min-h-11 px-3 rounded-full bg-amber-400/20 text-amber-900 dark:text-amber-200 text-sm font-bold hover:bg-amber-400/30"><Trophy className="w-4 h-4" />Mi perfil y logros</button>
      <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('sbl:profile', { detail: { tab: 'rank' } }))} className="inline-flex items-center gap-1.5 min-h-11 px-3 rounded-full bg-indigo-500/15 text-indigo-800 dark:text-indigo-200 text-sm font-bold hover:bg-indigo-500/25"><Users className="w-4 h-4" />Ranking</button>
    </div>
    <button type="button" onClick={() => open('semana')} className="w-full min-h-16 p-4 rounded-2xl text-left flex items-center gap-3 text-white bg-gradient-to-br from-indigo-600 to-violet-800 active:scale-[.98] transition">
      <span className="h-10 w-10 shrink-0 grid place-items-center rounded-xl bg-white/20"><Trophy className="w-5 h-5" /></span>
      <span className="leading-tight"><span className="block font-extrabold">Reto de la semana</span><span className="block text-xs text-white/90">{st.semana?.wk === weekKey() && st.semana.n >= 10 ? `Hecho: ${st.semana.pts} puntos. Mira cómo va el podio` : 'Las mismas 10 preguntas para todos · podio el domingo'}</span></span>
    </button>
    <div>
      <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-stone-600 dark:text-slate-400 mb-2">Retos del día · {doneN}/{daily.length}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {daily.map(d => { const g = byId(d.id); return <button key={d.id} type="button" onClick={() => open(d.id, true)} className={`min-h-14 px-3 py-2 rounded-2xl border text-left flex items-center gap-2.5 transition active:scale-[.97] ${d.done ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-stone-300 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10'}`}>
          <span className={`h-7 w-7 shrink-0 grid place-items-center rounded-full ${d.done ? 'bg-emerald-600 text-white' : 'bg-stone-200 dark:bg-white/10'}`}>{d.done ? <Check className="w-4 h-4" /> : <g.icon className="w-4 h-4" />}</span>
          <span className="leading-tight min-w-0"><span className="block font-bold text-sm truncate">{g.short}</span><span className="block text-xs text-stone-600 dark:text-slate-400">{d.done ? 'Hecho hoy' : '5 rondas'}</span></span>
        </button>; })}
      </div>
    </div>
  </section>;
}

const PILLS = [{ id: 'inicio', t: 'Todos' }, { id: 'trivia', t: 'Trivia' }, { id: 'puzzle', t: 'Lógica' }, { id: 'geo', t: 'Geografía' }, { id: 'numeros', t: 'Matemáticas' }, { id: 'clasicos', t: 'Clásicos' }];
const CLASICOS = ['g21', 'g18', 'g13', 'g15', 'g5', 'g19'];

const Pill = ({ id, t, active, setTab }) => <button type="button" onClick={() => setTab(id)} aria-pressed={active}
  className={`pill shrink-0 min-h-11 px-4 rounded-full text-sm font-semibold transition ${active ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#1E2338] dark:text-white dark:border-[#3B4262]' : 'bg-white text-stone-700 border-stone-300 dark:bg-[#141724] dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-[#1A1F33]'}`}>{t}</button>;
const Big = ({ id, open, setTab, className = '', children, glow }) => <button type="button" onClick={() => id === 'geo' ? setTab('geo') : open(id, id === 'g4')} style={{ '--glow': glow }}
  className={`hub-card group relative text-left overflow-clip text-white shadow-xl grain ${className}`}>{children}</button>;

export default function Portal({ st, open, q = '' }) {
  const [tab, setTab] = useState('inicio');
  const recent = (st.recent || []).filter(id => byId(id));
  const streak = currentStreak(st);
  useEffect(() => { const h = () => setTab('inicio'); window.addEventListener('sbl:reset', h); return () => window.removeEventListener('sbl:reset', h); }, []);

  const page = useMemo(() => {
    const nq = fold(q).trim();
    if (nq) return { title: `Resultados para «${q.trim()}»`, ids: GAMES.filter(g => fold(`${g.title} ${g.sub} ${g.blurb}`).includes(nq)).map(g => g.id) };
    if (tab === 'recientes') return { title: 'Recientes', ids: recent, empty: 'Aún no has jugado a nada. Elige un juego y aparecerá aquí.' };
    if (tab === 'clasicos') return { title: 'Clásicos', ids: CLASICOS };
    if (tab.startsWith('row:')) { const r = ROWS[+tab.slice(4)]; return { title: r.t, ids: r.ids }; }
    const c = CATS.find(x => x.id === tab); if (c) return { title: c.t, ids: GAMES.filter(g => (GCATS[g.id] || []).includes(c.id)).map(g => g.id) };
    return null;
  }, [q, tab, recent.join()]);
  const active = q ? '' : tab;
  return <div className="min-w-0 space-y-6 sm:space-y-8">
    <div id="filtros" className="-mx-1 px-1 flex gap-2 overflow-x-auto no-scrollbar scroll-mt-28" role="group" aria-label="Filtrar juegos por categoría">{PILLS.map(p => <Pill key={p.id} {...p} active={active === p.id} setTab={setTab} />)}</div>

    {page ? <section aria-live="polite">
      <div className="flex items-end gap-3 mb-4"><h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">{page.title}</h1><span className="text-sm text-stone-600 dark:text-slate-400 pb-1">{page.ids.length} {page.ids.length === 1 ? 'juego' : 'juegos'}</span></div>
      {page.ids.length ? <Grid ids={page.ids} open={open} st={st} /> : <p className="p-8 rounded-2xl glass text-center text-stone-600 dark:text-slate-400">{page.empty || 'No hay juegos que coincidan. Prueba con otra palabra.'}</p>}
    </section> : <>
      <section id="juegos" aria-label="Juegos destacados" className="scroll-mt-28 space-y-3 sm:space-y-4">
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-[65fr_35fr]">
          <Big open={open} setTab={setTab} id="g4" glow="rgba(109,40,217,.65)" className="rounded-[24px] p-5 sm:p-8 min-h-[260px] sm:min-h-[340px] bg-[#7C5CE6]">
            <TriviaScene />
            <div className="relative flex flex-col h-full min-h-[210px] sm:min-h-[276px] max-w-[64%] min-[420px]:max-w-[68%] sm:max-w-[44%]">
              <span className="self-start h-7 px-3 grid place-items-center rounded-full bg-black/30 border border-white/25 text-[11px] font-extrabold tracking-[0.16em]">RETO DEL DÍA</span>
              <div className="mt-auto">
                <div className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-none">Trivia</div>
                <div className="font-display text-lg sm:text-xl font-bold text-white mt-1">¿Cuánto sabes?</div>
                <p className="mt-2 text-sm sm:text-[15px] text-white leading-snug">Preguntas contrarreloj sobre cultura, ciencia, arte y lógica. Juega solo o en salas online con amigos.</p>
                <span className="mt-4 inline-flex h-12 px-6 max-[359px]:px-4 whitespace-nowrap items-center gap-2 rounded-xl bg-white text-slate-900 font-extrabold shadow-lg group-hover:scale-105 transition"><Play className="w-4 h-4 fill-current" />Jugar ahora</span>
              </div>
            </div>
          </Big>
          <Big open={open} setTab={setTab} id="g3" glow="rgba(245,158,11,.6)" className="rounded-[24px] p-5 min-h-[300px] sm:min-h-[340px] bg-[#F5851F]">
            <OjiScene />
            <span className="absolute left-4 top-4 h-7 px-3 grid place-items-center rounded-full bg-black/35 border border-white/30 text-[11px] font-extrabold tracking-[0.16em]">ESTIMACIÓN</span>
            <div className="absolute inset-x-0 bottom-0 p-5 pt-12 bg-gradient-to-t from-[#9A3412]/90 via-[#C2410C]/60 to-transparent">
              <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">Ojímetro</div>
              <p className="text-sm text-white/90">Calcula distancias y adivina medidas</p>
              <span className="mt-2 inline-flex h-10 px-4 items-center gap-1.5 rounded-xl bg-white/20 border border-white/30 font-bold text-sm group-hover:bg-white group-hover:text-orange-900 transition"><Play className="w-4 h-4 fill-current" />Jugar</span>
            </div>
          </Big>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[['geo', 'Geografía', 'Mapas, fronteras y capitales', '!bg-none bg-[#1596C4]', 'rgba(13,148,136,.6)', GeoScene],
            ['g18', 'Buscaminas', 'Despeja el tablero sin detonar minas', '!bg-none bg-[#3C6FE8]', 'rgba(37,99,235,.6)', MinesScene],
            ['g5', 'Wordle', 'Adivina la palabra en 6 intentos', '!bg-none bg-[#17A673]', 'rgba(16,185,129,.55)', WordleScene],
            ['g12', 'Cálculo rápido', 'Retos de agilidad mental matemática', '!bg-none bg-[#F4516C]', 'rgba(244,63,94,.55)', CalcScene]].map(([id, t, d, bg, glow, Scene]) =>
            <Big key={id} open={open} setTab={setTab} id={id} glow={glow} className={`rounded-[20px] aspect-[4/5] min-[520px]:aspect-[4/3] bg-gradient-to-br ${bg}`}>
              <Scene />
              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 pt-10 bg-gradient-to-t from-black/55 to-transparent">
                <div className="font-display font-extrabold text-lg sm:text-xl leading-tight">{t}</div><div className="text-[12px] sm:text-[13px] text-white/90 leading-snug line-clamp-2">{d}</div></div>
            </Big>)}
        </div>
        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('sbl:futbol'))} aria-label="Jugar a la trivia de fútbol"
          className="fb-pitch group relative overflow-clip w-full min-h-[176px] rounded-[24px] p-4 sm:p-6 flex items-end gap-2 text-left text-white border border-white/10 shadow-lg hover:brightness-110 active:scale-[.99] transition">
          <span className="flex-1 min-w-0 self-center">
            <span className="block font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">Trivia de fútbol</span>
            <span className="block mt-2 text-sm sm:text-base text-white/95 leading-snug max-w-md">Finales, goles, entrenadores y dorsales. Solo o en salas online.</span>
            <span className="mt-3 inline-flex h-11 px-5 items-center gap-2 rounded-full bg-[#FFC928] text-[#1B1F4B] font-extrabold border-[3px] border-[#1B1F4B] group-hover:scale-105 transition"><Play className="w-4 h-4 fill-current" />Jugar</span>
          </span>
          <DinoFutbol className="shrink-0 w-[34%] max-w-[190px] -mb-2 self-end group-hover:-translate-y-1 transition-transform" />
        </button>
        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('sbl:torneo'))} aria-label="Torneo con amigos"
          className="group w-full min-h-[88px] rounded-[20px] p-4 sm:p-5 flex items-center gap-4 text-left text-white bg-gradient-to-r from-[#D97706] via-[#C2410C] to-[#9F1239] border border-white/10 shadow-lg hover:brightness-110 active:scale-[.99] transition">
          <span className="text-4xl sm:text-5xl shrink-0" aria-hidden="true">🏆</span>
          <span className="flex-1 min-w-0">
            <span className="block font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-none">Torneo</span>
            <span className="block mt-1 text-sm text-white/90 leading-snug">{st.torneo && st.torneo.i < st.torneo.games.length ? `Tienes uno a medias: juego ${st.torneo.i + 1} de ${st.torneo.games.length}.` : 'Varios juegos seguidos con amigos y un solo ganador. También en las salas online.'}</span>
          </span>
          <span className="shrink-0 inline-flex h-11 px-5 items-center gap-2 rounded-xl bg-white text-orange-900 font-extrabold shadow group-hover:scale-105 transition"><Play className="w-4 h-4 fill-current" />{st.torneo && st.torneo.i < st.torneo.games.length ? 'Seguir' : 'Jugar'}</span>
        </button>
      </section>

      <Progress st={st} open={open} streak={streak} />

      {recent.length > 0 && <Row title="Seguir jugando" desc="Lo último que has jugado" ids={recent} open={open} onAll={() => setTab('recientes')} />}
      {ROWS.map((r, i) => <Row key={r.t} title={r.t} desc={r.d} ids={r.ids} open={open} onAll={() => setTab('row:' + i)} />)}
    </>}
  </div>;
}
