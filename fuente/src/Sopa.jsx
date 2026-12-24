import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DinoTemas } from './DinoTemas.jsx';
import { Timer, Trophy, Lightbulb } from 'lucide-react';
import { sfx, buzz, dinoReacciona } from './core.js';
import { useFx, useShake } from './juice.jsx';
import { COUNTRIES } from './world.js';
import { Frame, Stat, Chips, EndCard, BTN_MAIN, BTN_SOFT, CARD, Seguir, flechas, useRecord, useClock, fmtTime, shuffle, rnd } from './arcade.jsx';
import { useSolo, usePartida } from './partida.js';

const norm = w => w.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const ok = w => /^[A-Z]{4,11}$/.test(w);
const LISTS = {
  paises: () => COUNTRIES.map(c => norm(c.es)).filter(ok),
  capitales: () => COUNTRIES.map(c => norm(c.cap || '')).filter(ok),
  animales: () => 'LEON TIGRE JIRAFA ELEFANTE CEBRA HIPOPOTAMO RINOCERONTE COCODRILO TORTUGA SERPIENTE AGUILA HALCON BUHO LECHUZA DELFIN BALLENA TIBURON PULPO MEDUSA CANGREJO LANGOSTA GORILA CHIMPANCE PANTERA LEOPARDO GUEPARDO LOBO ZORRO PANDA CANGURO KOALA PINGUINO FOCA MORSA CAMELLO LLAMA ALPACA BISONTE JABALI CIERVO ARDILLA CASTOR NUTRIA MURCIELAGO CABALLO GALLINA PATO CISNE FLAMENCO LORO COLIBRI'.split(' '),
  espacio: () => 'PLANETA MERCURIO VENUS TIERRA MARTE JUPITER SATURNO URANO NEPTUNO PLUTON LUNA ESTRELLA GALAXIA COMETA ASTEROIDE METEORITO COHETE SATELITE ASTRONAUTA TELESCOPIO ORBITA ECLIPSE NEBULOSA SUPERNOVA UNIVERSO CONSTELACION GRAVEDAD ATMOSFERA EQUINOCCIO SOLSTICIO'.split(' '),
  deportes: () => 'FUTBOL BALONCESTO TENIS NATACION CICLISMO ATLETISMO BALONMANO VOLEIBOL RUGBY GOLF BOXEO ESGRIMA JUDO KARATE SURF ESQUI HOCKEY BEISBOL CRICKET PADEL REMO VELA GIMNASIA HALTEROFILIA TRIATLON MARATON JABALINA PIRAGUISMO ESCALADA'.split(' '),
};
const THEMES = [['paises', 'Países'], ['capitales', 'Capitales'], ['animales', 'Animales'], ['espacio', 'Espacio'], ['deportes', 'Deportes']];
const LEVELS = { 1: { n: 'Fácil', s: 9, w: 7, d: [[0, 1], [1, 0]] }, 2: { n: 'Medio', s: 11, w: 9, d: [[0, 1], [1, 0], [1, 1], [-1, 1]] }, 3: { n: 'Difícil', s: 12, w: 12, d: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]] } };
const FILL = 'AAAAAAEEEEEEOOOOOIIIISSSSNNNRRRLLTTCCDDUUMMPPBBGGVVYQHFZJX';
import { markSeen } from './core.js';
import { freshOrder } from './antirep.js';

const COLORS = ['bg-rose-300 dark:bg-rose-500/60', 'bg-sky-300 dark:bg-sky-500/60', 'bg-emerald-300 dark:bg-emerald-500/60', 'bg-amber-300 dark:bg-amber-500/60', 'bg-violet-300 dark:bg-violet-500/60', 'bg-pink-300 dark:bg-pink-500/60', 'bg-teal-300 dark:bg-teal-500/60', 'bg-orange-300 dark:bg-orange-500/60'];

function build(theme, L, seen) {
  const pool = [...new Set(LISTS[theme]())].filter(w => w.length <= L.s);
  const g = Array.from({ length: L.s }, () => Array(L.s).fill('')); const placed = [];
  for (const w of freshOrder(pool, seen)) {
    if (placed.length >= L.w) break;
    for (let t = 0; t < 120; t++) {
      const [dr, dc] = L.d[rnd(L.d.length)]; const r0 = rnd(L.s), c0 = rnd(L.s);
      const r1 = r0 + dr * (w.length - 1), c1 = c0 + dc * (w.length - 1);
      if (r1 < 0 || r1 >= L.s || c1 < 0 || c1 >= L.s) continue;
      let fit = true; for (let i = 0; i < w.length; i++) { const v = g[r0 + dr * i][c0 + dc * i]; if (v && v !== w[i]) { fit = false; break; } }
      if (!fit) continue;
      const cells = []; for (let i = 0; i < w.length; i++) { g[r0 + dr * i][c0 + dc * i] = w[i]; cells.push([r0 + dr * i, c0 + dc * i]); }
      placed.push({ w, cells }); break;
    }
  }
  for (let r = 0; r < L.s; r++) for (let c = 0; c < L.s; c++) if (!g[r][c]) g[r][c] = FILL[rnd(FILL.length)];
  return { g, words: placed };
}

