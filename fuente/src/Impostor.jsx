/* El impostor con un solo móvil: se pasa de mano en mano. Las reglas están en impostor.js. */
import React, { useState } from 'react';
import { Eye, EyeOff, Smartphone } from 'lucide-react';
import { sfx, buzz, markSeen } from './core.js';
import { Frame, Chips, BTN_MAIN, BTN_SOFT, CARD, Seguir } from './arcade.jsx';
import { borrarPartida, usePartida } from './partida.js';
import { WhoPlays, useTeam } from './players.jsx';
import { addMatch } from './profile.js';
import { Avatar, Burst, useUI } from './ui.jsx';
import { CATEGORIAS, MIN_JUGADORES, MAX_JUGADORES, elegirPalabra, repartir, ganaImpostor, puntuar } from './impostor.js';

export default function ImpostorGame({ st, set, onExit }) {
  const { toast } = useUI();
  const T = useTeam(st, set);
  const [phase, setPhase] = useState('menu');   // menu | pasar | ver | pistas | voto | adivina | palabra | fin | total
  const [g, setG] = useState(null);             // { r: reparto, turno, acusado, gana, marcador, rondas }
  const [cat, setCat] = useState('Mixto');
  const [ayuda, setAyuda] = useState(true);     // el impostor ve la categoría
  const [burst, setBurst] = useState(0);

  // con la palabra a la vista se guarda como «pasar»: al continuar no se le enseña a quien no toca
  usePartida('g24', phase === 'total' ? false : phase === 'menu' || !g ? null : { phase: phase === 'ver' ? 'pasar' : phase, g, cat, ayuda });
  const resume = p => { setG(p.g); setCat(p.cat); setAyuda(p.ayuda); setPhase(p.phase); };

  const quien = id => st.players.find(p => p.id === id) || { id, name: 'Jugador', color: '#64748b' };
  const nombre = id => quien(id).name;

  const nueva = (ids, marcador, rondas) => {
    const p = elegirPalabra(cat, st.seen?.g24);
    set(s => ({ ...s, seen: { ...s.seen, g24: markSeen(s.seen?.g24, [p.id]) } }));
    setG({ r: repartir(ids, p), turno: 0, acusado: null, gana: null, marcador, rondas });
    setPhase('pasar');
  };
  const empezar = () => {
    const ids = T.team.filter(id => st.players.some(p => p.id === id));
    if (ids.length < MIN_JUGADORES) { toast(`Hacen falta ${MIN_JUGADORES} jugadores o más.`); return; }
    if (ids.length > MAX_JUGADORES) { toast(`Como mucho, ${MAX_JUGADORES} jugadores.`); return; }
    set(s => ({ ...s, lastMode: 'grupo', lastTeam: ids }));
    borrarPartida('g24'); nueva(ids, {}, 0);
  };
  const cerrar = (acusado, adivina) => {
    const gana = ganaImpostor(g.r, acusado, adivina);
    setG({ ...g, acusado, gana, marcador: puntuar(g.marcador, g.r, gana), rondas: g.rondas + 1 });
    setPhase('fin'); setBurst(b => b + 1); sfx('end', st.sound);
  };
  const votar = id => { buzz(20); if (id === g.r.imp) { setG({ ...g, acusado: id }); setPhase('adivina'); sfx('great', st.sound); } else cerrar(id); };
  const anular = () => { borrarPartida('g24'); setG(null); setPhase('menu'); };
  const terminar = () => {
    set(s => addMatch(s, { t: Date.now(), g: 'g24', m: 'local', p: g.r.ids.map(id => ({ n: nombre(id), s: g.marcador[id] || 0, ...(id === s.soloId ? { me: true } : {}) })) }));
    setPhase('total'); setBurst(b => b + 1);
  };

  const Fila = ({ id, extra }) => <div className="flex items-center gap-3 min-h-11"><Avatar p={quien(id)} size={32} /><span className="font-bold truncate">{nombre(id)}</span><span className="ml-auto font-display text-xl font-extrabold tabular-nums">{extra}</span></div>;
  const Marcador = () => <div className={`${CARD} space-y-1`}>{[...g.r.ids].sort((a, b) => (g.marcador[b] || 0) - (g.marcador[a] || 0)).map(id => <Fila key={id} id={id} extra={g.marcador[id] || 0} />)}</div>;
  const Anular = () => <button type="button" onClick={anular} className="mx-auto flex min-h-11 px-4 items-center text-sm font-semibold underline decoration-dotted underline-offset-4">Anular esta partida</button>;
  const grande = `${BTN_MAIN} w-full h-14 text-lg`;

  if (phase === 'menu' || !g) return <Frame gid="g24" onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">Todos veis la misma palabra secreta menos uno: el impostor. Cada uno dice una pista y después votáis quién está fingiendo.</p>
    <Seguir gid="g24" onResume={resume} />
    <div className={`${CARD} space-y-4`}>
      <WhoPlays st={st} set={set} groupOnly mode="grupo" setMode={() => { }} team={T.team} setTeam={T.setTeam}
        note={T.team.length < MIN_JUGADORES ? `Elegid de ${MIN_JUGADORES} a ${MAX_JUGADORES} jugadores (podéis añadir nombres).` : `Sois ${T.team.length}. Hay un impostor.`} />
      <Chips label="Palabras" value={cat} options={['Mixto', ...CATEGORIAS].map(c => [c, c])} onChange={setCat} />
      <Chips label="El impostor ve la categoría" value={ayuda} options={[[true, 'Sí'], [false, 'No']]} onChange={setAyuda} />
      <button type="button" onClick={empezar} className={grande}>Jugar</button>
    </div>
  </Frame>;

  const id = g.r.ids[g.turno];
  return <Frame gid="g24" onExit={onExit}>
    {phase === 'pasar' && <div className={`${CARD} text-center space-y-4`}>
      <Smartphone className="w-10 h-10 mx-auto" />
      <p className="text-sm font-bold">Jugador {g.turno + 1} de {g.r.ids.length}</p>
      <p className="text-sm font-bold uppercase tracking-[0.16em]">Pasad el móvil. Turno de</p>
      <p className="font-display text-4xl font-extrabold break-words">{nombre(id)}</p>
      <p className="text-sm">Que nadie más mire la pantalla.</p>
      <button type="button" onClick={() => setPhase('ver')} className={grande}><Eye className="w-5 h-5" />Ver mi palabra</button>
    </div>}

    {phase === 'ver' && <div className={`${CARD} text-center space-y-4`}>
      {id === g.r.imp ? <>
        <p className="font-display text-4xl font-extrabold text-rose-700 dark:text-rose-300">Eres el impostor</p>
        <p>No sabes la palabra. {ayuda && <>La categoría es <b>{g.r.cat}</b>. </>}Escucha las pistas y disimula.</p>
      </> : <>
        <p className="text-sm font-bold uppercase tracking-[0.16em]">La palabra es</p>
        <p className="font-display text-4xl font-extrabold break-words">{g.r.w}</p>
        <p className="text-sm">Categoría: {g.r.cat}. Recuérdala y no la digas.</p>
      </>}
      <button type="button" onClick={() => { if (g.turno + 1 < g.r.ids.length) { setG({ ...g, turno: g.turno + 1 }); setPhase('pasar'); } else setPhase('pistas'); }} className={grande}><EyeOff className="w-5 h-5" />Ocultar</button>
    </div>}

    {phase === 'pistas' && <div className={`${CARD} space-y-3`}>
      <p className="font-display text-2xl font-extrabold">Ronda de pistas</p>
      <p>Empieza <b>{nombre(g.r.orden[0])}</b>. Cada uno dice una sola palabra relacionada, por turnos. Podéis dar más de una vuelta.</p>
      <ol className="space-y-1">{g.r.orden.map((x, i) => <li key={x}><Fila id={x} extra={i + 1} /></li>)}</ol>
      <button type="button" onClick={() => setPhase('voto')} className={grande}>Ir a votar</button>
    </div>}

    {phase === 'voto' && <div className={`${CARD} space-y-3`}>
      <p className="font-display text-2xl font-extrabold">¿Quién es el impostor?</p>
      <p>Contad hasta tres, señalad todos a la vez y tocad al más señalado.</p>
      <div className="grid grid-cols-2 gap-2">{g.r.ids.map(x => <button key={x} type="button" onClick={() => votar(x)} className={`${BTN_SOFT} justify-start min-h-14`}><Avatar p={quien(x)} size={30} /><span className="truncate">{nombre(x)}</span></button>)}</div>
      <button type="button" onClick={() => setPhase('pistas')} className={`${BTN_SOFT} w-full`}>Hay empate: otra vuelta de pistas</button>
    </div>}

    {phase === 'adivina' && <div className={`${CARD} text-center space-y-4`}>
      <p className="font-display text-3xl font-extrabold break-words">¡Pillado! {nombre(g.r.imp)} era el impostor</p>
      <p>Última oportunidad: que diga en voz alta cuál cree que es la palabra.</p>
      <button type="button" onClick={() => setPhase('palabra')} className={grande}>Ya la ha dicho: enseñar la palabra</button>
    </div>}

    {phase === 'palabra' && <div className={`${CARD} text-center space-y-4`}>
      <p className="text-sm font-bold uppercase tracking-[0.16em]">La palabra era</p>
      <p className="font-display text-4xl font-extrabold break-words">{g.r.w}</p>
      <p>¿La ha acertado?</p>
      <div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => cerrar(g.acusado, true)} className={BTN_MAIN}>Sí, acertó</button><button type="button" onClick={() => cerrar(g.acusado, false)} className={BTN_MAIN}>No, falló</button></div>
    </div>}

    {phase === 'fin' && <>
      <div className={`${CARD} text-center space-y-2 relative overflow-clip`} role="status">
        <Burst k={burst} big />
        <p className="font-display text-3xl font-extrabold">{g.gana ? 'Gana el impostor' : 'Gana el grupo'}</p>
        <p>El impostor era <b>{nombre(g.r.imp)}</b> y la palabra, <b>{g.r.w}</b>.{g.acusado !== g.r.imp && <> Señalasteis a {nombre(g.acusado)}.</>}</p>
      </div>
      <Marcador />
      <button type="button" onClick={() => nueva(g.r.ids, g.marcador, g.rondas)} className={grande}>Otra ronda</button>
      <button type="button" onClick={terminar} className={`${BTN_SOFT} w-full`}>Terminar partida</button>
    </>}

    {phase === 'total' && <>
      <div className={`${CARD} text-center relative overflow-clip`} role="status"><Burst k={burst} big />
        <p className="font-display text-3xl font-extrabold">Marcador final</p><p className="text-sm">{g.rondas} {g.rondas === 1 ? 'ronda' : 'rondas'}</p></div>
      <Marcador />
      <button type="button" onClick={() => { setG(null); setPhase('menu'); }} className={grande}>Jugar otra vez</button>
    </>}

    {phase !== 'fin' && phase !== 'total' && <Anular />}
  </Frame>;
}
