import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Users, User, Plus, Check, X, Pencil } from 'lucide-react';
import { uid, PLAYER_COLORS } from './core.js';
import { Avatar, Modal, useUI } from './ui.jsx';
import { isDino, DEFAULT_DINO } from './DinoIcon.jsx';
import { Vestuario } from './Vestuario.jsx';

/* =================== JUGADORES =================== */
export function AddPlayer({ set, onAdded, compact }) {
  const [name, setName] = useState(''); const { toast } = useUI();
  const add = () => {
    const n = name.trim(); if (!n) { toast('Escribe un nombre.'); return; }
    const id = uid();
    set(s => { const used = new Set(s.players.map(p => p.color)); const color = PLAYER_COLORS.find(c => !used.has(c)) || PLAYER_COLORS[s.players.length % PLAYER_COLORS.length];
      return { ...s, players: [...s.players, { id, name: n.slice(0, 24), color }] }; });
    onAdded?.(id); setName('');
  };
  return <div className="flex gap-2">
    <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} placeholder="Nombre del jugador" maxLength={24} enterKeyHint="done" autoComplete="off"
      className={`flex-1 min-w-0 ${compact ? 'h-11' : 'h-12'} px-4 rounded-2xl bg-white dark:bg-white/5 border border-stone-300 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-base`} />
    <button type="button" onClick={add} className={`${compact ? 'h-11' : 'h-12'} px-4 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold flex items-center gap-1.5 active:scale-95 transition shrink-0`}><Plus className="w-4 h-4" />Añadir</button>
  </div>;
}

/* Cada jugador puede ponerse un dino (y vestirlo) en vez de sus iniciales */
function Dinos({ st, set, players }) {
  const soloId = st.soloId;
  const [who, setWho] = useState(null);
  const p = players.find(x => x.id === who);
  // el dino del jugador de «solo» es el del perfil
  const pick = emo => set(s => ({ ...s, players: s.players.map(x => x.id === who ? { ...x, emo } : x), ...(who === s.soloId && emo && s.me ? { me: { ...s.me, emo } } : {}) }));
  return <>
    <div className="flex flex-wrap gap-2">{players.map(x => <button type="button" key={x.id} onClick={() => setWho(x.id)} aria-label={`Vestir el dino de ${x.name}`} className="flex items-center gap-2 pl-1 pr-3 min-h-11 rounded-full border-2 border-dashed border-stone-300 dark:border-white/20 active:scale-95 transition">
      <Avatar p={x} size={34} /><span className="text-xs font-bold text-stone-700 dark:text-slate-300 max-w-[10rem] truncate">{x.id === soloId ? 'Vestir mi dino' : `Dino de ${x.name}`}</span></button>)}</div>
    {/* al body: dentro del menú (animado) la ventana fija saldría fuera de la pantalla */}
    {createPortal(<Modal open={!!p} onClose={() => setWho(null)} title={p ? (p.id === soloId ? 'Tu dino' : `El dino de ${p.name}`) : ''}>
      {p && <div className="space-y-3">
        <div className="flex justify-center"><Avatar p={{ ...p, emo: isDino(p.emo) ? p.emo : undefined }} size={96} /></div>
        <Vestuario st={st} value={isDino(p.emo) ? p.emo : DEFAULT_DINO} onChange={pick} />
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { pick(undefined); setWho(null); }} className="min-h-11 rounded-2xl bg-stone-100 dark:bg-white/5 font-semibold text-sm">Usar iniciales</button>
          <button type="button" onClick={() => setWho(null)} className="min-h-11 rounded-2xl bg-emerald-700 text-white font-bold">Listo</button></div>
      </div>}
    </Modal>, document.body)}
  </>;
}

