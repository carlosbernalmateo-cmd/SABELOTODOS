import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ShareButton } from './share.jsx';
import { DinoTemas } from './DinoTemas.jsx';
import qrcode from 'qrcode-generator';
import { Users, Wifi, WifiOff, Loader2, Copy, Share2, QrCode, Crown, Check, X, Play, RotateCcw, Home, Timer, LogOut, ChevronLeft, ChevronRight, Sparkles, Target } from 'lucide-react';
import { BASE, GAMES, Pick, Steps, AIPanel } from './shared.jsx';
import { LeccionFallos, cerrarLeccion } from './Leccion.jsx';
import { RoundG3 } from './Ojimetro.jsx';
import { CATS } from './data4.js';
import { POSTER } from './art.jsx';
import { COUNTRIES } from './world.js';
import { Flag, Burst, useUI } from './ui.jsx';
import { DinoIcon, isDino, DEFAULT_DINO } from './DinoIcon.jsx';
import { Vestuario } from './Vestuario.jsx';
import { recordQ, recordEnd, eloUpdate, eloOf, withPeriods, addMatch, seriesOf, seriesText, podiumText, applyProfile } from './profile.js';
import { ReportButton, sendReportNow } from './Perfil.jsx';
import { Silhouette, flagOptions, Pistas } from './Choice.jsx';
import { QUIEN_CATS } from './data_quien.js';
import { sfx, shuffle, buzz, estimateScore, timesOff, fmt, topicKey, markSeen, unidadCorta } from './core.js';
import { pickFresh, packSeen, mergeSeen } from './antirep.js';
import * as NET from './net.js';
import Fiesta, { OpcionesFiesta, opcionesDe } from './Fiesta.jsx';
import { FIESTA, puedeEmpezar } from './fiesta.js';
import { needsOptions, onlineFlags, onlineE, flagsE, onlinePair } from './parejas.js';
import { TOUR_MIN, TOUR_MAX, tourE, tourGames, legOf, legRounds, lastOfLeg } from './torneo.js';

/* ======================================================================
   Salas online comunes. Todo viaja por «presence» de una sala (net.js la da con
   la capacidad room de Claude o con Firebase): cada jugador publica su perfil y
   su respuesta; el anfitrión publica además el estado de la partida (gs).
   Con Firebase, las reglas de la base de datos hacen cumplir quién puede escribir
   qué (ver database.rules.json) y la hora de cada respuesta la pone el servidor.
   ====================================================================== */
export const ART_URL = 'https://claude.ai/artifact/Ds1fSsD19g3B2129sSbu6f';
export const ONLINE_GAMES = ['g4', 'g23', 'g3', 'g8', 'g22', 'g1', 'g2'];
// los juegos de grupo van aparte: no son de preguntas ni entran en el torneo
const TODOS = ONLINE_GAMES.concat(FIESTA);
const esFiesta = gs => !!gs && FIESTA.includes(gs.g);
// la Trivia competitiva (g31) no es un juego del catálogo: se elige en «Tipo de partida»
const metaDe = id => id === 'g31' ? { ...GAMES.find(g => g.id === 'g4'), title: 'Trivia competitiva', short: 'Competitivo' } : GAMES.find(g => g.id === id);
const EMOJIS = ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐧', '🐯', '🐨', '🦉', '🐳', '🌵'];
// los emojis ya no se ofrecen, pero quien tuviera uno guardado lo conserva
const okIcon = e => isDino(e) || EMOJIS.includes(e);
const icon = e => isDino(e) ? <DinoIcon id={e} className="w-[92%] h-[92%]" /> : e;
const COLORS = ['#f43f5e', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#ec4899', '#14b8a6', '#64748b'];
const REACTS = ['👏', '😂', '😱', '🔥', '🤯', '😭'];
const ROUNDS = [5, 10, 15], ALL_ROUNDS = [5, 10, 15, 20, 30], TIMES = [0, 10, 15, 20, 30];
const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const REVEAL_MS = 9000, RULER_REVEAL_MS = 12000, LEG_REVEAL_MS = 15000, MAX_PLAYERS = 12;

/* ---------- validación de todo lo que llega de otros jugadores ---------- */
const S = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯<>]/g, '').slice(0, n) : '';
const N = (v, lo, hi, d = 0) => typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
const PID = (v) => typeof v === 'string' && /^[A-Za-z0-9]{6,36}$/.test(v) ? v : null;
const ISO = (v) => typeof v === 'string' && /^[A-Z]{2}$/.test(v) ? v : null;
const CODE = (v) => typeof v === 'string' && /^[A-Z]{4}$/.test(v) ? v : null;
const cleanCode = (s) => s.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
function getPid() {
  try { let p = localStorage.getItem('glh:pid'); if (!PID(p)) { p = (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 10); localStorage.setItem('glh:pid', p); } return p; }
  catch (e) { return (Math.random().toString(36).slice(2) + '000000').slice(0, 10); }
}
function readPayload(q, withAnswer) {
  if (!q || typeof q !== 'object') return null;
  const o = Array.isArray(q.o) ? q.o.slice(0, 4).map(x => ({ t: S(x?.t, 220), f: ISO(x?.f) })) : [];
  if (q.g === 'g3') return { id: S(q.id, 40), g: 'g3', p: S(q.p, 420), f: null, big: false, o: [], cat: S(q.cat, 30), ai: !!q.ai, num: true, u: S(q.u, 12),
    v: withAnswer && typeof q.v === 'number' && q.v > 0 ? q.v : 0, a: -1, x: withAnswer ? S(q.x, 520) : '' };
  if (o.length < 2) return null;
  return { id: S(q.id, 40), g: ONLINE_GAMES.includes(q.g) ? q.g : 'g4', p: S(q.p, 420), f: ISO(q.f), big: !!q.big, sil: !!q.sil, o, cat: S(q.cat, 30), ai: !!q.ai,
    a: withAnswer ? N(q.a, 0, o.length - 1, -1) : -1, x: withAnswer ? S(q.x, 520) : '' };
}
function readGs(gs) {
  if (!gs || typeof gs !== 'object') return null;
  const ph = ['lobby', 'q', 'rev', 'end'].includes(gs.ph) ? gs.ph : 'lobby';
  const sc = {}, nm = {}, res = {};
  if (gs.sc && typeof gs.sc === 'object') Object.keys(gs.sc).slice(0, 24).forEach(k => { if (PID(k)) sc[k] = Math.round(N(gs.sc[k], 0, 1e6)); });
  if (gs.nm && typeof gs.nm === 'object') Object.keys(gs.nm).slice(0, 24).forEach(k => { if (PID(k)) nm[k] = S(gs.nm[k], 16); });
  if (gs.res && typeof gs.res === 'object') Object.keys(gs.res).slice(0, 24).forEach(k => { const r = gs.res[k]; if (PID(k) && r && typeof r === 'object') res[k] = { c: N(r.c, -1, 3, -1), ok: !!r.ok, p: Math.round(N(r.p, 0, 1000)), v: typeof r.v === 'number' && r.v > 0 ? r.v : 0 }; });
  return { e: N(gs.e, 0, 1e14), rs: N(gs.rs, 0, 1e14), g: TODOS.includes(gs.g) ? gs.g : 'g4', pj: typeof gs.pj === 'string' ? gs.pj.slice(0, 40000) : '', n: ALL_ROUNDS.includes(gs.n) ? gs.n : 10, tl: TIMES.includes(gs.tl) ? gs.tl : 20,
    ph, r: Math.round(N(gs.r, 0, 30)), q: readPayload(gs.q, ph === 'rev'), sc, nm, res };
}
function readPlayer(p) {
  const pr = p.presence || {}; const pid = PID(pr.pid); if (!pid || p.kind !== 'viewer') return null;
  const ans = pr.ans && typeof pr.ans === 'object' ? { e: N(pr.ans.e, 0, 1e14), r: Math.round(N(pr.ans.r, -1, 30, -1)), c: Math.round(N(pr.ans.c, -1, 3, -1)), v: typeof pr.ans.v === 'number' && pr.ans.v > 0 ? pr.ans.v : 0, t: N(pr.ans.t, 0, 60000, 60000), ts: N(pr.ans.ts, 0, 1e14) } : null;
  const rx = pr.rx && typeof pr.rx === 'object' && REACTS.includes(pr.rx.e) ? { e: pr.rx.e, n: Math.round(N(pr.rx.n, 0, 1e9)) } : null;
  return { peer: p.peer, pid, me: p.isMe && p.sameTab, nm: S(pr.nm, 16) || 'Jugador', emo: okIcon(pr.emo) ? pr.emo : DEFAULT_DINO, col: COLORS.includes(pr.col) ? pr.col : COLORS[7],
    vis: typeof pr.vis === 'string' && /^[0-9a-z]{0,30000}$/.test(pr.vis) ? pr.vis : '', host: pr.host === true, hs: N(pr.hs, 0, 1e14, 1e14), gs: pr.host === true ? readGs(pr.gs) : null, ans, rx, at: p.updatedAt };
}

