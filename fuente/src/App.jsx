import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { yoShare } from './share.jsx';
import { InstallButton } from './Install.jsx';
import { DinoTemas } from './DinoTemas.jsx';
import { UpdateNotice, VersionLine } from './Update.jsx';
import { Trophy, Sun, Moon, Settings, Settings2, Users, User, Plus, Pencil, Trash2, Check, X, Zap, Sparkles, ChevronLeft, ChevronRight, Medal, Crown, RotateCcw, ArrowRight, GraduationCap, Skull, Volume2, VolumeX, Play, Timer, Shuffle, Gauge, Target, Loader2, PlugZap, CircleCheck, CircleAlert, Search, Gamepad2, Home } from 'lucide-react';
import { CATS } from './data4.js';
import { uid, fmt, PLAYER_COLORS, DEFAULT, load, save, sfx, setBuzz, dinoDe, AI_PROMPTS, normalizeAI, claudeGenerate, topicKey, markSeen, freshCandidates, KEY } from './core.js';
import { spaced, recentRows } from './antirep.js';
import { useDatos } from './datos.js';
import { Avatar, Modal, Burst, UIProvider, useUI, useClaude, Logo, shareOut, SITE } from './ui.jsx';
import { BASE, GAMES, card, AIPanel, KeyHelp, Pick, Steps } from './shared.jsx';
import { POSTER, PosterArt, HeroCollage } from './art.jsx';
import { AddPlayer, WhoPlays, useTeam } from './players.jsx';
import { usePartida, leerPartida, borrarPartida } from './partida.js';
import { Scoreboard, Handoff, Results } from './Match.jsx';
import { RoundG1, RoundG2, RoundG4, RoundG4Oral, RoundG8, RoundG10, RoundG11, RoundG22, RoundG23 } from './Choice.jsx';
import { QUIEN_CATS } from './data_quien.js';
import { RoundG7, MAP_REGIONS, inRegion, prepararMapa } from './Mapa.jsx';
import MurdokuGame from './Murdoku.jsx';
import Aprender from './Aprender.jsx';
import { LeccionHost, LeccionBoton, LeccionFallos, SinLeccion } from './Leccion.jsx';
import { parseLD } from './duelo.js';
import DinoStage from './DinoFrame.jsx';
import { DinoFutbol } from './Futbol.jsx';
import OnlineHub from './Online.jsx';
import TorneoView from './Torneo.jsx';
import { tourAdvance } from './torneo.js';
import { pairTotal, pairSchedule, needsOptions } from './parejas.js';
import { RoundG3 } from './Ojimetro.jsx';
import Competitivo, { nuevaCompetitiva } from './Competitivo.jsx';
import WordleGame from './Wordle.jsx';
import SudokuGame from './Sudoku.jsx';
import CalculoGame from './Calculo.jsx';
import Portal from './Portal.jsx';
import Semana from './Semana.jsx';
import { countOpen } from './progress.js';
import { isDino, DEFAULT_DINO, outfitOf } from './DinoIcon.jsx';
import { guardarRopaPuesta } from './ropa.js';
import { Reaccion } from './Reaccion.jsx';
import { prendaDe } from './Vestuario.jsx';
import { useSync } from './Sync.jsx';
import { recordQ, recordEnd, newAchievements, describeQ, addMatch, addSolo, DUEL_GAMES, encodeDuel, parseDuel, syncProfile } from './profile.js';
import { ProfilePanel, ReportButton, sendReportNow } from './Perfil.jsx';
import Game2048 from './Game2048.jsx';
import MemoriaGame from './Memoria.jsx';
import AhorcadoGame from './Ahorcado.jsx';
import RoscoGame from './Rosco.jsx';
import CronologiaGame from './Cronologia.jsx';
import NonogramaGame from './Nonograma.jsx';
import BuscaminasGame from './Buscaminas.jsx';
import SopaGame from './Sopa.jsx';
import FronterasGame from './Fronteras.jsx';
import ConexionesGame from './Conexiones.jsx';
import CrucigramaGame from './Crucigrama.jsx';
import SolitarioGame from './Solitario.jsx';
import ImpostorGame from './Impostor.jsx';
import TabuGame from './Tabu.jsx';
import DibujaGame from './Dibuja.jsx';
import StopGame from './Stop.jsx';

/* «Tú»: el perfil para jugar solo, que siempre existe */
function withSolo(s) {
  if (s.soloId && s.players.some(p => p.id === s.soloId)) return s;
  const first = s.players[0];
  if (first && (first.name === 'Jugador 1' || first.name === 'Tú')) return { ...s, soloId: first.id, players: s.players.map(p => p.id === first.id ? { ...p, name: 'Tú' } : p) };
  const solo = { id: uid(), name: 'Tú', color: PLAYER_COLORS[0] };
  return { ...s, soloId: solo.id, players: [solo, ...s.players] };
}

/* =================== AJUSTES y CLAUDE =================== */
function ClaudeConnect({ claude }) {
  const [state, setState] = useState('idle'); // idle | busy | ok | denied | error
  const test = async () => {
    if (!claude) return; setState('busy');
    try { await claude('Responde únicamente con la palabra: conectado', { modelTier: 'quick', cache: false }); setState('ok'); }
    catch (e) { setState(e?.code === 'not_granted' ? 'denied' : 'error'); }
  };
  if (claude === undefined) return <div className="flex items-center gap-3 p-4 rounded-2xl bg-stone-100 dark:bg-white/5"><Loader2 className="w-5 h-5 animate-spin" />Comprobando si Claude está disponible…</div>;
  if (!claude) return <div className="p-4 rounded-2xl bg-amber-500/10 text-amber-900 dark:text-amber-200 space-y-2">
    <div className="font-bold flex items-center gap-2"><CircleAlert className="w-5 h-5" />Claude no está disponible aquí</div>
    <p>La conexión con Claude solo funciona cuando abres el juego <b>desde Claude</b> (el enlace del artefacto), con tu sesión iniciada. Si has abierto el archivo HTML descargado, Claude no puede conectarse: usa el enlace, o pon una clave de Gemini abajo.</p></div>;
  return <div className="p-4 rounded-2xl bg-violet-500/10 space-y-3">
    <div className="font-bold flex items-center gap-2 text-violet-800 dark:text-violet-200">{state === 'ok' ? <CircleCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> : <PlugZap className="w-5 h-5" />}{state === 'ok' ? 'Conectado con Claude' : 'Claude disponible'}</div>
    <ol className="list-decimal pl-5 space-y-1 text-stone-700 dark:text-slate-300">
      <li>Pulsa <b>Conectar con Claude</b>.</li>
      <li>Claude te mostrará un aviso para permitir que esta página lo use: pulsa <b>Permitir</b>.</li>
      <li>Listo: en cada juego podrás <b>generar rondas nuevas</b> (también sobre un tema) y pulsar <b>Cuéntame más</b> tras cada respuesta.</li>
    </ol>
    <p className="text-xs text-stone-600 dark:text-slate-400">Cada uso gasta un poco de tu propio límite de Claude. Si dijiste «No permitir», recarga la página y vuelve a intentarlo.</p>
    <button type="button" onClick={test} disabled={state === 'busy'} className="w-full h-11 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-70">
      {state === 'busy' ? <><Loader2 className="w-4 h-4 animate-spin" />Esperando permiso…</> : state === 'ok' ? <><Check className="w-4 h-4" />Funciona: probar otra vez</> : <><PlugZap className="w-4 h-4" />Conectar con Claude</>}</button>
    {state === 'denied' && <p className="text-sm text-rose-600">No se dio permiso. Recarga la página y pulsa «Permitir» cuando aparezca el aviso.</p>}
    {state === 'error' && <p className="text-sm text-rose-600">No se pudo conectar ahora mismo. Inténtalo en un momento.</p>}
  </div>;
}
function OfflineCopy() {
  const { toast } = useUI();
  const go = async () => {
    try {
      const r = await fetch(location.href.split('#')[0], { cache: 'no-store' }); if (!r.ok) throw new Error(String(r.status));
      const t = await r.text(); if (!/<script/i.test(t) || t.length < 200000) throw new Error('inesperado');
      const dl = await window.claude?.use?.('downloads'); if (!dl) throw new Error('sin descargas');
      await dl.save({ filename: 'sabelotodos.html', data: t });
      toast('Copia descargada. Ábrela en tu móvil u ordenador para jugar sin conexión.', 'ok');
    } catch (e) { if (e && e.code === 'declined') return; toast('No se pudo descargar desde aquí. Prueba desde un ordenador o con el navegador.'); }
  };
  if (!window.claude?.use) return <section className="space-y-2"><h3 className="font-display text-base font-bold">Jugar sin conexión</h3>
    <InstallButton />
    <p className="text-sm text-stone-600 dark:text-slate-400">Instálala como app y tendrás su icono en la pantalla de inicio. Lo que ya has abierto funciona sin internet.</p></section>;
  return <section className="space-y-2"><h3 className="font-display text-base font-bold">Jugar sin conexión</h3>
    <button type="button" onClick={go} className="w-full min-h-11 px-4 py-2 rounded-2xl bg-stone-100 dark:bg-white/5 text-left font-semibold hover:bg-stone-200 dark:hover:bg-white/10">Descargar una copia de la página<span className="block text-xs font-normal text-stone-600 dark:text-slate-400">Todos los juegos funcionan sin internet. Las salas con amigos y la IA necesitan conexión; tus puntos se guardan en cada dispositivo.</span></button></section>;
}
const MODE_ICON = { normal: [Target, 'bg-violet-600'], daily: [Sparkles, 'bg-amber-600'], crono: [Timer, 'bg-sky-600'], muerte: [Skull, 'bg-rose-600'], parejas: [Users, 'bg-emerald-600'], competi: [Trophy, 'bg-fuchsia-600'] };
function SettingsPanel({ st, set, claude }) {
  const { confirm, toast } = useUI();
  const [k, setK] = useState(st.apiKey || '');
  const aiCount = Object.values(st.ai).reduce((a, x) => a + (x?.length || 0), 0);
  const hiddenCount = Object.values(st.hidden || {}).reduce((a, x) => a + (x?.length || 0), 0);
  return <div className="space-y-6 text-sm">
    {claude !== null && <section className="space-y-2"><h3 className="font-display text-base font-bold flex items-center gap-2"><Sparkles className="w-4 h-4 text-violet-500" />Conectar con Claude</h3><ClaudeConnect claude={claude} /></section>}
    <section className="space-y-2">
      <h3 className="font-display text-base font-bold">Partida</h3>
      <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-100 dark:bg-white/5"><span>Preguntas por partida</span>
        <div className="flex gap-1">{[5, 10, 20].map(n => <button type="button" key={n} onClick={() => set(s => ({ ...s, roundLen: n }))} className={`h-11 w-11 rounded-xl font-semibold ${st.roundLen === n ? 'bg-white dark:bg-white/15 shadow-sm' : 'text-stone-600 dark:text-slate-400'}`}>{n}</button>)}</div></div>
      <label className="flex items-center justify-between p-3 rounded-2xl bg-stone-100 dark:bg-white/5 cursor-pointer"><span className="flex items-center gap-2">{st.sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}Efectos de sonido</span>
        <input type="checkbox" className="w-4 h-4 accent-emerald-600" checked={st.sound} onChange={e => set(s => ({ ...s, sound: e.target.checked }))} /></label>
      {claude && <label className="flex items-center justify-between p-3 rounded-2xl bg-stone-100 dark:bg-white/5 cursor-pointer min-h-11"><span>Rellenar preguntas solo con Claude<span className="block text-xs text-stone-600 dark:text-slate-400">Cuando te quedan pocas sin jugar, añade más en segundo plano (llevan etiqueta «IA»)</span></span>
        <input type="checkbox" className="w-4 h-4 accent-emerald-600" checked={st.autoFill !== false} onChange={e => set(s => ({ ...s, autoFill: e.target.checked }))} /></label>}
      <label className="flex items-center justify-between p-3 rounded-2xl bg-stone-100 dark:bg-white/5 cursor-pointer min-h-11"><span>Vibración al fallar o acertar</span>
        <input type="checkbox" className="w-4 h-4 accent-emerald-600" checked={st.vibrate !== false} onChange={e => set(s => ({ ...s, vibrate: e.target.checked }))} /></label>
    </section>
    <OfflineCopy />
    <section className="space-y-2">
      <h3 className="font-display text-base font-bold">Modo IA con Gemini <span className="font-normal text-stone-600 dark:text-slate-400">(web publicada o archivo descargado)</span></h3>
      <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-300">La clave se guarda solo en este navegador y nunca se envía a otros jugadores de una sala. Aun así, no compartas un archivo descargado ni la pantalla con la clave puesta: bórrala antes.</p>
      <KeyHelp />
      <div className="flex gap-2"><input type="password" value={k} onChange={e => setK(e.target.value)} placeholder="API Key de Gemini" autoComplete="off" className="flex-1 min-w-0 h-11 px-3.5 rounded-2xl bg-white dark:bg-white/5 border border-stone-300 dark:border-white/10 font-mono text-base sm:text-sm" />
        <button type="button" onClick={() => { set(s => ({ ...s, apiKey: k.trim() })); toast(k.trim() ? 'Clave guardada.' : 'Clave borrada.', 'ok'); }} className="h-11 px-4 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold">Guardar</button></div>
    </section>
    <section className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
      {hiddenCount > 0 && <button type="button" onClick={() => { set(s => ({ ...s, hidden: {} })); toast('Preguntas ocultadas recuperadas.', 'ok'); }} className="w-full min-h-11 px-4 py-2 rounded-2xl border border-stone-300 dark:border-white/10 text-left font-semibold">Recuperar {hiddenCount} {hiddenCount === 1 ? 'pregunta ocultada' : 'preguntas ocultadas'}<span className="block text-xs font-normal text-stone-600 dark:text-slate-400">Las que marcaste con «No mostrar más esta pregunta» volverán a salir.</span></button>}
      {aiCount > 0 && <button type="button" onClick={async () => { if (await confirm({ title: 'Borrar rondas de IA', msg: `Se eliminarán las ${aiCount} rondas generadas con IA.`, ok: 'Borrar', danger: true })) set(s => ({ ...s, ai: {} })); }} className="w-full h-11 rounded-2xl border border-stone-300 dark:border-white/10">Borrar {aiCount} rondas generadas con IA</button>}
      <button type="button" onClick={async () => { if (await confirm({ title: 'Reiniciar todo', msg: 'Se borrarán jugadores, puntuaciones, rondas de IA y ajustes de este navegador.', ok: 'Reiniciar', danger: true })) { set(s => withSolo({ ...DEFAULT(), players: [], theme: s.theme })); toast('Todo reiniciado.'); } }} className="w-full h-11 rounded-2xl text-rose-600 hover:bg-rose-500/10 font-medium">Reiniciar todo</button>
    </section>
    <VersionLine />
  </div>;
}


