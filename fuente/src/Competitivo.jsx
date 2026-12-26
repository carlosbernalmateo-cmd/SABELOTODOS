/* Trivia competitiva en un solo móvil (solo o pasándolo). Las reglas están en competitivo.js. */
import React, { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Ruleta, Tablero } from './Ruleta.jsx';
import { tablero, girar, valor, turnosPor, segundos, sorteoParejas, celdasPara, jugada, cambiar } from './competitivo.js';
import { RoundG4, RoundG4Oral } from './Choice.jsx';
import { Scoreboard, Handoff, Results } from './Match.jsx';
import { BASE, card } from './shared.jsx';
import { markSeen, fmt, dinoDe } from './core.js';
import { usePartida } from './partida.js';
import { recordQ, recordEnd, addMatch, addSolo, describeQ } from './profile.js';
import { ReportButton, sendReportNow } from './Perfil.jsx';
import { isDino } from './DinoIcon.jsx';
import { useUI } from './ui.jsx';

export function nuevaCompetitiva(st, ids, futbol, tiempo, parejas = false, abierta = false) {
  const G = { ids, pares: parejas && ids.length > 2 ? sorteoParejas(ids) : null, futbol, tiempo, abierta, filas: {}, usadas: {}, preguntadas: [], cat: null, sel: null, turno: 0, sc: {}, hits: {}, f: 'ruleta' };
  if (ids.length > 1) G.f = 'pasar';
  return futbol ? conTema(st, G, 'Fútbol') : G;
}
const bancoDe = st => { const hid = st.hidden?.g4 || []; return BASE.g4.concat(st.ai.g4 || []).filter(r => !hid.includes(r.id)); };
/* pone el tema del turno y, la primera vez que sale, saca sus 15 preguntas */
function conTema(st, G, cat) {
  if (G.filas[cat]) return { ...G, cat };
  const banco = bancoDe(st);
  return { ...G, cat, filas: { ...G.filas, [cat]: tablero(banco, cat, st.seen?.g4, G.abierta) } };
}

