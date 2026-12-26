// Control de calidad de los bancos de preguntas. Se ejecuta antes de cada build:
//   node check-banks.mjs   → sale con código 1 si hay errores.
import { QBANK } from './src/banks.js';

const errors = [], warns = [];
const err = (g, id, m) => errors.push(`[${g}] ${id}: ${m}`);
const warn = (g, id, m) => warns.push(`[${g}] ${id}: ${m}`);
const fold = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const STOP = new Set('cual quien donde como cuando cuantos cuantas cuanto cuanta que para entre este esta estos estas sobre desde hasta tiene tenia nombre llama llamado conocido conocida pais ciudad mayor primer primera primero ultimo ultima tras durante mundo siglo veces'.split(' '));
const words = t => new Set((fold(t).match(/[a-z0-9]+/g) || []).filter(w => w.length > 3 && !STOP.has(w)));
const jac = (a, b) => { let k = 0; for (const w of a) if (b.has(w)) k++; return k / Math.max(1, a.size + b.size - k); };
const nonEmpty = s => typeof s === 'string' && s.trim().length > 0;

// Parejas revisadas a mano: se parecen pero son preguntas distintas y correctas
const OK_PAIRS = new Set(['g3-f037|g3-e12' /* Kanchenjunga vs K2 */, 'g3-g222|g3-g084' /* Ibiza vs isla de Man: ambas ~572 km² */, 'g4-e160|g4-fb114' /* Balones de Oro de Messi vs Pichichis de Messi: ambas 8 */, 'g3-f083|g3-f087' /* habitantes de México vs Etiopía */]);

function uniqueIds(g, rows) {
  const seen = new Set();
  for (const r of rows) { if (!nonEmpty(r.id)) err(g, '?', 'sin id'); else if (seen.has(r.id)) err(g, r.id, 'id repetido'); seen.add(r.id); }
}

// Duplicados: misma pregunta escrita igual, o misma respuesta y casi el mismo enunciado.
function duplicates(g, rows, ans, text = r => r.q) {
  const W = rows.map(r => words(text(r))), A = rows.map(ans), T = rows.map(r => fold(text(r)).replace(/[^a-z0-9]/g, ''));
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
    if (T[i] && T[i] === T[j]) { err(g, rows[j].id, `misma pregunta que ${rows[i].id}`); continue; }
    const s = jac(W[i], W[j]);
    if (OK_PAIRS.has(rows[i].id + '|' + rows[j].id) || OK_PAIRS.has(rows[j].id + '|' + rows[i].id)) continue;
    if (A[i] && A[i] === A[j] && s >= 0.5) err(g, rows[j].id, `casi igual que ${rows[i].id} (misma respuesta «${A[i]}», similitud ${s.toFixed(2)})`);
    else if (s >= 0.7) warn(g, rows[j].id, `enunciado muy parecido a ${rows[i].id} (${s.toFixed(2)})`);
  }
}

// ¿Quién soy? (g23): 5 pistas cortas, 4 nombres distintos y ninguna pista que diga el nombre.
const g23 = QBANK.g23; uniqueIds('g23', g23);
const nombres = new Set();
for (const r of g23) {
  if (!Array.isArray(r.h) || r.h.length !== 5 || !r.h.every(nonEmpty)) { err('g23', r.id, 'no tiene 5 pistas'); continue; }
  if (r.h.some(t => t.length > 80 || t.includes('¦')) || r.h.join('¦').length > 420) err('g23', r.id, 'pista demasiado larga');
  if (!Array.isArray(r.o) || r.o.length !== 4 || new Set(r.o.map(fold)).size !== 4) err('g23', r.id, 'los 4 nombres deben ser distintos');
  const name = r.o[r.a]; if (nombres.has(fold(name))) err('g23', r.id, `personaje repetido: ${name}`); nombres.add(fold(name));
  for (const w of words(name)) if (r.h.some(t => words(t).has(w))) err('g23', r.id, `una pista dice el nombre («${w}»)`);
}

// Trivia (g4): 4 opciones distintas, índice de respuesta válido.
const g4 = QBANK.g4; uniqueIds('g4', g4);
for (const r of g4) {
  if (!nonEmpty(r.q)) err('g4', r.id, 'pregunta vacía');
  if (!Array.isArray(r.o) || r.o.length !== 4) { err('g4', r.id, 'no tiene 4 opciones'); continue; }
  if (r.o.some(o => !nonEmpty(String(o)))) err('g4', r.id, 'opción vacía');
  if (new Set(r.o.map(fold)).size !== 4) err('g4', r.id, `opciones repetidas: ${r.o.join(' / ')}`);
  if (!Number.isInteger(r.a) || r.a < 0 || r.a > 3) err('g4', r.id, 'índice de respuesta no válido');
  if (!nonEmpty(r.x) && !/^g4-(f?n|m|p|q|r|s|dp|pt)/.test(r.id)) warn('g4', r.id, 'sin explicación');
}
duplicates('g4', g4, r => fold(r.o?.[r.a]).replace(/^(el|la|los|las|en) /, ''));

