/* Bancos de preguntas: solo datos, sin React, para poder comprobarlos con check-banks.mjs */
import { G1 } from './data1.js';
import { G1B } from './data1b.js';
import { G2 } from './data2.js';
import { G2B } from './data2b.js';
import { G3 } from './data3.js';
import { G4 } from './data4.js';
import { G4B } from './data4b.js';
import { DROP_G4, G4H, G2H } from './data_hard.js';
import { G4D } from './data_trivia2.js';
import { G1D } from './data_dos2.js';
import { G4E } from './data_trivia3.js';
import { G4F } from './data_trivia4.js';
import { G4G } from './data_trivia5.js';
import { G4H2 } from './data_trivia6.js';
import { G4I } from './data_nuevo1.js';
import { G4K } from './data_nuevo3.js';
import { G1I, G2I, G3I } from './data_nuevo2.js';
import { G1F } from './data_dos4.js';
import { G1G } from './data_dos5.js';
import { G1H } from './data_dos6.js';
import { G1J } from './data_dos7.js';
import { G3G } from './data_more5.js';
import { G3H } from './data_more7.js';
import { G3J } from './data_oji2.js';
import { G3_SHORT } from './data_oji_short.js';
import { G2G } from './data_more6.js';
import { G2F, G3F } from './data_more4.js';
import { G1E } from './data_dos3.js';
import { G2E, G3E, G2_DROP, G2_FIX } from './data_more3.js';
import { G1C, G2C, G3C, G4C } from './data_more.js';

import { G11M, G11N } from './data_mm.js';
import { G1W, G2W, G3W, G4W } from './data_semanal.js';
import { G4FB } from './data_futbol.js';
import { G1M, g2Tanda, G4M, G4N, G4F10, g2Rep, G4R, G3R, G1S, G4S, g2T2, G3S, G4DP } from './data_lotes2.js';
import { G4PT } from './data_puntos.js';
import { G4L, G4LF, G1L, g2Lote, G3L } from './data_lotes.js';
import { G23 } from './data_quien.js';
import { revisar } from './revisar.js';
const G3ALL = G3.concat(G3C, G3E, G3F, G3G, G3H, G3J, G3I, G3W, G3L, G3R, G3S);
const G11 = G11M.concat(G11N);
// nombre de país por ISO, tal como ya se escribe en «¿Dónde ocurre?»
const NOMBRES = Object.fromEntries([G2, G2B, G2H, G2C, G2E, G2F, G2G, G2I, G2W].flat().flatMap(r => (r.o || []).map(([n, iso]) => [iso, n])));
const G2L = g2Lote(NOMBRES);
const G2M = g2Tanda(NOMBRES);
const G2R = g2Rep(NOMBRES);
const G2S = g2T2(NOMBRES);
// preguntas repetidas (misma pregunta con otro id) detectadas al revisar el banco
const DUP_G4 = new Set(["g4-d23", "g4-d24", "g4-d41", "g4-d43", "g4-d44", "g4-d45", "g4-d55", "g4-d58", "g4-e014", "g4-e100", "g4-f023", "g4-f028", "g4-f034", "g4-f036", "g4-f063", "g4-f098", "g4-f118", "g4-f165", "g4-g036", "g4-g037", "g4-g076", "g4-g095", "g4-g102", "g4-g116", "g4-g123", "g4-g134", "g4-g181", "g4-g240", "g4-h002", "g4-h003", "g4-h009", "g4-h018", "g4-h024", "g4-h026", "g4-h034", "g4-h036", "g4-h077", "g4-h084", "g4-h103", "g4-h105", "g4-h106", "g4-h108", "g4-h110", "g4-h117", "g4-h122", "g4-h129", "g4-h137", "g4-h138", "g4-h139", "g4-h162", "g4-h177", "g4-h179"]);
// Correcciones tras el control de calidad (check-banks.mjs): duplicados y enunciados que daban la respuesta
const QC_DROP = new Set(['g3-f045', 'g3-f040', 'g3-h222', 'g4-g044', 'g4-h134', 'g4-h136', 'g4-h157', 'g2-g226', 'g2-g272', 'g2-g278', 'g2-g281', 'g4-g196', 'g2-g358', 'g2-g302', 'g2-g247', 'g2-g354', 'g2-g346', 'g3-g196', 'g3-g072', 'g3-g063', 'g3-h024', 'g3-h260',
  'g2-g308', 'g3-g209', 'g3-f074', 'g3-f039', 'g3-g273', 'g3-g274', 'g3-h103', 'g3-g281', 'g3-h082', 'g3-g217']);
