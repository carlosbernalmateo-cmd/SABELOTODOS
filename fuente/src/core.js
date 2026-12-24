// Utilidades, puntuación, persistencia, sonido e IA
export const KEY = 'geo-logic-hub:v1';
export const uid = () => Math.random().toString(36).slice(2, 10);
export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const fmt = (n, d = 0) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: 0 });
export const decimals = (step) => { const s = String(step); return s.includes('.') ? s.split('.')[1].length : 0; };
export const initials = (n) => n.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('') || '?';
export const PLAYER_COLORS = ['#10b981', '#6366f1', '#f59e0b', '#8b5cf6', '#06b6d4', '#f43f5e', '#84cc16', '#ec4899', '#14b8a6', '#f97316', '#3b82f6', '#a855f7'];

export const RANKS = [
  { min: 0, name: 'Novato', icon: '🌱' },
  { min: 2500, name: 'Explorador', icon: '🧭' },
  { min: 8000, name: 'Erudito', icon: '📚' },
  { min: 20000, name: 'Gran Maestro', icon: '👑' },
];
export const rankOf = (pts) => [...RANKS].reverse().find(r => pts >= r.min);
export const nextRank = (pts) => RANKS.find(r => r.min > pts);

// Ojímetro (escala logarítmica): lo que cuenta es cuántas VECES te equivocas
export function timesOff(guess, real) { return Math.max(guess / real, real / guess); }
export function estimateScore(guess, real) {
  if (!(guess > 0)) return 0;
  const f = timesOff(guess, real);
  if (f <= 1.05) return 1000;
  return Math.max(0, Math.round(1000 * Math.pow(Math.max(0, 1 - Math.log10(f)), 1.5)));
}
// Wordle: puntos según el intento en que se acierta
export const wordleScore = (n) => n ? 100 + (7 - n) * 100 : 0;
// Sudoku: base por nivel + bonus por tiempo − penalización por errores
export function sudokuScore(level, secs, errors) {
  const base = 200 + level * 100, target = 240 + level * 60;
  return Math.max(50, base + Math.max(0, Math.round((target - secs) / 2)) - errors * 100);
}
// Las puntuaciones ya no se guardan: solo viven durante cada partida.
export function recordResult() {}
export function recordGame() {}

/* ---------- persistencia ---------- */
export const DEFAULT = () => {
  const p = { id: uid(), name: 'Jugador 1', color: PLAYER_COLORS[0], streak: 0 };
  return { v: 2, players: [p], activeId: p.id, seen: {}, ai: {}, theme: null, skin: 1, apiKey: '', rotate: false, timed: {}, sound: true, roundLen: 10, triviaCat: 'Mixto', triviaDiff: 'Todas' };
};
export function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.players?.length) { const d = DEFAULT(); const o = { ...d, ...s, ai: s.ai || {}, seen: s.seen || {}, timed: s.timed || {}, v: 3 }; if (!s.skin) { o.theme = null; o.skin = 1; } /* estilo nuevo: se estrena una vez, luego manda el botón de tema */ if (o.triviaCat === 'Fútbol') o.triviaCat = 'Mixto'; /* el fútbol no se queda guardado como tema de Trivia */ if (o.stats) o.stats = Object.fromEntries(Object.entries(o.stats).filter(([k]) => /^(g\d+|torneo)$/.test(k))); /* fuera el formato antiguo, por jugador */ delete o.wordleDist; delete o.sudokuBest; return o; }
  } catch (e) { }
  return DEFAULT();
}
/* ---------- anti-repetición ----------
   `seen[g]` es una lista ordenada de ids: lo más antiguo primero, lo último visto al final.
   Se prefiere siempre lo no visto; si ya se ha visto todo, se reutiliza lo visto hace más tiempo. */
