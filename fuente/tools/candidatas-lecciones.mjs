// Propone parejas pregunta → lección de Aprender. Son CANDIDATAS: hay que leerlas y pasar a src/lecciones_map.js solo
// las que la lección explica de verdad.   node tools/candidatas-lecciones.mjs [--nuevas] > candidatas.tsv
import fs from 'node:fs';
import { QBANK } from '../src/banks.js';
import { LECCION } from '../src/lecciones_map.js';
const dir = new URL('../../aprender/lecciones/', import.meta.url);
const fold = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const STOP = new Set('cual cuales quien quienes donde como cuando cuantos cuantas cuanto cuanta para entre este esta estos estas sobre desde hasta tiene tienen tenia nombre llama llamado llamaba conocido conocida pais ciudad mayor menor primer primera primero ultimo ultima tras durante mundo siglo anos veces fue era son una uno unos unas los las del con por que mas sus parte gran grande famoso famosa segun tipo otro otra cada esos esas ese esa todo toda'.split(' '));
const stem = w => w.length > 4 ? w.replace(/(es|s)$/, '') : w;
const words = t => (fold(t).replace(/(\d)[.](\d{3})/g, '$1$2').match(/[a-z0-9]+/g) || []).filter(w => (w.length > 2 || /\d/.test(w)) && !STOP.has(w)).map(stem);
const strings = o => typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.entries(o).filter(([k]) => !['sources', 'image', 'img', 'u', 'checked', 'type', 'id'].includes(k)).flatMap(([, v]) => strings(v)) : [];
const lessons = fs.readdirSync(dir).map(f => { const l = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
  const parts = [...(l.article?.sections || []).flatMap(s => s.p.map(p => s.h + '. ' + p)), ...(l.article?.facts || []).map(f => f.join(': ')), l.article?.standfirst || '', ...strings(l.cards), ...l.quiz.map(q => q.q + ' ' + q.o[q.a] + '. ' + q.x)];
  const sentences = parts.flatMap(p => p.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚ¿«])/));
  return { id: l.id, title: l.title, head: new Set(words(l.title)), sentences: sentences.map(s => ({ s, w: new Set(words(s)) })), all: new Set(words(l.title + ' ' + parts.join(' '))) }; });
const df = {}; for (const l of lessons) for (const w of l.all) df[w] = (df[w] || 0) + 1;
const idf = w => Math.log((lessons.length + 1) / ((df[w] || 0) + 1));
const ask = {
  g4: r => [r.q, String(r.o[r.a])], g2: r => [r.q, r.o[r.a][0]], g3: r => [r.q, String(r.a)], g23: r => [r.h.join(' '), r.o[r.a]],
  g1: r => [r.s.filter((_, i) => i !== r.lie).join(' ') + ' ' + r.country, r.country],
};
const nuevas = process.argv.includes('--nuevas'), ya = new Set(Object.values(LECCION).flat());
for (const [g, f] of Object.entries(ask)) for (const r of QBANK[g]) {
  if (nuevas && ya.has(r.id)) continue;
  const [q, a] = f(r), qw = [...new Set(words(q))], aw = [...new Set(words(a))];
  if (!aw.length) continue;
  let best = null;
  for (const l of lessons) {
    if (!aw.every(w => l.all.has(w))) continue;
    const hit = qw.filter(w => l.all.has(w) && !aw.includes(w));
    const cover = hit.reduce((n, w) => n + idf(w), 0) / Math.max(1, qw.filter(w => !aw.includes(w)).reduce((n, w) => n + idf(w), 0));
    let sent = null;
    for (const s of l.sentences) { if (!aw.every(w => s.w.has(w))) continue; const k = qw.filter(w => !aw.includes(w) && s.w.has(w)).reduce((n, w) => n + idf(w), 0); if (!sent || k > sent.k) sent = { k, s: s.s }; }
    if (!sent) continue;
    const score = sent.k + 4 * cover;
    if (!best || score > best.score) best = { score, cover, l, sent };
  }
  if (best && best.sent.k >= 1.6 && best.cover >= 0.25) console.log([r.id, best.l.id, q.slice(0, 150), a, best.sent.s.slice(0, 170)].join('\t'));
}