export default function Competitivo({ inicio, st, set, claude, onExit, onSetup }) {
  const { toast } = useUI();
  const [G, setG] = useState(inicio);
  const [girada, setGirada] = useState(false);
  const players = G.ids.map(id => st.players.find(p => p.id === id)).filter(Boolean);
  const multi = players.length > 1;
  const total = G.pares ? G.pares.length : G.ids.length * turnosPor(G.ids.length);
  const deTurno = t => G.pares ? G.pares[t].map(id => players.find(p => p.id === id)).filter(Boolean) : [players[t % players.length] || st.players[0]];
  const juegan = deTurno(Math.min(G.turno, total - 1)), player = juegan[0] || st.players[0];
  const suyas = id => G.pares ? G.pares.filter(p => p.includes(id)).length : turnosPor(G.ids.length);
  const nombres = l => l.map(p => p.name).join(' y ');
  useEffect(() => { dinoDe(isDino(player?.emo) ? player.emo : null); return () => dinoDe(null); }, [player?.emo, player?.id]);
  usePartida('g4t', G.f === 'fin' ? false : G);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [G.f, G.turno]);

  const filas = G.cat ? G.filas[G.cat] : [], usadas = G.usadas[G.cat] || {}, ids = juegan.map(p => p.id);
  const celdas = celdasPara(filas, usadas, ids);
  // la ruleta solo se mueve al pulsarla; el quesito que se sortea queda guardado
  const tirar = () => { setGirada(false); setG(conTema(st, G, girar())); };
  const elegir = i => {
    set(s => ({ ...s, seen: { ...s.seen, g4: markSeen(s.seen.g4, [filas[i].id]) } }));
    setG({ ...G, sel: i, f: 'pregunta' });
  };
  const responder = ok => {
    const i = G.sel, r = filas[i], quien = juegan.map(p => p.id), pts = ok ? valor(i) : 0;   // en parejas puntúan los dos
    if (!multi || quien.includes(st.soloId)) set(s => { const m = new Set(s.missed?.g4 || []); if (ok) m.delete(r.id); else m.add(r.id); return { ...recordQ(s, 'g4', ok, r.cat), missed: { ...(s.missed || {}), g4: [...m] } }; });
    const suma = (o, n) => ({ ...o, ...Object.fromEntries(quien.map(id => [id, (o[id] || 0) + n])) });
    setG(g => ({ ...g, usadas: { ...g.usadas, [g.cat]: { ...g.usadas[g.cat], [i]: { ...g.usadas[g.cat]?.[i], ...Object.fromEntries(quien.map(id => [id, { ok }])) } } }, sc: suma(g.sc, pts), hits: suma(g.hits, ok ? 1 : 0) }));
  };
  const fin = g => {
    const t = new Date().toLocaleDateString('sv-SE'), y = new Date(Date.now() - 864e5).toLocaleDateString('sv-SE');
    set(s => {
      const last = s.streak?.last; let n = s.streak?.n || 0; if (last !== t) n = last === y ? n + 1 : 1;
      let x = recordEnd(s, 'g4', { perfect: !multi && (g.hits[g.ids[0]] || 0) >= total });
      x = multi ? addMatch(x, { t: Date.now(), g: 'g4', m: 'local', p: players.map(p => ({ n: p.name, s: g.sc[p.id] || 0, ...(p.id === s.soloId ? { me: true } : {}) })) })
        : addSolo(x, 'g4', `${fmt(g.sc[g.ids[0]] || 0)} puntos · competitivo`);
      return { ...x, streak: { last: t, n, best: Math.max(n, s.streak?.best || 0) } };
    });
  };
  const seguir = () => {
    if (G.turno + 1 >= total) { setG({ ...G, f: 'fin' }); fin(G); return; }
    setGirada(false);
    // la pregunta ya ha salido: quien caiga en esa casilla y no la haya jugado tendrá otra
    const hechas = [...(G.preguntadas || []), filas[G.sel].id];
    const nuevas = cambiar(bancoDe(st), filas, G.sel, G.cat, hechas, st.seen?.g4, G.abierta);
    const sig = { ...G, filas: { ...G.filas, [G.cat]: nuevas }, preguntadas: hechas, turno: G.turno + 1, sel: null, cat: G.futbol ? 'Fútbol' : null, f: multi ? 'pasar' : G.futbol ? 'tablero' : 'ruleta' };
    setG(sig);
  };
  // partida recuperada con la pregunta ya contestada: se pasa a la siguiente
  useEffect(() => { if (inicio.f === 'pregunta' && jugada(inicio.usadas[inicio.cat], inicio.sel, ids)) seguir(); }, []);

  const back = <button type="button" onClick={onExit} className="mb-4 h-11 pl-2 pr-4 inline-flex items-center gap-1 rounded-2xl glass font-semibold text-sm active:scale-95 transition"><ChevronLeft className="w-5 h-5" />Inicio</button>;
  if (G.f === 'fin') {
    const extra = Object.fromEntries(players.map(p => [p.id, `${G.hits[p.id] || 0}/${suyas(p.id)} aciertos`]));
    return <div className="max-w-2xl mx-auto">{back}
      <Results gid="g4" st={st} set={set} players={players} scores={G.sc} extra={extra} solo={!multi}
        shareText={multi ? undefined : `🧠 Sabelotodos · Trivia competitiva: ${fmt(G.sc[player.id] || 0)} puntos\n¿Me superas?`}
        onAgain={() => { setGirada(false); setG(nuevaCompetitiva(st, G.ids, G.futbol, G.tiempo, !!G.pares, G.abierta)); }} onChange={onSetup} onExit={onExit} /></div>;
  }
  const r = G.sel != null ? filas[G.sel] : null;
  const contestada = G.sel != null && !!jugada(usadas, G.sel, ids);
  const d = r && describeQ('g4', r);
  const Ronda = G.abierta ? RoundG4Oral : RoundG4;
  return <div data-playing className="max-w-2xl lg:max-w-4xl mx-auto">
    <div className="flex items-center gap-2 mb-3">
      <button type="button" onClick={onExit} className="h-11 w-11 grid place-items-center rounded-2xl glass active:scale-95 transition" aria-label="Salir al inicio" title="Salir (puedes continuar luego)">✕</button>
      <div className="flex-1 min-w-0 flex items-center gap-2 h-11 px-3 rounded-2xl glass text-sm font-bold"><span className="truncate">Competitivo{G.cat && (G.f === 'tablero' || G.f === 'pregunta') ? ` · ${G.cat}` : ''}</span><span className="ml-auto text-xs tabular-nums opacity-70">{G.turno + 1}/{total}</span></div>
      {!multi && <span className="h-11 px-3 grid place-items-center rounded-2xl glass text-sm font-extrabold tabular-nums">{fmt(G.sc[player.id] || 0)} pts</span>}
    </div>
    {multi && <Scoreboard players={players} scores={G.sc} current={juegan.map(p => p.id)} gid="g4" />}
    {G.f === 'ruleta' && <div className={`${card} p-6 space-y-4`}>
      <p className="text-center font-bold">{G.pares ? `${nombres(juegan)}, girad la ruleta` : multi ? `${player.name}, gira la ruleta` : `Gira la ruleta (te quedan ${total - G.turno})`}</p>
      <Ruleta key={G.turno} cat={G.cat} sonido={st.sound} onGirar={tirar} onFin={() => setGirada(true)} />
      {girada && <button type="button" onClick={() => setG({ ...G, f: 'tablero' })} className="w-full h-14 rounded-2xl bg-violet-600 text-white font-display font-extrabold text-xl active:scale-[.98] transition">Ver las 15 preguntas</button>}</div>}
    {G.f === 'pasar' && <Handoff player={player} pair={G.pares ? juegan : null} gid="g4" onReady={() => setG({ ...G, f: G.futbol ? 'tablero' : 'ruleta' })} label={G.pares ? `Turno ${G.turno + 1} de ${total}` : `Turno ${Math.floor(G.turno / players.length) + 1} de ${turnosPor(G.ids.length)}`} />}
    {G.f === 'tablero' && <div className={`${card} p-4 sm:p-6 space-y-3`}>
      <p className="text-center font-bold">{G.pares ? `${nombres(juegan)}, elegid pregunta` : multi ? `${player.name}, elige tu pregunta` : `Elige pregunta (te quedan ${total - G.turno})`}</p>
      <Tablero cat={G.cat} celdas={celdas} puede onElegir={elegir} /></div>}
    {G.f === 'pregunta' && r && <>
      <p className="mb-3 text-center font-bold">Por {valor(G.sel)} puntos · {r.d}</p>
      <Ronda key={r.id} r={r} tlim={segundos(G.tiempo, r.d)} timed={G.abierta && segundos(G.tiempo, r.d) > 0} sound={st.sound} claude={claude}
        puntos={valor(G.sel)} score={ok => ok ? valor(G.sel) : 0} onResult={ok => responder(ok)} onNext={seguir}
        nextLabel={G.turno + 1 >= total ? 'Ver resultados' : G.pares ? 'Siguiente pareja' : multi ? `Turno de ${nombres(deTurno(G.turno + 1))}` : 'Elegir otra'} />
      {contestada && <ReportButton st={st} gid="g4" id={r.id} q={d.q} a={d.a} onReport={why => sendReportNow(set, toast, { g: 'g4', id: r.id, q: d.q, a: d.a, why })} />}
    </>}
  </div>;
}
