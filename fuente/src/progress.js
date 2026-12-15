/* Lógica pura del progreso del jugador (sin React, para poder probarla en Node) */
export const DAILY_GAMES = ['g4', 'g3', 'g2', 'g1'];
export const dayKey = (d = new Date()) => d.toLocaleDateString('sv-SE');
export const yesterdayKey = (d = new Date()) => dayKey(new Date(d.getTime() - 864e5));

/* Racha vigente: solo cuenta si se jugó hoy o ayer */
export function currentStreak(st, now = new Date()) {
  const s = st.streak; if (!s || !(s.n > 0)) return 0;
  return s.last === dayKey(now) || s.last === yesterdayKey(now) ? s.n : 0;
}

/* Retos del día completados hoy: [{id, done}] */
export function dailyStatus(st, now = new Date()) {
  const t = dayKey(now);
  return DAILY_GAMES.map(id => ({ id, done: st.dailyDone?.[id] === t }));
}

/* Registra que se abrió un juego (para "juegos probados") */
export const countOpen = (opens, id) => ({ ...(opens || {}), [id]: ((opens || {})[id] || 0) + 1 });

export const triedCount = st => Object.values(st.opens || {}).filter(n => n > 0).length;
