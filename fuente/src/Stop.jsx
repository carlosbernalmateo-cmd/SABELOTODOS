import React, { useEffect, useRef, useState } from 'react';
import { Timer, Hand, Minus, Plus } from 'lucide-react';
import { sfx, buzz } from './core.js';
import { Avatar } from './ui.jsx';
import { Frame, Chips, EndCard, Seguir, BTN_MAIN, BTN_SOFT, CARD, fmtTime, useRecord } from './arcade.jsx';
import { WhoPlays, useTeam } from './players.jsx';
import { usePartida } from './partida.js';
import { addMatch, addSolo } from './profile.js';
import { CATS, CATS_BASE, EXTRA_RAPIDO, sortearLetra, empieza, puntuar, mejorRapido } from './stop.js';

const nombreCat = id => CATS.find(c => c[0] === id)?.[1] || id;
const MODOS = [['movil', 'Escribir en el móvil'], ['papel', 'Escribir en papel']];
const TIEMPOS = [[60, '60 s'], [90, '90 s'], [120, '2 min'], [0, 'Sin límite']];
const RONDAS = [[1, '1'], [3, '3'], [5, '5']];

/* Stop: sale una letra y hay que rellenar las categorías antes que nadie.
   En el móvil, por turnos con la misma letra; en papel, todos a la vez y el móvil hace de árbitro. */