// ¿Dónde ocurre? (g2): 4 países distintos y la respuesta no aparece en el enunciado.
const g2 = QBANK.g2; uniqueIds('g2', g2);
for (const r of g2) {
  if (!nonEmpty(r.q)) err('g2', r.id, 'pregunta vacía');
  if (!Array.isArray(r.o) || r.o.length !== 4 || r.o.some(o => !Array.isArray(o) || !nonEmpty(o[0]) || !/^[A-Z]{2}$/.test(o[1] || ''))) { err('g2', r.id, 'opciones mal formadas (deben ser 4 pares [país, ISO])'); continue; }
  if (new Set(r.o.map(o => o[1])).size !== 4) err('g2', r.id, `países repetidos: ${r.o.map(o => o[1]).join(',')}`);
  if (!Number.isInteger(r.a) || r.a < 0 || r.a > 3) { err('g2', r.id, 'índice de respuesta no válido'); continue; }
  const name = fold(r.o[r.a][0]);
  if (name.length > 3 && new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(fold(r.q))) err('g2', r.id, `el enunciado dice la respuesta («${r.o[r.a][0]}»)`);
}
duplicates('g2', g2, r => r.o?.[r.a]?.[1]);

// Dos verdades (g1): 3 frases, índice de la mentira válido.
const g1 = QBANK.g1; uniqueIds('g1', g1);
for (const r of g1) {
  if (!nonEmpty(r.country) || !/^[A-Z]{2}$/.test(r.iso || '')) err('g1', r.id, 'país o ISO no válido');
  if (!Array.isArray(r.s) || r.s.length !== 3 || r.s.some(x => !nonEmpty(x))) { err('g1', r.id, 'no tiene 3 frases'); continue; }
  if (new Set(r.s.map(fold)).size !== 3) err('g1', r.id, 'frases repetidas');
  if (!Number.isInteger(r.lie) || r.lie < 0 || r.lie > 2) err('g1', r.id, 'índice de la mentira no válido');
}
{ const seen = new Map(); for (const r of g1) { const k = r.iso + '|' + [...r.s].map(fold).sort().join('|'); if (seen.has(k)) err('g1', r.id, `misma ronda que ${seen.get(k)}`); seen.set(k, r.id); } }

// Ojímetro (g3): número positivo, unidad, y sin preguntas repetidas.
const g3 = QBANK.g3; uniqueIds('g3', g3);
for (const r of g3) {
  if (!nonEmpty(r.q)) err('g3', r.id, 'pregunta vacía');
  if (!(typeof r.a === 'number' && Number.isFinite(r.a) && r.a > 0)) err('g3', r.id, `respuesta no válida: ${r.a}`);
  if (!nonEmpty(r.u)) err('g3', r.id, 'sin unidad');
  if (!nonEmpty(r.cat)) err('g3', r.id, 'sin categoría');
}
// En el Ojímetro la «respuesta» es la unidad + el número redondeado a 2 cifras significativas
duplicates('g3', g3, r => r.u + ':' + Number(r.a).toPrecision(2));
uniqueIds('g11', QBANK.g11);
// «Mayor o menor»: etiquetas sin cifras ni paréntesis, y cada elemento con al menos 3 rivales comparables en su grupo
{
  const byG = {};
  for (const r of QBANK.g11) (byG[r.g] ||= []).push(r);
  for (const r of QBANK.g11) {
    if (/[\d()\[\]]/.test(r.q.replace(/^K2$/, 'K'))) err('g11', r.id, `la etiqueta lleva cifras o paréntesis: ${r.q}`);
    if (!(r.a > 0)) err('g11', r.id, 'valor no válido');
    const n = byG[r.g].filter(o => o !== r && Math.max(o.a, r.a) / Math.min(o.a, r.a) >= 1.3 && Math.max(o.a, r.a) / Math.min(o.a, r.a) <= 100).length;
    if (n < 3) err('g11', r.id, `pocos rivales comparables (${n}): ${r.q}`);
  }
}


