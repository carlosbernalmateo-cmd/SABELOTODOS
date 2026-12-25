import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Globe2, Scale, Gauge, Brain, Type, Grid3x3, Sparkles, Loader2, MessageCircle, Wand2, ArrowRight, MapPinned, Flag as FlagIcon, Fingerprint, Landmark, ArrowUpDown, Calculator, Hash, Copy, Skull, ListOrdered, Grid3x3 as GridIco, Bomb, Search as SearchIco, Route, Spade, Hexagon, UserRound, Brush, Hand, MessageSquareOff, VenetianMask, CircleDashed, Boxes, PenLine } from 'lucide-react';
import { MAP_POOL } from './Mapa.jsx';
import { FLAG_POOL } from './Choice.jsx';
import { QBANK, QCOUNT } from './banks.js';
import { AI_PROMPTS, normalizeAI, claudeGenerate, geminiGenerate, topicKey } from './core.js';
import { useUI, Kbd } from './ui.jsx';
import { silPool } from './siluetas.js';

export const BASE = { g10: FLAG_POOL.map(r => ({ ...r, id: 'g10-' + r.c })), g7: MAP_POOL, g8: FLAG_POOL };
// los bancos de preguntas se leen la primera vez que se usan (no al abrir la página)
for (const g of Object.keys(QCOUNT)) Object.defineProperty(BASE, g, { enumerable: true, get: () => QBANK[g] });
Object.defineProperty(BASE, 'g22', { enumerable: true, get: () => silPool() });   // siluetas: se calculan la primera vez que se usan
export { QCOUNT };
export const GAMES = [
  { id: 'g4', title: 'Trivia', short: 'Trivia', sub: '6 categorías · 3 dificultades', icon: Brain, accent: 'violet', active: true, blurb: 'Preguntas contra el reloj, como en un concurso de la tele.' },
  { id: 'g24', title: 'El impostor', short: 'El impostor', sub: 'Descubre quién finge', icon: VenetianMask, accent: 'rose', active: true, blurb: 'Todos veis la misma palabra menos uno. Dad pistas y votad quién miente. De 3 a 12 con un solo móvil.' },
  { id: 'g23', title: '¿Quién soy?', short: '¿Quién soy?', sub: 'Personajes con pistas', icon: UserRound, accent: 'violet', active: true, blurb: 'Cinco pistas de un personaje, de difícil a fácil. Cuanto antes aciertes, más puntos.' },
  { id: 'g3', title: 'Ojímetro', short: 'Ojímetro', sub: 'Estimación a ojo', icon: Gauge, accent: 'amber', active: true, blurb: 'Nadie sabe el número. Tú tampoco. Acércate todo lo que puedas.' },
  { id: 'g2', title: '¿Dónde ocurre esto?', short: '¿Dónde ocurre?', sub: 'Leyes insólitas y sucesos reales', icon: Scale, accent: 'indigo', active: true, blurb: 'Leyes, tradiciones y sucesos reales. Adivina el país.' },
  { id: 'g1', title: 'Dos verdades y una mentira', short: 'Dos verdades', sub: 'Geografía avanzada', icon: Globe2, accent: 'emerald', active: true, blurb: 'Tres datos sobre un país. Uno es falso. Descúbrelo.' },
  { id: 'g7', title: 'Mapamundi', short: 'Mapamundi', sub: 'Localiza cada país', icon: MapPinned, accent: 'sky', active: true, blurb: 'Te digo un país y lo encuentras en el mapa. Cuanto más cerca, más puntos.' },
  { id: 'g8', title: 'Banderas', short: 'Banderas', sub: 'Banderas del mundo', icon: FlagIcon, accent: 'yellow', active: true, blurb: '¿De quién es esta bandera? Cuatro opciones del mismo continente.' },
  { id: 'g22', title: 'Formas de países', short: 'Formas', sub: 'Adivina el país por su silueta', icon: Hexagon, accent: 'emerald', active: true, blurb: 'Solo ves el contorno de un país. ¿Cuál es? Cuatro opciones del mismo continente.' },
  { id: 'g10', title: 'Capitales', short: 'Capitales', sub: 'Capitales del mundo', icon: Landmark, accent: 'sky', active: true, blurb: '¿Cuál es la capital de este país? Cuatro opciones.' },
  { id: 'g11', title: 'Mayor o menor', short: 'Mayor o menor', sub: 'Compara dos datos', icon: ArrowUpDown, accent: 'amber', active: true, blurb: 'Dos datos del mundo. ¿Cuál tiene el valor más alto?' },
  { id: 'g27', title: 'Stop', short: 'Stop', sub: 'Una letra, muchas palabras', icon: Hand, accent: 'rose', active: true, blurb: 'Sale una letra y rellenas país, animal, comida y demás antes que nadie.' },
  { id: 'g9', title: 'Murdoku', short: 'Murdoku', sub: 'Sudoku + asesinato', icon: Fingerprint, accent: 'rose', active: true, blurb: 'Coloca a los sospechosos con las pistas y descubre quién lo hizo. Reta a un amigo con el mismo código.' },
  { id: 'g5', title: 'Wordle', short: 'Wordle', sub: 'Palabras de 5 letras', icon: Type, accent: 'cyan', active: true, blurb: 'Adivina la palabra en seis intentos. Infinitas partidas.' },
  { id: 'g30', title: 'Crucigrama mini', short: 'Crucigrama', sub: 'Cinco por cinco', icon: PenLine, accent: 'violet', active: true, blurb: 'Un crucigrama pequeño, de unos 3 minutos. Uno nuevo cada día.' },
  { id: 'g29', title: 'Conexiones', short: 'Conexiones', sub: '16 palabras, 4 grupos', icon: Boxes, accent: 'violet', active: true, blurb: 'Separa 16 palabras en 4 grupos ocultos. Un tablero nuevo cada día.' },
  { id: 'g12', title: 'Cálculo rápido', short: 'Cálculo rápido', sub: 'Agilidad mental', icon: Calculator, accent: 'amber', active: true, blurb: 'Sumas, restas, multiplicaciones y divisiones contra el reloj. ¿Cuántas haces en 2 minutos?' },
  { id: 'g6', title: 'Sudoku', short: 'Sudoku', sub: '15 niveles', icon: Grid3x3, accent: 'rose', active: true, blurb: 'Del nivel 1 al 15. Notas, deshacer y solución única.' },
  { id: 'g13', title: '2048', short: '2048', sub: 'Desliza y suma', icon: Hash, accent: 'amber', active: true, blurb: 'Junta fichas iguales hasta llegar al 2048. Con deshacer y récord.' },
  { id: 'g14', title: 'Memoria de parejas', short: 'Memoria', sub: 'Banderas y capitales', icon: Copy, accent: 'sky', active: true, blurb: 'Da la vuelta a las cartas y encuentra las parejas con el menor número de intentos.' },
  { id: 'g15', title: 'Ahorcado', short: 'Ahorcado', sub: 'Países, capitales y palabras', icon: Skull, accent: 'rose', active: true, blurb: 'Adivina la palabra letra a letra antes de quedarte sin vidas.' },
  { id: 'g16', title: 'Orden cronológico', short: 'Cronología', sub: 'Historia en orden', icon: ListOrdered, accent: 'indigo', active: true, blurb: 'Cinco hechos históricos mezclados. Colócalos del más antiguo al más reciente.' },
  { id: 'g17', title: 'Nonogramas', short: 'Nonogramas', sub: 'Pintar por números', icon: GridIco, accent: 'cyan', active: true, blurb: 'Descubre el dibujo oculto con las pistas de cada fila y columna.' },
  { id: 'g18', title: 'Buscaminas', short: 'Buscaminas', sub: 'El clásico', icon: Bomb, accent: 'rose', active: true, blurb: 'Despeja el tablero sin pisar ninguna mina. Tres niveles, primer toque seguro.' },
  { id: 'g19', title: 'Sopa de letras', short: 'Sopa de letras', sub: 'Encuentra las palabras', icon: SearchIco, accent: 'emerald', active: true, blurb: 'Busca las palabras ocultas en horizontal, vertical y diagonal.' },
  { id: 'g20', title: 'Fronteras', short: 'Fronteras', sub: 'Vecinos por tierra', icon: Route, accent: 'emerald', active: true, blurb: 'Encuentra al intruso entre los vecinos o viaja de un país a otro cruzando fronteras.' },
  { id: 'g26', title: 'Dibuja y adivina', short: 'Dibuja', sub: 'Uno pinta, todos aciertan', icon: Brush, accent: 'violet', active: true, blurb: 'Uno dibuja en el móvil y los demás intentan acertar la palabra antes de que se acabe el tiempo.' },
  { id: 'g25', title: 'Palabra prohibida', short: 'Prohibida', sub: 'Por equipos, con un móvil', icon: MessageSquareOff, accent: 'rose', active: true, blurb: 'Haz que tu equipo adivine la palabra sin decir las cinco prohibidas, con el tiempo corriendo.' },
  { id: 'g28', title: 'El rosco', short: 'El rosco', sub: 'Una palabra por letra', icon: CircleDashed, accent: 'sky', active: true, blurb: 'Una definición por cada letra, de la A a la Z, contra el reloj.' },
  { id: 'g21', title: 'Solitario', short: 'Solitario', sub: 'Klondike clásico', icon: Spade, accent: 'emerald', active: true, blurb: 'El solitario de toda la vida: ordena las cuatro familias de la A al Rey.' },
];
export const ACC = {
  emerald: { text: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-500', soft: 'bg-emerald-500/10 dark:bg-emerald-400/10', border: 'hover:border-emerald-400/70', grad: 'from-emerald-500/25', btn: 'bg-emerald-700 hover:bg-emerald-500 shadow-emerald-600/25', chip: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300', accent: 'accent-emerald-600' },
  indigo: { text: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-500', soft: 'bg-indigo-500/10 dark:bg-indigo-400/10', border: 'hover:border-indigo-400/70', grad: 'from-indigo-500/25', btn: 'bg-indigo-700 hover:bg-indigo-600 shadow-indigo-700/25', chip: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300', accent: 'accent-indigo-600' },
  amber: { text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500', soft: 'bg-amber-500/10 dark:bg-amber-400/10', border: 'hover:border-amber-400/70', grad: 'from-amber-500/25', btn: 'bg-stone-900 hover:bg-stone-800 dark:bg-white dark:text-stone-900 dark:hover:bg-stone-200 shadow-black/10', chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-300', accent: 'accent-stone-900' },
  violet: { text: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-500', soft: 'bg-violet-500/10 dark:bg-violet-400/10', border: 'hover:border-violet-400/70', grad: 'from-violet-500/25', btn: 'bg-violet-600 hover:bg-violet-500 shadow-violet-600/25', chip: 'bg-violet-500/10 text-violet-700 dark:text-violet-300', accent: 'accent-violet-600' },
  sky: { text: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500', soft: 'bg-sky-500/10', border: '', grad: 'from-sky-500/25', btn: 'bg-sky-600 hover:bg-sky-500', chip: 'bg-sky-500/10 text-sky-700 dark:text-sky-300', accent: 'accent-sky-600' },
  yellow: { text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500', soft: 'bg-amber-500/10', border: '', grad: 'from-amber-500/25', btn: 'bg-amber-600 hover:bg-amber-500', chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-300', accent: 'accent-amber-600' },
  cyan: { text: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-500', soft: 'bg-cyan-500/10 dark:bg-cyan-400/10', border: 'hover:border-cyan-400/70', grad: 'from-cyan-500/25', btn: 'bg-emerald-700 hover:bg-emerald-500 shadow-emerald-600/25', chip: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300', accent: 'accent-cyan-600' },
  rose: { text: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500', soft: 'bg-rose-500/10 dark:bg-rose-400/10', border: 'hover:border-rose-400/70', grad: 'from-rose-500/25', btn: 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/25', chip: 'bg-rose-500/10 text-rose-700 dark:text-rose-300', accent: 'accent-rose-600' },
};
export const card = 'skin-card rounded-[24px] border border-stone-200/80 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.03),0_8px_24px_-12px_rgba(0,0,0,0.08)] backdrop-blur';

/* Temporizador de pregunta: devuelve segundos transcurridos y llama onTimeout una vez */
export function useClock(active, limit, onTimeout) {
  const [t0] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const fired = useRef(false);
  useEffect(() => { if (!active) return; const t = setInterval(() => setNow(Date.now()), 100); return () => clearInterval(t); }, [active]);
  const elapsed = Math.max(0, (now - t0) / 1000);
  useEffect(() => { if (active && limit && elapsed >= limit && !fired.current) { fired.current = true; onTimeout(); } });
  return { elapsed, since: () => (Date.now() - t0) / 1000 };
}

export function NextButton({ onClick, label, className }) {
  useEffect(() => { const k = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON') { e.preventDefault(); onClick(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClick]);
  return <button type="button" onClick={onClick} className={`w-full h-14 rounded-2xl font-semibold text-lg flex items-center justify-center gap-2 shadow-lg active:scale-[.98] transition ${className}`}>{label}<ArrowRight className="w-5 h-5" /><Kbd>↵</Kbd></button>;
}

/* Explicación ampliada con Claude */
export function DeepDive({ claude, prompt, dark }) {
  const [text, setText] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const ctrl = useRef(null);
  useEffect(() => () => ctrl.current?.abort(), []);
  if (!claude) return null;
  const go = async () => {
    setBusy(true); setErr(''); setText(''); ctrl.current = new AbortController();
    try { await claude(prompt, { modelTier: 'quick', signal: ctrl.current.signal, onText: ({ text }) => setText(text) }); }
    catch (e) { if (e?.code !== 'cancelled') setErr(e?.code === 'not_granted' ? 'No has dado permiso para usar Claude.' : e?.code === 'rate_limited' ? 'Demasiadas peticiones: espera un poco.' : 'No se pudo obtener la explicación.'); }
    setBusy(false);
  };
  if (!text && !busy && !err) return <button type="button" onClick={go} className={`w-full h-11 rounded-2xl border font-medium flex items-center justify-center gap-2 ${dark ? 'border-white/30 text-white hover:bg-white/10' : 'border-violet-300/70 dark:border-violet-500/40 text-violet-700 dark:text-violet-300 hover:bg-violet-500/5'}`}><MessageCircle className="w-4 h-4" />Cuéntame más (Claude)</button>;
  return <div className={`p-4 rounded-2xl text-sm leading-relaxed border ${dark ? 'bg-white/10 border-white/20' : 'bg-violet-500/[0.06] border-violet-300/50 dark:border-violet-500/30'}`}>
    <div className={`flex items-center gap-2 font-semibold mb-1.5 ${dark ? 'text-white' : 'text-violet-700 dark:text-violet-300'}`}><Sparkles className="w-4 h-4" />Claude {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}</div>
    {err ? <p className="text-rose-500">{err}</p> : <p className={`whitespace-pre-line ${dark ? 'text-white/90' : 'text-stone-700 dark:text-slate-300'}`}>{text || 'Pensando…'}</p>}
  </div>;
}

/* Generar rondas con IA */
const AI_COUNTS = [5, 10, 15, 25, 50];
const AI_CHUNK = 20;
export function KeyHelp() {
  const steps = [
    <>Abre <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline font-semibold">aistudio.google.com/apikey</a> e inicia sesión con tu cuenta de Google.</>,
    <>Pulsa <b>«Crear clave de API»</b> (<i>Create API key</i>). Si te pide un proyecto, elige uno o deja que cree uno nuevo.</>,
    <>Copia la clave que aparece (empieza por <code>AIza…</code>).</>,
    <>Vuelve aquí y pulsa el <b>icono de ajustes</b> (arriba a la derecha).</>,
    <>En «Modo IA con Gemini» pega la clave y pulsa <b>Guardar</b>.</>,
    <>Vuelve a esta pantalla y pulsa de nuevo el botón de generar.</>,
  ];
  return <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-sm text-amber-950 dark:text-amber-100 space-y-2">
    <div className="font-bold">Cómo conseguir y poner la clave de Gemini</div>
    <ol className="list-decimal pl-5 space-y-1">{steps.map((t, i) => <li key={i}>{t}</li>)}</ol>
    <p className="text-xs opacity-80">La clave se guarda solo en tu navegador (hay que ponerla en cada dispositivo). Dentro del artefacto de Claude no hace falta ni funciona: allí se usa Claude. En una sala online solo la necesita el anfitrión. Si Google te pide algún dato, es cosa tuya con Google: no la compartas con nadie.</p>
  </div>;
}
export function AIPanel({ gid, st, set, claude }) {
  const { toast } = useUI();
  const [topic, setTopic] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [keyHelp, setKeyHelp] = useState(false); const [prog, setProg] = useState('');
  const count = st.aiCount?.[gid] || 15;
  const setCount = c => set(s => ({ ...s, aiCount: { ...(s.aiCount || {}), [gid]: c } }));
  const provider = claude ? 'claude' : st.apiKey ? 'gemini' : null;
  const ai = st.ai[gid] || []; const seen = new Set(st.seen[gid] || []);
  const n = ai.length;
  // temas ya generados: cada tema es una categoría guardada
  const topics = useMemo(() => {
    const m = new Map();
    for (const r of ai) { if (!r.topic) continue; const k = topicKey(r.topic); const t = m.get(k) || { name: r.topic, total: 0, left: 0 }; t.total++; if (!seen.has(r.id)) t.left++; m.set(k, t); }
    return [...m.values()].sort((x, y) => y.total - x.total);
  }, [ai, st.seen, gid]);
  const typed = topic.trim();
  const match = typed ? topics.find(t => topicKey(t.name) === topicKey(typed)) : null;
  const playTopic = t => { set(s => ({ ...s, topicOnly: { ...(s.topicOnly || {}), [gid]: t.name } })); toast(`Jugarás con tus ${t.total} preguntas de «${t.name}» (${t.left} sin jugar).`, 'ok'); setTopic(''); };
  const dropTopic = async t => {
    set(s => { const o = { ...(s.topicOnly || {}) }; if (topicKey(o[gid]) === topicKey(t.name)) delete o[gid]; return { ...s, topicOnly: o, ai: { ...s.ai, [gid]: (s.ai[gid] || []).filter(r => topicKey(r.topic) !== topicKey(t.name)) } }; });
    toast(`Borradas las preguntas de «${t.name}».`);
  };
  const run = async (force = false) => {
    if (!provider) { setErr('No tienes puesta la clave de Gemini, así que el modo IA no puede generar preguntas.'); setKeyHelp(true); return; }
    // si el tema ya existe y le quedan preguntas sin jugar, se usan esas en vez de crear otras
    if (match && !force && match.left > 0) { playTopic(match); return; }
    const tp = match ? match.name : typed;
    setBusy(true); setErr('');
    const key = r => (gid === 'g1' ? r.country + r.s.join('') : (r.q || '')).toLowerCase().replace(/[^a-z0-9áéíóúñü]/g, '');
    let pool = BASE[gid].concat(st.ai[gid] || []); const known = new Set(pool.map(key));
    let made = 0, fails = 0;
    try {
      while (made < count && fails < 3) {
        const want = Math.min(AI_CHUNK, count - made);
        setProg(count > AI_CHUNK ? `${made} de ${count}…` : '');
        const sameTopic = tp ? pool.filter(r => topicKey(r.topic) === topicKey(tp)) : [];
        const stem = r => gid === 'g1' ? r.country : r.q.slice(0, 60);
        const avoid = sameTopic.concat(pool.slice(-120)).map(stem).slice(0, 200).join(' | ');
        const prompt = AI_PROMPTS[gid](tp, avoid, st.triviaCat, st.triviaDiff, want);
        let rounds;
        try {
          const raw = provider === 'claude' ? await claudeGenerate(claude, prompt) : await geminiGenerate(st.apiKey, prompt);
          rounds = normalizeAI(gid, raw).filter(r => { const k = key(r); if (known.has(k)) return false; known.add(k); return true; });
        } catch (e) { if (made === 0 && fails === 2) throw e; fails++; continue; }
        if (!rounds.length) { fails++; continue; }
        rounds = rounds.slice(0, count - made).map(r => tp ? { ...r, topic: tp, ...(gid === 'g3' ? { cat: tp.charAt(0).toUpperCase() + tp.slice(1) } : {}) } : r);
        made += rounds.length; pool = pool.concat(rounds);
        // se guarda cada tanda en cuanto llega: si algo falla después, no se pierde
        set(s => ({ ...s, ai: { ...s.ai, [gid]: [...(s.ai[gid] || []), ...rounds] } }));
      }
      if (tp && made) set(s => ({ ...s, topicOnly: { ...(s.topicOnly || {}), [gid]: tp } }));
      if (made) toast(tp ? `${made} preguntas nuevas guardadas en el tema «${tp}». Las próximas partidas serán de ese tema.` : `${made} rondas nuevas añadidas.`, 'ok');
      else setErr('No llegó ninguna pregunta nueva. Prueba otra vez o cambia el tema.');
      if (made && made < count) setErr(`Solo llegaron ${made} de ${count}; las que llegaron están guardadas.`);
      setTopic('');
    } catch (e) { const m = e.message || String(e); setErr(m); setKeyHelp(provider === 'gemini' && /Gemini respondió (400|401|403)|API key/i.test(m)); }
    setBusy(false); setProg('');
  };
  const chip = 'h-9 px-3 rounded-xl text-sm font-semibold border';
  return <div className="rounded-2xl border border-dashed border-violet-300 dark:border-violet-500/40 bg-violet-500/[0.04] p-4 space-y-3 text-left">
    <div className="flex items-center gap-2"><Wand2 className="w-4 h-4 text-violet-500" /><span className="font-semibold text-sm">Más rondas con {provider === 'gemini' ? 'Gemini' : 'Claude'}</span>
      {n > 0 && <span className="ml-auto text-xs text-stone-600 dark:text-slate-400">{n} ya generadas</span>}</div>
    <div className="flex flex-col sm:flex-row gap-2">
      <input value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key === 'Enter' && !busy && run()} placeholder="Tema opcional: «África», «religiones», «España»…" maxLength={80} list={`aitopics-${gid}`}
        className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-white dark:bg-slate-950 border border-stone-300 dark:border-slate-700 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/40" />
      <datalist id={`aitopics-${gid}`}>{topics.map(t => <option key={t.name} value={t.name} />)}</datalist>
      <button type="button" onClick={() => run()} disabled={busy} className="h-11 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-70 shrink-0">
        {busy ? <><Loader2 className="w-4 h-4 animate-spin" />Generando{prog ? ` ${prog}` : '…'}</> : match && match.left > 0 ? <><Sparkles className="w-4 h-4" />Jugar «{match.name}» ({match.left} sin jugar)</> : <><Sparkles className="w-4 h-4" />Generar {count} {gid === 'g4' || gid === 'g3' || gid === 'g8' ? 'preguntas' : 'rondas'}</>}</button>
    </div>
    <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Cuántas generar">
      <span className="text-xs font-semibold text-stone-600 dark:text-slate-400 mr-1">Cuántas:</span>
      {AI_COUNTS.map(c => <button key={c} type="button" disabled={busy} onClick={() => setCount(c)} aria-pressed={count === c}
        className={`${chip} min-w-11 ${count === c ? 'bg-violet-600 text-white border-violet-600' : 'bg-white dark:bg-slate-950 border-stone-300 dark:border-slate-700'}`}>{c}</button>)}
      {match && match.left > 0 && !busy && <button type="button" onClick={() => run(true)} className="text-xs font-semibold text-violet-700 dark:text-violet-300 underline ml-auto">Generar {count} más de «{match.name}»</button>}
    </div>
    {gid === 'g8' && <p className="text-xs text-stone-600 dark:text-slate-400">En Banderas la IA crea preguntas de texto sobre banderas (historia, colores, símbolos); las banderas normales de la partida no cambian.</p>}
    {count > AI_CHUNK && <p className="text-xs text-stone-600 dark:text-slate-400">Se piden en tandas de {AI_CHUNK}: {count} puede tardar unos minutos.</p>}
    {busy && count <= AI_CHUNK && <p className="text-xs text-stone-600 dark:text-slate-400">Suele tardar entre 20 y 60 segundos.</p>}
    {err && <p className="text-sm text-rose-600 dark:text-rose-400">{err}</p>}
    {err && keyHelp && <KeyHelp />}
    {topics.length > 0 && <div className="space-y-1.5">
      <div className="text-xs font-semibold text-stone-600 dark:text-slate-400">Tus temas guardados (no se vuelven a generar):</div>
      <div className="flex flex-wrap gap-2">{topics.map(t => <span key={t.name} className={`inline-flex items-center rounded-xl border ${topicKey(st.topicOnly?.[gid]) === topicKey(t.name) ? 'border-violet-500 bg-violet-500/10' : 'border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-950'}`}>
        <button type="button" onClick={() => playTopic(t)} className="h-9 pl-3 pr-2 text-sm font-semibold">{t.name} <span className="font-normal text-stone-600 dark:text-slate-400">{t.left}/{t.total}</span></button>
        <button type="button" onClick={() => dropTopic(t)} aria-label={`Borrar el tema ${t.name}`} className="h-9 w-8 grid place-items-center text-stone-600 dark:text-slate-400 hover:text-rose-600">×</button></span>)}</div>
      <p className="text-[11px] text-stone-600 dark:text-slate-400">El número indica sin jugar / total. Pulsa un tema para jugar solo con él.</p>
    </div>}
    <p className="text-xs text-stone-600 dark:text-slate-400">Las rondas de IA llevan la etiqueta «IA»: pueden contener errores.</p>
  </div>;
}
export const AiTag = () => <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-400">IA</span>;

/* Selector de opciones común a la partida online y a la offline (opciones: valor o [valor, etiqueta]) */
/* Ajustes de partida en dos pantallas: 1) partida, 2) preguntas */
export function Steps({ step, go, dos = 'Preguntas y tema' }) {
  return <div className="grid grid-cols-2 gap-2">{['Partida', dos].map((l, i) => <button type="button" key={l} aria-current={step === i + 1 ? 'step' : undefined} onClick={() => go(i + 1)}
    className={`min-h-11 px-2 rounded-xl font-bold text-sm border-2 flex items-center justify-center gap-2 transition ${step === i + 1 ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border-stone-300 dark:border-white/15 opacity-70'}`}><span className="tabular-nums">{i + 1}</span>{l}</button>)}</div>;
}
export function Pick({ label, opts, val, on, wrap, cols, tone = 'emerald' }) {
  const act = tone === 'violet' ? 'bg-violet-600 border-violet-600' : 'bg-emerald-700 border-emerald-600';
  return <div><div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60 mb-2">{label}</div>
    <div className={cols ? 'grid grid-cols-3 gap-2 sm:flex' : `flex gap-2 ${wrap ? 'flex-wrap' : ''}`}>{opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o];
      return <button type="button" key={String(v)} disabled={!on} aria-pressed={val === v} onClick={() => on?.(v)}
        className={`${wrap ? 'px-4' : 'flex-1'} ${cols ? 'whitespace-nowrap text-sm sm:text-base' : ''} min-h-11 rounded-xl font-bold border transition ${val === v ? act + ' text-white' : 'border-stone-300 dark:border-white/15 hover:border-emerald-500'} ${!on ? 'opacity-60' : ''}`}>{l}</button>; })}</div></div>;
}