/* ---------- rondas: el anfitrión las construye y las reparte ---------- */
function buildRound(g, r, st) {
  let p = '', f = null, big = false, o = [], a = 0, x = r.x || '', cat = r.cat || '';
  if (g === 'g3') return { id: r.id, g, p: r.q, f: null, big: false, o: [], a: 0, v: r.a, u: unidadCorta(r.u), num: true, x: String(x).slice(0, 520), cat: String(cat).slice(0, 30), ai: !!r.ai };
  if (g === 'g4') { p = r.q; o = r.o.map(t => ({ t })); a = r.a; }
  else if (g === 'g23') { p = r.h.join('¦'); o = r.o.map(t => ({ t })); a = r.a; }   // las pistas viajan juntas y cada móvil las va destapando
  else if (g === 'g2') { p = r.q; o = r.o.map(([t, iso]) => ({ t, f: iso })); a = r.a; }
  else if (g === 'g1') { p = `¿Cuál es la mentira sobre ${r.country}?`; f = r.iso; o = r.s.map(t => ({ t })); a = r.lie; cat = r.continent;
    if (st?.dosHard) { p = 'País oculto: ¿cuál es la mentira?'; f = null; cat = ''; x = `Era ${r.country}. ${x}`.slice(0, 520); } }
  else if (g === 'g8' && r.ai) { p = r.q; o = r.o.map(t => ({ t })); a = r.a; cat = r.cat || 'Banderas'; }
  else if (g === 'g8') {
    p = '¿De qué país es esta bandera?'; f = r.c; big = true;
    o = flagOptions(r, !!st?.flagHard).map(c => ({ t: c.es })); a = 0; x = `${r.es} · capital: ${r.cap}.`; cat = r.reg[0];
  }
  else if (g === 'g22') {   // la silueta se dibuja en cada dispositivo a partir del código del país (f)
    p = '¿Qué país tiene esta silueta?'; f = r.c; big = true;
    const same = shuffle(COUNTRIES.filter(c => c.c !== r.c && c.reg[0] === r.reg[0]));
    const other = shuffle(COUNTRIES.filter(c => c.c !== r.c && c.reg[0] !== r.reg[0]));
    const picks = same.slice(0, 3); while (picks.length < 3) picks.push(other[picks.length]);
    o = [{ t: r.es }, ...picks.map(c => ({ t: c.es }))]; a = 0; x = `${r.es} · capital: ${r.cap}.`; cat = r.reg[0];
  }
  const order = shuffle(o.map((_, i) => i));
  // recortes por si una pregunta (p. ej. de IA) se pasa de los límites de las reglas
  return { id: r.id, g, p: String(p).slice(0, 420), f, big, sil: g === 'g22', o: order.map(i => ({ ...o[i], t: String(o[i].t).slice(0, 220) })), a: order.indexOf(a), x: String(x).slice(0, 520), cat: String(cat).slice(0, 30), ai: !!r.ai };
}
function poolOf(g, n, st) {
  const all = BASE[g].concat(st.ai[g] || []);
  let pool = all;
  { const hid = st.hidden?.[g]; if (hid?.length) { const ok = all.filter(r => !hid.includes(r.id)); if (ok.length >= n) pool = ok; } }   // preguntas ocultadas o reportadas por el anfitrión
  const tp = st.topicOnly?.[g]; if (tp) { const only = pool.filter(r => topicKey(r.topic) === topicKey(tp)); if (only.length) pool = only; } // tema de IA elegido
  // Trivia: categoría y dificultad que haya elegido el anfitrión
  if (g === 'g4') { if (st.triviaCat && st.triviaCat !== 'Mixto') pool = pool.filter(r => r.cat === st.triviaCat); else pool = pool.filter(r => r.cat !== 'Fútbol'); if (st.triviaDiff && st.triviaDiff !== 'Todas') pool = pool.filter(r => r.d === st.triviaDiff); }
  // «Mis fallos»: solo las que fallaste (si hay alguna)
  if (g === 'g23' && st.quienCat && st.quienCat !== 'Mixto') pool = pool.filter(r => r.cat === st.quienCat);
  if (st.review?.[g]) { const mm = st.missed?.[g] || []; const only = all.filter(r => mm.includes(r.id)); if (only.length) pool = only; }
  if (g === 'g4' && st.sinOpciones) pool = pool.filter(r => !needsOptions(r.q));
  return pool;
}
function makeDeck(g, n, st, set, others) {
  const pool = poolOf(g, n, st);
  const all = BASE[g].concat(st.ai[g] || []);
  // anti-repetición: primero lo no visto; si no queda, lo visto hace más tiempo (el orden de st.seen es de antiguo a reciente)
  const sl = mergeSeen(g, all.map(r => r.id), st.seen?.[g], others);   // cuenta lo visto por todos los de la sala
  // sin repetidas ni parecidas; cuando se acaban las nuevas, siguen las vistas hace más tiempo
  let deck = pickFresh(g, pool, sl, n, all);
  if (deck.length < n) { const have = new Set(deck.map(r => r.id)); deck = deck.concat(shuffle(all.filter(r => !have.has(r.id))).slice(0, n - deck.length)); } // pocas con ese filtro: se completa con otras
  const ids = deck.map(r => r.id);
  set(s => ({ ...s, seen: { ...s.seen, [g]: markSeen(s.seen?.[g], ids) } }));
  return deck.map(r => buildRound(g, r, st));
}
/* torneo: un mazo por tramo, desde la ronda `from` (las anteriores ya se jugaron) */
function makeTourDeck(games, n, st, set, others, from = 0) {
  return games.flatMap((g, leg) => { const rs = legRounds(leg, n, games.length); const todo = rs.filter(r => r >= from).length;
    return Array(rs.length - todo).fill(null).concat(todo ? makeDeck(g, todo, st, set, others) : []); });
}
const wire = (gs, deckQ) => ({ ...(gs.pj ? { pj: gs.pj } : {}), e: gs.e, rs: gs.rs, g: gs.g, n: gs.n, tl: gs.tl, ph: gs.ph, r: gs.r, sc: gs.sc, nm: gs.nm, res: gs.ph === 'rev' ? gs.res : {},
  q: deckQ ? (gs.ph === 'rev' ? deckQ : { ...deckQ, a: undefined, x: undefined, v: undefined }) : null });
const speedPts = (t, tl) => Math.round(100 + 100 * Math.max(0, 1 - t / ((tl || 20) * 1000)));

/* ---------- conexión ---------- */
function useOnlineRoom(code, profile, pid) {
  const [status, setStatus] = useState('idle');
  const [peers, setPeers] = useState([]);
  const [left, setLeft] = useState(null);
  const [conn, setConn] = useState(true);
  const [errCode, setErrCode] = useState('');
  const ref = useRef(null); const mine = useRef({});
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!code) { setStatus('idle'); return; }
    let alive = true, unsub = null, unConn = null; setStatus('connecting'); setErrCode('');
    const timer = setTimeout(() => { if (alive && !ref.current) setStatus('off'); }, 25000);
    (async () => {
      try {
        const g = await NET.join(code, profile);
        if (!alive) { g.leave().catch(() => { }); return; }
        ref.current = g; setStatus('on'); setConn(true);
        unsub = g.onPeers(ch => { setPeers(ch.peers); if (ch.left.length) setLeft(ch.left); }, (e) => { if (alive) { ref.current = null; setErrCode(String((e?.code || e?.message || '') + (e?.step ? ' · ' + e.step : '')).slice(0, 80)); setStatus('lost'); } });
        unConn = g.onConnection ? g.onConnection(setConn) : null;
        g.presence({ v: 1, pid, ...profile, ...mine.current }).catch(() => { });
      } catch (e) {
        if (!alive) return; setErrCode(String((e?.code || e?.message || '') + (e?.step ? ' · ' + e.step : '')).slice(0, 80));
        setStatus(e?.code === 'no_room' ? 'missing' : e?.code === 'full' ? 'full' : e?.code === 'not_permitted' || e?.code === 'not_granted' || e?.code === 'not_configured' ? 'off' : 'lost');
      }
    })();
    return () => { alive = false; clearTimeout(timer); unsub?.(); unConn?.(); ref.current?.leave?.().catch?.(() => { }); ref.current = null; };
  }, [code, retry]);
  // al volver a la app, si la sala se perdió, reconectar (Firebase se reconecta solo mientras el estado es «on»)
  useEffect(() => {
    const onVis = () => { if (document.visibilityState === 'visible' && code && (status === 'lost' || (NET.backend() === 'claude' && ref.current && !ref.current.connected()))) setRetry(r => r + 1); };
    document.addEventListener('visibilitychange', onVis); return () => document.removeEventListener('visibilitychange', onVis);
  }, [code, status]);
  const say = (patch) => { Object.assign(mine.current, patch); ref.current?.presence(patch).catch(() => { }); };
  // full: las reglas publicadas admiten 20/30 preguntas y compartir lo visto
  const full = status === 'on' && (NET.backend() === 'claude' || !!ref.current?.full);
  const quien = status === 'on' && (NET.backend() === 'claude' || !!ref.current?.quien);
  // juegos de grupo: solo con Firebase y las reglas nuevas
  const fiesta = status === 'on' && !!ref.current?.fiesta;
  return { status, peers, say, full, quien, fiesta, sala: ref.current, left, conn, errCode, reconnect: () => setRetry(r => r + 1) };
}
function useWakeLock(on) {
  useEffect(() => {
    if (!on || !navigator.wakeLock) return; let lock = null, alive = true;
    const get = () => navigator.wakeLock.request('screen').then(l => { if (alive) lock = l; else l.release(); }).catch(() => { });
    get(); const v = () => document.visibilityState === 'visible' && get();
    document.addEventListener('visibilitychange', v);
    return () => { alive = false; document.removeEventListener('visibilitychange', v); lock?.release?.().catch?.(() => { }); };
  }, [on]);
}

/* ====================================================================== */
export default function OnlineHub({ st, set, claude, onExit, onTurns }) {
  const { toast } = useUI();
  const localPid = useMemo(getPid, []);
  const [, setTick] = useState(0);
  useEffect(() => { let alive = true; NET.ready().then(() => alive && setTick(t => t + 1)).catch(() => { }); return () => { alive = false; }; }, []);
  const pid = (NET.backend() === 'firebase' && NET.myPidNow()) || localPid;   // con Firebase, el pid es el uid anónimo
  const profile = { nm: S(st.me?.nm, 16), emo: okIcon(st.me?.emo) ? st.me.emo : DEFAULT_DINO, col: COLORS.includes(st.me?.col) ? st.me.col : COLORS[0] };
  const [code, setCode] = useState(null);
  const [creator, setCreator] = useState(false);
  const R = useOnlineRoom(code, profile, pid);

  const players = useMemo(() => {
    const m = new Map(); R.peers.map(readPlayer).filter(Boolean).forEach(p => { const o = m.get(p.pid); if (!o || p.me || p.at > o.at) m.set(p.pid, p); });
    return [...m.values()].slice(0, MAX_PLAYERS);
  }, [R.peers]);
  const me = players.find(p => p.me);
  // anfitrión: quien lo reclamó antes; si no hay, el de pid menor tras unos segundos
  const hostP = players.filter(p => p.host).sort((a, b) => a.hs - b.hs || (a.pid < b.pid ? -1 : 1))[0] || null;
  const amHost = !!(hostP && hostP.pid === pid);
  const lastGs = useRef(null);
  const remote = hostP?.gs || null;
  if (remote) lastGs.current = remote;   // también siendo anfitrión: si recargo, retomo la partida desde el último estado publicado

  // reclamar o ceder el papel de anfitrión
  useEffect(() => {
    if (R.status !== 'on') return;
    if (creator && !players.some(p => p.host && p.pid !== pid)) { R.say({ host: true, hs: Date.now() }); setCreator(false); }
  }, [R.status, creator, players.length]);
  useEffect(() => {
    if (R.status !== 'on' || hostP || !me) return;
    const t = setTimeout(() => { const lowest = players.map(p => p.pid).sort()[0]; if (lowest === pid) R.say({ host: true, hs: Date.now() }); }, 3500);
    return () => clearTimeout(t);
  }, [R.status, !!hostP, players.map(p => p.pid).join()]);
  useEffect(() => { if (me?.host && hostP && hostP.pid !== pid) R.say({ host: false, gs: null }); }, [me?.host, hostP?.pid]);

  // avisos de desconexión
  const names = useRef({}); players.forEach(p => { names.current[p.peer] = p.nm; });
  useEffect(() => { if (R.left) R.left.forEach(p => { const n = names.current[p.peer]; if (n && !(p.isMe && p.sameTab)) toast(`${n} se ha desconectado`); }); }, [R.left]);
  // guardar la sala para volver si se recarga
  useEffect(() => { try { if (code) localStorage.setItem('glh:room', JSON.stringify({ code, at: Date.now() })); } catch (e) { } }, [code]);

  const leave = () => { try { localStorage.removeItem('glh:room'); } catch (e) { } try { if (/sala=/i.test(location.hash + location.search)) history.replaceState(null, '', location.pathname); } catch (e) { } lastGs.current = null; setCode(null); };
  useEffect(() => { if (R.status === 'missing' || R.status === 'full') { toast(R.status === 'full' ? `La sala ${code} está llena (máx. ${MAX_PLAYERS})` : `La sala ${code} no existe o ya ha caducado`); leave(); } }, [R.status]);
  const create = async () => { try { const c = await NET.createRoom(); setCreator(true); setCode(c); } catch (e) { toast(e?.code === 'offline' || e?.code === 'timeout' ? 'Sin conexión con el servidor: no se ha podido crear la sala' : 'No se ha podido crear la sala (' + String(e?.code || e?.message || 'error').slice(0, 40) + '). Inténtalo de nuevo'); } };
  if (!code) return <Entry st={st} set={set} onExit={onExit} onTurns={onTurns} onCreate={create} onJoin={(c) => setCode(c)} />;
  if (R.status === 'off') return <Unavailable code={code} onBack={leave} onTurns={onTurns} />;
  if (R.status !== 'on') return <Connecting code={code} status={R.status} detail={R.errCode} onBack={leave} onRetry={R.reconnect} />;
  return <Room key={code} st={st} set={set} claude={claude} code={code} pid={pid} R={R} players={players} me={me} hostP={hostP} amHost={amHost}
    gs={amHost ? null : remote} lastGs={lastGs} onLeave={leave} />;
}