export default function SopaGame({ st, set, onExit }) {
  const [theme, setTheme] = useState('paises'); const [lv, setLv] = useState(1); const L = LEVELS[lv];
  const [rec, upd] = useRecord(st, set, `g19-${lv}`);
  const [pz, setPz] = useState(null); const [found, setFound] = useState([]);
  const [sel, setSel] = useState([]); const [anchor, setAnchor] = useState(null); const [hintW, setHintW] = useState(null);
  const [win, setWin] = useState(false); const [fin, setFin] = useState(0); const [isRec, setIsRec] = useState(false); const [burst, setBurst] = useState(0); const [hints, setHints] = useState(0);
  const [secs, resetClock, exact] = useClock(!!pz && !win);
  const drag = useRef(null);
  const [fx, say, clearFx] = useFx(); const [shake, doShake] = useShake();
  const combo = useRef({ n: 0, t: 0 });

  usePartida('g19', win ? false : pz ? { pz, found, theme, lv, hints, secs } : null);
  useSolo(set, 'g19', win, () => `Completada en ${fmtTime(fin)}`);
  const resume = p => { setTheme(p.theme); setLv(p.lv); setPz(p.pz); setFound(p.found); setSel([]); setAnchor(null); setHintW(null); setWin(false); setIsRec(false); setHints(p.hints); resetClock(p.secs); };
  const start = () => { const p = build(theme, L, st.seen?.g19); set(x => ({ ...x, seen: { ...x.seen, g19: markSeen(x.seen?.g19, p.words.map(y => y.w)) } })); setPz(p); setFound([]); setSel([]); setAnchor(null); setWin(false); setHints(0); setIsRec(false); combo.current = { n: 0, t: 0 }; setBurst(0); clearFx(); resetClock(); };
  const line = (a, b) => {
    const dr = b[0] - a[0], dc = b[1] - a[1]; if (!dr && !dc) return [a];
    const ang = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)); const sr = Math.round(Math.sin(ang * Math.PI / 4)), sc = Math.round(Math.cos(ang * Math.PI / 4));
    const len = Math.max(Math.abs(dr), Math.abs(dc)); const out = [];
    for (let i = 0; i <= len; i++) { const r = a[0] + sr * i, c = a[1] + sc * i; if (r < 0 || c < 0 || r >= L.s || c >= L.s) break; out.push([r, c]); }
    return out;
  };
  const cellAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-rc]'); return el ? el.dataset.rc.split(',').map(Number) : null; };
  const evalSel = cells => {
    if (cells.length < 2 || !pz) return false;
    const word = cells.map(([r, c]) => pz.g[r][c]).join(''); const rev = [...word].reverse().join('');
    const hit = pz.words.find(x => !found.some(f => f.w === x.w) && (x.w === word || x.w === rev));
    if (!hit) return false;
    const nf = [...found, { w: hit.w, cells: hit.cells, col: found.length % COLORS.length }]; setFound(nf); setHintW(null);
    // palabras seguidas en menos de 15 s: racha
    const now = performance.now(); const c = combo.current; c.n = now - c.t < 15000 ? c.n + 1 : 1; c.t = now;
    sfx('combo', st.sound, c.n + 1); dinoReacciona(true); buzz(nf.length === pz.words.length ? [30, 40, 30, 40, 100] : 20);
    say(nf.length === pz.words.length ? '¡Todas!' : c.n >= 2 ? `¡Racha x${c.n}!` : `¡${hit.w}!`, { banner: true });
    if (nf.length === pz.words.length) { const t = Math.round(exact()); setFin(t); const better = !rec.best || t < rec.best; if (better) upd(() => ({ best: t })); setIsRec(better); setWin(true); setBurst(b => b + 1); sfx('end', st.sound); }
    return true;
  };
  const down = e => { if (win) return; const rc = cellAt(e); if (!rc) return; e.preventDefault(); drag.current = { a: rc, moved: false }; setSel([rc]); };
  const move = e => { const d = drag.current; if (!d) return; const rc = cellAt(e); if (!rc) return; const l = line(d.a, rc); if (l.length > 1) d.moved = true; setSel(l); };
  const up = e => {
    const d = drag.current; drag.current = null; if (!d) return;
    if (d.moved) { const cells = sel; if (!evalSel(cells) && cells.length > 1) { sfx('bad', st.sound); buzz(40); doShake(); } setSel([]); setAnchor(null); return; }
    // toque simple: dos toques seguidos forman la línea
    if (anchor) { const l = line(anchor, d.a); if (!(l.length > 1 && evalSel(l))) { sfx('bad', st.sound); doShake(); } setAnchor(null); setSel([]); }
    else { setAnchor(d.a); setSel([d.a]); }
  };
  const tecla = (e, r, c) => {
    if (flechas(e, r, c) || win || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault(); drag.current = { a: [r, c], moved: false }; up();   // como un toque: primera y última letra
  };
  useEffect(() => { const h = e => up(e); window.addEventListener('pointerup', h); return () => window.removeEventListener('pointerup', h); });

  const hint = () => { if (!pz || win) return; const rest = pz.words.filter(x => !found.some(f => f.w === x.w)); if (!rest.length) return; setHintW(rest[rnd(rest.length)]); setHints(h => h + 1); sfx('tick', st.sound); };
  const foundCell = useMemo(() => { const m = new Map(); found.forEach(f => f.cells.forEach(([r, c]) => m.set(`${r},${c}`, f.col))); return m; }, [found]);
  const lastCell = useMemo(() => new Map((found.at(-1)?.cells || []).map(([r, c], i) => [`${r},${c}`, i])), [found]);

  if (!pz) return <Frame gid="g19" onExit={onExit}>
    <p className="text-stone-600 dark:text-slate-400">Encuentra todas las palabras de la lista. Arrastra el dedo sobre las letras, o toca la primera y la última.</p>
    <Seguir gid="g19" onResume={resume} />
    <div className={`${CARD} space-y-4`}>
      <DinoTemas opts={THEMES} val={theme} on={setTheme} />
      <Chips label="Nivel" value={lv} options={Object.entries(LEVELS).map(([k, v]) => [Number(k), v.n])} onChange={setLv} />
      <p className="text-sm text-stone-600 dark:text-slate-400">{L.s}×{L.s} · {L.w} palabras · {lv === 1 ? 'solo en horizontal y vertical' : lv === 2 ? 'también en diagonal' : 'en las ocho direcciones, también del revés'}</p>
      <div className="flex items-center gap-3 flex-wrap"><button type="button" onClick={start} className={`${BTN_MAIN} h-14 px-8 text-lg`}>Jugar</button>
        {rec.best > 0 && <span className="text-sm font-semibold flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-500" />Mejor tiempo ({L.n}): {fmtTime(rec.best)}</span>}</div>
    </div>
  </Frame>;

  const selSet = new Set(sel.map(x => x.join(','))); const hintCell = hintW ? hintW.cells[0].join(',') : null;
  return <Frame gid="g19" onExit={onExit} wide right={<button type="button" onClick={() => setPz(null)} className="h-11 px-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 font-semibold text-sm">Cambiar tema</button>}>
    <div className="flex gap-2 max-w-xl"><Stat icon={Timer} label="Tiempo" value={fmtTime(secs)} /><Stat label="Palabras" value={`${found.length}/${pz.words.length}`} /></div>
    <div className={`movil-ancho arcade-board max-w-xl no-select relative ${shake}`}>{fx}
      <div className="grid gap-px p-1.5 rounded-2xl bg-stone-300/70 dark:bg-slate-800" style={{ gridTemplateColumns: `repeat(${L.s}, minmax(0,1fr))`, touchAction: 'none' }} onPointerDown={down} onPointerMove={move} role="group" aria-label="Sopa de letras">
        {pz.g.map((row, r) => row.map((ch, c) => { const k = `${r},${c}`; const fc = foundCell.get(k);
          return <div key={k} data-rc={k} tabIndex={r === 0 && c === 0 ? 0 : -1} role="button" aria-label={`${ch}, fila ${r + 1}, columna ${c + 1}`} onKeyDown={e => tecla(e, r, c)} style={lastCell.has(k) ? { animationDelay: `${lastCell.get(k) * 45}ms` } : undefined} className={`${lastCell.has(k) ? 'fx-wave' : ''} aspect-square grid place-items-center rounded-md font-extrabold text-base sm:text-xl cursor-pointer ${fc !== undefined ? COLORS[fc] : selSet.has(k) ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900' : 'bg-white dark:bg-slate-900'} ${hintCell === k ? 'ring-4 ring-amber-400 animate-pulse' : ''}`}>{ch}</div>; }))}
      </div>
    </div>
    <ul className="flex flex-wrap gap-2 max-w-xl" aria-label="Palabras por encontrar">
      {pz.words.map(x => { const f = found.find(y => y.w === x.w); return <li key={x.w} className={`px-3 py-1.5 rounded-full text-sm font-bold ${f ? `${COLORS[f.col]} line-through opacity-80` : 'bg-stone-100 dark:bg-white/10'}`}>{x.w}</li>; })}
    </ul>
    {!win && <div className="flex gap-2"><button type="button" onClick={hint} className={BTN_SOFT}><Lightbulb className="w-4 h-4" />Pista: marcar una primera letra</button></div>}
    {win && <div className="max-w-xl"><EndCard title="¡Sopa completada!" big={fmtTime(fin)} lines={[`${pz.words.length} palabras${hints ? ` · ${hints} ${hints === 1 ? 'pista' : 'pistas'}` : ''}`]} record={isRec ? '¡Nuevo récord!' : ''} onAgain={start} onExit={() => setPz(null)} burst={burst} /></div>}
  </Frame>;
}