export default function StopGame({ st, set, onExit }) {
  const [rec, upd] = useRecord(st, set, 'g27');
  const T = useTeam(st, set);
  const modo = rec.modo || 'movil', tiempo = rec.tiempo ?? 90, rondas = rec.rondas || 3;
  const cats = rec.cats?.length ? rec.cats : CATS_BASE;
  const cambia = o => upd(() => o);
  const [g, setG] = useState(null);           // la partida en curso
  const [burst, setBurst] = useState(0);
  const [queda, setQueda] = useState(0);
  const fin = useRef(0);                      // hora a la que se acaba el turno
  const jugadores = g ? g.ids.map(id => st.players.find(p => p.id === id) || { id, name: 'Jugador', color: '#64748b' }) : [];

  usePartida('g27', !g ? null : g.fase === 'fin' ? false : g);

  const nuevaRonda = base => {
    const { letra, usadas } = sortearLetra(rec.usadas || []);
    upd(() => ({ usadas }));
    return { ...base, letra, fase: base.modo === 'papel' ? 'listos' : 'turno', turno: 0, resp: base.ids.map(() => ({})), tiempos: base.ids.map(() => null), marcas: {}, suma: base.ids.map(() => 0), queda: base.tiempo };
  };
  const empezar = () => { if (!T.ok) return; T.remember(); sfx('tick', st.sound); setG(nuevaRonda({ modo, tiempo, rondas, cats, ids: T.ids, ronda: 1, total: T.ids.map(() => 0) })); window.scrollTo(0, 0); };

  // reloj del turno: corre contra la hora, así no se para al cambiar de pestaña
  const escribiendo = g?.fase === 'escribir';
  useEffect(() => {
    if (!escribiendo) return;
    const ini = g.queda;
    fin.current = Date.now() + ini * 1000;
    const desde = Date.now();
    const paso = () => {
      const q = g.tiempo ? Math.max(0, Math.ceil((fin.current - Date.now()) / 1000)) : Math.floor((Date.now() - desde) / 1000) + ini;
      setQueda(q);
      if (g.tiempo && q <= 0) cerrar(false);
      else setG(x => x && x.queda !== q ? { ...x, queda: q } : x);
    };
    paso();
    const t = setInterval(paso, 250);
    return () => clearInterval(t);
  }, [escribiendo, g?.turno, g?.ronda]);

  const jugarTurno = () => { sfx('tick', st.sound); setQueda(g.tiempo); setG({ ...g, fase: 'escribir', queda: g.tiempo }); window.scrollTo(0, 0); };
  // fin de turno; `stop` = ha rellenado todo y ha pulsado STOP
  function cerrar(stop) {
    if (stop) { sfx('ok', st.sound); buzz(30); } else sfx('end', st.sound);
    setG(x => {
      if (!x || x.fase !== 'escribir') return x;
      const usado = x.tiempo ? x.tiempo - Math.max(0, (fin.current - Date.now()) / 1000) : x.queda;
      const tiempos = x.tiempos.map((t, i) => i === x.turno ? (stop ? usado : null) : t);
      const ultimo = x.modo === 'papel' || x.turno === x.ids.length - 1;
      return ultimo ? { ...x, tiempos, fase: 'revisar' } : { ...x, tiempos, turno: x.turno + 1, fase: 'turno', queda: x.tiempo };
    });
    window.scrollTo(0, 0);
  }

  const puntos = g && g.modo === 'movil' ? puntuar(g.resp, g.cats, g.letra, g.marcas) : [];
  const rapido = g?.fase === 'revisar' && g.modo === 'movil' ? mejorRapido(g.tiempos, puntos, g.cats) : -1;
  const ronda = g?.modo === 'movil' ? puntos.map((p, i) => g.cats.reduce((a, c) => a + p[c], 0) + (i === rapido ? EXTRA_RAPIDO : 0)) : g?.suma || [];
  const marcar = (i, c) => {
    const auto = puntuar(g.resp, g.cats, g.letra, {})[i][c];
    const orden = [auto, ...[10, 5, 0].filter(v => v !== auto)];
    const sig = orden[(orden.indexOf(puntos[i][c]) + 1) % orden.length];
    const marcas = { ...g.marcas };
    if (sig === auto) delete marcas[`${i}:${c}`]; else marcas[`${i}:${c}`] = sig;
    setG({ ...g, marcas }); sfx('tick', st.sound);
  };

  const seguir = () => {
    const total = g.total.map((t, i) => t + ronda[i]);
    window.scrollTo(0, 0);
    if (g.ronda < g.rondas) return setG(nuevaRonda({ ...g, total, ronda: g.ronda + 1 }));
    setG({ ...g, total, fase: 'fin' });
    set(s => g.ids.length > 1
      ? addMatch(s, { t: Date.now(), g: 'g27', m: 'local', p: jugadores.map((p, i) => ({ n: p.name, s: total[i], ...(p.id === s.soloId ? { me: true } : {}) })) })
      : addSolo(s, 'g27', `${total[0]} puntos en ${g.rondas} ${g.rondas === 1 ? 'ronda' : 'rondas'}`));
    setBurst(b => b + 1); sfx('end', st.sound);
  };

  const salirAlMenu = () => setG(null);
  const marco = (hijos, extra) => <Frame gid="g27" onExit={onExit} right={g && g.fase !== 'fin' ? <button type="button" onClick={salirAlMenu} className="h-11 px-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 font-semibold text-sm">Menú</button> : extra}>{hijos}</Frame>;
  const Letra = <div className="text-center"><div className="text-xs font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-slate-400">Ronda {g?.ronda} de {g?.rondas} · letra</div>
    <div className="font-display font-extrabold leading-none text-8xl text-rose-600 dark:text-rose-400" data-letra={g?.letra}>{g?.letra}</div></div>;

  if (!g) return marco(<>
    <p className="text-stone-600 dark:text-slate-400">Sale una letra y hay que rellenar cada categoría con una palabra que empiece por ella. Respuesta única 10 puntos, repetida 5.</p>
    <Seguir gid="g27" onResume={p => { setQueda(p.queda); setG(p); }} />
    <div className={`${CARD} space-y-4`}>
      <WhoPlays st={st} set={set} mode={T.mode} setMode={T.setMode} team={T.team} setTeam={T.setTeam} />
      <Chips label="Cómo" value={modo} options={MODOS} onChange={v => cambia({ modo: v })} />
      <Chips label="Tiempo" value={tiempo} options={TIEMPOS} onChange={v => cambia({ tiempo: v })} />
      <Chips label="Rondas" value={rondas} options={RONDAS} onChange={v => cambia({ rondas: v })} />
      <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Categorías">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-slate-400 mr-1">Categorías</span>
        {CATS.map(([id, t]) => { const on = cats.includes(id); return <button key={id} type="button" aria-pressed={on}
          onClick={() => { const n = on ? cats.filter(c => c !== id) : CATS.map(c => c[0]).filter(c => c === id || cats.includes(c)); if (n.length >= 3) cambia({ cats: n }); }}
          className={`min-h-11 px-3.5 rounded-xl text-sm font-bold border transition ${on ? 'bg-stone-900 text-white border-stone-900 dark:bg-white dark:text-stone-900 dark:border-white' : 'border-stone-300 dark:border-white/15'}`}>{t}</button>; })}
      </div>
      <button type="button" onClick={empezar} disabled={!T.ok} className={`${BTN_MAIN} h-14 w-full text-lg`}>¡A jugar!</button>
      {!T.ok && <p className="text-sm font-semibold text-rose-600" role="status">Elige al menos dos jugadores.</p>}
    </div>
  </>);

  const yo = jugadores[g.turno];

  if (g.fase === 'turno') return marco(<div className={`${CARD} text-center space-y-4`}>
    <div className="flex justify-center"><Avatar p={yo} size={72} /></div>
    <p className="font-display text-2xl font-extrabold">{jugadores.length > 1 ? `Turno de ${yo.name}` : '¿Listo?'}</p>
    <p className="text-stone-600 dark:text-slate-400">Ronda {g.ronda} de {g.rondas}. {jugadores.length > 1 ? 'Los demás, que no miren.' : ''} La letra sale al pulsar.</p>
    <button type="button" onClick={jugarTurno} className={`${BTN_MAIN} h-14 w-full text-lg`}>Ver la letra</button>
  </div>);

  if (g.fase === 'escribir' && g.modo === 'papel') return marco(<div className={`${CARD} text-center space-y-4`}>
    {Letra}
    <div className={`font-display text-4xl font-extrabold tabular-nums ${g.tiempo && queda <= 10 ? 'text-rose-600' : ''}`} role="timer">{fmtTime(queda)}</div>
    <p className="font-semibold">{g.cats.map(nombreCat).join(' · ')}</p>
    <button type="button" onClick={() => cerrar(true)} className={`${BTN_MAIN} h-32 w-full text-5xl !bg-rose-600 !text-white`}><Hand className="w-10 h-10" />¡STOP!</button>
  </div>);

  if (g.fase === 'escribir') {
    const r = g.resp[g.turno];
    const llenas = g.cats.filter(c => empieza(r[c], g.letra)).length;
    const escribe = (c, v) => setG(x => ({ ...x, resp: x.resp.map((o, i) => i === x.turno ? { ...o, [c]: v } : o) }));
    return marco(<>
      <div className="sticky top-[52px] z-10 flex items-center gap-3 rounded-2xl bg-white/95 dark:bg-[#141724]/95 border border-stone-200 dark:border-white/10 px-4 py-2">
        <span className="font-display font-extrabold text-4xl text-rose-600 dark:text-rose-400" data-letra={g.letra} aria-label={`Letra ${g.letra}`}>{g.letra}</span>
        <span className="font-bold truncate">{yo.name}</span>
        <span className={`ml-auto flex items-center gap-1 font-display text-2xl font-extrabold tabular-nums ${g.tiempo && queda <= 10 ? 'text-rose-600' : ''}`} role="timer"><Timer className="w-5 h-5" />{fmtTime(queda)}</span>
      </div>
      <form className={`${CARD} space-y-3`} onSubmit={e => e.preventDefault()}>
        {g.cats.map((c, k) => { const v = r[c] || ''; const mal = v.trim().length > 1 && !empieza(v, g.letra); return <label key={c} className="block">
          <span className="text-sm font-bold">{nombreCat(c)}</span>
          <input value={v} onChange={e => escribe(c, e.target.value)} maxLength={30} autoComplete="off" autoCapitalize="words" autoCorrect="off" spellCheck={false} autoFocus={k === 0}
            enterKeyHint={k === g.cats.length - 1 ? 'done' : 'next'} placeholder={`${g.letra}…`}
            onKeyDown={e => { if (e.key !== 'Enter') return; e.preventDefault(); const todos = e.currentTarget.form.querySelectorAll('input'); if (todos[k + 1]) todos[k + 1].focus(); else e.currentTarget.blur(); }}
            className="mt-1 w-full h-12 px-4 rounded-2xl text-base bg-white dark:bg-white/5 border border-stone-300 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-rose-500/60" />
          {mal && <span className="text-xs font-semibold text-rose-600">Tiene que empezar por {g.letra}</span>}
        </label>; })}
        <button type="button" onClick={() => cerrar(true)} disabled={llenas < g.cats.length} className={`${BTN_MAIN} h-16 w-full text-2xl !bg-rose-600 !text-white`}><Hand className="w-6 h-6" />¡STOP!</button>
        {llenas < g.cats.length && <button type="button" onClick={() => cerrar(false)} className={`${BTN_SOFT} w-full`}>Terminar sin completar ({llenas} de {g.cats.length})</button>}
      </form>
    </>);
  }

  if (g.fase === 'listos') return marco(<div className={`${CARD} text-center space-y-4`}>
    <p className="font-display text-2xl font-extrabold">Ronda {g.ronda} de {g.rondas}</p>
    <p className="text-stone-600 dark:text-slate-400">Coged papel y boli. Apuntad: <b>{g.cats.map(nombreCat).join(', ')}</b>. Quien termine primero pulsa STOP.</p>
    <button type="button" onClick={jugarTurno} className={`${BTN_MAIN} h-14 w-full text-lg`}>Sacar la letra</button>
  </div>);

  if (g.fase === 'revisar' && g.modo === 'papel') return marco(<>
    {Letra}
    <div className={`${CARD} space-y-3`}>
      <p className="text-sm text-stone-600 dark:text-slate-400">Leed las respuestas y apuntad los puntos de cada uno: 10 por respuesta única, 5 por repetida.</p>
      {jugadores.map((p, i) => <div key={p.id} className="flex items-center gap-2">
        <Avatar p={p} size={34} /><span className="font-bold truncate">{p.name}</span>
        {[[-5, Minus, 'Quitar'], [5, Plus, 'Sumar']].map(([d, I, t], k) => <React.Fragment key={d}>
          {k === 1 && <span className="w-12 text-center font-display text-2xl font-extrabold tabular-nums">{g.suma[i]}</span>}
          <button type="button" aria-label={`${t} 5 puntos a ${p.name}`} onClick={() => setG({ ...g, suma: g.suma.map((s, j) => j === i ? Math.max(0, s + d) : s) })} className={`${BTN_SOFT} !px-0 w-11 ${k === 0 ? 'ml-auto' : ''}`}><I className="w-5 h-5" /></button>
        </React.Fragment>)}
      </div>)}
      <button type="button" onClick={seguir} className={`${BTN_MAIN} h-14 w-full text-lg`}>{g.ronda < g.rondas ? 'Siguiente ronda' : 'Ver resultado'}</button>
    </div>
  </>);

  if (g.fase === 'revisar') return marco(<>
    {Letra}
    <p className="text-sm text-center text-stone-600 dark:text-slate-400">¿Alguna no vale? Tocad los puntos para cambiarlos.</p>
    {g.cats.map(c => <div key={c} className={`${CARD} !p-3 space-y-2`}>
      <h2 className="font-bold">{nombreCat(c)}</h2>
      {jugadores.map((p, i) => { const v = (g.resp[i][c] || '').trim(), pts = puntos[i][c]; return <div key={p.id} className="flex items-center gap-2">
        <Avatar p={p} size={28} />
        <span className={`min-w-0 flex-1 break-words ${!v ? 'text-stone-500' : pts ? '' : 'line-through text-stone-500'}`}>{v || 'Sin respuesta'}</span>
        <button type="button" onClick={() => marcar(i, c)} disabled={!v} aria-label={`${pts} puntos, ${nombreCat(c)} de ${p.name}. Cambiar`}
          className={`min-h-11 min-w-[56px] rounded-xl font-extrabold tabular-nums ${pts === 10 ? 'bg-emerald-600 text-white' : pts === 5 ? 'bg-amber-400 text-amber-950' : 'bg-stone-200 dark:bg-white/10'}`}>{pts}</button>
      </div>; })}
    </div>)}
    <div className={`${CARD} space-y-2`}>
      {jugadores.map((p, i) => <div key={p.id} className="flex items-center gap-2"><Avatar p={p} size={28} /><span className="font-bold truncate">{p.name}</span>
        {i === rapido && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300">+{EXTRA_RAPIDO} por rapidez</span>}
        <span className="ml-auto font-display text-xl font-extrabold tabular-nums">+{ronda[i]}</span></div>)}
      <button type="button" onClick={seguir} className={`${BTN_MAIN} h-14 w-full text-lg`}>{g.ronda < g.rondas ? 'Siguiente ronda' : 'Ver resultado'}</button>
    </div>
  </>);

  const orden = jugadores.map((p, i) => ({ p, s: g.total[i] })).sort((a, b) => b.s - a.s);
  const solo = orden.length === 1, empate = !solo && orden[0].s === orden[1].s;
  return marco(<EndCard title={solo ? '¡Partida terminada!' : empate ? '¡Empate!' : `¡Gana ${orden[0].p.name}!`} big={String(orden[0].s)}
    lines={solo ? ['puntos'] : orden.map((o, i) => `${i + 1}º ${o.p.name} · ${o.s} puntos`)} onAgain={empezar} onExit={salirAlMenu} burst={burst} />);
}