/* ---------- entrada: perfil + crear / unirse ---------- */
function Entry({ st, set, onExit, onCreate, onJoin, onTurns }) {
  const [nm, setNm] = useState(st.me?.nm || '');
  const [busy, setBusy] = useState(false);
  const [dressing, setDressing] = useState(false);
  const [emo, setEmo] = useState(() => { const e = st.me?.emo || st.players.find(p => p.id === st.soloId)?.emo; return okIcon(e) ? e : DEFAULT_DINO; });
  const [col, setCol] = useState(st.me?.col || COLORS[0]);
  const hashCode = useMemo(() => { try { const m = (location.hash + location.search).match(/sala=([A-Za-z]{4})/); return m ? m[1].toUpperCase() : ''; } catch (e) { return ''; } }, []);
  const saved = useMemo(() => { try { const r = JSON.parse(localStorage.getItem('glh:room') || 'null'); return r && CODE(r.code) && Date.now() - r.at < 3 * 3600e3 ? r.code : null; } catch (e) { return null; } }, []);
  const [code, setCode] = useState(hashCode);
  // enlace directo (…#sala=ABCD): si ya tengo nombre guardado, entro sin pasos intermedios
  useEffect(() => { if (hashCode && st.me?.nm) onJoin(hashCode); }, []);
  const save = () => set(s => applyProfile(s, { nm: nm.trim().slice(0, 16), emo, col }));
  const ok = nm.trim().length > 0;
  return <div className="max-w-3xl mx-auto animate-rise space-y-5">
    <div className="relative overflow-clip rounded-[28px] bg-gradient-to-br from-emerald-500 via-cyan-600 to-indigo-700 text-white p-6 sm:p-8 shadow-2xl">
      <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
      <button type="button" onClick={onExit} className="relative h-11 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-bold flex items-center gap-1.5"><Home className="w-4 h-4" />Inicio</button>
      <div className="relative mt-8">
        <div className="text-xs font-bold uppercase tracking-[0.25em] text-white/70">Modo online</div>
        <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-none mt-2">Cada uno en su móvil</h1>
        <p className="mt-3 text-white/85 max-w-lg">Crea una sala, pásales el código o el QR y jugad a la vez: misma pregunta para todos, cuenta atrás compartida y marcador en directo.</p>
      </div>
    </div>
    <div className="p-5 sm:p-6 rounded-3xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10 shadow-sm">
      <div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60">Tu perfil</div>
      <div className="mt-3 flex items-center gap-3">
        <span className="h-14 w-14 shrink-0 grid place-items-center rounded-2xl text-3xl shadow-inner" style={{ background: col + '33', boxShadow: `inset 0 0 0 3px ${col}` }}>{icon(emo)}</span>
        <input value={nm} onChange={e => setNm(e.target.value.slice(0, 16))} placeholder="Tu nombre" maxLength={16} className="flex-1 min-w-0 h-14 px-4 rounded-2xl bg-stone-100 dark:bg-white/10 outline-none focus:ring-2 ring-emerald-400 text-lg font-bold" />
      </div>
      <button type="button" aria-expanded={dressing} onClick={() => setDressing(o => !o)} className="mt-3 w-full min-h-11 rounded-2xl bg-stone-100 dark:bg-white/10 font-bold">{dressing ? 'Cerrar el vestuario' : 'Vestuario: vestir a mi dino'}</button>
      {dressing && <div className="mt-3"><Vestuario st={st} value={emo} onChange={setEmo} /></div>}
      <div className="mt-3 text-xs font-bold opacity-60">Color del marco</div>
      <div className="mt-3 flex flex-wrap gap-2">{COLORS.map(c => <button type="button" key={c} onClick={() => setCol(c)} aria-label={`Color ${c}`} className={`h-11 w-11 rounded-full transition ${col === c ? 'ring-4 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 scale-105' : ''}`} style={{ background: c, '--tw-ring-color': c }} />)}</div>
    </div>
    {saved && <button type="button" disabled={!ok} onClick={() => { save(); onJoin(saved); }} className="w-full p-4 rounded-2xl bg-amber-400/20 border-2 border-amber-400 font-bold flex items-center gap-3 disabled:opacity-40"><RotateCcw className="w-5 h-5" />Volver a la sala {saved}<ChevronRight className="ml-auto w-5 h-5" /></button>}
    <div className="grid sm:grid-cols-2 gap-4">
      <div className="p-5 rounded-3xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10 shadow-sm flex flex-col">
        <div className="font-display text-2xl font-extrabold">Crear sala</div>
        <p className="text-sm opacity-70 mt-1">Serás el anfitrión: eliges juego, rondas y tiempo.</p>
        <button type="button" disabled={!ok || busy} onClick={async () => { save(); setBusy(true); try { await onCreate(); } finally { setBusy(false); } }} className="mt-auto pt-0 h-14 mt-5 rounded-2xl bg-emerald-700 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-lg">{busy ? 'Creando…' : 'Crear sala'}</button>
      </div>
      <div className="p-5 rounded-3xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10 shadow-sm">
        <div className="font-display text-2xl font-extrabold">Unirme</div>
        <input value={code} onChange={e => setCode(cleanCode(e.target.value))} placeholder="ABCD" inputMode="text" autoCapitalize="characters" className="mt-3 w-full h-14 px-4 rounded-2xl bg-stone-100 dark:bg-white/10 outline-none focus:ring-2 ring-emerald-400 font-mono text-2xl font-black tracking-[0.4em] text-center uppercase" />
        <button type="button" disabled={!ok || code.length !== 4} onClick={() => { save(); onJoin(code); }} className="mt-3 w-full h-14 rounded-2xl bg-stone-900 dark:bg-white dark:text-stone-900 disabled:opacity-40 text-white font-bold text-lg">Entrar</button>
      </div>
    </div>
    {!ok && <p className="text-sm text-center opacity-60">Escribe tu nombre para crear o unirte a una sala.</p>}
    <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('sbl:profile', { detail: { tab: 'rank' } }))} className="w-full min-h-12 rounded-2xl glass font-bold flex items-center justify-center gap-2"><Crown className="w-5 h-5 text-amber-500" />Ver el ranking</button>
    <p className="text-xs opacity-60 leading-relaxed text-center">¿Estáis todos en el mismo móvil? <button type="button" onClick={onTurns} className="underline font-semibold">Usa el modo por turnos</button>.</p>
  </div>;
}
function Connecting({ code, status, detail, onBack, onRetry }) {
  return <div className="max-w-md mx-auto text-center py-16 animate-rise">
    {status === 'lost' ? <WifiOff className="w-10 h-10 mx-auto text-amber-500" /> : <Loader2 className="w-10 h-10 mx-auto animate-spin text-emerald-500" />}
    <div className="mt-4 font-display text-2xl font-extrabold">{status === 'lost' ? 'Se ha perdido la conexión' : `Entrando en la sala ${code}…`}</div>
    {status === 'lost' && detail && <div className="mt-1 text-xs opacity-50 font-mono break-all">{detail}</div>}
    <div className="mt-6 flex gap-2 justify-center">{status === 'lost' && <button type="button" onClick={onRetry} className="h-12 px-5 rounded-2xl bg-emerald-700 text-white font-bold">Reconectar</button>}
      <button type="button" onClick={onBack} className="h-12 px-5 rounded-2xl glass font-bold">Salir</button></div>
  </div>;
}
function Unavailable({ code, onBack, onTurns }) {
  return <div className="max-w-lg mx-auto animate-rise">
    <div className="rounded-[28px] p-6 sm:p-8 bg-amber-50 dark:bg-amber-500/10 border border-amber-300/60 text-center">
      <WifiOff className="w-10 h-10 mx-auto text-amber-500" />
      <h2 className="mt-3 font-display text-2xl font-extrabold">La sala online no está disponible aquí</h2>
      <p className="mt-2 text-sm leading-relaxed opacity-80">{NET.backend() === 'none'
        ? 'El modo online todavía no está configurado en esta copia de la web (falta la configuración de Firebase). El resto de juegos funciona con normalidad.'
        : 'No se ha podido abrir la sala. Dentro de Claude las salas necesitan tu sesión iniciada y acceso a esta página; fuera de Claude, conexión a internet.'}</p>
      <div className="mt-5 grid gap-2">
        <button type="button" onClick={onTurns} className="h-12 rounded-2xl bg-stone-900 dark:bg-white dark:text-stone-900 text-white font-bold">Jugar por turnos en este móvil</button>
        <button type="button" onClick={onBack} className="h-12 rounded-2xl glass font-bold">Volver</button>
      </div>
    </div>
  </div>;
}