// «¿Dónde ocurre?»: el enunciado no debe nombrar el país, su gentilicio ni su capital (delata la respuesta).
// Revisados a mano y aceptados: la lengua o el pueblo es la propia pista (guaraní, maorí) y un apellido (Aragonés).
const LEAK_OK = new Set(['g2-g295', 'g2-g297', 'g2-g309']);
const LEAK = {
'Afganistán':['afgan','kabul','talibán','taliban'],'Alemania':['alemán','aleman','alemana','berlín','berlin','germán'],'Arabia Saudí':['saudí','saudi','árabe saudí','riad','la meca','medina'],'Argentina':['argentin','buenos aires'],'Armenia':['armeni','ereván','erevan'],'Australia':['austral','canberra','sídney','sidney'],'Austria':['austríac','austriac','viena'],'Bahamas':['bahame','nassau'],'Bangladés':['bangladesí','bangladesi','bengalí','daca'],'Bolivia':['bolivian','la paz','sucre'],'Bosnia y Herzegovina':['bosni','sarajevo','herzegovin'],'Brasil':['brasileñ','brasile','brasilia','portugués de brasil'],'Bulgaria':['búlgar','bulgar','sofía'],'Bután':['butan','timbu','timbú'],'Bélgica':['belga','bruselas'],'Camboya':['camboyan','jemer','khmer','nom pen','angkor'],'Camerún':['camerun','yaundé','yaunde'],'Canadá':['canadiens','canadiense','ottawa','quebec','quebé'],'Catar':['catarí','catari','doha'],'Chequia':['checo','checa','praga','bohemi'],'Chile':['chilen','santiago de chile'],'China':['chino','china','pekín','pekin','beijing'],'Colombia':['colombian','bogotá','bogota'],'Corea del Norte':['norcorean','pionyang','corea'],'Corea del Sur':['surcorean','seúl','seul','corea'],'Costa Rica':['costarric','san josé'],'Cuba':['cuban','la habana'],'Dinamarca':['danés','danes','dinamarqu','copenhague'],'Ecuador':['ecuatorian','quito'],'Egipto':['egipci','egipt','el cairo'],'El Salvador':['salvadoreñ','san salvador'],'Emiratos Árabes Unidos':['emirat','abu dabi','dubái','dubai'],'España':['español','espanol','españa','madrid','castellan','catalu','catalán','catalan','andaluc','vasc','galleg','galici','valencian','canari','balear','aragon','navarr','asturi','cántabr','extremeñ','murcian','riojan'],'Estados Unidos':['estadounid','norteamerican','washington','eeuu','ee. uu','americano'],'Estonia':['eston','tallin'],'Etiopía':['etíope','etiope','adís abeba','adis abeba'],'Filipinas':['filipin','manila','tagalo'],'Finlandia':['finlandés','finlandes','finés','fines','finland','helsinki'],'Francia':['francés','frances','francesa','parís','paris','galo','gala'],'Gambia':['gambian','banjul'],'Georgia':['georgian','tiflis','tbilisi'],'Ghana':['ghanes','acra'],'Grecia':['griego','griega','atenas','heleno'],'Guatemala':['guatemalte'],'Haití':['haitian','puerto príncipe','criollo haitiano'],'Hungría':['húngar','hungar','budapest','magiar'],'India':['indio','india','nueva delhi','hindú','hindu','hindi'],'Indonesia':['indonesi','yakarta'],'Irak':['iraquí','iraqui','bagdad'],'Irlanda':['irland','dublín','dublin'],'Irán':['iraní','irani','persa','teherán','teheran'],'Islandia':['island','reikiavik'],'Israel':['israel','jerusalén','jerusalen','hebreo'],'Italia':['italian','italiano','roma','itálic'],'Japón':['japon','japonés','nipón','tokio','tokyo'],'Kazajistán':['kazajo','kazaj','astaná','astana','nursultán'],'Kenia':['kenia','keniat','nairobi'],'Libia':['libi','trípoli','tripoli'],'Liechtenstein':['liechtenstein','vaduz'],'Lituania':['lituan','vilna'],'Líbano':['libanes','libanés','beirut'],'Madagascar':['malgache','antananarivo'],'Micronesia':['micrones'],'Mongolia':['mongol','ulán bator','ulan bator'],'México':['mexican','mexic','ciudad de méxico'],'Namibia':['namibi','windhoek'],'Noruega':['noruego','noruega','oslo','vikingo'],'Nueva Zelanda':['neozeland','zelandés','zelandes','maorí','maori','wellington'],'Pakistán':['pakistan','islamabad'],'Palaos':['palaos','palauan'],'Panamá':['panameñ','panama'],'Paraguay':['paraguay','asunción','guaraní','guarani'],'Países Bajos':['neerland','holand','holandés','ámsterdam','amsterdam','neerlandés','la haya'],'Perú':['peruan','lima','inca'],'Polonia':['polac','polaco','polonia','varsovia'],'Portugal':['portugu','lisboa'],'Reino Unido':['británic','britanic','inglés','ingles','inglaterra','londres','escoc','galés','gales','británico','reino unido'],'República Dominicana':['dominican','santo domingo'],'Ruanda':['ruandés','ruandes','kigali'],'Rumanía':['rumano','rumana','bucarest'],'Rusia':['rus','moscú','moscu','soviét','sovie'],'Samoa':['samoan','apia'],'Senegal':['senegal','dakar'],'Singapur':['singapur'],'Sudáfrica':['sudafrican','pretoria','ciudad del cabo','apartheid'],'Sudán del Sur':['sudan','yuba'],'Suecia':['sueco','sueca','suecia','estocolmo'],'Suiza':['suizo','suiza','berna','ginebra'],'Tailandia':['tailand','tailandés','bangkok','siam'],'Tanzania':['tanzan','dodoma','zanzíbar','zanzibar'],'Turkmenistán':['turkmen','asjabad'],'Turquía':['turco','turca','turquía','ankara','estambul','otomano'],'Túnez':['tunecino','tunez','túnez','túnez'],'Ucrania':['ucrani','kiev','kyiv'],'Uruguay':['uruguay','montevideo'],'Vanuatu':['vanuat','port vila'],'Venezuela':['venezolan','caracas'],'Vietnam':['vietnam','hanói','hanoi']};