export const SEEN_CAP = 6000;
export function markSeen(list, ids) {
  const add = new Set(ids); const out = (list || []).filter(i => !add.has(i)).concat([...add]);
  return out.length > SEEN_CAP ? out.slice(out.length - SEEN_CAP) : out;
}
// Candidatos para sacar la siguiente pregunta: las no vistas; si no queda ninguna, el 10 % más antiguo (mín. `min`).
export function freshCandidates(pool, seenList, min = 8) {
  const pos = new Map((seenList || []).map((id, i) => [id, i]));
  const unseen = pool.filter(r => !pos.has(r.id));
  if (unseen.length) return { cand: unseen, exhausted: false };
  const old = pool.slice().sort((a, b) => pos.get(a.id) - pos.get(b.id));
  return { cand: old.slice(0, Math.max(min, Math.ceil(old.length / 10))), exhausted: true };
}
/* Online: las reglas de Firebase limitan la unidad a 12 letras; si se pasa, rechazan la ronda entera */
const UNIDADES = { 'millones de °C': 'mill. de °C', 'miles de millones': 'mil millones', 'respiraciones': 'respiros', 'departamentos': 'depart.', 'constelaciones': 'constelac.', 'miles de millones de años': 'mil M años', 'grados bajo cero': '°C bajo 0' };
export const unidadCorta = (u) => String(UNIDADES[u] || u || '').slice(0, 12);
/* número escrito a mano: la coma es decimal; un punto suelto que no separa miles, también */
export function leerNumero(txt) {
  let t = String(txt).trim().replace(/\s/g, '');
  t = !t.includes(',') && /^\d*\.(\d{0,2}|\d{4,})$/.test(t) ? t : t.replace(/\./g, '').replace(',', '.');
  return parseFloat(t);
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
export const emptyStat = () => ({ points: 0, games: 0, answered: 0, correct: 0, bestStreak: 0 });
export function statOf(stats, pid, gid) {
  const g = stats[pid] || {};
  if (gid) return { ...emptyStat(), ...(g[gid] || {}) };
  return Object.values(g).reduce((a, s) => ({ points: a.points + (s.points || 0), games: a.games + (s.games || 0), answered: a.answered + (s.answered || 0), correct: a.correct + (s.correct || 0), bestStreak: Math.max(a.bestStreak, s.bestStreak || 0) }), emptyStat());
}

/* ---------- vibración (se puede desactivar en Ajustes) ---------- */
let buzzOn = true;
export const setBuzz = on => { buzzOn = on !== false; };
export const buzz = p => { if (!buzzOn) return; try { navigator.vibrate?.(p); } catch (e) { } };

/* ---------- sonido (WebAudio, sin archivos) ---------- */
let ac = null;
// n: escalón de la racha; la nota sube un semitono o dos por escalón
// el dino reacciona a cada acierto o fallo, haya sonido o no (ver Reaccion.jsx)
let quien = null;
export const dinoDe = emo => { quien = emo; };
export const dinoReacciona = ok => { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('sbl:dino', { detail: { ok, emo: quien } })); };
export function sfx(kind, on, n = 0) {
  if (kind === 'ok' || kind === 'great') dinoReacciona(true); else if (kind === 'bad' || kind === 'boom') dinoReacciona(false);
  if (!on) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    const tone = (f, s, d, type = 'sine', v = 0.06) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + s); g.gain.setValueAtTime(0, t + s); g.gain.linearRampToValueAtTime(v, t + s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + s + d); o.connect(g).connect(ac.destination); o.start(t + s); o.stop(t + s + d + 0.02); };
    if (kind === 'ok') { tone(660, 0, 0.12); tone(880, 0.08, 0.18); }
    else if (kind === 'great') { tone(660, 0, 0.1); tone(880, 0.07, 0.1); tone(1175, 0.14, 0.25); }
    else if (kind === 'bad') { tone(220, 0, 0.22, 'triangle', 0.07); tone(165, 0.1, 0.25, 'triangle', 0.06); }
    else if (kind === 'tick') tone(1200, 0, 0.04, 'square', 0.015);
    else if (kind === 'boom' || kind === 'pop') { // explosión: ruido filtrado + golpe grave
      const big = kind === 'boom', d = big ? 0.7 : 0.16;
      const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * d), ac.sampleRate), ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** 2;
      const n = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
      n.buffer = buf; lp.type = 'lowpass'; lp.frequency.setValueAtTime(big ? 1800 : 2600, t); lp.frequency.exponentialRampToValueAtTime(big ? 80 : 400, t + d);
      g.gain.value = big ? 0.35 : 0.08; n.connect(lp).connect(g).connect(ac.destination); n.start(t);
      if (big) tone(90, 0, 0.45, 'sine', 0.2);
    }
    else if (kind === 'combo') { const f = 520 * Math.pow(2, Math.min(n, 12) * 2 / 12); tone(f, 0, 0.09, 'triangle', 0.07); tone(f * 1.5, 0.06, 0.14, 'triangle', 0.05); }
    else if (kind === 'end') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22)); }
  } catch (e) { }
}