/* ---------- la sala: lobby, preguntas, revelación y final ---------- */
function Room({ st, set, claude, code, pid, R, players, me, hostP, amHost, gs: remoteGs, lastGs, onLeave }) {
  const { toast, confirm } = useUI();
  // estado del anfitrión (solo si lo soy)
  const [hgs, setHgs] = useState(() => lastGs.current ? { ...lastGs.current, q: null } : { e: 0, g: 'g4', n: 10, tl: 20, ph: 'lobby', r: 0, sc: {}, nm: {}, res: {} });
  const deck = useRef([]);
  const hgsRef = useRef(hgs); const playersRef = useRef(players); playersRef.current = players;
  const publish = (next) => { hgsRef.current = next; setHgs(next); R.say({ gs: wire(next, deck.current[next.r]) }); };
  // al convertirme en anfitrión, retomar desde el último estado conocido
  const wasHost = useRef(false);
  useEffect(() => {
    if (amHost && !wasHost.current) {
      wasHost.current = true; const base = lastGs.current;
      if (esFiesta(base)) publish(base);   // el componente Fiesta del nuevo anfitrión retoma o reparte de nuevo
      else if (base && (base.ph === 'q' || base.ph === 'rev')) { // continuar con preguntas nuevas desde esta ronda
        // si la ronda ya estaba puntuada ('rev'), se pasa a la siguiente: repetirla puntuaría dos veces
        const nr = base.ph === 'rev' ? base.r + 1 : base.r;
        if (nr >= base.n) publish({ ...base, ph: 'end', res: {} });
        else {
          const games = tourGames(base.e);
          const f = onlineFlags(base.e);
          deck.current = games ? makeTourDeck(games, base.n, st, set, othersVis(), nr) : Array(nr).fill(null).concat(makeDeck(base.g, base.n - nr, { ...st, sinOpciones: f.open }, set, othersVis()));
          publish({ ...base, ...(games ? { g: games[legOf(nr, base.n, games.length)], e: tourE(games) } : { e: f.pairs || f.open ? base.e + 1 : Date.now() }), ph: 'q', r: nr, rs: NET.now(), res: {} });
        }
      } else publish(base ? { ...base, res: {} } : hgs);
    }
    if (!amHost) wasHost.current = false;
  }, [amHost]);
  const gs = amHost ? { ...hgs, q: deck.current[hgs.r] ? readPayload(deck.current[hgs.r], hgs.ph === 'rev') : null } : remoteGs;

  // jugadores en la partida
  // quien no es anfitrión también apunta las preguntas que ve, para que al ser anfitrión se prefieran las que no conoce
  const qid = !amHost && gs?.q?.id;
  useEffect(() => { if (qid) set(s => s.seen?.[gs.g]?.[s.seen[gs.g].length - 1] === qid ? s : { ...s, seen: { ...s.seen, [gs.g]: markSeen(s.seen?.[gs.g], [qid]) } }); }, [qid]);
  const roster = players.map(p => ({ ...p, score: gs?.sc?.[p.pid] || 0 }));
  const inRound = (p) => p.ans && gs && p.ans.e === gs.e && p.ans.r === gs.r;
  const othersVis = () => playersRef.current.filter(p => !p.me).map(p => p.vis);
  // antes de empezar, cada invitado manda al anfitrión lo que ya ha visto (solo si las reglas publicadas lo admiten)
  const shareGames = !amHost && R.full && NET.backend() === 'firebase' && gs && (gs.ph === 'lobby' || gs.ph === 'end') ? (tourGames(gs.e) || [gs.g]) : null;
  const shareKey = shareGames ? shareGames.map(g => g + (st.seen?.[g]?.length || 0) + st.seen?.[g]?.at?.(-1)).join() : '';
  useEffect(() => { if (shareKey) R.say({ vis: packSeen(shareGames, st.seen) }); }, [shareKey]);

  /* --- lógica del anfitrión --- */
  const start = (g = hgsRef.current.g, n = hgsRef.current.n, tl = hgsRef.current.tl) => {
    const games = tourGames(hgsRef.current.e);
    if (!games && FIESTA.includes(g)) {
      const opts = opcionesDe(st, g), no = puedeEmpezar(g, players.map(p => p.pid), opts);
      if (no) { toast(no); return; }
      deck.current = [];
      publish({ e: Date.now(), rs: NET.now(), g, n, tl, ph: 'q', r: 0, sc: {}, nm: {}, res: {}, pj: JSON.stringify({ g, opts }) });
      return;
    }
    if (games) { if (games.length < TOUR_MIN) return; g = games[0]; deck.current = makeTourDeck(games, n, st, set, othersVis()); }
    const f = onlineFlags(hgsRef.current.e);
    if (!games && f.pairs && players.length < 3) { toast('Por parejas hacen falta 3 jugadores o más.'); return; }
    if (!games) deck.current = makeDeck(g, n, { ...st, sinOpciones: f.open }, set, othersVis());
    const sc = {}, nm = {}; players.forEach(p => { sc[p.pid] = 0; nm[p.pid] = p.nm; });
    publish({ e: games ? tourE(games) : f.pairs || f.open ? onlineE(f) : Date.now(), rs: NET.now(), g, n, tl, ph: 'q', r: 0, sc, nm, res: {} });
  };
  const reveal = () => {
    { const cur = hgsRef.current;
      if (cur.ph !== 'q') return; const q = deck.current[cur.r]; if (!q) return; const res = {}; const sc = { ...cur.sc }; const nm = { ...cur.nm };
      const pareja = onlinePair(cur), abierta = onlineFlags(cur.e).open && q.g === 'g4';
      // en parejas vale la primera respuesta de la pareja, y puntúan los dos
      const primera = pareja && playersRef.current.filter(p => pareja.includes(p.pid) && p.ans && p.ans.e === cur.e && p.ans.r === cur.r).map(p => p.ans).sort((a, b) => (a.ts || a.t) - (b.ts || b.t))[0];
      (pareja ? pareja.map(id => playersRef.current.find(p => p.pid === id) || { pid: id, nm: nm[id] }) : playersRef.current).forEach(p => { nm[p.pid] = p.nm; if (sc[p.pid] === undefined) sc[p.pid] = 0;
        if (abierta) { res[p.pid] = { c: -1, ok: false, p: 0 }; return; }   // sin opciones: lo marca el anfitrión
        const a = pareja ? primera : p.ans && p.ans.e === cur.e && p.ans.r === cur.r ? p.ans : null;
        if (q.num) { // Ojímetro: gana quien más se acerca (en veces), hasta 200 puntos
          const gv = a && a.v > 0 ? a.v : 0; const pts = gv ? Math.round(estimateScore(gv, q.v) / 5) : 0; sc[p.pid] += pts; res[p.pid] = { c: a ? 0 : -1, ok: pts >= 100, p: pts, v: gv }; return; }
        const ok = !!a && a.c === q.a; const tt = a && a.ts && cur.rs ? N(a.ts - cur.rs, 0, 60000) : a?.t; /* con Firebase, la hora de la respuesta es la del servidor */ const pts = ok ? speedPts(tt, cur.tl) : 0; sc[p.pid] += pts; res[p.pid] = { c: a ? a.c : -1, ok, p: pts }; });
      publish({ ...cur, ph: 'rev', sc, nm, res }); }
  };
  // sin opciones: el anfitrión marca quién ha acertado
  const mark = (ids, ok) => {
    const cur = hgsRef.current; if (cur.ph !== 'rev') return; const sc = { ...cur.sc }, res = { ...cur.res };
    ids.forEach(id => { const pts = ok ? 100 : 0; sc[id] = Math.max(0, (sc[id] || 0) - (res[id]?.p || 0) + pts); res[id] = { c: ok ? 0 : -1, ok, p: pts }; });
    publish({ ...cur, sc, res });
  };
  const advance = () => {
    const cur = hgsRef.current; if (cur.ph !== 'rev') return;
    const games = tourGames(cur.e);
    publish(cur.r + 1 >= cur.n ? { ...cur, ph: 'end', res: {} } : { ...cur, ...(games ? { g: games[legOf(cur.r + 1, cur.n, games.length)] } : {}), ph: 'q', r: cur.r + 1, rs: NET.now(), res: {} });
  };
  useEffect(() => { // fin de tiempo o todos han respondido
    if (!amHost || hgs.ph !== 'q' || !hgs.tl || esFiesta(hgs)) return;
    const t = setTimeout(reveal, hgs.tl * 1000 + 900);
    return () => clearTimeout(t);
  }, [amHost, hgs.ph, hgs.r, hgs.e]);
  useEffect(() => {
    if (!amHost || hgs.ph !== 'q' || esFiesta(hgs)) return;
    const pareja = onlinePair(hgs);
    if (onlineFlags(hgs.e).open && hgs.g === 'g4') return;
    const active = players.filter(p => pareja ? pareja.includes(p.pid) : hgs.sc[p.pid] !== undefined);
    if (active.length && active[pareja ? 'some' : 'every'](p => p.ans && p.ans.e === hgs.e && p.ans.r === hgs.r)) { const t = setTimeout(reveal, 600); return () => clearTimeout(t); }
  }, [amHost, hgs.ph, hgs.r, players]);
  useEffect(() => { if (!amHost || hgs.ph !== 'rev' || (onlineFlags(hgs.e).open && hgs.g === 'g4')) return; const games = tourGames(hgs.e); const t = setTimeout(advance, games && hgs.r + 1 < hgs.n && lastOfLeg(hgs.r, hgs.n, games.length) ? LEG_REVEAL_MS : hgs.g === 'g3' ? RULER_REVEAL_MS : REVEAL_MS); return () => clearTimeout(t); }, [amHost, hgs.ph, hgs.r]);

  /* --- reloj local de la pregunta --- */
  // con hora de servidor (Firebase) todos cuentan desde el mismo instante (gs.rs); si no, desde que ven la pregunta
  // lo que has fallado en esta partida: sus lecciones se ofrecen en el podio (durante las preguntas corre el reloj)
  const fallos = useRef({ e: 0, ids: new Set() });
  useEffect(() => {
    if (gs?.ph === 'q') { cerrarLeccion(); if (fallos.current.e !== gs.e) fallos.current = { e: gs.e, ids: new Set() }; }
    const r = gs?.ph === 'rev' && !(onlineFlags(gs.e).open && gs.g === 'g4') && gs.res?.[pid];
    if (r && !r.ok && gs.q) fallos.current.ids.add(gs.q.id);
  }, [gs?.e, gs?.r, gs?.ph, gs?.res?.[pid]?.ok]);
  const [t0, setT0] = useState(0); const [now, setNow] = useState(Date.now());
  const qKey = gs ? `${gs.e}:${gs.r}:${gs.ph}` : '';
  const synced = NET.hasServerTime() && !!gs?.rs;
  useEffect(() => { if (gs?.ph === 'q') setT0(Date.now()); }, [qKey]);
  useEffect(() => { if (gs?.ph !== 'q') return; const i = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(i); }, [qKey]);
  const clock = synced ? NET.now() : now; const t00 = synced ? gs.rs : t0;
  const elapsed = Math.max(0, clock - t00); const left = gs ? (gs.tl ? Math.max(0, gs.tl - elapsed / 1000) : 999) : 0;
  const myAns = me && inRound(me) ? me.ans : null;
  const answer = (i, v) => { if (!gs || gs.ph !== 'q' || myAns || left <= 0) return; R.say({ ans: { e: gs.e, r: gs.r, c: i, ...(v > 0 ? { v } : {}), t: Math.min(60000, Math.round(Math.max(0, (synced ? NET.now() : Date.now()) - t00))) } }); sfx('tick', st.sound); };

  // sonido y vibración al revelar
  const [burst, setBurst] = useState(0);
  useEffect(() => { if (gs?.ph !== 'rev' || (onlineFlags(gs.e).open && gs.g === 'g4')) return; const r = gs.res?.[pid]; if (!r || (gs.q?.num && r.v > 0)) return;
    if (r.ok) { sfx('great', st.sound); setBurst(b => b + 1); buzz(30) } else { sfx('bad', st.sound); buzz([40, 60, 40]) } }, [qKey]);
  useEffect(() => { if (gs?.ph === 'end') sfx('end', st.sound); }, [gs?.ph === 'end' ? gs.e : 0]);
  useWakeLock(gs?.ph === 'q' || gs?.ph === 'rev');

  // estadísticas: cada pregunta revelada cuenta una vez para mi perfil
  const stRef = useRef(st); stRef.current = st;
  const lastQ = useRef('');
  useEffect(() => { if (gs?.ph !== 'rev' || !gs.q || (onlineFlags(gs.e).open && gs.g === 'g4')) return; const r = gs.res?.[pid]; const k = `${code}:${gs.e}:${gs.r}`; if (!r || lastQ.current === k) return; lastQ.current = k; set(s => { const id = gs.q.id, m = new Set(s.missed?.[gs.g] || []); if (r.ok) m.delete(id); else m.add(id); return { ...recordQ(s, gs.g, !!r.ok, gs.q.cat), missed: { ...(s.missed || {}), [gs.g]: [...m] } }; }); }, [qKey]);
  // fin de partida: cuenta como partida online y mueve mi Elo (solo si éramos al menos dos jugando)
  const [eloRes, setEloRes] = useState(null);
  const endKey = gs?.ph === 'end' ? `${code}:${gs.e}` : '';
  useEffect(() => {
    if (!endKey || gs.sc?.[pid] === undefined || stRef.current.endKey === endKey) return;
    const g = tourGames(gs.e) ? 'torneo' : gs.g, sc = gs.sc, mine = sc[pid]; const others = Object.keys(sc).filter(k => k !== pid);
    const won = others.length > 0 && mine > 0 && others.every(k => mine >= sc[k]) && others.some(k => mine > sc[k]);
    const hist = { t: Date.now(), g, m: 'online', p: Object.keys(sc).map(k => ({ n: roster.find(r => r.pid === k)?.nm || gs.nm?.[k] || 'Jugador', s: sc[k], ...(k === pid ? { me: true } : {}) })) };
    set(s => ({ ...(others.length ? addMatch(recordEnd(s, g, { online: true, won }), hist) : recordEnd(s, g, { online: true, won })), endKey }));
    if (!others.length || g === 'torneo' || onlineFlags(gs.e).pairs || onlineFlags(gs.e).open) return;   // esas modalidades no mueven el ranking
    (async () => {
      let el = {}; try { el = await NET.getElos([pid, ...others], g); } catch (e) { }
      const base = el[pid] || eloOf(stRef.current, g);
      const nu = eloUpdate({ r: base.r, n: base.n, score: mine }, others.map(k => ({ r: el[k]?.r ?? 1000, score: sc[k] })));
      if (!nu) return;
      const d = nu.r - base.r; const full = withPeriods(stRef.current.elo?.[g], nu, d);   // puntos de esta semana y este mes
      set(s => ({ ...s, elo: { ...(s.elo || {}), [g]: full } })); setEloRes({ r: nu.r, d, n: nu.n });
      NET.putElo(g, nu).catch(() => { });
      NET.putRank(g, { nm: stRef.current.me?.nm || me?.nm || 'Jugador', ...full }).catch(() => { });
    })();
  }, [endKey]);

  // reacciones
  const rxSeen = useRef({}); const [floats, setFloats] = useState([]);
  useEffect(() => { players.forEach(p => { if (!p.rx) return; const k = p.pid; if (rxSeen.current[k] === undefined) { rxSeen.current[k] = p.rx.n; return; }
    if (p.rx.n !== rxSeen.current[k]) { rxSeen.current[k] = p.rx.n; const id = Math.random(); setFloats(f => [...f.slice(-12), { id, e: p.rx.e, x: 10 + Math.random() * 80, nm: p.nm }]); setTimeout(() => setFloats(f => f.filter(z => z.id !== id)), 2600); } }); }, [players]);
  const rxN = useRef(0); const react = (e) => { rxN.current += 1; R.say({ rx: { e, n: Date.now() % 1e9 + rxN.current } }); };

  const share = async () => {
    const link = NET.shareLink(code, ART_URL); const direct = link !== ART_URL;
    const text = direct ? `¡Juega conmigo en Sabelotodos! Entra a la sala ${code} con este enlace:` : `¡Juega conmigo en Sabelotodos! Abre la página y entra con el código ${code}.`;
    try { if (navigator.share) { await navigator.share({ title: 'Sabelotodos', text, url: link }); return; } } catch (e) { if (e?.name === 'AbortError') return; }
    try { window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + link), '_blank', 'noopener'); } catch (e) { }
  };
  const copy = () => { try { navigator.clipboard.writeText(code); toast('Código copiado', 'ok'); } catch (e) { toast('Código: ' + code); } };
  const link = NET.shareLink(code, ART_URL);
  const exit = async () => { if (gs && (gs.ph === 'q' || gs.ph === 'rev') && !(await confirm({ title: '¿Salir de la sala?', msg: amHost ? 'Eres el anfitrión: otro jugador tomará el control.' : 'Si vuelves con el mismo código recuperas tus puntos.', ok: 'Salir' }))) return; R.say({ host: false, gs: null }); onLeave(); };

  const meta = metaDe(gs?.g || 'g4');
  const tour = gs ? tourGames(gs.e) : null;
  const where = tour && (gs.ph === 'q' || gs.ph === 'rev') ? `Torneo ${legOf(gs.r, gs.n, tour.length) + 1}/${tour.length} · ${meta.title}` : tour ? 'Torneo' : meta.title;
  return <div data-playing className="max-w-3xl lg:max-w-4xl mx-auto relative">
    <Burst k={burst} />
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">{floats.map(f => <div key={f.id} className="absolute bottom-24 text-4xl float-up" style={{ left: f.x + '%' }}>{f.e}<div className="text-[10px] font-bold text-center bg-black/50 text-white rounded px-1">{f.nm}</div></div>)}</div>
    <div className="flex items-center gap-2 mb-3">
      <button type="button" onClick={exit} aria-label="Salir de la sala" className="h-11 w-11 grid place-items-center rounded-xl glass"><LogOut className="w-5 h-5" /></button>
      <div className="flex-1 min-w-0 h-11 px-4 rounded-xl glass flex items-center gap-2 text-sm font-bold">{R.conn ? <Wifi className="w-4 h-4 text-emerald-500 shrink-0" /> : <WifiOff className="w-4 h-4 text-amber-500 shrink-0 animate-pulse" />}<span className="truncate">{R.conn ? <>Sala {code}{gs && gs.ph !== 'lobby' ? ` · ${where}` : ''}</> : 'Reconectando…'}</span></div>
      {gs && !esFiesta(gs) && (gs.ph === 'q' || gs.ph === 'rev') && <div className="h-11 px-3 rounded-xl glass flex items-center font-bold text-sm tabular-nums">{gs.r + 1}/{gs.n}</div>}
    </div>
    {!gs ? <div className="py-20 text-center opacity-70"><Loader2 className="w-8 h-8 mx-auto animate-spin" /><div className="mt-3 font-semibold">Esperando al anfitrión…</div></div>
      : gs.ph === 'lobby' ? <Lobby st={st} set={set} claude={claude} code={code} link={link} gs={gs} amHost={amHost} hostP={hostP} roster={roster} full={R.full} quien={R.quien} fiesta={R.fiesta} onSet={(p) => publish({ ...hgsRef.current, ...p })} onStart={() => start()} onShare={share} onCopy={copy} />
      : gs.ph === 'end' ? <Podium series={(() => { const pl = Object.keys(gs.sc || {}).map(k => ({ n: roster.find(r => r.pid === k)?.nm || gs.nm?.[k] || 'Jugador', s: gs.sc[k] })); return seriesText(seriesOf(st.history, tourGames(gs.e) ? 'torneo' : gs.g, pl.map(p => p.n)), pl.sort((a, b) => b.s - a.s).map(p => p.n)); })()} gs={gs} roster={roster} pid={pid} amHost={amHost} elo={eloRes} onAgain={() => start(hgsRef.current.g, hgsRef.current.n, hgsRef.current.tl)} onLobby={() => publish({ ...hgsRef.current, ph: 'lobby', r: 0, res: {} })} fallos={[...fallos.current.ids]} />
      : esFiesta(gs) ? <Fiesta key={gs.e} sala={R.sala} st={st} set={set} code={code} pid={pid} roster={roster} amHost={amHost} hostNm={hostP?.nm} gs={gs}
        onPub={pj => publish({ ...hgsRef.current, pj })} onLobby={() => publish({ ...hgsRef.current, ph: 'lobby', r: 0, res: {}, pj: '' })} />
      : <Question gs={gs} roster={roster} me={me} myAns={myAns} left={left} answer={answer} amHost={amHost} pid={pid} onNext={advance} onReveal={reveal} onMark={mark} st={st} onReport={(why, d) => sendReportNow(set, toast, { g: gs.q.g, id: gs.q.id, q: d.q, a: d.a, why })} />}
    {gs && gs.ph !== 'lobby' && <div className="mt-4 flex justify-center gap-1.5">{REACTS.map(e => <button type="button" key={e} onClick={() => react(e)} aria-label={`Reaccionar ${e}`} className="h-11 w-11 grid place-items-center rounded-full glass text-xl active:scale-90 transition">{e}</button>)}</div>}
  </div>;
}