for (const r of g2) {
  if (LEAK_OK.has(r.id)) continue;
  const ans = r.o[r.a][0], terms = LEAK[ans];
  if (!terms) { warn('g2', r.id, `sin lista de términos para «${ans}»`); continue; }
  const q = fold(r.q), hit = terms.map(fold).filter(t => q.includes(t));
  if (hit.length) err('g2', r.id, `el enunciado delata la respuesta «${ans}» (${hit.join(', ')})`);
}

// Repetida con otras palabras o a la inversa (vale para lotes futuros): misma respuesta («Goya» = «Francisco de Goya») y enunciado parecido.
const stems = t => new Set([...words(t)].map(w => w.slice(0, 5)));
const same = (a, b) => a === b || (Math.min(a.length, b.length) > 3 && (a.endsWith(' ' + b) || b.endsWith(' ' + a)));
for (const [g, rows, ans] of [['g2', g2, r => r.o[r.a][1]], ['g4', g4, r => fold(r.o[r.a]).replace(/^(el|la|los|las|en|de) /, '')]]) {
  const S = rows.map(r => stems(r.q)), A = rows.map(ans);
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
    if (!same(A[i], A[j]) || OK_PAIRS.has(rows[i].id + '|' + rows[j].id)) continue;
    const s = jac(S[i], S[j]);
    if (s >= 0.75) err(g, rows[j].id, `repite a ${rows[i].id} con otras palabras (respuesta «${A[i]}», ${s.toFixed(2)})`);
    else if (s >= 0.45) warn(g, rows[j].id, `posible repetida de ${rows[i].id} (respuesta «${A[i]}», ${s.toFixed(2)})`);
  }
}
// Datos que caducan: «actual», «a día de hoy»… sin decir hasta qué año.
for (const [g, rows] of [['g2', g2], ['g3', g3], ['g4', g4]]) for (const r of rows) {
  if (/(actualmente|a dia de hoy|hoy en dia|hasta ahora|este ano|el ano pasado)/.test(fold(r.q)) && !/\b20\d\d\b/.test(r.q)) err(g, r.id, `dato que caduca sin año: ${r.q}`);
}
// Trivia: el enunciado no puede contener la respuesta.
for (const r of g4) {
  const a = fold(r.o[r.a]).replace(/^(el|la|los|las|un|una) /, '');
  if (a.length > 4 && new RegExp(`(^|[^a-z0-9])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(fold(r.q))) warn('g4', r.id, `el enunciado contiene la respuesta («${r.o[r.a]}»)`);
}

// Equilibrio: ninguna categoría debería ser más de la mitad del juego.
const balance = {};
for (const [g, rows] of [['g2', g2], ['g3', g3], ['g4', g4]]) {
  const c = {}; for (const r of rows) c[r.cat] = (c[r.cat] || 0) + 1; balance[g] = c;
  for (const [k, n] of Object.entries(c)) if (n / rows.length > 0.5) warn(g, k, `categoría con el ${Math.round(100 * n / rows.length)} % del juego`);
}

const counts = Object.fromEntries(Object.entries(QBANK).map(([g, r]) => [g, r.length]));
console.log('Bancos:', JSON.stringify(counts));
if (process.argv.includes('--verbose')) console.log('Categorías:', JSON.stringify(balance));
if (warns.length) console.log(`\n${warns.length} avisos (revisar a mano):\n  ` + warns.slice(0, process.argv.includes('--verbose') ? 1e9 : 15).join('\n  ') + (warns.length > 15 && !process.argv.includes('--verbose') ? `\n  … (${warns.length - 15} más con --verbose)` : ''));
if (errors.length) { console.error(`\n${errors.length} ERRORES:\n  ` + errors.join('\n  ')); process.exit(1); }
console.log('\nSin errores.');