/* ---------- generación con IA ---------- */
const COMMON = 'Escribe en español de España. Todo debe ser real, documentado y verificable: nada de leyendas urbanas ni datos dudosos; si dudas de un dato, no lo uses. Devuelve SOLO un array JSON válido, sin texto antes ni después.';
/* mismas reglas que aplica el verificador del banco (check-banks.mjs) */
const RULES = `Reglas de calidad OBLIGATORIAS:
- Enunciados CORTOS (máximo 18 palabras), directos, sin datos de relleno ni contexto que no ayude a responder.
- Prohibido usar paréntesis (ni con la respuesta, ni con aclaraciones, ni con cifras). La respuesta correcta NUNCA aparece en el enunciado.
- Las opciones son del mismo tipo y de longitud parecida, todas plausibles y ninguna repetida. Reparte la correcta entre posiciones distintas.
- La explicación (x) tiene 1-2 frases y aporta el dato que confirma la respuesta.
- Nada de opiniones, de «el mejor» ni de datos que cambian cada año, salvo que el enunciado fije el año.
- Si no estás seguro de un dato, descarta esa pregunta y escribe otra.`;
const EX = {
  g1: '{"country":"Suecia","iso":"SE","continent":"Europa","s":["Adoptó el euro en 2002.","Tiene frontera terrestre con Noruega y Finlandia.","Es miembro de la OTAN desde 2024."],"lie":0,"x":"La mentira: adoptó el euro. Sigue con la corona sueca; rechazó el euro en un referéndum en 2003."}',
  g2: '{"cat":"Suceso histórico","difficulty":"Alta","q":"En 1980 nació un sindicato independiente en los astilleros de Gdansk.","o":[["Polonia","PL"],["Chequia","CZ"],["Hungría","HU"],["Lituania","LT"]],"a":0,"x":"Fue Solidaridad, liderado por Lech Wałęsa."}',
  g3: '{"cat":"Construcciones","q":"¿Cuántos metros mide el Burj Khalifa?","u":"m","a":828,"x":"Es el edificio más alto del mundo."}',
  g8: '{"cat":"Banderas","d":"Media","q":"¿Qué país tiene la única bandera nacional que no es rectangular ni cuadrada?","o":["Nepal","Bután","Camboya","Laos"],"a":0,"x":"La bandera de Nepal está formada por dos triángulos superpuestos."}',
  g4: '{"cat":"Historia","d":"Difícil","q":"¿Qué tratado de 1494 repartió el Atlántico entre España y Portugal?","o":["Tordesillas","Alcáçovas","Utrecht","Zaragoza"],"a":0,"x":"Trazó una línea al oeste de las islas de Cabo Verde."}',
};
export const AI_PROMPTS = {
  g1: (topic, avoid, _c, _d, n = 15) => `Genera ${n} rondas NUEVAS del juego "Dos verdades y una mentira" de GEOGRAFÍA AVANZADA${topic ? ` centradas en: ${topic}` : ''}.
Dificultad ALTA: nada de tópicos turísticos. Datos geopolíticos, geográficos, demográficos, históricos o legales muy concretos (enclaves, fronteras inesperadas, husos horarios anómalos, capitales, récords).
Cada ronda: un país soberano, dos afirmaciones VERDADERAS y una FALSA muy verosímil que se pueda refutar con un dato concreto. Varía la posición de la falsa. La mentira NO debe ser descartable por sentido común (nada de capitales de otro país ni errores absurdos): debe parecer tan cierta como las otras, por ejemplo un dato real pero atribuido al país vecino, una cifra cercana pero incorrecta, una fecha o pertenencia a organización equivocada. Ninguna afirmación debe delatar cuál es la falsa por su longitud o su tono.
Formato de cada objeto: {"country":"País en español","iso":"código ISO 3166-1 alfa-2","continent":"continente","s":["afirmación","afirmación","afirmación"],"lie":0|1|2,"x":"explicación de 2-3 frases que corrige la mentira"}
${RULES}
Ejemplo del formato y del nivel (no lo copies): ${EX.g1}
${COMMON}
No repitas estos países: ${avoid}`,
  g2: (topic, avoid, _c, _d, n = 15) => `Genera ${n} rondas NUEVAS del juego "¿Dónde ocurre esto?"${topic ? ` centradas en: ${topic}` : ''}: leyes vigentes insólitas, tradiciones locales poco conocidas o sucesos históricos insólitos. Dificultad media-alta, países variados (no siempre EE. UU. o Japón). El enunciado NO debe nombrar el país correcto, ni su gentilicio, su capital, su moneda o su lengua, ni dar pistas obvias que delaten la respuesta. 4 opciones de países plausibles (vecinos o parecidos), una correcta.
Formato: {"cat":"Ley vigente"|"Tradición"|"Suceso histórico","difficulty":"Media"|"Alta","q":"enunciado","o":[["País","ISO2"],["País","ISO2"],["País","ISO2"],["País","ISO2"]],"a":0-3,"x":"explicación de 2-3 frases con el contexto"}
${RULES}
Ejemplo del formato y del nivel (no lo copies): ${EX.g2}
${COMMON}
No repitas estos temas: ${avoid}`,
  g3: (topic, avoid, _c, _d, n = 15) => `Genera ${n} retos NUEVOS de estimación numérica tipo "Ojímetro"${topic ? ` sobre: ${topic}` : ' sobre países y el mundo (geografía, demografía, animales, espacio, construcciones, cuerpo humano)'}. Cada reto es una pregunta cuya respuesta es UN número positivo real y estable (cuánto mide, cuánto pesa, cuántos hay, a qué distancia…), que casi nadie sabe de memoria pero se puede razonar. Nada de años ni fechas ni cifras negativas.
Formato: {"cat":"categoría corta","q":"pregunta que empieza por ¿Cuánto/¿Cuántos/¿Qué…","u":"unidad","a":valor real (número positivo),"x":"explicación de 1-2 frases con el contexto"}
${RULES}
Ejemplo del formato y del nivel (no lo copies): ${EX.g3}
${COMMON}
No repitas: ${avoid}`,
  g8: (topic, avoid, _c, diff, n = 15) => `Genera ${n} preguntas NUEVAS de test sobre BANDERAS del mundo (vexilología)${topic ? `, centradas en: ${topic}` : ''}: su historia, colores, símbolos, formas, parecidos entre banderas, qué representan sus elementos y curiosidades. La pregunta se lee sin ver la bandera, así que describe lo necesario en el texto. Dificultad media-alta.
Formato: {"cat":"Banderas","d":"Fácil"|"Media"|"Difícil","q":"pregunta","o":["opción","opción","opción","opción"],"a":0-3,"x":"explicación de 1-2 frases"}
${RULES}
Ejemplo del formato y del nivel (no lo copies): ${EX.g8}
${COMMON}
No repitas: ${avoid}`,
  g23: (topic, avoid, _c, _d, n = 15) => `Genera ${n} personajes NUEVOS para el juego «¿Quién soy?»${topic ? `, centrados en: ${topic}` : ''}. De cada uno, 5 pistas en primera persona ordenadas de la más difícil a la más fácil, de 80 caracteres como máximo cada una y sin decir nunca su nombre ni apellido. Cuatro nombres: el correcto y tres señuelos parecidos.
Formato: {"cat":"Historia"|"Ciencia"|"Arte y literatura"|"Cine y música"|"Deporte"|"Ficción","h":["pista 1","pista 2","pista 3","pista 4","pista 5"],"o":["nombre","nombre","nombre","nombre"],"a":0-3}
${COMMON}
No repitas estos personajes ni estas pistas: ${avoid}`,
  g4: (topic, avoid, cat, diff, n = 15) => `Genera ${n} preguntas NUEVAS de trivia${topic ? ` sobre: ${topic}` : ''}${cat && cat !== 'Mixto' ? ` de la categoría ${cat}` : ' repartidas entre Geografía, Historia, Ciencia, Arte y cultura y Curiosidades'}${cat === 'Fútbol' ? ' (nivel aficionado avanzado: detalles de partidos y finales, goleadores, entrenadores, dorsales, trayectorias de jugadores, ligas y competiciones europeas; nada que acierte quien no haya visto fútbol)' : ''}${diff && diff !== 'Todas' ? ` de dificultad ${diff}` : ' con dificultad variada (Fácil, Media, Difícil)'}. Cuatro opciones plausibles, una correcta.
Formato: {"cat":"Geografía"|"Historia"|"Ciencia"|"Arte y cultura"|"Curiosidades","d":"Fácil"|"Media"|"Difícil","q":"pregunta","o":["opción","opción","opción","opción"],"a":0-3,"x":"explicación de 1-2 frases"}
${RULES}
Ejemplo del formato y del nivel (no lo copies): ${EX.g4}
${COMMON}
No repitas: ${avoid}`,
};
const num = (v) => typeof v === 'number' && isFinite(v);
export function validRound(gid, r) {
  if (!r || typeof r !== 'object') return false;
  const str = (v) => typeof v === 'string' && v.trim().length > 0;
  if (gid === 'g1') return str(r.country) && Array.isArray(r.s) && r.s.length === 3 && r.s.every(str) && [0, 1, 2].includes(r.lie) && str(r.x);
  if (gid === 'g2') return str(r.q) && Array.isArray(r.o) && r.o.length === 4 && r.o.every(o => Array.isArray(o) && str(o[0])) && [0, 1, 2, 3].includes(r.a) && str(r.x);
  if (gid === 'g3') return str(r.q) && num(r.a) && r.a > 0 && str(r.x);
  if (gid === 'g4' || gid === 'g8') return str(r.q) && Array.isArray(r.o) && r.o.length === 4 && r.o.every(str) && [0, 1, 2, 3].includes(r.a) && str(r.x);
  if (gid === 'g23') return Array.isArray(r.h) && r.h.length === 5 && r.h.every(str) && Array.isArray(r.o) && r.o.length === 4 && r.o.every(str) && [0, 1, 2, 3].includes(r.a);
  return false;
}
export function normalizeAI(gid, arr) {
  if (!Array.isArray(arr)) { if (arr && Array.isArray(arr.rounds)) arr = arr.rounds; else throw new Error('La respuesta no era una lista de rondas.'); }
  const fold = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const leaks = r => { if (gid !== 'g2') return false; const a = fold(r.o[r.a][0]), q = fold(r.q); return q.includes(a) || (a.length >= 6 && q.includes(a.slice(0, 5))); };
  const hasParen = t => /[()]/.test(String(t));
  const quality = r => {
    if (gid === 'g1') { const f = r.s.map(fold); return !r.s.some(hasParen) && new Set(f).size === 3 && r.s.every(t => t.trim().split(/\s+/).length <= 30); }
    if (gid === 'g23') { const name = fold(r.o[r.a]); return new Set(r.o.map(fold)).size === 4 && r.h.every(t => t.length <= 80 && !t.includes('¦')) && r.h.join('¦').length <= 420 && !name.split(/\s+/).some(w => w.length > 3 && fold(r.h.join(' ')).includes(w)); }
    if (hasParen(r.q) || r.q.trim().split(/\s+/).length > 26) return false;
    if (gid === 'g4' || gid === 'g8') { const o = r.o.map(fold); const c = o[r.a]; return new Set(o).size === 4 && !(c.length >= 4 && fold(r.q).includes(c)); }
    if (gid === 'g2') return new Set(r.o.map(x => fold(x[0]))).size === 4;
    return true;
  };
  const shuffleOpts = o => { const p = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } const a = p.indexOf(o.a); o.o = p.map(i => o.o[i]); o.a = a; };
  if (gid === 'g23') arr = arr.map(r => r && Array.isArray(r.h) ? { ...r, q: '¿Quién soy? ' + r.h[0], x: `Era ${r.o?.[r.a]}.` } : r);
  const valid = arr.filter(r => validRound(gid, r));
  const ok = valid.filter(r => !leaks(r) && quality(r)).map(r => {
    const o = { ...r, id: `ai-${gid}-${uid()}`, ai: true };
    if (gid === 'g1') { o.iso = String(r.iso || '').toUpperCase(); o.difficulty = 'Alta'; o.continent = r.continent || ''; }
    if (gid === 'g2') { o.o = r.o.map(x => [x[0], String(x[1] || '').toUpperCase()]); o.difficulty = r.difficulty === 'Alta' ? 'Alta' : 'Media'; o.cat = r.cat || 'Suceso'; }
    if (gid === 'g3') { o.cat = r.cat || 'Reto'; o.u = r.u || ''; }
    if (gid === 'g4') { o.d = ['Fácil', 'Media', 'Difícil'].includes(r.d) ? r.d : 'Media'; o.cat = ['Geografía', 'Historia', 'Ciencia', 'Arte y cultura', 'Curiosidades', 'Fútbol'].includes(r.cat) ? r.cat : 'Curiosidades'; }
    if (gid === 'g23') o.cat = ['Historia', 'Ciencia', 'Arte y literatura', 'Cine y música', 'Deporte', 'Ficción'].includes(r.cat) ? r.cat : 'Historia';
    if (gid === 'g8') { o.d = ['Fácil', 'Media', 'Difícil'].includes(r.d) ? r.d : 'Media'; o.cat = 'Banderas'; }
    if (gid === 'g4' || gid === 'g8' || gid === 'g2') shuffleOpts(o);
    return o;
  });
  ok.rejected = arr.length - ok.length;
  if (!ok.length) throw new Error('No llegó ninguna ronda con el formato esperado. Prueba otra vez.');
  return ok;
}
function parseJSONText(text) {
  try { return JSON.parse(text); } catch (e) { }
  const m = text.match(/\[[\s\S]*\]/); if (m) return JSON.parse(m[0]);
  throw new Error('La respuesta no era JSON válido.');
}
export async function claudeGenerate(sample, prompt) {
  try {
    if (typeof sample.json === 'function') return await sample.json(prompt, { modelTier: 'default' });
    const r = await sample(prompt, { modelTier: 'default' }); return parseJSONText(r.text);
  } catch (e) {
    if (e && e.code === 'not_granted') throw new Error('No has dado permiso para que la página use Claude. Vuelve a pulsar el botón y acepta el aviso.');
    if (e && e.code === 'rate_limited') throw new Error('Claude está recibiendo demasiadas peticiones ahora mismo. Espera un minuto y vuelve a probar.');
    throw new Error((e && e.message) || 'No se pudo generar con Claude.');
  }
}
const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash'];
export async function geminiGenerate(apiKey, prompt) {
  const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.9 } };
  let last = '';
  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    let res;
    try { res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error('No se pudo conectar con Gemini: la página publicada en Claude no puede llamar a servicios externos. Usa Claude, o abre el archivo HTML descargado.'); }
    if (res.status === 404) { try { last = (await res.json()).error?.message || ''; } catch (e) { } continue; } // modelo retirado: prueba el siguiente
    if (!res.ok) { let m = ''; try { m = (await res.json()).error?.message || ''; } catch (e) { } throw new Error(`Gemini respondió ${res.status}. ${m}`); }
    const j = await res.json();
    return parseJSONText(j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '');
  }
  throw new Error(`Gemini respondió 404: ningún modelo disponible. ${last}`);
}

/* temas guardados: misma clave aunque cambien mayúsculas o tildes */
export const topicKey = t => String(t || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