function Avatar({ p, size = 40, dim }) {
  return <span className={`grid place-items-center rounded-full shrink-0 ${dim ? 'opacity-40' : ''}`} style={{ width: size, height: size, fontSize: size * 0.55, background: p.col + '30', boxShadow: `inset 0 0 0 2px ${p.col}` }}>{icon(p.emo)}</span>;
}
export function QR({ text }) {
  const svg = useMemo(() => { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; } }, [text]);
  return <div className="w-40 h-40 bg-white rounded-2xl p-2 shadow-inner [&>svg]:w-full [&>svg]:h-full" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function Lobby({ st, set, claude, code, link, gs, amHost, hostP, roster, onSet, onStart, onShare, onCopy, full, quien, fiesta }) {
  const [showQR, setShowQR] = useState(false);
  const [step, setStep] = useState(1);
  const tour = tourGames(gs.e);
  const f = onlineFlags(gs.e);
  const picked = tour || [gs.g];   // juegos de la partida
  const has = id => picked.includes(id);
  const [aiGame, setAiGame] = useState(null);
  const aiGames = picked.filter(id => ['g1', 'g2', 'g3', 'g4', 'g8', 'g23'].includes(id));
  const aiId = aiGames.includes(aiGame) ? aiGame : aiGames[0];
  const hasStep2 = !!tour || ['g1', 'g2', 'g3', 'g4', 'g8', 'g23'].includes(gs.g);
  const grupo = !tour && FIESTA.includes(gs.g);
  const competi = !tour && gs.g === 'g31';
  const setTour = games => onSet({ e: tourE(games), g: games[0] });
  const toggle = id => { if (!tour) return onSet({ g: id }); const games = has(id) ? tour.filter(x => x !== id) : tour.concat(id).slice(0, TOUR_MAX); if (games.length) setTour(games); };
  const short = id => GAMES.find(x => x.id === id).short;
  const two = amHost && hasStep2, first = !two || step === 1;
  const go = (x) => { setStep(x); window.scrollTo({ top: 0 }); };
  return <div className="space-y-4 animate-rise">
    {first && <><div className="rounded-[28px] bg-gradient-to-br from-slate-900 via-indigo-950 to-black text-white p-6 sm:p-8 shadow-2xl text-center relative overflow-clip">
      <div className="absolute inset-0 mesh-hero opacity-60" />
      <div className="relative">
        <div className="text-xs font-bold uppercase tracking-[0.25em] text-white/60">Código de la sala</div>
        <button type="button" onClick={onCopy} className="mt-1 font-mono text-6xl sm:text-7xl font-black tracking-[0.25em] inline-flex items-center gap-3">{code}<Copy className="w-6 h-6 opacity-50" /></button>
        <div className="mt-4 flex justify-center gap-2 flex-wrap">
          <button type="button" onClick={onShare} className="h-12 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 font-bold flex items-center gap-2"><Share2 className="w-5 h-5" />Invitar (WhatsApp…)</button>
          <button type="button" onClick={() => setShowQR(s => !s)} className="h-12 px-5 rounded-2xl bg-white/10 hover:bg-white/15 font-bold flex items-center gap-2"><QrCode className="w-5 h-5" />{showQR ? 'Ocultar QR' : 'QR'}</button>
        </div>
        {showQR && <div className="mt-4 flex flex-col items-center gap-2"><QR text={link} /><div className="text-xs text-white/60 max-w-xs">{link === ART_URL ? <>El QR abre la página; después entran con el código <b>{code}</b>.</> : <>El QR abre la sala <b>{code}</b> directamente.</>}</div></div>}
      </div>
    </div>
    <div className="p-5 rounded-3xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10">
      <div className="flex items-center justify-between"><div className="font-bold">Jugadores ({roster.length})</div><span className="text-xs opacity-60">máx. {MAX_PLAYERS}</span></div>
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">{roster.map(p => <div key={p.pid} className="flex items-center gap-2 p-2 rounded-2xl bg-stone-100 dark:bg-white/5 animate-pop"><Avatar p={p} size={36} />
        <span className="font-bold truncate flex-1">{p.nm}{p.me ? ' (tú)' : ''}</span>{hostP && hostP.pid === p.pid && <Crown className="w-4 h-4 text-amber-500 shrink-0" />}</div>)}</div>
      {roster.length < 2 && <div className="mt-3 text-sm opacity-60 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Esperando a que entre alguien más…</div>}
    </div></>}
    <div className="p-5 rounded-3xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-4">
      <div className="flex items-center justify-between"><div className="font-bold">Partida</div>{!amHost && <span className="text-xs opacity-60">La elige {hostP?.nm || 'el anfitrión'}</span>}</div>
      {two && <Steps step={step} go={go} />}
      {first && !tour && !grupo && <p className="text-sm text-stone-600 dark:text-slate-300 flex gap-2"><Target className="w-4 h-4 mt-0.5 shrink-0" />{gs.g === 'g3' ? 'Arrastra la regla hasta donde te diga el ojo. Es logarítmica: cuenta cuántas VECES fallas. Clavarla da 200 pts; fallar ×10, cero.' : 'Cada acierto vale de 100 a 200 pts: cuanto antes respondas, más.'}</p>}
      {first && <><Pick label="Tipo de partida" opts={[['uno', 'Un juego'], ['torneo', '🏆 Torneo'], ['competi', '⚡ Competitivo']]} val={tour ? 'torneo' : competi ? 'competi' : 'uno'} on={amHost ? v => { if (v === 'torneo' && !tour) { const g = grupo ? 'g4' : gs.g; onSet({ e: tourE([g]), g, n: gs.n < 10 ? 10 : gs.n }); } else if (v === 'competi' && fiesta) onSet({ e: 0, g: 'g31' }); else if (v === 'uno' && (tour || competi)) onSet({ e: 0, g: competi ? 'g4' : gs.g }); } : null} />
      {amHost && !fiesta && <p className="text-xs opacity-60">El modo competitivo aún no está activado en esta sala.</p>}
      {competi ? <p className="text-sm font-bold">Trivia competitiva</p> : <><div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60">{tour ? `Juegos del torneo, en orden (${TOUR_MIN} a ${TOUR_MAX})` : 'Modo de juego'}</div>
      <div className="grid grid-cols-2 gap-2">{(tour ? ONLINE_GAMES : TODOS.filter(x => x !== 'g31')).map(id => { const g = GAMES.find(x => x.id === id); const Icon = g.icon; const fb = id === 'g4' && amHost && st.triviaCat === 'Fútbol'; const on = has(id); const k = tour ? tour.indexOf(id) : -1;
        const off = (id === 'g23' && !quien) || (FIESTA.includes(id) && !fiesta);
        return <button type="button" key={id} disabled={!amHost || off} onClick={() => toggle(id)} className={`relative overflow-clip min-h-[72px] p-3 rounded-2xl text-left text-white bg-gradient-to-br ${POSTER[fb ? 'fb' : id].bg} transition ${on ? 'ring-4 ring-offset-2 ring-emerald-400 ring-offset-white dark:ring-offset-slate-900' : 'opacity-60'} ${amHost ? 'hover:opacity-100' : ''}`}>
          <Icon className="w-5 h-5" /><div className="font-display font-extrabold text-lg leading-tight mt-1">{fb ? 'Trivia de fútbol' : g.title}</div>
          {off && <span className="block text-[11px] font-semibold">Aún sin activar</span>}
          {k >= 0 && <span className="absolute right-2 top-2 h-7 w-7 grid place-items-center rounded-full bg-white text-slate-900 font-black text-sm">{k + 1}</span>}</button>; })}</div></>}
      {grupo ? (amHost ? <OpcionesFiesta g={gs.g} st={st} set={set} roster={roster} /> : <p className="text-sm font-semibold">Las opciones las elige {hostP?.nm || 'el anfitrión'}.</p>) : <>
      <Pick label={tour ? 'Preguntas en total (se reparten entre los juegos)' : 'Número de rondas'} opts={(full ? ALL_ROUNDS : ROUNDS).filter(n => !tour || n >= 10)} val={gs.n} on={amHost ? n => onSet({ n }) : null} />
      {!tour && (amHost ? <>
        <Pick cols label="Quién responde" opts={[[false, 'Todos'], [true, 'Por parejas']]} val={f.pairs} on={v => onSet({ e: flagsE({ ...f, pairs: v }) })} />
        {f.pairs && <p className="text-xs opacity-70">En cada pregunta se sortea una pareja (hacen falta 3 o más). Vale la primera respuesta de los dos y puntúan ambos.</p>}
        {gs.g === 'g4' && <Pick cols label="Cómo se responde" opts={[[false, 'Con opciones'], [true, 'Sin opciones']]} val={f.open} on={v => onSet({ e: flagsE({ ...f, open: v }) })} />}
        {gs.g === 'g4' && f.open && <p className="text-xs opacity-70">Se contesta en voz alta (juntos o en llamada). El anfitrión destapa la respuesta y marca quién ha acertado.</p>}
      </> : (f.pairs || (f.open && gs.g === 'g4')) && <p className="text-sm font-semibold">{[f.pairs && 'Por parejas', f.open && gs.g === 'g4' && 'sin opciones'].filter(Boolean).join(' · ')}</p>)}
      {amHost && !full && <p className="text-xs opacity-60">Las partidas de 20 y 30 preguntas aún no están activadas.</p>}
      <Pick cols label="Tiempo por pregunta" opts={TIMES.map(t => [t, t === 0 ? 'Sin tiempo' : `${t} s`])} val={gs.tl} on={amHost ? tl => onSet({ tl }) : null} />
      <p className="text-xs opacity-70 flex items-start gap-1.5"><Timer className="w-4 h-4 shrink-0 mt-px" />{gs.tl ? (has('g3') ? 'En el Ojímetro, al acabar el tiempo se bloquea tu marca.' : 'Agotar el tiempo no suma puntos.') : 'Sin presión: piensa lo que quieras.'}</p>
      </>}
      </>}
      {two && step === 2 && !tour && (st.missed?.[gs.g] || []).length > 0 && <Pick label="Tipo de preguntas" tone="violet" opts={[[false, 'Todas'], [true, `Mis fallos (${st.missed[gs.g].length})`]]} val={!!st.review?.[gs.g]} on={v => set(x => ({ ...x, review: { ...(x.review || {}), [gs.g]: v } }))} />}
      {has('g4') && (amHost ? step === 2 && <>
        <DinoTemas opts={['Mixto', ...CATS]} val={st.triviaCat || 'Mixto'} on={c => set(x => ({ ...x, triviaCat: c }))} />
        <Pick wrap label="Dificultad" opts={['Todas', 'Fácil', 'Media', 'Difícil']} val={st.triviaDiff || 'Todas'} on={c => set(x => ({ ...x, triviaDiff: c }))} />
      </> : !tour && <p className="text-xs opacity-60">La categoría y la dificultad las elige el anfitrión.</p>)}
      {two && step === 2 && has('g23') && <Pick wrap label={tour ? 'Categoría · ¿Quién soy?' : 'Categoría'} opts={['Mixto', ...QUIEN_CATS].map(c => [c, c])} val={st.quienCat || 'Mixto'} on={v => set(x => ({ ...x, quienCat: v }))} />}
      {two && step === 2 && has('g1') && <Pick wrap label={tour ? 'Dificultad · Dos verdades' : 'Dificultad'} opts={[[false, 'Normal'], [true, 'Difícil · país oculto']]} val={!!st.dosHard} on={v => set(x => ({ ...x, dosHard: v }))} />}
      {two && step === 2 && has('g8') && <Pick wrap label={tour ? 'Dificultad · Banderas' : 'Dificultad'} opts={[[false, 'Normal'], [true, 'Difícil · banderas parecidas']]} val={!!st.flagHard} on={v => set(x => ({ ...x, flagHard: v }))} />}
      {grupo ? null : tour ? <p className="text-sm font-semibold opacity-80 text-center">🏆 {tour.map(short).join(' → ')} · {gs.n} preguntas · {gs.tl ? `${gs.tl} s por pregunta` : 'sin tiempo'}{tour.length < TOUR_MIN ? ' · elige al menos ' + TOUR_MIN + ' juegos' : ''}</p>
      : <p className="text-sm font-semibold opacity-80 text-center">{gs.n} preguntas · {gs.tl ? `${gs.tl} s por pregunta` : 'sin tiempo'}{amHost && ((gs.g === 'g1' && st.dosHard) || (gs.g === 'g8' && st.flagHard)) ? ' · difícil' : ''}{amHost && st.topicOnly?.[gs.g] ? ` · tema «${st.topicOnly[gs.g]}»` : ''}{gs.g === 'g4' && amHost ? ` · ${st.triviaCat && st.triviaCat !== 'Mixto' ? st.triviaCat : 'todas las categorías'}${st.triviaDiff && st.triviaDiff !== 'Todas' ? ' · ' + st.triviaDiff : ''}` : ''}</p>}
      {two && step === 2 && tour && aiGames.length > 1 && <Pick wrap label="Preguntas nuevas con IA para" opts={aiGames.map(id => [id, short(id)])} val={aiId} on={setAiGame} />}
      {two && step === 2 && aiId && <AIPanel key={aiId} gid={aiId} st={st} set={set} claude={claude} />}
      {!amHost && aiGames.length > 0 && <p className="text-xs opacity-60">El modo IA (preguntas nuevas con Gemini) lo activa solo el anfitrión con su clave; tú no necesitas ninguna.</p>}
      {two && step === 2 && <button type="button" onClick={() => go(1)} className="w-full h-12 rounded-2xl border-2 border-stone-300 dark:border-white/15 font-bold flex items-center justify-center gap-1"><ChevronLeft className="w-5 h-5" />Atrás</button>}
      {two && step === 1 ? <button type="button" onClick={() => go(2)} className="w-full h-14 rounded-2xl bg-stone-900 dark:bg-white dark:text-stone-900 text-white font-display text-xl font-extrabold flex items-center justify-center gap-2">Siguiente<ChevronRight className="w-5 h-5" /></button>
        : amHost ? <button type="button" onClick={onStart} disabled={(!!tour && tour.length < TOUR_MIN) || (f.pairs && roster.length < 3)} className="disabled:opacity-40 w-full h-14 rounded-2xl bg-stone-900 dark:bg-white dark:text-stone-900 text-white font-display text-xl font-extrabold flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[.99] transition"><Play className="w-5 h-5 fill-current" />Empezar</button>
        : <div className="h-14 rounded-2xl bg-stone-100 dark:bg-white/5 grid place-items-center font-semibold opacity-70">Esperando a que {hostP?.nm || 'el anfitrión'} empiece…</div>}
    </div>
  </div>;
}