const QC_FIX = {
  "g3-h019": "¿Cuántos años pasaron entre el Gran Cisma de Oriente y las tesis de Lutero?",
  "g3-h035": "¿Cuántos años duró la Reconquista, desde Covadonga hasta la caída de Granada?",
  "g3-h036": "¿Cuántos años pasaron entre Augusto, primer emperador romano, y la caída de Roma en Occidente?",
  "g3-h061": "¿Cuántos litros de agua tiene como mínimo una piscina olímpica?",
  "g3-h121": "¿Cuántas veces más largo es un conejo que una hormiga?",
  "g3-h122": "¿Cuántas veces más pesa un conejo que una hormiga?",
  "g3-h123": "¿Cuántas veces más pesa un elefante africano que una persona?",
  "g3-h124": "¿Cuántas veces más pesa una ballena azul que un elefante africano?",
  "g3-h125": "¿Cuántos ratones pesan lo mismo que un elefante africano?",
  "g3-h126": "¿Cuántas hormigas pesan lo mismo que una persona adulta?",
  "g3-h127": "¿Cuántas veces más pesa un oso polar macho que una persona?",
  "g3-h128": "¿Cuántas veces más larga es una ballena azul que un tiburón blanco?",
  "g3-h129": "¿Cuántas veces más alta es una jirafa adulta que una persona?",
  "g3-h130": "¿Cuántas veces más rápido corre un guepardo que Usain Bolt en su punta?",
  "g3-h143": "¿Cuántas veces más ancho es un pelo humano que un glóbulo rojo?",
  "g3-h145": "¿Cuántas veces más largo es el Nilo que el Támesis?",
  "g3-h146": "¿Cuántas veces cabe España en Rusia?",
  "g3-h147": "¿Cuántas veces cabe España en Brasil?",
  "g3-h148": "¿Cuántas veces más alto es el Everest que la torre Eiffel?",
  "g3-h149": "¿Cuántas veces más alto es el Burj Khalifa que la Giralda?",
  "g3-h150": "¿Cuántas veces más pesa un coche medio que una bicicleta?",
  "g3-h151": "¿Cuántas veces más rápido va un avión comercial que un coche en autopista?",
  "g3-h152": "¿Cuántas veces más rápido va la Estación Espacial Internacional que un avión comercial?",
  "g3-h156": "¿Cuántas veces más grande es Asia que Europa?",
  "g3-h157": "¿Cuántos campos de fútbol caben en un kilómetro cuadrado?",
  "g3-h158": "¿Cuántos campos de fútbol caben en la Ciudad del Vaticano?",
  "g3-h159": "¿Cuántas personas cabrían de pie en un campo de fútbol, a 4 por metro cuadrado?",
  "g3-h160": "¿Cuántas gotas de agua hay en un litro?",
  "g3-h161": "¿Cuántos folios A4 pesan un kilo?",
  "g3-h163": "¿Cuántas veces más caliente está la superficie del Sol que el agua hirviendo?",
  "g3-h197": "¿Cuántas veces más pesa un caballo que un gato doméstico?",
  "g3-h198": "¿Cuántas veces más pesa una vaca que una gallina?",
  "g3-h199": "¿Cuántas veces más largo es un cocodrilo marino macho que una lagartija?",
  "g3-h200": "¿Cuántas veces más grande (de largo) es una ballena azul que una persona?",
  "g3-h201": "¿Cuántas veces más largo es un tren AVE que un autobús urbano?",
  "g3-h202": "¿Cuántas veces más pesa un avión Airbus A380 al despegue que un coche?",
  "g3-h203": "¿Cuántas veces más rápido va un AVE que una persona andando?",
  "g3-h204": "¿Cuántas veces más rápido corre un guepardo que una tortuga terrestre?",
  "g3-h205": "¿Cuántas veces más rápido nada un pez vela que Michael Phelps?",
  "g3-h206": "¿Cuántas veces más profunda es la fosa de las Marianas que la altura de la torre Eiffel?",
  "g3-h207": "¿Cuántas veces más larga es la Gran Muralla china con todas sus ramas que la península ibérica de norte a sur?",
  "g3-h208": "¿Cuántas veces cabe la Tierra a lo largo de la distancia a la Luna?",
  "g3-h209": "¿Cuántas veces más poblada está China que España?",
  "g3-h210": "¿Cuántas veces más habitantes tiene Madrid capital que Soria capital?",
  "g3-h211": "¿Cuántas veces es mayor la superficie de Australia que la de Nueva Zelanda?",
  "g3-h212": "¿Cuántas veces más agua lleva el Amazonas en su desembocadura que el Ebro?",
  "g3-h213": "¿Cuántas veces más pesa un litro de mercurio que un litro de agua?",
  "g3-h214": "¿Cuántas veces más energía tiene una tableta de chocolate de 100 g que una manzana?",
  "g3-h215": "¿Cuántos plátanos equivalen en calorías a una hamburguesa doble con queso de comida rápida?",
  "g3-h216": "¿Cuántas veces vive más una tortuga gigante que un perro?",
  "g3-h217": "¿Cuántas veces vive más una persona que un ratón doméstico?",
  "g3-h218": "¿Cuántas veces vive más una abeja reina que una obrera en verano?",
  "g3-h219": "¿Cuántas veces dura más la gestación de una elefanta que la de una coneja?",
  "g3-h220": "¿Cuántas veces dura más un embarazo humano que el de una rata?",
  "g3-h223": "¿Cuántas veces late el corazón a lo largo de una vida de 80 años?",
  "g3-h226": "¿Cuántos años tardaría la sonda Voyager 1 en llegar a Próxima Centauri?",
  "g3-h227": "¿Cuántos folios A4 apilados hacen falta para alcanzar un metro de altura?",
  "g3-h229": "¿Cuántas piscinas olímpicas se llenarían con el agua que bebe Madrid en un día?",
  "g3-h230": "¿Cuántas personas en fila harían falta para cubrir la distancia de un maratón?",
  "g3-h231": "¿Cuántos balones de fútbol puestos en fila cubren el largo de un campo de fútbol?",
  "g3-h232": "¿Cuántas veces cabría la población de Islandia en la de España?",
  "g3-h249": "¿Cuántos metros cuadrados mide una plaza de aparcamiento estándar en España?",
  "g3-h264": "¿Cuántos años duró el Imperio bizantino tras la caída de Roma en Occidente?",
  "g3-h265": "¿Cuántos años duró el Imperio otomano?",
  'g2-e11': "En 1494 dos potencias ibéricas firmaron un tratado en una pequeña villa de la meseta para repartirse el Nuevo Mundo.",
  'g2-g023': "En 1812 el ejército de Napoleón, el mayor de su época, fue destruido en su retirada por el frío y la falta de suministros.",
  'g2-g025': "En 1945 Truman, Churchill y Stalin se reunieron en el palacio Cecilienhof, en la conferencia de Potsdam.",
  'g2-g040': "En 2001 unos aviones secuestrados fueron estrellados contra las Torres Gemelas y el Pentágono.",
  'g2-g046': "En 1815 se produjo la derrota final de Napoleón en el pueblo de Waterloo.",
  'g2-g048': "En 1415 se libró la batalla de Azincourt, en la que un ejército inglés derrotó a otro mucho mayor.",
  'g2-g052': "En 1532 un conquistador capturó al emperador Atahualpa en la ciudad de Cajamarca.",
  'g2-g061': "En 1873 se proclamó la Primera República, que duró menos de dos años.",
  'g2-g114': "En 1453 cayó Constantinopla, capital de un imperio milenario, tras el asedio del sultán Mehmed II.",
  'g2-g119': "En 1805 Nelson derrotó a una flota combinada frente al cabo de Trafalgar.",
  'g2-g136': "En 1994 se celebraron las primeras elecciones multirraciales, que ganó Nelson Mandela.",
  'g2-g248': "En 1811 se declaró la independencia en la ciudad natal de Simón Bolívar.",
  'g2-g265': "En 1796 Edward Jenner puso en marcha la primera vacuna contra la viruela.",
  'g2-g266': "En 1885 Louis Pasteur probó con éxito la vacuna contra la rabia.",
  'g2-g269': "En 1895 Wilhelm Röntgen descubrió los rayos X.",
  'g2-g298': "Su única lengua oficial es una lengua nórdica casi inalterada desde la Edad Media.",
  'g2-g332': "El 11 de septiembre es la Diada, la fiesta nacional de una región con lengua propia y parlamento autónomo.",
  'g2-g342': "En 1968 los tanques del Pacto de Varsovia acabaron con las reformas de Alexander Dubček.",
  'g2-g350': "En 1949 se proclamó la República Popular, con Mao Zedong al frente.",
  'g2-g166': 'En 1941 un ataque aéreo japonés por sorpresa contra la base naval de Pearl Harbor hizo entrar en la guerra a este país.',
  'g2-g191': 'Fue el último país europeo en conceder el voto a las mujeres, en 1984.',
  'g2-g204': 'El 26 de enero es fiesta nacional: recuerda la llegada de la Primera Flota británica en 1788.',
  'g2-g214': 'El 6 de agosto se celebra la independencia de este país andino, proclamada en 1825.',
  'g2-g227': 'En 1861 se proclamó un reino unificado bajo el rey de Cerdeña, Víctor Manuel II.',
};
// quita muletillas sin información («aproximadamente», «más o menos», «de media»)
const SHORT_TXT = {
'¿Qué profundidad tiene el punto más hondo de la fosa de las Marianas?': '¿Qué profundidad tiene la fosa de las Marianas?',
'¿Cuánto mide el Mulhacén, el pico más alto de la península ibérica?': '¿Cuánto mide el Mulhacén?',
'¿A cuántos metros bajo el nivel del mar está la orilla del mar Muerto?': '¿A cuántos metros bajo el mar está la orilla del mar Muerto?',
'¿Cuántas personas vivían en el mundo a mediados de 2024 según la ONU?': '¿Cuántas personas había en el mundo a mediados de 2024?',
'¿Qué altura tiene la Estatua de la Libertad contando el pedestal?': '¿Cuánto mide la Estatua de la Libertad con pedestal?',
'¿A qué altitud está el centro de La Paz, sede del Gobierno de Bolivia?': '¿A qué altitud está el centro de La Paz?',
'¿Cuál es la superficie de la Francia metropolitana (sin ultramar)?': '¿Qué superficie tiene la Francia metropolitana?',
'¿Cuánto mide el túnel ferroviario de base de San Gotardo, en Suiza?': '¿Cuánto mide el túnel de base de San Gotardo?',
'¿Qué altura tiene la estatua del Cristo Redentor, sin el pedestal?': '¿Cuánto mide el Cristo Redentor, sin pedestal?',
'¿Cuántos días terrestres dura un día en Venus (una rotación completa)?': '¿Cuántos días terrestres dura una rotación de Venus?',
'¿Qué altura tiene la Estatua de la Libertad, de la base a la antorcha?': '¿Cuánto mide la Estatua de la Libertad, de la base a la antorcha?',
'¿Cuánto mide la Gran Muralla china, según el último estudio oficial?': '¿Cuánto mide la Gran Muralla china?',
'¿Cuál es la aceleración de la gravedad en la superficie de la Tierra?': '¿Cuál es la gravedad en la superficie de la Tierra?',
'¿Qué porcentaje de la superficie de la Tierra está cubierto de agua?': '¿Qué porcentaje de la Tierra es agua?',
'¿Cuánto mide de largo el puente de Öresund, entre Dinamarca y Suecia?': '¿Cuánto mide el puente de Öresund?',
'¿Cuántos metros alcanza el árbol más alto del mundo, una secuoya?': '¿Cuánto mide el árbol más alto del mundo?',
'¿Cuántos papas ha tenido la Iglesia católica, contando a León XIV?': '¿Cuántos papas ha habido, con León XIV?',
'¿Cuántos hombres iban en las tres naves del primer viaje de Colón?': '¿Cuántos hombres iban en el primer viaje de Colón?',
'¿Cuántos días tardó Colón en llegar a América desde La Gomera en 1492?': '¿Cuántos días tardó Colón de La Gomera a América?',
'¿Cuántos hombres partieron en la expedición de Magallanes en 1519?': '¿Cuántos hombres partieron con Magallanes?',
'¿Cuántos comités olímpicos nacionales participaron en París 2024?': '¿Cuántos comités olímpicos compitieron en París 2024?',
};
const trimQ = q => SHORT_TXT[q] || q.replace(/,? (aproximadamente|más o menos|de media)(?=[,?])/g, '').replace(/ (aproximadamente|más o menos) /g, ' ').replace(/\s+\?/g, '?');
const qc = rows => rows.filter(r => !QC_DROP.has(r.id)).map(r => { const q = G3_SHORT[r.id] || QC_FIX[r.id]; const o = q ? { ...r, q } : r; return /^g3-/.test(o.id) ? { ...o, q: trimQ(o.q) } : o; });
const RAW = { g23: G23, g11: G11, g1: G1J.concat(G1W, G1L, G1M, G1S), g2: G2.concat(G2B, G2H, G2C, G2E, G2F, G2G, G2I, G2W, G2L, G2M, G2R, G2S).filter(r => !G2_DROP.has(r.id)).map(r => G2_FIX[r.id] ? { ...r, q: G2_FIX[r.id] } : r), g3: G3ALL, g4: G4.concat(G4B).filter(r => !DROP_G4.has(r.id)).concat(G4H, G4C, G4D, G4E, G4F, G4G, G4H2, G4I, G4K, G4W).filter(r => !DUP_G4.has(r.id)).concat(G4FB, G4L, G4LF, G4M, G4N, G4F10, G4R, G4S, G4DP, G4PT) };
export const QBANK = Object.fromEntries(Object.entries(RAW).map(([g, rows]) => [g, revisar(g, qc(rows))]));
export const QCOUNT = Object.fromEntries(Object.entries(QBANK).map(([g, rows]) => [g, rows.length]));
