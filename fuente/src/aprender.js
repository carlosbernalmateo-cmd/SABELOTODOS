/* Lógica pura de la sección Aprender (sin React, para probarla en Node) */
import { dayKey } from './progress.js';

export const REVIEW_DAYS = [1, 3, 7];                 // días hasta volver a preguntar lo fallado
export const starsFor = (hits, total) => hits >= total ? 3 : hits * 2 >= total ? 2 : 1;
const addDays = (now, n) => { const d = new Date(now); d.setDate(d.getDate() + n); return dayKey(d); };

/* Anota el resultado de un test o de un repaso. results = [{key:'leccion:indice', ok}] */
export function applyAnswers(learn, results, now = new Date()) {
  const rev = { ...(learn?.rev || {}) };
  for (const { key, ok } of results) {
    if (!ok) rev[key] = { box: 0, due: addDays(now, REVIEW_DAYS[0]) };
    else if (rev[key] && rev[key].due <= dayKey(now)) {       // solo avanza si ya tocaba repasarla
      const box = rev[key].box + 1;
      if (box >= REVIEW_DAYS.length) delete rev[key]; else rev[key] = { box, due: addDays(now, REVIEW_DAYS[box]) };
    }
  }
  return { ...(learn || {}), rev };
}
export const finishLesson = (learn, id, hits, total, now = new Date()) => {
  const prev = learn?.done?.[id]?.stars || 0;
  return { ...(learn || {}), done: { ...(learn?.done || {}), [id]: { stars: Math.max(prev, starsFor(hits, total)), d: dayKey(now) } } };
};
export const dueKeys = (learn, now = new Date()) => Object.entries(learn?.rev || {}).filter(([, v]) => v.due <= dayKey(now)).map(([k]) => k);
/* racha diaria: la misma que la de los juegos */
export function bumpStreak(streak, now = new Date()) {
  const t = dayKey(now), y = addDays(now, -1);
  const last = streak?.last; let n = streak?.n || 0; if (last !== t) n = last === y ? n + 1 : 1;
  return { last: t, n, best: Math.max(n, streak?.best || 0) };
}