function Question({ gs, roster, me, myAns, left, answer, amHost, pid, onNext, onReveal, onMark, st, onReport }) {
  const q = gs.q; if (!q) return <div className="py-16 text-center"><Loader2 className="w-8 h-8 mx-auto animate-spin" /></div>;
  const rev = gs.ph === 'rev'; const meta = GAMES.find(g => g.id === q.g);
  const answered = roster.filter(p => p.ans && p.ans.e === gs.e && p.ans.r === gs.r);
  const frac = rev ? 0 : gs.tl ? left / gs.tl : 1;
  const myRes = gs.res?.[pid];
  const ranking = [...roster].sort((a, b) => b.score - a.score);
  const pareja = onlinePair(gs), abierta = onlineFlags(gs.e).open && q.g === 'g4';
  const nombre = id => roster.find(p => p.pid === id)?.nm || gs.nm?.[id] || 'Jugador';
  const meToca = !pareja || pareja.includes(pid);
  const marcas = pareja ? [pareja] : Object.keys(gs.res || {}).map(id => [id]);   // sin opciones: a quién marcar
  const tour = tourGames(gs.e);
  const legEnd = tour && gs.r + 1 < gs.n && lastOfLeg(gs.r, gs.n, tour.length);
  const leg = tour ? legOf(gs.r, gs.n, tour.length) : 0;
  const nextGame = legEnd ? GAMES.find(g => g.id === tour[leg + 1]).title : '';
  const rk = gs.e + ':' + gs.r;
  const [shownKey, setShownKey] = useState('');
  useEffect(() => { window.scrollTo({ top: 0 }); }, [rk]);
  const mine = myRes?.v || myAns?.v || 0;
  const ruler = q.num && (!rev || mine > 0);
  const showRes = rev && (!ruler || shownKey === rk);   // en el Ojímetro, primero la animación de la regla
  return <div className="animate-rise" key={rk}>
    {pareja && !rev && <div className={`mb-3 p-3 rounded-2xl text-center font-bold ${meToca ? 'bg-amber-400 text-black' : 'glass'}`}>{meToca ? '¡Os toca! ' : 'Responden '}{pareja.map(nombre).join(' y ')}{gs.sc?.[pid] === undefined ? ' · entras en la próxima partida' : ''}</div>}
    {ruler && <RoundG3 key={rk} r={{ id: q.id, q: q.p, u: q.u, ai: q.ai, x: '' }} idx={gs.r} total={gs.n} sound={st.sound}
      ext={{ locked: mine, left: meToca ? left : 0, tl: gs.tl, real: rev ? q.v : 0, onLock: v => answer(0, v), onShown: () => setShownKey(rk) }} />}
    {!ruler && <div data-futbol={q.cat === 'Fútbol' || undefined} className={`relative overflow-clip rounded-[28px] bg-gradient-to-br ${POSTER[q.cat === 'Fútbol' ? 'fb' : q.g].bg} text-white p-5 sm:p-7 shadow-xl`}>
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white/80"><span>{q.cat === 'Fútbol' ? 'Fútbol' : meta.title}</span>{q.ai && <span className="ml-1 px-1.5 py-0.5 rounded bg-white/20 normal-case tracking-normal"><Sparkles className="inline w-3 h-3" /> IA</span>}
        {!rev && <span className={`ml-auto h-10 w-10 grid place-items-center rounded-full font-display text-lg tabular-nums ${gs.tl && left < 4 ? 'bg-white text-rose-600 animate-pulse' : 'bg-black/20'}`}>{gs.tl ? Math.ceil(left) : '∞'}</span>}</div>
      {q.sil && q.f && <div className="mt-4 mx-auto w-[min(70%,260px)] aspect-square rounded-3xl bg-black/20 p-2"><Silhouette iso={q.f} reveal={rev} className="w-full h-full" /></div>}
      {!q.sil && q.f && <div className={`mt-4 ${q.big ? 'flex justify-center' : ''}`}><Flag iso={q.f} className={q.big ? '!h-32 sm:!h-44 shadow-2xl !rounded-lg' : 'h-10 shadow-lg'} /></div>}
      {q.g === 'g23' ? <PistasOnline key={rk} h={q.p.split('¦').slice(0, 5)} tl={gs.tl} all={rev} />
        : <div className={`mt-4 font-display font-extrabold leading-tight ${q.p.length > 140 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'}`}>{q.p}</div>}
      <div className="mt-4 h-2 rounded-full bg-black/20 overflow-clip"><div className="h-full bg-white transition-[width] duration-200 ease-linear" style={{ width: `${frac * 100}%` }} /></div>
    </div>}
    {q.num && showRes && <NumReveal q={q} gs={gs} roster={roster} />}
    {abierta && !rev && <div className="mt-4 p-4 rounded-2xl glass text-center space-y-3">
      <p className="font-bold">{meToca ? 'Decid la respuesta en voz alta.' : 'Contestan en voz alta.'}</p>
      {amHost ? <button type="button" onClick={onReveal} className="w-full h-14 rounded-2xl bg-white text-violet-800 font-display font-extrabold text-xl shadow">Ver respuesta</button> : <p className="text-sm opacity-70">La destapa el anfitrión.</p>}</div>}
    {abierta && rev && <div className="mt-4 p-4 rounded-2xl glass text-center">
      <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-60">La respuesta es</p>
      <p className="mt-1 text-2xl font-extrabold break-words">{q.o[q.a]?.t}</p>
      {amHost && <div className="mt-3 space-y-2">{marcas.map(ids => { const ok = !!gs.res?.[ids[0]]?.ok;
        return <button type="button" key={ids.join()} aria-pressed={ok} onClick={() => onMark(ids, !ok)} className={`w-full min-h-14 px-4 rounded-2xl font-bold border-2 ${ok ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-stone-300 dark:border-white/20'}`}>{ids.map(nombre).join(' y ')}: {ok ? '✔ Acertada' : 'toca si han acertado'}</button>; })}</div>}
    </div>}
    {!abierta && <div className={`mt-4 grid gap-4 ${q.o.length === 3 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>{q.o.map((o, i) => {
      const picked = myAns?.c === i || (rev && myRes?.c === i); const correct = rev && q.a === i;
      const who = rev ? roster.filter(p => gs.res?.[p.pid]?.c === i) : [];
      return <button type="button" key={i} disabled={!!myAns || rev || left <= 0 || !meToca} onClick={() => answer(i)}
        className="quiz-opt relative !block" data-st={rev ? (correct ? 'ok' : picked ? 'bad' : 'dim') : myAns ? (picked ? 'pick' : 'dim') : 'idle'}>
        <span className="flex items-center gap-3">{o.f && <Flag iso={o.f} className="h-7" />}<span className="flex-1 leading-snug pr-6">{o.t}</span></span>
        {who.length > 0 && <span className="mt-2 flex -space-x-1.5">{who.map(p => <Avatar key={p.pid} p={p} size={26} />)}</span>}
      </button>; })}</div>}
    {!rev && <div className="mt-3 flex items-center gap-2 text-sm min-h-[40px]">
      <span className="opacity-70 font-semibold">{myAns ? '¡Respuesta enviada! ' : ''}{abierta ? '' : pareja ? 'Vale la primera respuesta de la pareja' : `Han respondido ${answered.length}/${roster.length}`}</span>
      <span className="flex -space-x-1.5">{answered.map(p => <Avatar key={p.pid} p={p} size={28} />)}</span>
      {amHost && !gs.tl && !abierta && <button type="button" onClick={onReveal} className="ml-auto h-11 px-4 rounded-xl bg-white text-stone-900 font-bold shadow">Revelar ya</button>}</div>}
    {showRes && <div className="mt-4 space-y-3 animate-rise">
      {pareja && !meToca && !abierta && <p className="text-center font-bold">{pareja.map(nombre).join(' y ')}: {gs.res?.[pareja[0]]?.ok ? '¡han acertado!' : 'no han acertado'}</p>}
      {abierta && q.x && <div className="p-4 rounded-2xl glass text-sm">{q.x}</div>}
      {!abierta && meToca && <div className={`p-4 rounded-2xl flex items-center gap-3 ${myRes?.ok ? 'bg-emerald-500/15' : 'bg-rose-500/10'}`}>
        <span className="text-3xl">{myRes?.ok ? '🎉' : myRes && myRes.c >= 0 ? '😬' : '⏰'}</span>
        <div className="flex-1 text-sm"><b className="text-base">{myRes?.ok ? '¡Correcto!' : myRes && myRes.c >= 0 ? 'Fallaste' : 'Sin respuesta'}</b>{q.x && <div className="opacity-80 mt-0.5">{q.x}</div>}</div>
        <div className="font-display text-2xl font-black tabular-nums">+{myRes?.p || 0}</div>
      </div>}
      {(['g1', 'g2', 'g3', 'g4', 'g23'].includes(q.g) || q.ai) && (() => { const d = q.num ? { q: q.p, a: `${q.v} ${q.u}` } : { q: q.g === 'g23' ? '¿Quién soy? ' + q.p.split('¦')[0] : q.p, a: q.o?.[q.a]?.t || '' }; return <ReportButton st={st} gid={q.g} id={q.id} q={d.q} a={d.a} onReport={why => onReport(why, d)} />; })()}
      {legEnd && <div className="p-4 rounded-2xl bg-amber-400/20 border-2 border-amber-400 text-center animate-rise"><div className="text-xs font-bold uppercase tracking-widest opacity-70">Terminado el juego {leg + 1} de {tour.length}</div><div className="font-display text-2xl font-extrabold">Clasificación del torneo</div><div className="text-sm font-semibold">Ahora toca: {nextGame}</div></div>}
      <div className="p-3 rounded-2xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-1.5">{ranking.slice(0, legEnd ? MAX_PLAYERS : 8).map((p, k) => <div key={p.pid} className={`flex items-center gap-2 px-2 h-11 rounded-xl ${p.me ? 'bg-emerald-500/10' : ''}`}>
        <span className="w-5 text-sm font-black opacity-60">{k + 1}</span><Avatar p={p} size={30} /><span className="flex-1 font-bold truncate">{p.nm}</span>
        {gs.res?.[p.pid]?.p > 0 && <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">+{gs.res[p.pid].p}</span>}<span className="font-display font-extrabold tabular-nums w-14 text-right">{p.score}</span></div>)}</div>
      {amHost ? <button type="button" onClick={onNext} className="w-full h-14 rounded-2xl bg-stone-900 dark:bg-white dark:text-stone-900 text-white font-bold text-lg flex items-center justify-center gap-2">{gs.r + 1 >= gs.n ? 'Ver el podio' : legEnd ? `Siguiente juego: ${nextGame}` : 'Siguiente'}<ChevronRight className="w-5 h-5" /></button>
        : <div className="text-center text-sm opacity-60">{abierta ? 'El anfitrión marca y pasa a la siguiente.' : 'La siguiente empieza en unos segundos…'}</div>}
    </div>}
  </div>;
}

/* «¿Quién soy?» online: una pista nueva cada poco; como puntúa la rapidez, cuantas menos esperes, más ganas */
function PistasOnline({ h, tl, all }) {
  const paso = (tl || 30) * 160;
  const [n, setN] = useState(1);
  useEffect(() => { const t0 = Date.now(); const i = setInterval(() => setN(Math.min(h.length, 1 + Math.floor((Date.now() - t0) / paso))), 250); return () => clearInterval(i); }, []);
  return <div className="mt-4"><div className="mb-2 font-display text-2xl font-extrabold">¿Quién soy?</div><Pistas h={h} n={all ? h.length : n} /></div>;
}

function NumReveal({ q, gs, roster }) {
  const rows = roster.filter(p => gs.res?.[p.pid]?.v > 0).sort((a, b) => gs.res[b.pid].p - gs.res[a.pid].p);
  return <div className="mt-3 p-4 rounded-2xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10 animate-rise">
    <div className="text-xs font-bold uppercase tracking-widest opacity-60">Valor real</div>
    <div className="font-display text-3xl font-black tabular-nums">{fmt(q.v, q.v >= 100 ? 0 : 2)} <span className="text-lg opacity-70">{q.u}</span></div>
    <div className="mt-2 space-y-1">{rows.map(p => <div key={p.pid} className="flex items-center gap-2 text-sm"><Avatar p={p} size={24} /><span className="font-bold truncate flex-1">{p.nm}</span>
      <span className="tabular-nums opacity-80">{fmt(gs.res[p.pid].v, gs.res[p.pid].v >= 100 ? 0 : 2)} {q.u}</span><span className="text-xs opacity-60">×{fmt(timesOff(gs.res[p.pid].v, q.v), 2)}</span></div>)}</div></div>;
}

function Podium({ series, gs, roster, pid, amHost, onAgain, onLobby, elo, fallos = [] }) {
  const rows = Object.keys(gs.sc).map(k => { const p = roster.find(r => r.pid === k); return { pid: k, nm: p?.nm || gs.nm[k] || 'Jugador', emo: p?.emo || '👋', col: p?.col || COLORS[7], score: gs.sc[k], here: !!p }; }).sort((a, b) => b.score - a.score);
  const top = [rows[1], rows[0], rows[2]];
  const tour = tourGames(gs.e);
  const name = tour ? 'Torneo (' + tour.map(id => GAMES.find(g => g.id === id).short).join(' + ') + ')' : GAMES.find(g => g.id === gs.g)?.short || '';
  return <div className="animate-rise">
    <div className="rounded-[28px] bg-gradient-to-br from-amber-300 via-orange-500 to-rose-600 text-white p-6 sm:p-8 shadow-2xl text-center">
      <div className="text-xs font-bold uppercase tracking-[0.25em] text-white/80">{tour ? 'Fin del torneo' : 'Fin de la partida'}</div>{tour && <div className="text-sm font-semibold text-white/85">{name}</div>}
      <div className="font-display text-4xl font-extrabold mt-1">{rows[0] ? `¡${rows[0].pid === pid ? 'Has ganado' : 'Gana ' + rows[0].nm}!` : 'Partida terminada'}</div>
      <div className="mt-6 flex items-end justify-center gap-2 sm:gap-4">{top.map((p, k) => p ? <div key={p.pid} className="flex flex-col items-center w-24 sm:w-28">
        <Avatar p={p} size={k === 1 ? 64 : 48} /><div className="mt-1 font-bold truncate max-w-full text-sm">{p.nm}</div><div className="font-display font-black tabular-nums">{p.score}</div>
        <div className={`mt-1 w-full rounded-t-xl podium-${k === 1 ? 1 : k === 0 ? 2 : 3} grid place-items-center font-display text-2xl font-black ${k === 1 ? 'h-24' : k === 0 ? 'h-16' : 'h-12'}`}>{k === 1 ? 1 : k === 0 ? 2 : 3}</div></div> : <div key={k} className="w-24 sm:w-28" />)}</div>
    </div>
    <ShareButton text={podiumText(name, rows.map(r => ({ n: r.nm, s: r.score })))} emo={rows[0]?.emo} className="mt-3 w-full h-12 rounded-2xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-2"
      card={{ game: name, title: rows[0] ? `¡Gana ${rows[0].nm}!` : 'Partida terminada', rows: rows.map(r => ({ n: r.nm, s: fmt(r.score) })) }}>Compartir podio</ShareButton>
    {series && <div className="mt-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-400/40 text-center font-bold">{series}</div>}
    {elo && <div className="mt-3 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-400/30 text-center font-semibold">Tu Elo en {GAMES.find(g => g.id === gs.g)?.short}: <b className="font-display text-xl tabular-nums">{elo.r}</b> <span className={elo.d >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}>({elo.d >= 0 ? '+' : ''}{elo.d})</span></div>}
    {rows.length > 3 && <div className="mt-3 p-3 rounded-2xl bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-1">{rows.slice(3).map((p, k) => <div key={p.pid} className="flex items-center gap-2 px-2 h-10"><span className="w-5 text-sm font-black opacity-60">{k + 4}</span><Avatar p={p} size={28} dim={!p.here} /><span className="flex-1 font-bold truncate">{p.nm}</span><span className="font-display font-extrabold tabular-nums">{p.score}</span></div>)}</div>}
    <LeccionFallos ids={fallos} />
    {amHost ? <div className="mt-4 grid sm:grid-cols-2 gap-2">
      <button type="button" onClick={onAgain} className="h-14 rounded-2xl bg-stone-900 dark:bg-white dark:text-stone-900 text-white font-bold text-lg flex items-center justify-center gap-2"><RotateCcw className="w-5 h-5" />Jugar otra vez</button>
      <button type="button" onClick={onLobby} className="h-14 rounded-2xl glass font-bold text-lg">{tour ? 'Cambiar juegos' : 'Cambiar de juego'}</button></div>
      : <div className="mt-4 text-center text-sm opacity-60">El anfitrión decide si jugáis otra vez.</div>}
  </div>;
}
