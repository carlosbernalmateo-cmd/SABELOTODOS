import { QUITAR_CRONO } from './data_revision.js';
import { HIST3 } from './data_lote9_crono.js';
import { HIST2 } from './data_lote_crono.js';
import { HIST4 } from './data_t2_crono.js';
// Orden cronológico: [suceso, año] (años a. C. en negativo). Solo hechos con fecha comúnmente aceptada.
export const HIST = [
  ['Primeros Juegos Olímpicos de la Antigüedad', -776], ['Fundación legendaria de Roma', -753], ['Batalla de Maratón', -490], ['Batalla de Salamina', -480],
  ['Comienza la guerra del Peloponeso', -431], ['Muerte de Alejandro Magno', -323], ['Fundación de Alejandría', -331], ['Comienza la primera guerra púnica', -264],
  ['Aníbal vence a los romanos en Cannas', -216], ['Destrucción de Cartago', -146], ['Julio César cruza el Rubicón', -49], ['Asesinato de Julio César', -44],
  ['Batalla de Accio', -31], ['Muerte de Cleopatra', -30], ['Augusto, primer emperador romano', -27], ['Muerte del emperador Augusto', 14],
  ['Incendio de Roma bajo Nerón', 64], ['Destrucción del templo de Jerusalén por Tito', 70], ['Erupción del Vesubio que sepulta Pompeya', 79], ['Inauguración del Coliseo', 80],
  ['Edicto de Milán', 313], ['Concilio de Nicea', 325], ['Saqueo de Roma por Alarico', 410], ['Caída del Imperio romano de Occidente', 476],
  ['Hégira de Mahoma a Medina', 622], ['Batalla de Guadalete', 711], ['Batalla de Poitiers', 732], ['Carlomagno es coronado emperador', 800],
  ['Batalla de Hastings', 1066], ['Toma de Jerusalén en la primera cruzada', 1099], ['Firma de la Carta Magna inglesa', 1215], ['Batalla de las Navas de Tolosa', 1212],
  ['Fundación de la Universidad de Salamanca', 1218], ['Jaime I conquista Valencia', 1238], ['Fernando III conquista Sevilla', 1248], ['Comienza la guerra de los Cien Años', 1337],
  ['La peste negra llega a Europa', 1347], ['Juana de Arco muere en la hoguera', 1431], ['Caída de Constantinopla', 1453], ['Primera Biblia impresa por Gutenberg', 1455],
  ['Boda de Isabel y Fernando', 1469], ['Toma de Granada', 1492], ['Colón llega a América', 1492], ['Tratado de Tordesillas', 1494], ['Vasco da Gama llega a la India', 1498],
  ['Muerte de Isabel la Católica', 1504], ['Balboa avista el océano Pacífico', 1513], ['Carlos I, rey de España', 1516], ['Lutero publica sus noventa y cinco tesis', 1517],
  ['Cortés conquista Tenochtitlan', 1521], ['Elcano completa la vuelta al mundo', 1522], ['Batalla de Pavía', 1525], ['Saqueo de Roma por las tropas imperiales', 1527],
  ['Pizarro captura al inca Atahualpa', 1532], ['Copérnico publica su teoría heliocéntrica', 1543], ['Batalla de San Quintín', 1557], ['Batalla de Lepanto', 1571],
  ['Derrota de la Armada Invencible', 1588], ['Muerte de Felipe II', 1598], ['Primera parte del Quijote', 1605], ['Expulsión de los moriscos', 1609], ['Muerte de Cervantes', 1616],
  ['El Mayflower llega a Norteamérica', 1620], ['Condena de Galileo', 1633], ['Paz de Westfalia', 1648], ['Paz de los Pirineos', 1659], ['Gran incendio de Londres', 1666],
  ['Newton publica los Principia', 1687], ['Revolución Gloriosa en Inglaterra', 1688], ['Felipe V, rey de España', 1700], ['Tratado de Utrecht', 1713], ['Carlos III, rey de España', 1759],
  ['Motín de Esquilache', 1766], ['Expulsión de los jesuitas de España', 1767], ['Watt patenta su máquina de vapor', 1769], ['Declaración de independencia de Estados Unidos', 1776],
  ['Toma de la Bastilla', 1789], ['Ejecución de Luis XVI', 1793], ['Jenner prueba la vacuna de la viruela', 1796], ['Napoleón se corona emperador', 1804],
  ['Batalla de Trafalgar', 1805], ['Levantamiento del 2 de mayo en Madrid', 1808], ['Grito de Dolores en México', 1810], ['Constitución de Cádiz', 1812], ['Batalla de Waterloo', 1815],
  ['Independencia de Argentina', 1816], ['Batalla de Ayacucho', 1824], ['Primer ferrocarril público de pasajeros', 1825], ['Muerte de Fernando VII', 1833], ['Primer tren en España, de Barcelona a Mataró', 1848],
  ['Darwin publica El origen de las especies', 1859], ['Proclamación del Reino de Italia', 1861], ['Inauguración del metro de Londres', 1863], ['Fin de la guerra de Secesión estadounidense', 1865],
  ['Apertura del canal de Suez', 1869], ['Proclamación del Imperio alemán', 1871], ['Primera República española', 1873], ['Restauración de Alfonso XII', 1874], ['Bell patenta el teléfono', 1876],
  ['Edison presenta la bombilla', 1879], ['Inauguración de la Torre Eiffel', 1889], ['Primeros Juegos Olímpicos modernos', 1896], ['Desastre del 98', 1898], ['Primer vuelo de los hermanos Wright', 1903],
  ['Einstein publica la relatividad especial', 1905], ['Semana Trágica de Barcelona', 1909], ['Hundimiento del Titanic', 1912], ['Comienza la Primera Guerra Mundial', 1914],
  ['Revolución rusa de octubre', 1917], ['Armisticio de la Primera Guerra Mundial', 1918], ['Dictadura de Primo de Rivera', 1923], ['Fleming descubre la penicilina', 1928],
  ['Crac de la bolsa de Nueva York', 1929], ['Primer Mundial de fútbol', 1930], ['Proclamación de la Segunda República española', 1931], ['Hitler, canciller de Alemania', 1933],
  ['Revolución de Asturias', 1934], ['Comienza la Guerra Civil española', 1936], ['Fin de la Guerra Civil española', 1939], ['Ataque a Pearl Harbor', 1941], ['Desembarco de Normandía', 1944],
  ['Bomba atómica sobre Hiroshima', 1945], ['Primer ordenador ENIAC', 1946], ['Independencia de la India', 1947], ['Fundación del Estado de Israel', 1948],
  ['Proclamación de la República Popular China', 1949], ['Coronación de Isabel II', 1953], ['Descubrimiento de la doble hélice del ADN', 1953], ['Lanzamiento del Sputnik', 1957],
  ['Plan de Estabilización en España', 1959], ['Gagarin, primer hombre en el espacio', 1961], ['Crisis de los misiles de Cuba', 1962], ['Asesinato de Kennedy', 1963], ['Mayo del 68 en París', 1968],
  ['Llegada del hombre a la Luna', 1969], ['Atentado contra Carrero Blanco', 1973], ['Muerte de Franco', 1975], ['Primeras elecciones democráticas en España', 1977], ['Aprobación de la Constitución española', 1978],
  ['Intento de golpe de Estado del 23-F', 1981], ['España ingresa en la OTAN', 1982], ['Accidente nuclear de Chernóbil', 1986], ['España entra en la CEE', 1986], ['Caída del Muro de Berlín', 1989],
  ['Disolución de la Unión Soviética', 1991], ['Juegos Olímpicos de Barcelona', 1992], ['Nace la oveja Dolly', 1996], ['Fundación de Google', 1998], ['Nace el euro como moneda', 1999],
  ['Atentados del 11-S', 2001], ['Entran en circulación los billetes y monedas de euro', 2002], ['Atentados del 11-M en Madrid', 2004], ['Nace Facebook', 2004], ['Nace YouTube', 2005],
  ['Presentación del primer iPhone', 2007], ['Quiebra de Lehman Brothers', 2008], ['España gana el Mundial de fútbol', 2010], ['Abdicación de Juan Carlos I', 2014],
  ['Referéndum del Brexit', 2016], ['La OMS declara la pandemia de COVID-19', 2020],
];

HIST.push(...HIST2.filter(([e]) => !HIST.some(h => h[0] === e)));
HIST.push(...HIST3.filter(([e]) => !HIST.some(h => h[0] === e)));
HIST.push(...HIST4.filter(([e]) => !HIST.some(h => h[0] === e)));
// sucesos retirados en la revisión
HIST.splice(0, HIST.length, ...HIST.filter(([e]) => !QUITAR_CRONO.has(e)));