/* Elegir quién juega: aparece al empezar cada partida */
export function WhoPlays({ st, set, mode, setMode, team, setTeam, single, groupOnly, note }) {
  const others = st.players;
  const [editing, setEditing] = useState(false);
  const remove = (id) => { if (id === st.soloId) return; set(s => ({ ...s, players: s.players.filter(p => p.id !== id), lastTeam: (s.lastTeam || []).filter(i => i !== id) })); setTeam(t => t.filter(i => i !== id)); };
  const toggle = (id) => setTeam(t => single ? [id] : t.includes(id) ? t.filter(x => x !== id) : [...t, id]);
  return <div className="space-y-3">
    <div className="text-xs font-bold uppercase tracking-[0.16em] opacity-60">¿Quién juega?</div>
    {!groupOnly && <div className="grid grid-cols-2 gap-2">
      {[['solo', User, 'Solo', 'Juegas tú'], ['grupo', Users, single ? 'Elegir jugador' : 'Con amigos', single ? 'Otro perfil' : 'Por turnos, mismo dispositivo']].map(([m, I, t, d]) =>
        <button type="button" key={m} onClick={() => setMode(m)} className={`flex items-center gap-3 p-3.5 rounded-2xl border-2 text-left transition ${mode === m ? 'border-current bg-current/[0.06]' : 'border-stone-200 dark:border-white/10 hover:border-stone-300 dark:hover:border-white/20'} max-[380px]:flex-col max-[380px]:items-start max-[380px]:gap-2`}>
          <span className={`h-10 w-10 grid place-items-center rounded-xl shrink-0 ${mode === m ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-stone-100 dark:bg-white/10'}`}><I className="w-5 h-5" /></span>
          <span className="min-w-0"><span className="block font-bold text-stone-900 dark:text-white">{t}</span><span className="block text-xs text-stone-600 dark:text-slate-400 leading-snug">{d}</span></span>
        </button>)}
    </div>}
    {!groupOnly && mode === 'solo' && <Dinos st={st} set={set} players={others.filter(p => p.id === st.soloId)} />}
    {mode === 'grupo' && <div className="space-y-3 p-3.5 rounded-2xl bg-stone-100/80 dark:bg-white/5 animate-rise">
      <div className="flex flex-wrap gap-2">
        {others.map(p => { const on = team.includes(p.id); const pos = team.indexOf(p.id);
          if (editing) return <span key={p.id} className={`flex items-center gap-2 pl-1 pr-1 h-11 rounded-full border-2 border-dashed border-stone-300 dark:border-white/20 ${p.id === st.soloId ? 'opacity-50' : ''}`}>
            <Avatar p={p} size={30} /><span className="text-sm font-semibold max-w-[8rem] truncate">{p.name}</span>
            {p.id !== st.soloId ? <button type="button" onClick={() => remove(p.id)} className="h-7 w-7 grid place-items-center rounded-full bg-rose-500 text-white" aria-label={`Quitar a ${p.name}`}><X className="w-4 h-4" /></button> : <span className="w-2" />}</span>;
          return <button type="button" key={p.id} onClick={() => toggle(p.id)} className={`flex items-center gap-2 pl-1 pr-3 h-11 rounded-full border-2 transition active:scale-95 ${on ? 'border-transparent bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md' : 'border-stone-300 dark:border-white/15 bg-white dark:bg-transparent text-stone-700 dark:text-slate-300'}`}>
            <Avatar p={p} size={30} /><span className="text-sm font-semibold max-w-[8rem] truncate">{p.name}</span>{on && !single && <span className="text-[10px] font-black opacity-60">{pos + 1}º</span>}{on && single && <Check className="w-4 h-4" />}</button>; })}
        {others.length > 1 && <button type="button" onClick={() => setEditing(e => !e)} className="h-11 px-3 rounded-full text-xs font-bold text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white flex items-center gap-1"><Pencil className="w-3.5 h-3.5" />{editing ? 'Listo' : 'Quitar nombres'}</button>}
      </div>
      <AddPlayer set={set} compact onAdded={(id) => setTeam(t => single ? [id] : [...t, id])} />
      <Dinos st={st} set={set} players={team.map(id => others.find(p => p.id === id)).filter(Boolean)} />
      <p className="text-xs text-stone-600 dark:text-slate-400">{note ? note : single ? 'Elige un perfil: el sudoku y su tiempo se guardan a su nombre.' : team.length < 2 ? 'Elige al menos dos jugadores. El orden de los turnos es el orden en que los marques.' : `Jugaréis ${team.length} por turnos: ${team.map(id => st.players.find(p => p.id === id)?.name).filter(Boolean).join(' → ')}.`}</p>
    </div>}
  </div>;
}
export function useTeam(st, set, single) {
  const [mode, setMode] = useState(st.lastMode || 'solo');
  const [team, setTeam] = useState(() => { const last = (st.lastTeam || []).filter(id => st.players.some(p => p.id === id)); return last.length ? last.slice(0, single ? 1 : 99) : st.soloId && !single ? [st.soloId] : []; });
  const ids = mode === 'solo' ? [st.soloId] : team;
  const ok = mode === 'solo' || (single ? team.length === 1 : team.length >= 2);
  const remember = () => set(s => ({ ...s, lastMode: mode, lastTeam: mode === 'grupo' ? team : s.lastTeam }));
  return { mode, setMode, team, setTeam, ids, ok, remember };
}