/* =================== PARTIDA (juegos 1-4) =================== */
function poolFilter(gid, st) {
  let all = BASE[gid].concat(st.ai[gid] || []);
  const tp = st.topicOnly?.[gid]; if (tp) { const only = all.filter(r => topicKey(r.topic) === topicKey(tp)); if (only.length) all = only; }
  const hid = st.hidden?.[gid]; if (hid?.length) all = all.filter(r => !hid.includes(r.id));
  if (st.review?.[gid]) { const mm = st.missed?.[gid] || []; const only = all.filter(r => mm.includes(r.id)); if (only.length) all = only; }
  if (gid === 'g7' || gid === 'g8' || gid === 'g10' || gid === 'g22') all = all.filter(c => c.ai || inRegion(c, st.mapRegion || 'Mundo'));
  if (gid === 'g23' && st.quienCat && st.quienCat !== 'Mixto') all = all.filter(r => r.cat === st.quienCat);
  if (gid === 'g4') {
    if (st.triviaCat && st.triviaCat !== 'Mixto') all = all.filter(r => r.cat === st.triviaCat);
    else all = all.filter(r => r.cat !== 'Fútbol');   // «Mixto» no incluye el fútbol: tiene su propia sección
    if (st.triviaDiff && st.triviaDiff !== 'Todas') all = all.filter(r => r.d === st.triviaDiff);
  }
  return all;
}
const RULES = {
  g23: ['Cinco pistas sobre un personaje, de la más difícil a la más fácil. Pide solo las que necesites.', 'Acertar con 1 pista da 200 pts; cada pista extra resta: 170, 140, 120 y 100.'],
  g1: ['Un país, tres afirmaciones muy concretas. Dos son ciertas. Una es mentira.', '150 pts por acierto y hasta 50 más si respondes rápido.'],
  g2: ['Una ley, una tradición o un suceso real. ¿En qué país ocurre?', '100 pts por acierto (150 en dificultad alta) y hasta 50 más por rapidez.'],
  g3: ['Nadie sabe el número. Tú tampoco. Arrastra la regla hasta donde te diga el ojo.', 'La regla es logarítmica: cuenta cuántas VECES fallas. Clavarla da 1.000 pts; fallar ×10, cero.'],
  g4: ['Cuatro opciones y el reloj corriendo: 20 s (media) o 25 s (difícil).', '100 pts por acierto (150 en difícil) y hasta 50 más si respondes rápido.'],
  g7: ['Te digo un país y tú lo tocas en el mapa. Haz zoom con los dedos o la rueda.', 'Acertar el país da 150 pts (+50 por rapidez). Si fallas, sumas hasta 100 según lo cerca que hayas tocado.'],
  g8: ['Una bandera y cuatro países del mismo continente. ¿De quién es?', '100 pts por acierto y hasta 50 más si respondes rápido.'],
  g10: ['Te digo un país y eliges su capital entre cuatro opciones.', '100 pts por acierto y hasta 50 más si respondes rápido.'],
  g22: ['Solo ves el contorno de un país. ¿Cuál es? Cuatro opciones del mismo continente.', '100 pts por acierto y hasta 50 más si respondes rápido.'],
  g11: ['Dos elementos del mismo tema (montañas, países, animales, planetas…). Toca el que tenga el valor mayor.', '100 pts por acierto y hasta 50 más si respondes rápido.'],
};
function GameHero({ gid, compact, futbol }) {
  const meta = GAMES.find(g => g.id === gid); const P = POSTER[futbol ? 'fb' : gid]; const Icon = meta.icon;
  return <div data-futbol={futbol || undefined} className={`relative overflow-clip rounded-[32px] bg-gradient-to-br ${P.bg} text-white shadow-2xl ${P.glow} ${compact ? 'p-6' : 'p-7 sm:p-10'} grain`}>
    {futbol ? <DinoFutbol className="absolute right-1 bottom-1 w-[34%] sm:w-[40%] max-w-[260px] pointer-events-none" />
      : <PosterArt id={gid} className="absolute -right-4 -bottom-4 w-[40%] sm:w-[44%] max-w-[360px] opacity-95 pointer-events-none" />}
    <div className={`relative ${futbol ? 'max-w-[64%] sm:max-w-[54%]' : 'max-w-[62%] max-[420px]:max-w-[78%] sm:max-w-[54%]'}`}>
      <span className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-white/20 backdrop-blur text-xs font-bold uppercase tracking-[0.16em]"><Icon className="w-3.5 h-3.5" />{futbol ? 'Para futboleros' : meta.sub}</span>
      <h2 className="font-display mt-3 text-4xl sm:text-6xl font-extrabold tracking-tight leading-[0.95] drop-shadow-sm">{futbol ? 'Trivia de fútbol' : meta.title}</h2>
      {!compact && <p className="mt-3 text-base sm:text-lg text-white/90 leading-snug">{futbol ? 'Finales, goles, entrenadores y dorsales, contra el reloj.' : RULES[gid]?.[0] || meta.blurb}</p>}
    </div>
  </div>;
}
/* Rellena solo el banco con Claude: cuando quedan pocas rondas de IA sin jugar, pide más en segundo plano */
const AI_CAP = 300, AI_LOW = 12;
function useAutoFill(gid, st, set, claude, ready) {
  const busy = useRef(false); const wait = useRef(0);
  const { toast } = useUI();
  const topic = st.topicOnly?.[gid] || '';
  const ai = st.ai[gid] || []; const seen = st.seen[gid] || [];
  const aiLeft = ai.filter(r => !seen.includes(r.id) && topicKey(r.topic) === topicKey(topic)).length;
  useEffect(() => {
    if (!ready || !claude || st.autoFill === false || !['g1', 'g2', 'g3', 'g4', 'g23'].includes(gid)) return;
    if (seen.length === 0 || aiLeft >= AI_LOW || ai.length >= AI_CAP || busy.current || Date.now() < wait.current) return;
    busy.current = true;
    (async () => {
      try {
        const all = BASE[gid].concat(ai);
        const stem = r => gid === 'g1' ? r.country : r.q.slice(0, 50);
        const avoid = all.map(stem).sort(() => Math.random() - 0.5).slice(0, 150).join(' | ');
        const raw = await claudeGenerate(claude, AI_PROMPTS[gid](topic, avoid, st.triviaCat, st.triviaDiff));
        const key = r => r.q.toLowerCase().replace(/[^a-z0-9áéíóúñü]/g, '');
        const known = new Set(gid === 'g1' ? [] : all.map(key));
        const rounds = normalizeAI(gid, raw).filter(r => gid === 'g1' || !known.has(key(r))).map(r => topic ? { ...r, topic, ...(gid === 'g3' ? { cat: topic.charAt(0).toUpperCase() + topic.slice(1) } : {}) } : r);
        if (rounds.length) { set(x => ({ ...x, ai: { ...x.ai, [gid]: [...(x.ai[gid] || []), ...rounds] } })); toast(`Claude ha añadido ${rounds.length} preguntas nuevas.`, 'ok'); }
        else wait.current = Date.now() + 30000;
      } catch (e) {
        wait.current = Date.now() + 60000;
        if (e && /permiso/.test(e.message || '')) set(x => ({ ...x, autoFill: false }));
      }
      busy.current = false;
    })();
  }, [ready, claude, gid, seen.length, aiLeft, st.autoFill, topic]);
}
function GameShell({ gid, st, set, onExit, claude, duel, onDuelEnd, tour, onTourEnd, abrirReto }) {
  const futbol = gid === 'g4' && st.triviaCat === 'Fútbol';
  const meta = GAMES.find(g => g.id === gid); const P = POSTER[futbol ? 'fb' : gid];
  const { toast } = useUI();
  useEffect(() => { if (gid !== 'g7') return; const t = setTimeout(prepararMapa, 350); return () => clearTimeout(t); }, [gid]);
  const QG = ['g1', 'g2', 'g3', 'g4', 'g8', 'g10', 'g11', 'g22', 'g23'].includes(gid);
  const tlRaw = QG ? st.tl?.[gid] : undefined;
  const timedPref = tlRaw !== undefined ? tlRaw > 0 : !!(st.timed[gid] ?? (gid === 'g4'));   // Trivia trae tiempo de serie: «Auto»
  const [mode, setMode] = useState(null);            // null | 'crono' (60 s) | 'muerte' (hasta el primer fallo)
  const timed = mode ? false : timedPref;
  const [left, setLeft] = useState(60);
  const [step, setStep] = useState(1); const [sel, setSel] = useState(abrirReto ? 'daily' : 'normal');   // pantalla de ajustes y modo elegido
  const [compPar, setCompPar] = useState(false);   // competitivo por parejas
  const [comp, setComp] = useState(null);   // partida competitiva de Trivia (va por su cuenta)
  const roundIds = useRef([]); const dueling = useRef(false); const lastOk = useRef(true);
  const fallos = useRef([]);        // ids falladas en esta partida (para ofrecer sus lecciones al final)
  const [daily, setDaily] = useState(false);
  const roundLen = daily ? 5 : duel ? duel.ids.length : (st.roundLen || 10);
  const used = useRef(new Set()); const warnedAll = useRef(false);
  const inRound = useRef([]);
  const T = useTeam(st, set);
  const [pairs, setPairs] = useState(null);   // por parejas: [[idA, idB], …], una por pregunta
  const parejas = sel === 'parejas' && !tour && T.mode === 'grupo';
  const abierta = gid === 'g4' && !!st.triviaOpen && !tour && (sel === 'normal' || sel === 'parejas');   // sin opciones
  const pool = abierta ? poolFilter(gid, st).filter(r => !needsOptions(r.q)) : poolFilter(gid, st);
  const [phase, setPhase] = useState('intro');
  useAutoFill(gid, st, set, claude, phase === 'intro' || phase === 'done');
  useEffect(() => {
    if (phase !== 'done') return;
    const t = new Date().toLocaleDateString('sv-SE'); const y = new Date(Date.now() - 864e5).toLocaleDateString('sv-SE');
    set(s => { const last = s.streak?.last; let n = s.streak?.n || 0; if (last !== t) n = last === y ? n + 1 : 1;
      const base = recordEnd(s, gid, { perfect: !multi && !mode && roundLen > 0 && (hits[player?.id] || 0) >= roundLen });
      const withHist = multi ? addMatch(base, { t: Date.now(), g: gid, m: 'local', p: players.map(pl => ({ n: pl.name, s: scores[pl.id] || 0, ...(pl.id === s.soloId ? { me: true } : {}) })) }) : base;
      const mine = gid === 'g3' ? (scores[player?.id] || 0) : (hits[player?.id] || 0);
      const withDuel = dueling.current && duel ? addMatch(withHist, { t: Date.now(), g: gid, m: 'duelo', p: [{ n: 'Tú', s: mine, me: true }, { n: duel.n, s: duel.s }] }) : withHist;
      const solo = multi || tour || (dueling.current && duel) ? null : (gid === 'g3' ? `${fmt(mine)} puntos` : mode ? `${mine} aciertos` : `${mine} de ${roundLen} aciertos`) + (mode === 'crono' ? ' · contrarreloj' : mode ? ' · muerte súbita' : daily ? ' · reto del día' : '');
      const bk = `${gid}:${mode}`; const withBest = mode ? { ...withDuel, best: { ...(s.best || {}), [bk]: Math.max(s.best?.[bk] || 0, hits[player?.id] || 0) } } : withDuel;
      return { ...(solo ? addSolo(withBest, gid, solo) : withBest), streak: { last: t, n, best: Math.max(n, s.streak?.best || 0) }, ...(daily ? { dailyDone: { ...(s.dailyDone || {}), [gid]: t } } : {}) }; });
  }, [phase]);
  const [team, setTeamIds] = useState([]); const [turn, setTurn] = useState(0);
  useEffect(() => { if (tour && phase === 'done') onTourEnd(scores); }, [phase]);   // en torneo, el resultado va a la clasificación
  const [q, setQ] = useState(null); const [n, setN] = useState(0);
  const [scores, setScores] = useState({}); const [hits, setHits] = useState({});
  const [answered, setAnswered] = useState(false); const [handoff, setHandoff] = useState(false);
  const players = team.map(id => st.players.find(p => p.id === id)).filter(Boolean);
  const player = players[turn % Math.max(1, players.length)] || st.players[0];
  // por turnos, reacciona el dino de quien juega
  useEffect(() => { dinoDe(isDino(player?.emo) ? player.emo : null); return () => dinoDe(null); }, [player?.emo, player?.id]);
  const multi = players.length > 1;
  const pareja = pairs && pairs[n] ? pairs[n].map(id => players.find(p => p.id === id)).filter(Boolean) : null;

  const today = () => new Date().toLocaleDateString('sv-SE');
  const hash = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const dailyList = (tot = 5) => BASE[gid].filter(r => r.cat !== 'Fútbol').sort((x, y) => hash(today() + gid + x.id) - hash(today() + gid + y.id)).slice(0, tot);
  const tier = r => gid === 'g4' ? ({ 'Fácil': 0, 'Media': 1, 'Difícil': 2 }[r.d] ?? 1) : (r.difficulty === 'Alta' ? 2 : 1);
  const draw = (prev, idx = 0, tot = 1, d = daily) => {
    if (dueling.current && duel) { const r = BASE[gid].find(r => r.id === duel.ids[idx]) || null; if (r) set(s => ({ ...s, seen: { ...s.seen, [gid]: markSeen(s.seen[gid], [r.id]) } })); return r; }
    if (!pool.length) return null;
    if (d) { const r = dailyList(Math.max(5, tot))[idx]; if (r) set(s => ({ ...s, seen: { ...s.seen, [gid]: markSeen(s.seen[gid], [r.id]) } })); return r; }
    const review = !!st.review?.[gid];
    let cand, newSeen = st.seen[gid] || [];
    if (review) {
      cand = pool.filter(r => !used.current.has(r.id) && (!prev || r.id !== prev.id));
      if (!cand.length) { used.current = new Set(); cand = pool.filter(r => !prev || r.id !== prev.id); if (!cand.length) cand = pool; }
    } else {
      const fc = freshCandidates(pool.filter(r => !prev || r.id !== prev.id), newSeen);
      cand = fc.cand.length ? fc.cand : pool;
      if (fc.exhausted && !warnedAll.current) { warnedAll.current = true; toast('Ya has visto todas las preguntas de este mazo: salen primero las que viste hace más tiempo.'); }
    }
    if (!review && ['g1', 'g2', 'g4'].includes(gid)) {
      const p = tot > 1 ? idx / (tot - 1) : 0.5;
      const want = gid === 'g4' ? (p < 0.5 ? 1 : 2) : (p < 0.5 ? 1 : 2);
      const near = cand.filter(r => tier(r) === want); if (near.length) cand = near;
    }
    if ((gid === 'g3' || gid === 'g2' || gid === 'g23') && !st.review?.[gid]) {
      // Ojímetro y ¿Dónde ocurre?: primero se elige categoría (peso √n) para que ninguna acapare la partida
      const by = {}; for (const c of cand) (by[c.cat] = by[c.cat] || []).push(c);
      const ks = Object.keys(by); const w = ks.map(k => Math.sqrt(by[k].length)); let t = Math.random() * w.reduce((a, b) => a + b, 0);
      let k = ks[ks.length - 1]; for (let i = 0; i < ks.length; i++) { t -= w[i]; if (t <= 0) { k = ks[i]; break; } }
      if (prev && ks.length > 1 && k === prev.cat && Math.random() < 0.7) { const o = ks.filter(x => x !== prev.cat); k = o[Math.floor(Math.random() * o.length)]; }
      cand = by[k];
    }
    // que no salgan dos preguntas parecidas en la misma partida (mismo tema o misma respuesta)
    if (idx === 0) inRound.current = [];
    if (!review) cand = spaced(gid, cand, inRound.current, recentRows(BASE[gid].concat(st.ai[gid] || []), newSeen));
    const r = cand[Math.floor(Math.random() * cand.length)];
    inRound.current.push(r);
    used.current.add(r.id);
    if (!review) set(s => ({ ...s, seen: { ...s.seen, [gid]: markSeen(s.seen[gid], [r.id]) } }));
    return r;
  };
  const begin = (ids, d = false, md = null, du = false) => {
    fallos.current = [];
    used.current = new Set(); setDaily(d); setMode(md); setLeft(60); dueling.current = du; lastOk.current = true;
    const pl = parejas && !d && !md && !du && ids.length > 2 ? pairSchedule(ids, pairTotal(ids.length, roundLen)) : null;
    setPairs(pl);
    const r = draw(q, 0, pl ? pl.length : (d ? 5 : roundLen) * (ids.length > 1 ? ids.length : 1), d); if (!r) { toast(du ? 'Ese reto usa preguntas que esta versión no tiene. Recarga la página.' : 'No hay preguntas con esos filtros.'); return; }
    roundIds.current = [r.id];
    setTeamIds(ids); setTurn(0); setN(0); setScores({}); setHits({}); setQ(r); setAnswered(false); setHandoff(ids.length > 1); setPhase('play'); window.scrollTo({ top: 0 });
  };
  const start = () => { if (!T.ok) { toast('Elige al menos dos jugadores, o juega solo.'); return; } T.remember(); begin(T.ids); };
  const startDaily = () => { if (!T.ok) { toast('Elige al menos dos jugadores, o juega solo.'); return; } T.remember(); begin(T.ids, true); };
  const solo = sel === 'crono' || sel === 'muerte';
  const competi = gid === 'g4' && !tour && sel === 'competi';
  const twoSteps = gid !== 'g11' && sel !== 'daily' && !competi;   // el reto del día es fijo y en competitivo el tema lo saca la ruleta
  const goStep = (x) => { if (x === 2 && !twoSteps) return; if (x === 2 && !solo && !T.ok) { toast('Elige al menos dos jugadores, o juega solo.'); return; } setStep(x); window.scrollTo({ top: 0 }); };
  const abrirComp = g => { setComp(g); setSel('competi'); setPhase('competi'); window.scrollTo({ top: 0 }); };
  const launch = () => { if (competi) { if (compPar && T.mode === 'grupo' && T.team.length < 3) { toast('Por parejas hacen falta 3 jugadores o más.'); return; } if (!T.ok || T.ids.length > 15) { toast(T.ok ? 'En competitivo, como mucho 15 jugadores.' : 'Elige al menos dos jugadores, o juega solo.'); return; } T.remember(); borrarPartida('g4t'); abrirComp(nuevaCompetitiva(st, T.ids, futbol, tlRaw === undefined ? (timed ? 'auto' : 0) : tlRaw, compPar && T.mode === 'grupo', !!st.triviaOpen)); return; }
    if (parejas && T.team.length < 3) { toast('Por parejas hacen falta 3 jugadores o más.'); return; } if (solo) begin([st.soloId], false, sel); else if (sel === 'daily') startDaily(); else start(); };
  const onResult = (ok, pts) => {
    setAnswered(true); lastOk.current = ok;
    if (!ok && q) fallos.current.push(q.id);
    const quien = pareja ? pareja.map(p => p.id) : [player.id];   // en parejas puntúan los dos
    const mia = !multi || quien.includes(st.soloId);
    if (mia) set(s => recordQ(s, gid, ok, q?.cat));
    if (mia && q && gid !== 'g11') set(s => { const m = new Set(s.missed?.[gid] || []); if (ok) m.delete(q.id); else m.add(q.id); return { ...s, missed: { ...(s.missed || {}), [gid]: [...m] } }; });
    setScores(s => ({ ...s, ...Object.fromEntries(quien.map(id => [id, Math.max(0, (s[id] || 0) + pts)])) }));
    if (ok) setHits(h => ({ ...h, ...Object.fromEntries(quien.map(id => [id, (h[id] || 0) + 1])) }));
  };
  const total = mode ? Math.max(1, pool.length) : pairs ? pairs.length : roundLen * (multi ? players.length : 1);
  useEffect(() => { if (mode !== 'crono' || phase !== 'play') return; const end = Date.now() + 60000;
    const t = setInterval(() => { const l = Math.ceil((end - Date.now()) / 1000); setLeft(Math.max(0, l)); if (l <= 0) { clearInterval(t); setPhase('done'); window.scrollTo({ top: 0 }); } }, 250);
    return () => clearInterval(t); }, [mode, phase]);
  const onNext = () => {
    if (n + 1 >= total || (mode === 'muerte' && !lastOk.current)) { setPhase('done'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const nx = draw(q, n + 1, total); if (!nx) { setPhase('done'); return; }
    roundIds.current.push(nx.id); setTurn(t => t + 1); setN(n + 1); setQ(nx); setAnswered(false); if (multi) setHandoff(true); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  // partida a medias: se guarda para seguir después de recargar (no en torneo, contrarreloj ni retos por enlace)
  usePartida(gid, phase === 'done' && !tour && !dueling.current && mode !== 'crono' ? false
    : phase === 'play' && q && !tour && !dueling.current && mode !== 'crono' ? { team, pairs, turn, n, scores, hits, q, answered, mode, daily, dia: today(), lastOk: lastOk.current, ids: roundIds.current, cat: gid === 'g4' ? st.triviaCat : undefined, open: gid === 'g4' ? !!st.triviaOpen : undefined, len: st.roundLen || 10 } : null);
  const guardada = phase === 'intro' && !tour && !duel ? leerPartida(gid) : null;
  const sigue = guardada && (!guardada.daily || guardada.dia === today()) && guardada.q && guardada.team?.every(id => st.players.some(p => p.id === id)) ? guardada : null;
  const [, setDescartes] = useState(0);
  const resume = (g) => {
    const k = g.team.length, tot = g.mode ? Math.max(1, pool.length) : g.pairs ? g.pairs.length : (g.daily ? 5 : g.len) * (k > 1 ? k : 1);
    setPairs(g.pairs || null); setSel(g.pairs ? 'parejas' : 'normal');
    used.current = new Set(g.ids); roundIds.current = [...g.ids]; dueling.current = false; lastOk.current = g.lastOk;
    set(s => ({ ...s, roundLen: g.daily ? s.roundLen : g.len, ...(g.cat ? { triviaCat: g.cat } : {}), ...(g.open !== undefined ? { triviaOpen: g.open } : {}) }));
    setDaily(g.daily); setMode(g.mode); setTeamIds(g.team); setScores(g.scores); setHits(g.hits); window.scrollTo({ top: 0 });
    if (!g.answered) { setTurn(g.turn); setN(g.n); setQ(g.q); setAnswered(false); setHandoff(k > 1); setPhase('play'); return; }
    // la pregunta guardada ya estaba contestada: se sigue por la siguiente
    const nx = g.n + 1 >= tot || (g.mode === 'muerte' && !g.lastOk) ? null : draw(g.q, g.n + 1, tot, g.daily);
    setTurn(g.turn + 1); setN(nx ? g.n + 1 : g.n); setQ(nx || g.q); setAnswered(!nx); setHandoff(!!nx && k > 1); setPhase(nx ? 'play' : 'done');
    if (nx) roundIds.current.push(nx.id);
  };
  const back = <button type="button" onClick={onExit} className="mb-4 h-11 pl-2 pr-4 inline-flex items-center gap-1 rounded-2xl glass font-semibold text-sm hover:scale-[1.02] active:scale-95 transition" aria-label="Volver al inicio"><ChevronLeft className="w-5 h-5" />Inicio</button>;

  if (phase === 'competi') return <Competitivo inicio={comp} st={st} set={set} claude={claude} onExit={onExit} onSetup={() => { setStep(1); setPhase('intro'); }} />;
  const compGuardada = phase === 'intro' && gid === 'g4' && !tour && !duel ? leerPartida('g4t') : null;
  const compSigue = compGuardada?.ids?.every(id => st.players.some(p => p.id === id)) ? compGuardada : null;
  if (phase === 'intro') return <div className="max-w-3xl mx-auto animate-rise">{back}
    <GameHero gid={gid} futbol={futbol} />
    <div className={`${card} mt-4 p-6 sm:p-8 space-y-6`}>
      {sigue && <div className="p-4 rounded-2xl border-2 border-violet-600 bg-violet-500/10 space-y-2">
        <p className="font-bold">Tienes una partida a medias (ibas por la pregunta {sigue.n + 1}).</p>
        <div className="flex gap-2"><button type="button" onClick={() => resume(sigue)} className="flex-1 h-12 rounded-xl bg-violet-600 text-white font-bold">Continuar</button>
          <button type="button" onClick={() => { borrarPartida(gid); setDescartes(x => x + 1); }} className="h-12 px-4 rounded-xl font-bold opacity-70">Descartar</button></div></div>}
      {compSigue && <div className="p-4 rounded-2xl border-2 border-fuchsia-600 bg-fuchsia-500/10 space-y-2">
        <p className="font-bold">Tienes una partida competitiva a medias (turno {compSigue.turno + 1}).</p>
        <div className="flex gap-2"><button type="button" onClick={() => abrirComp(compSigue)} className="flex-1 h-12 rounded-xl bg-fuchsia-600 text-white font-bold">Continuar</button>
          <button type="button" onClick={() => { borrarPartida('g4t'); setDescartes(x => x + 1); }} className="h-12 px-4 rounded-xl font-bold opacity-70">Descartar</button></div></div>}
      {twoSteps && <Steps step={step} go={goStep} dos={futbol ? 'Preguntas' : undefined} />}
      {step === 1 || !twoSteps ? <>
      <p className="text-sm text-stone-600 dark:text-slate-300 flex gap-2"><Target className="w-4 h-4 mt-0.5 shrink-0" />{RULES[gid][1]}</p>
      {duel && <div className="p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-500/10 space-y-3">
        <p className="font-bold">⚔️ {duel.n} te reta: {gid === 'g3' ? `${fmt(duel.s)} puntos` : `${duel.s} de ${duel.ids.length} aciertos`}. Las mismas preguntas para ti.</p>
        <div className="flex gap-2"><button type="button" onClick={() => begin([st.soloId], false, null, true)} className="flex-1 h-12 rounded-xl bg-emerald-600 text-white font-bold">Aceptar el reto</button>
          <button type="button" onClick={onDuelEnd} className="h-12 px-4 rounded-xl font-bold opacity-70">No, gracias</button></div></div>}
      {!solo && (tour ? <p className="p-3 rounded-2xl bg-amber-400/20 font-bold text-sm">🏆 Torneo · juegan {tour.ids.map(id => st.players.find(p => p.id === id)?.name).filter(Boolean).join(', ')}</p> : <WhoPlays st={st} set={set} {...T} />)}
      {!tour && (DUEL_GAMES.includes(gid) || ['g1', 'g2', 'g3', 'g4', 'g8', 'g10', 'g22', 'g23'].includes(gid)) && <div>
        <div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60 mb-2">Modo de juego</div>
        <div className="grid grid-cols-2 gap-2">{[['normal', 'Normal', 'Partida con tus ajustes'],
          ...(gid === 'g4' ? [['competi', 'Modo competitivo', 'Ruleta en cada turno y eliges cuántos puntos te juegas']] : []),
          ...(['g1', 'g2', 'g3', 'g4', 'g8', 'g10', 'g22', 'g23'].includes(gid) ? [['daily', 'Reto del día', st.dailyDone?.[gid] === today() ? '¡Hecho hoy! Puedes repetirlo' : T.mode === 'grupo' ? '5 rondas, distintas para cada jugador' : '5 rondas, las mismas para todos']] : []),
          ...(T.mode === 'grupo' ? [['parejas', 'Por parejas', 'En cada pregunta se sortea una pareja (3 o más)']] : []),
          ...(DUEL_GAMES.includes(gid) ? [['crono', 'Contrarreloj', 'En solitario, 60 s'], ['muerte', 'Muerte súbita', 'En solitario, un fallo y fuera']] : [])].map(([m, t, d]) =>
          <button type="button" key={m} aria-pressed={sel === m} onClick={() => setSel(m)} className={`min-h-14 p-3 rounded-2xl border-2 text-left font-semibold leading-tight active:scale-[.98] transition ${sel === m ? 'border-violet-600 bg-violet-500/15' : 'border-stone-200 dark:border-white/10'}`}>{(([I, bg]) => <span className={`h-8 w-8 mb-1.5 grid place-items-center rounded-xl text-white ${bg}`}><I className="w-[18px] h-[18px]" /></span>)(MODE_ICON[m])}{t}<span className="block text-xs font-normal opacity-70">{d}{st.best?.[`${gid}:${m}`] ? ` · récord ${st.best[`${gid}:${m}`]}` : ''}</span></button>)}
        </div>
      </div>}
      {gid === 'g4' && !tour && !duel && (sel === 'normal' || sel === 'parejas' || competi) && <Pick cols label="Cómo se responde" opts={[[false, 'Con opciones'], [true, 'Sin opciones']]} val={!!st.triviaOpen} on={v => set(s => ({ ...s, triviaOpen: v }))} />}
      {(abierta || (competi && st.triviaOpen)) && <p className="text-xs opacity-70">Contestáis en voz alta, destapáis la respuesta y marcáis si habéis acertado. No salen las preguntas que necesitan ver las opciones.</p>}
      {!solo && <div className="space-y-4 p-4 rounded-2xl bg-stone-100 dark:bg-white/5">
        {competi && T.mode === 'grupo' && <Pick cols label="Cómo competís" opts={[[false, 'Individual'], [true, 'En parejas']]} val={compPar} on={setCompPar} />}
        {competi && compPar && T.mode === 'grupo' && <p className="text-xs opacity-70">En cada turno se sortea una pareja (3 o más): eligen y contestan juntos, y puntúan los dos.</p>}
        {competi && <p className="text-sm">En cada turno giras la ruleta y eliges una de las 15 preguntas del quesito que salga, de 100 a 1.500 puntos. {T.mode !== 'grupo' ? 'Juegas 5 turnos.' : compPar ? 'Todos juegan los mismos turnos (hasta 5 cada uno).' : 'Por turnos, cada jugador elige la suya (hasta 5 cada uno).'} Fallar no resta.</p>}
        {sel !== 'daily' && !competi && <Pick label={parejas ? 'Número de preguntas' : `Número de rondas${T.mode === 'grupo' ? ' por jugador' : ''}`} opts={[5, 10, 15, 20, 30]} val={roundLen} on={v => set(s => ({ ...s, roundLen: v }))} />}
        {parejas && T.team.length > 2 && <p className="text-xs opacity-70">Serán {pairTotal(T.team.length, roundLen)} preguntas y cada jugador juega {2 * pairTotal(T.team.length, roundLen) / T.team.length}. Los dos de la pareja deciden una sola respuesta y los puntos van al marcador de cada uno.</p>}
        {QG ? <>
          <Pick cols label="Tiempo por pregunta" opts={[[0, 'Sin tiempo'], ['auto', 'Auto'], [10, '10 s'], [15, '15 s'], [20, '20 s'], [30, '30 s']]} val={tlRaw === undefined ? (timed ? 'auto' : 0) : tlRaw}
            on={v => set(s => { const tl = { ...(s.tl || {}) }; if (v === 'auto') delete tl[gid]; else tl[gid] = v; return { ...s, tl, timed: { ...s.timed, [gid]: v === 'auto' ? true : v > 0 } }; })} />
          <p className="text-xs opacity-70 flex items-start gap-1.5"><Timer className="w-4 h-4 shrink-0 mt-px" />{timed ? (gid === 'g3' ? 'Al acabar el tiempo se bloquea tu marca.' : competi ? 'Agotar el tiempo cuenta como fallo.' : 'Fallar o agotar el tiempo resta 50 pts.') + (tlRaw === undefined ? ' «Auto» usa el tiempo habitual del juego.' : '') : 'Sin presión: piensa lo que quieras. Los puntos por rapidez se mantienen.'}</p>
        </> : <div>
          <div className="text-sm font-semibold flex items-center gap-1.5 mb-2"><Timer className="w-4 h-4" />Tiempo</div>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-stone-200/70 dark:bg-white/10">{[[false, 'Sin tiempo'], [true, 'Con tiempo']].map(([v, l]) => <button type="button" key={l} onClick={() => set(s => ({ ...s, timed: { ...s.timed, [gid]: v } }))} className={`h-11 rounded-xl font-bold text-sm transition ${timed === v ? 'bg-white dark:bg-white/15 shadow-sm' : 'text-stone-600 dark:text-slate-400'}`}>{l}</button>)}</div>
        </div>}
      </div>}
      </> : <>
      {gid === 'g4' && <div className="space-y-3">
        {!futbol && <DinoTemas opts={['Mixto', ...CATS]} val={st.triviaCat || 'Mixto'} on={c => set(s => ({ ...s, triviaCat: c }))} />}
        <Pick wrap label="Dificultad" opts={['Todas', 'Fácil', 'Media', 'Difícil']} val={st.triviaDiff || 'Todas'} on={c => set(s => ({ ...s, triviaDiff: c }))} />
      </div>}
      {gid === 'g23' && <Pick wrap label="Categoría" opts={['Mixto', ...QUIEN_CATS]} val={st.quienCat || 'Mixto'} on={c => set(s => ({ ...s, quienCat: c }))} />}
      {gid === 'g1' && <div><div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60 mb-2">Dificultad</div>
        <div className="flex flex-wrap gap-2">{[[false, 'Normal'], [true, 'Difícil · país oculto']].map(([v, l]) => <button type="button" key={l} aria-pressed={!!st.dosHard === v} onClick={() => set(s => ({ ...s, dosHard: v }))} className={`min-h-11 px-4 rounded-xl text-sm font-semibold border transition ${!!st.dosHard === v ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border-stone-300 dark:border-white/15'}`}>{l}</button>)}</div>
        {st.dosHard && <p className="text-xs text-stone-600 dark:text-slate-400 mt-2">No verás el nombre, la bandera ni el continente. Tendrás que deducir el país a partir de las tres afirmaciones.</p>}</div>}
      {gid === 'g8' && <div><div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60 mb-2">Dificultad</div>
        <div className="flex flex-wrap gap-2">{[[false, 'Normal'], [true, 'Difícil · banderas parecidas']].map(([v, l]) => <button type="button" key={l} onClick={() => set(s => ({ ...s, flagHard: v }))} className={`min-h-11 px-4 rounded-xl text-sm font-semibold border transition ${!!st.flagHard === v ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border-stone-300 dark:border-white/15'}`}>{l}</button>)}</div></div>}
      {(st.missed?.[gid] || []).length > 0 && <Pick label="Tipo de preguntas" tone="violet" opts={[[false, 'Todas'], [true, `Mis fallos (${st.missed[gid].length})`]]} val={!!st.review?.[gid]} on={v => set(x => ({ ...x, review: { ...(x.review || {}), [gid]: v } }))} />}
      {(gid === 'g7' || gid === 'g8' || gid === 'g10' || gid === 'g22') && <DinoTemas label="Tema · región" opts={Object.keys(MAP_REGIONS)} val={st.mapRegion || 'Mundo'} on={c => set(s => ({ ...s, mapRegion: c }))} />}
      {st.topicOnly?.[gid] && <div className="flex items-center gap-2 p-3 rounded-2xl bg-violet-500/10 text-violet-800 dark:text-violet-200 text-sm font-semibold"><Sparkles className="w-4 h-4 shrink-0" /><span className="flex-1 min-w-0">Jugando solo con el tema «{st.topicOnly[gid]}»</span>
        <button type="button" onClick={() => set(s => { const o = { ...(s.topicOnly || {}) }; delete o[gid]; return { ...s, topicOnly: o }; })} className="h-9 px-3 rounded-xl bg-white/70 dark:bg-white/10 font-bold shrink-0">Volver a todos</button></div>}
      {!['g7', 'g10', 'g11', 'g22'].includes(gid) && <AIPanel gid={gid} st={st} set={set} claude={claude} />}
      </>}
      {twoSteps && step === 1 ? <button type="button" onClick={() => goStep(2)} className={`w-full h-16 rounded-2xl bg-gradient-to-r ${P.bg} text-white font-display font-extrabold text-xl flex items-center justify-center gap-2 shadow-xl ${P.glow} hover:brightness-110 active:scale-[.98] transition`}>Siguiente<ChevronRight className="w-6 h-6" /></button>
        : <div className="flex gap-2">
          {twoSteps && <button type="button" onClick={() => goStep(1)} className="h-16 px-4 rounded-2xl border-2 border-stone-300 dark:border-white/15 font-bold flex items-center gap-1"><ChevronLeft className="w-5 h-5" />Atrás</button>}
          <button type="button" onClick={launch} className={`flex-1 h-16 rounded-2xl bg-gradient-to-r ${P.bg} text-white font-display font-extrabold text-xl flex items-center justify-center gap-2 shadow-xl ${P.glow} hover:brightness-110 active:scale-[.98] transition`}><Play className="w-6 h-6 fill-current" />¡A jugar!</button>
        </div>}
    </div></div>;

  if (phase === 'done' && tour) return null;
  if (phase === 'done') {
    const extra = Object.fromEntries(players.map(p => [p.id, gid === 'g3' ? (multi ? `${p.name}: ${fmt(scores[p.id] || 0)} de ${fmt(roundLen * 1000)}` : `de ${fmt(roundLen * 1000)} pts posibles`) : (multi ? `${p.name}: ${hits[p.id] || 0}/${pairs ? pairs.filter(x => x.includes(p.id)).length : roundLen}` : `${hits[p.id] || 0} de ${roundLen} aciertos`)]));
    const mine = gid === 'g3' ? (scores[player?.id] || 0) : (hits[player?.id] || 0);
    const du = dueling.current && duel;
    const challenge = !multi && !mode && !du && DUEL_GAMES.includes(gid) && roundIds.current.every(id => BASE[gid].some(r => r.id === id));
    const sendDuel = () => { const nm = st.players.find(x => x.id === st.soloId)?.name; shareOut(`⚔️ Te reto en Sabelotodos (${GAMES.find(g => g.id === gid)?.short}): he hecho ${gid === 'g3' ? fmt(mine) + ' puntos' : mine + ' de ' + roundIds.current.length}. ¿Me superas con las mismas preguntas?`, SITE + encodeDuel({ g: gid, s: mine, n: nm && nm !== 'Tú' ? nm : 'Un amigo', ids: roundIds.current })); };
    const banner = du ? <div className="p-4 rounded-2xl bg-white/15 font-bold">⚔️ {mine > duel.s ? `¡Has ganado a ${duel.n}!` : mine < duel.s ? `Gana ${duel.n}` : `Empate con ${duel.n}`}<div className="text-sm font-semibold opacity-85">Tú {fmt(mine)} · {duel.n} {fmt(duel.s)}</div></div>
      : challenge ? <button type="button" onClick={sendDuel} className="w-full h-12 rounded-2xl bg-slate-900 text-white font-bold">⚔️ Retar a un amigo con estas preguntas</button> : null;
    if (mode) return <div className="max-w-2xl mx-auto">{back}
      <Results gid={gid} st={st} set={set} players={players} scores={{ [player.id]: mine }} solo unit={mine === 1 ? 'acierto' : 'aciertos'} extra={{ [player.id]: mode === 'crono' ? 'Contrarreloj · 60 segundos' : 'Muerte súbita' }} shareText={`🧠 Sabelotodos · ${GAMES.find(g => g.id === gid)?.short} (${mode === 'crono' ? 'contrarreloj' : 'muerte súbita'}): ${mine} aciertos\n¿Me superas?`} onAgain={() => begin([st.soloId], false, mode)} onChange={() => { setMode(null); setStep(1); setPhase('intro'); }} onExit={onExit} /><LeccionFallos ids={fallos.current} /></div>;
    return <div className="max-w-2xl mx-auto">{back}
      <Results banner={banner} shareText={daily ? `🧠 Sabelotodos · Reto del día ${today()}\n${GAMES.find(g => g.id === gid)?.short}: ${players.map(p => `${multi ? p.name + ' ' : ''}${gid === 'g3' ? fmt(scores[p.id] || 0) + ' pts' : (hits[p.id] || 0) + '/' + roundLen}`).join(' · ')}\n¿Me superas?` : (multi ? undefined : `🧠 Sabelotodos · ${GAMES.find(g => g.id === gid)?.short}: ${gid === 'g3' ? fmt(scores[player?.id] || 0) + ' pts' : (hits[player?.id] || 0) + '/' + roundLen}\n¿Me superas?`)} gid={gid} st={st} set={set} players={players} scores={scores} extra={extra} solo={!multi} onAgain={() => { if (du) onDuelEnd(); begin(team); }} onChange={() => { if (du) onDuelEnd(); setStep(1); setPhase('intro'); }} onExit={onExit} /><LeccionFallos ids={fallos.current} /></div>;
  }
  if (!q) return null;
  const last = n + 1 >= total || (mode === 'muerte' && answered && !lastOk.current);
  const nextP = multi ? players[(turn + 1) % players.length] : null;
  const nextLabel = last ? 'Ver resultados' : pairs ? 'Siguiente pareja' : nextP ? `Turno de ${nextP.name}` : 'Siguiente';
  const largo = pairs ? pairs.length : roundLen;   // preguntas que marca el contador
  const props = { key: q.id + '-' + n, r: q, idx: pairs ? n : multi ? Math.floor(n / players.length) : n, total: mode ? n + 2 : largo, timed, tlim: mode ? 0 : tlRaw, sound: st.sound, onResult, onNext, nextLabel, claude };
  const round = multi && !pairs ? Math.floor(n / players.length) + 1 : n + 1;
  return <div data-playing className={`${gid === 'g7' ? 'max-w-5xl' : gid === 'g3' ? 'max-w-3xl lg:max-w-4xl' : 'max-w-2xl lg:max-w-4xl'} mx-auto`}>
    <div className={multi ? 'lg:flex lg:items-center lg:gap-3' : ''}>
    <div className="flex items-center gap-2 mb-3 lg:flex-1 min-w-0">
      <button type="button" onClick={onExit} className="h-11 w-11 grid place-items-center rounded-2xl glass active:scale-95 transition" aria-label="Salir al inicio" title="Salir (puedes continuar luego)"><X className="w-5 h-5" /></button>
      <div className="flex-1 min-w-0 flex items-center gap-2.5 h-11 px-3 rounded-2xl glass">
        <span className="text-sm font-bold truncate">{q?.cat === 'Fútbol' ? 'Fútbol' : meta.title}</span>
        <span className="ml-auto text-xs font-bold tabular-nums text-stone-600 dark:text-slate-400">{mode === 'crono' ? `⏱️ ${left} s` : mode === 'muerte' ? `💀 ${hits[player.id] || 0} seguidas` : pairs ? `Pregunta ${round}/${largo}` : multi ? `Ronda ${round}/${largo}` : `${round}/${largo}`}</span>
      </div>
      {!multi && <span className="h-11 px-3 grid place-items-center rounded-2xl glass text-sm font-extrabold tabular-nums">{fmt(scores[player.id] || 0)} pts</span>}
    </div>
    {multi && <Scoreboard players={players} scores={scores} current={pareja ? pareja.map(p => p.id) : player.id} gid={gid} />}
    </div>
    {gid !== 'g3' && !handoff && !mode && <div className="flex gap-1 mb-4">{Array.from({ length: largo }, (_, i) => { const r0 = round - 1; return <span key={i} className={`h-1.5 flex-1 rounded-full transition ${i < r0 || (i === r0 && answered) ? `bg-gradient-to-r ${P.bg}` : i === r0 ? 'bg-stone-400/50' : 'bg-stone-300/50 dark:bg-white/10'}`} />; })}</div>}
    {pareja && !handoff && <p className="mb-3 text-center text-sm font-bold">Responden {pareja.map(p => p.name).join(' y ')}</p>}
    {handoff ? <Handoff player={player} pair={pareja} gid={gid} onReady={() => setHandoff(false)} label={`${pairs ? 'Pregunta' : 'Ronda'} ${round} de ${largo}`} /> : <>
      <SinLeccion.Provider value={mode === 'crono'}>
      {gid === 'g1' && <RoundG1 {...props} hard={!!st.dosHard} />}
      {gid === 'g2' && <RoundG2 {...props} />}
      {gid === 'g3' && <RoundG3 {...props} />}
      {gid === 'g4' && (abierta && !mode && !daily && !dueling.current ? <RoundG4Oral {...props} /> : <RoundG4 {...props} />)}
      {gid === 'g23' && <RoundG23 {...props} />}
      {gid === 'g7' && <RoundG7 {...props} region={st.mapRegion || 'Mundo'} />}
      {gid === 'g8' && (q.ai ? <RoundG4 {...props} /> : <RoundG8 {...props} hard={!!st.flagHard} />)}
      {gid === 'g10' && <RoundG10 {...props} />}
      {gid === 'g22' && <RoundG22 {...props} />}
      {gid === 'g11' && <RoundG11 {...props} pool={BASE.g11} />}
      {gid === 'g3' && answered && !lastOk.current && <LeccionBoton id={q.id} className="mt-3" />}
      </SinLeccion.Provider>
    </>}
    {answered && !handoff && q && ['g1', 'g2', 'g3', 'g4', 'g23'].includes(gid) && <button type="button" onClick={() => { set(x => ({ ...x, hidden: { ...(x.hidden || {}), [gid]: [...(x.hidden?.[gid] || []), q.id] } })); toast('Pregunta ocultada. Puedes recuperarlas en Ajustes.'); }} className="mt-3 mx-auto flex min-h-11 px-4 items-center rounded-xl text-sm font-semibold text-stone-700 dark:text-slate-300 underline decoration-dotted underline-offset-4 hover:text-rose-700">No mostrar más esta pregunta</button>}
    {answered && !handoff && q && (['g1', 'g2', 'g3', 'g4', 'g11', 'g23'].includes(gid) || q.ai) && (() => { const d = describeQ(gid, q); return <ReportButton st={st} gid={gid} id={q.id} q={d.q} a={d.a} onReport={why => sendReportNow(set, toast, { g: gid, id: q.id, q: d.q, a: d.a, why })} />; })()}
  </div>;
}

/* =================== INICIO =================== */
function Dashboard({ st, open, q }) {
  const hour = new Date().getHours(); const hello = hour < 6 ? 'Buenas noches' : hour < 14 ? 'Buenos días' : hour < 21 ? 'Buenas tardes' : 'Buenas noches';
  const friends = useRef(null);
  return <div className="space-y-8">
    <Portal st={st} open={open} q={q} />
    <InstallButton home />

    <section id="modo-fiesta" ref={friends} className="relative overflow-clip rounded-[32px] p-7 sm:p-10 bg-white/80 dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/10 scroll-mt-28">
      <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-gradient-to-br from-emerald-400/30 to-fuchsia-500/20 blur-3xl pointer-events-none" />
      <p className="relative text-sm font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">Modo fiesta</p>
      <h2 className="relative font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">Cómo jugar con amigos</h2>
      <div className="relative mt-6 grid sm:grid-cols-3 gap-4">
        {[['1', 'Elige un juego', 'Al empezar, toca «Con amigos» y marca quién juega. Puedes añadir nombres nuevos en el momento.'],
          ['2', 'Pasaos el móvil', 'Antes de cada turno aparece una pantalla con el nombre de quien juega, para que nadie vea la pregunta del otro.'],
          ['3', 'Gana quien más sume', 'Un marcador en vivo enseña quién va primero. Al final, podio y revancha. Al salir, todo vuelve a cero.']].map(([n, t, d]) =>
          <div key={n} className="p-5 rounded-2xl bg-stone-100/80 dark:bg-white/5">
            <span className="font-display text-4xl font-extrabold bg-gradient-to-br from-emerald-500 to-fuchsia-500 bg-clip-text text-transparent">{n}</span>
            <div className="font-bold text-lg mt-1">{t}</div><p className="text-sm text-stone-600 dark:text-slate-400 mt-1">{d}</p></div>)}
      </div>
    </section>
  </div>;
}

/* =================== APP =================== */
function Shell() {
  const [st, setSt] = useState(() => guardarRopaPuesta(syncProfile(withSolo(load())), outfitOf));
  const set = useCallback((f) => setSt(s => withSolo(f(s))), []);
  const [view, setView] = useState(() => { try { return /sala=[A-Za-z]{4}/.test(location.hash + location.search) ? 'online' : 'home'; } catch (e) { return 'home'; } });
  const [modal, setModal] = useState(null);
  const [profTab, setProfTab] = useState('perfil');
  useSync(st, set);
  // enlace o QR del otro dispositivo (…#perfil=CÓDIGO): se abre el perfil con el código puesto
  useEffect(() => { if (/perfil=[A-Za-z0-9-]{16}/.test(location.hash)) { setProfTab('perfil'); setModal('profile'); } }, []);
  const solo = st.players.find(p => p.id === st.soloId);
  const yo = { name: solo?.name || 'Tú', color: solo?.color || '#10b981', emo: isDino(solo?.emo) ? solo.emo : DEFAULT_DINO };   // mi personaje, en la cabecera
  yoShare.emo = yo.emo; yoShare.game = GAMES.find(g => g.id === view)?.title || '';
  const [query, setQuery] = useState('');
  const claude = useClaude();
  const [datos, reintentar] = useDatos();
  const { toast: shellToast } = useUI();
  useEffect(() => setBuzz(st.vibrate), [st.vibrate]);
  useEffect(() => { const h = e => { setProfTab(e?.detail?.tab || 'perfil'); setModal('profile'); }; window.addEventListener('sbl:profile', h); return () => window.removeEventListener('sbl:profile', h); }, []);
  // logros: se comprueban cada vez que cambia el progreso y se avisa de los nuevos
  useEffect(() => { const n = newAchievements(st); if (!n.length) return; const d = new Date().toLocaleDateString('sv-SE'); set(s => ({ ...s, ach: { ...(s.ach || {}), ...Object.fromEntries(n.map(x => [x.id, d])) } })); n.forEach((x, i) => setTimeout(() => shellToast(`${x.ico} Logro: ${x.t}${prendaDe(x.id) ? ` · Prenda nueva: ${prendaDe(x.id)} 🎁` : ''}`, 'ok'), i * 1800)); }, [st.stats, st.elo, st.reports, st.opens, st.streak, st.dailyDone, st.learn]);
  const ajeno = useRef(null);
  useEffect(() => { if (st !== ajeno.current) save(st); }, [st]);
  useEffect(() => { const h = e => { if (e.key !== KEY || !e.newValue) return; const n = guardarRopaPuesta(withSolo(load()), outfitOf); ajeno.current = n; setSt(n); }; window.addEventListener('storage', h); return () => window.removeEventListener('storage', h); }, []);
  const [sysDark, setSysDark] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  useEffect(() => { const m = window.matchMedia?.('(prefers-color-scheme: dark)'); if (!m) return; const h = e => setSysDark(e.matches); m.addEventListener?.('change', h); return () => m.removeEventListener?.('change', h); }, []);
  const dark = st.theme === 'dark';
  useEffect(() => { document.documentElement.classList.toggle('dark', !!dark); document.documentElement.style.colorScheme = dark ? 'dark' : 'light'; }, [dark]);
  const [reto, setReto] = useState(null);
  const go = (v, diario) => { setReto(diario ? v : null); if (v === 'g4' || v === 'online' || v === 'torneo') set(s => s.triviaCat === 'Fútbol' ? { ...s, triviaCat: 'Mixto' } : s);   // el fútbol solo entra por su banner
    if (/^g\d+$/.test(v)) set(s => ({ ...s, recent: [v, ...(s.recent || []).filter(x => x !== v)].slice(0, 4), opens: countOpen(s.opens, v) })); setView(v); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  useEffect(() => { const h = () => { go('g4'); set(s => ({ ...s, triviaCat: 'Fútbol' })); }; window.addEventListener('sbl:futbol', h); return () => window.removeEventListener('sbl:futbol', h); });
  useEffect(() => { try { if (view !== 'home') { if (!history.state?.sbl) history.pushState({ sbl: 1 }, ''); } else if (history.state?.sbl) history.back(); } catch (e) { } }, [view]);
  useEffect(() => { const h = () => { if (history.state?.sbl) return; setModal(null); setDuel(null); setView('home'); }; window.addEventListener('popstate', h); return () => window.removeEventListener('popstate', h); }, []);
  const inGame = GAMES.some(g => g.id === view);
  // torneo con amigos: `touring` es true mientras se juega una de sus partidas
  const [touring, setTouring] = useState(false);
  const tour = touring && st.torneo && st.torneo.games[st.torneo.i] === view ? st.torneo : null;
  const playLeg = T => { set(s => ({ ...s, lastMode: 'grupo', lastTeam: T.ids })); setTouring(true); setDuel(null); go(T.games[T.i]); };
  const tourEnd = (gid, scores) => { set(s => ({ ...s, torneo: tourAdvance(s.torneo, gid, scores) })); setTouring(false); go('torneo'); };
  useEffect(() => { if (view === 'home') setTouring(false); }, [view]);
  useEffect(() => { const h = () => { setModal(null); go('torneo'); }; window.addEventListener('sbl:torneo', h); return () => window.removeEventListener('sbl:torneo', h); });
  const framed = inGame || view === 'online';
  const [duel, setDuel] = useState(null);
  const [retoLeccion, setRetoLeccion] = useState(null);
  useEffect(() => { const h = () => { const ld = parseLD(location.hash); if (ld) { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { } setModal(null); setRetoLeccion(ld); go('aprender'); return; } if (/sala=[A-Za-z]{4}/.test(location.hash)) { setView('online'); return; } if (/^#semana/.test(location.hash)) { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { } setView('semana'); return; } const d = parseDuel(location.hash); if (!d) return; try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { } setDuel(d); go(d.g); }; h(); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  useEffect(() => { const h = e => { const g = e.detail; set(s => ({ ...s, review: { ...(s.review || {}), [g]: true } })); setModal(null); go(g); }; window.addEventListener('sbl:repasar', h); return () => window.removeEventListener('sbl:repasar', h); });
  const jump = id => { setQuery(''); window.dispatchEvent(new Event('sbl:reset')); if (view !== 'home') setView('home'); setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); };

  return <div className="skin-root min-h-dvh text-stone-900 dark:text-slate-100 bg-[#f5f3ef] dark:bg-[#0B0D14] transition-colors duration-300">
    <div className="fixed inset-0 pointer-events-none mesh-bg" aria-hidden="true" />
    {!framed && <header className="sticky top-0 z-40 border-b border-stone-200 dark:border-[#252A40] bg-[#f5f3ef]/90 dark:bg-[#0B0D14]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 min-h-[68px] py-2 flex items-center gap-2 sm:gap-3 max-[499px]:px-2.5 max-[339px]:px-2 max-[339px]:gap-1">
        <button type="button" onClick={() => { setQuery(''); window.dispatchEvent(new Event('sbl:reset')); go('home'); }} className="flex items-center gap-3 max-[359px]:gap-1.5 min-h-11 shrink-0 text-left" aria-label="Sabelotodos, ir al inicio">
          <Logo size={42} />
          <span className="leading-none"><span className="block font-display text-[19px] sm:text-[22px] font-extrabold tracking-[0.02em]"><span className="text-stone-900 dark:text-white">SABELO</span><span className="text-[#3B82F6]">TODOS</span></span>
            <span className="hidden sm:block mt-1 text-[10px] font-medium tracking-[0.16em] text-stone-500 dark:text-slate-400">HUB DE JUEGOS MENTALES</span></span></button>
        <span className="hidden xl:block h-8 w-px bg-stone-300 dark:bg-[#252A40] mx-2" aria-hidden="true" />
        <nav className="hidden xl:flex items-center" aria-label="Principal">
          {[['Juegos', 'juegos'], ['Categorías', 'filtros'], ['Reto Diario', 'reto']].map(([t, id]) => <button key={id} type="button" onClick={() => jump(id)} className="min-h-11 px-3 whitespace-nowrap rounded-xl text-[15px] font-medium text-stone-700 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition">{t}</button>)}
        </nav>
        {view === 'home' && <label className="relative hidden lg:block flex-1 min-w-0 max-w-xl ml-auto">
          <span className="sr-only">Buscar juegos, categorías y retos</span>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-500 dark:text-slate-400 pointer-events-none" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar juegos, retos..." className="w-full h-11 pl-10 pr-28 rounded-xl bg-white dark:bg-[#141724] border border-stone-300 dark:border-[#252A40] text-sm placeholder:text-stone-500 dark:placeholder:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]" />
          <button type="button" onClick={() => { const g = GAMES[Math.floor(Math.random() * GAMES.length)]; go(g.id); }} className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 px-3 rounded-lg bg-stone-100 dark:bg-[#1E2338] border border-stone-300 dark:border-[#252A40] text-xs font-semibold hover:bg-stone-200 dark:hover:bg-[#262C47] transition">Sorpréndeme</button>
        </label>}
        <div className={`flex items-center gap-1.5 sm:gap-2 max-[339px]:gap-1 ${view === 'home' ? 'max-lg:ml-auto' : 'ml-auto'} shrink-0`}>
          <button type="button" onClick={() => go('online')} aria-label="Jugar online" title="Jugar online" className="h-11 px-3 sm:px-4 max-[499px]:px-2.5 max-[359px]:h-9 max-[359px]:px-0 max-[359px]:w-9 justify-center rounded-xl bg-[#10B981] hover:bg-[#34D399] text-[#04231a] font-bold text-sm inline-flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition active:scale-95 whitespace-nowrap"><Gamepad2 className="w-[18px] h-[18px]" /><span className="hidden min-[500px]:inline">Jugar online</span><span className="max-[499px]:sr-only min-[500px]:hidden">Online</span></button>
          <button type="button" onClick={() => set(s => ({ ...s, sound: !s.sound }))} className="hidden sm:grid h-11 w-11 place-items-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition" aria-label={st.sound ? 'Silenciar' : 'Activar sonido'} title={st.sound ? 'Silenciar' : 'Activar sonido'}>{st.sound ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}</button>
          <button type="button" onClick={() => set(s => ({ ...s, theme: dark ? 'light' : 'dark' }))} className="hidden sm:grid h-11 w-11 place-items-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition" aria-label="Cambiar tema" title="Cambiar tema">{dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
          <button type="button" onClick={() => setModal('settings')} className="relative h-11 w-11 max-[359px]:h-9 max-[359px]:w-9 grid place-items-center rounded-full border border-stone-300 dark:border-[#252A40] bg-white dark:bg-[#141724] hover:bg-stone-100 dark:hover:bg-[#1A1F33] transition" aria-label="Ajustes" title="Ajustes"><Settings className="w-5 h-5" />{claude && <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-violet-500 ring-2 ring-white dark:ring-[#0B0D14]" />}</button>
          <button type="button" onClick={() => { setProfTab('perfil'); setModal('profile'); }} className="grid place-items-center rounded-full transition active:scale-95 [&>div]:!h-11 [&>div]:!w-11 max-[359px]:[&>div]:!h-9 max-[359px]:[&>div]:!w-9" aria-label="Mi perfil y vestuario" title="Mi perfil y vestuario"><Avatar p={yo} size={44} /></button>
        </div>
      </div>
      {view === 'home' && <div className="lg:hidden px-4 pb-2.5"><label className="relative block"><span className="sr-only">Buscar juegos</span>
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-500 dark:text-slate-400 pointer-events-none" />
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar juegos, categorías, retos..." className="w-full h-11 pl-10 pr-3 rounded-xl bg-white dark:bg-[#141724] border border-stone-300 dark:border-[#252A40] text-base placeholder:text-stone-500 dark:placeholder:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]" /></label></div>}
    </header>}
    <main className={`relative mx-auto px-4 ${framed ? 'pt-0 pb-0' : 'pt-6 sm:pt-8 pb-28'} ${view === 'home' ? 'max-w-7xl' : framed ? 'max-w-none' : 'max-w-6xl'}`}>
      <Stage framed={framed} id={view}>
      {view === 'home' && <Dashboard st={st} open={go} q={query} />}
      {view === 'aprender' && <Aprender st={st} set={set} reto={retoLeccion} onReto={() => setRetoLeccion(null)} />}
      {datos !== 'ok' && CON_DATOS.includes(view) && !((datos === 'preguntas' || datos === 'sin-resto') && SOLO_PREGUNTAS.includes(view)) ? <Espera estado={datos} reintentar={reintentar} onExit={() => go('home')} /> : <>
      {view === 'semana' && <Semana st={st} set={set} onExit={() => go('home')} claude={claude} />}
      {['g1', 'g2', 'g3', 'g4', 'g7', 'g8', 'g10', 'g11', 'g22', 'g23'].includes(view) && <GameShell abrirReto={reto === view} key={view + (duel && duel.g === view ? '-duelo' : '') + (tour ? '-torneo' : '')} gid={view} st={st} set={set} tour={tour} onTourEnd={s => tourEnd(view, s)} onExit={() => { setDuel(null); go(tour ? 'torneo' : 'home'); }} claude={claude} duel={duel && duel.g === view ? duel : null} onDuelEnd={() => setDuel(null)} />}
      {view === 'g5' && <WordleGame st={st} set={set} onExit={() => go('home')} claude={claude} />}
      {view === 'g12' && <CalculoGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g13' && <Game2048 st={st} set={set} onExit={() => go('home')} />}
      {view === 'g14' && <MemoriaGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g15' && <AhorcadoGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g16' && <CronologiaGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g17' && <NonogramaGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g18' && <BuscaminasGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g19' && <SopaGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g20' && <FronterasGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g30' && <CrucigramaGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g29' && <ConexionesGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g24' && <ImpostorGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g21' && <SolitarioGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g25' && <TabuGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g26' && <DibujaGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g27' && <StopGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g28' && <RoscoGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g6' && <SudokuGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'g9' && <MurdokuGame st={st} set={set} onExit={() => go('home')} />}
      {view === 'torneo' && <TorneoView st={st} set={set} onPlay={playLeg} onExit={() => go('home')} />}
      {view === 'online' && <OnlineHub st={st} set={set} claude={claude} onExit={() => go('home')} onTurns={() => { go('home'); setTimeout(() => document.getElementById('modo-fiesta')?.scrollIntoView({ behavior: 'smooth' }), 300); }} />}
      </>}
      </Stage>
    </main>
    <Reaccion emo={yo.emo} />
    <UpdateNotice hidden={framed} />
    <LeccionHost st={st} set={set} />
    {!inGame && (view === 'home' || view === 'aprender') && <NavBar active={modal === 'profile' ? (profTab === 'rank' ? 'rank' : 'perfil') : view === 'aprender' ? 'aprender' : 'inicio'} go={k => { if (k === 'aprender') { setModal(null); go('aprender'); } else if (k === 'inicio') { if (view !== 'home') go('home'); setModal(null); setQuery(''); window.dispatchEvent(new Event('sbl:reset')); window.scrollTo({ top: 0, behavior: 'smooth' }); } else { setProfTab(k); setModal('profile'); } }} />}
    {!framed && <footer className="relative max-w-6xl mx-auto px-4 pb-28 text-xs text-stone-600 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1 justify-between">
      <span>Sabelotodos · tus récords se guardan en este dispositivo.</span><span>Puede haber errores: si ves uno, repórtalo.</span></footer>}
    <Modal open={modal === 'profile'} wide onClose={() => setModal(null)} title="Perfil y ranking" icon={<span className="h-9 w-9 grid place-items-center rounded-xl bg-amber-500/10 text-amber-600"><Trophy className="w-5 h-5" /></span>}><ProfilePanel st={st} set={set} tab={profTab} /></Modal>
    <Modal open={modal === 'settings'} onClose={() => setModal(null)} title="Ajustes" icon={<span className="h-9 w-9 grid place-items-center rounded-xl bg-violet-500/10 text-violet-600"><Settings2 className="w-5 h-5" /></span>}><SettingsPanel st={st} set={set} claude={claude} /></Modal>
  </div>;
}
const Stage = ({ framed, id, children }) => framed ? <DinoStage key={id}>{children}</DinoStage> : <>{children}</>;
/* Barra inferior: Inicio, Aprender, Ranking y Perfil */
function NavBar({ active, go }) {
  return <nav className="fixed left-1/2 -translate-x-1/2 z-30 bottom-[calc(12px+env(safe-area-inset-bottom))] w-[min(94vw,440px)] p-1.5 grid grid-cols-4 gap-1 rounded-full bg-[#111] text-white border border-white/15 shadow-2xl" aria-label="Secciones">
    {[['inicio', 'Inicio', Home], ['aprender', 'Aprender', GraduationCap], ['rank', 'Ranking', Trophy], ['perfil', 'Perfil', User]].map(([k, t, I]) => <button type="button" key={k} onClick={() => go(k)} aria-current={active === k ? 'page' : undefined} className={`h-11 flex items-center justify-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-bold rounded-full ${active === k ? 'bg-white text-[#111]' : 'hover:bg-white/10'}`}><I className="max-[359px]:hidden w-4 h-4" />{t}</button>)}
  </nav>;
}
// pantallas que necesitan las preguntas o las banderas (llegan en archivos aparte, ver datos.js)
const CON_DATOS = ['g23', 'g1', 'g2', 'g3', 'g4', 'g7', 'g8', 'g10', 'g11', 'g14', 'g18', 'g20', 'g22', 'torneo', 'online', 'semana'];
const SOLO_PREGUNTAS = ['g3', 'g4', 'semana'];   // no enseñan banderas ni mapa: basta con las preguntas
function Espera({ estado, reintentar, onExit }) {
  return <div className="max-w-md mx-auto mt-16 p-6 text-center rounded-[24px] border-2 border-black bg-white text-black shadow-xl space-y-4" role={estado === 'error' || estado === 'sin-resto' ? 'alert' : 'status'}>
    {estado === 'error' || estado === 'sin-resto' ? <>
      <p className="font-display text-xl font-extrabold">No se han podido cargar las preguntas</p>
      <p className="text-sm">Comprueba la conexión y pulsa «Reintentar». Si sigue igual, recarga la página.</p>
      <button type="button" onClick={reintentar} className="w-full min-h-11 rounded-xl bg-black text-white font-bold">Reintentar</button>
      <button type="button" onClick={() => location.reload()} className="w-full min-h-11 rounded-xl border-2 border-black font-bold">Recargar la página</button>
    </> : <p className="flex items-center justify-center gap-2 font-bold"><Loader2 className="w-5 h-5 animate-spin" />Cargando preguntas…</p>}
    <button type="button" onClick={onExit} className="min-h-11 px-3 text-sm font-semibold underline">Volver al inicio</button>
  </div>;
}
export default function App() { return <UIProvider><Shell /></UIProvider>; }
