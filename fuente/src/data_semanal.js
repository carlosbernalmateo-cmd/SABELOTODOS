// Lote semanal (21-dic-2026): Dos verdades, ¿Dónde ocurre?, Ojímetro y Trivia.
// PENDIENTE DE VERIFICAR: escritas de memoria, sin contrastar con fuentes (pv:true).
// En cada banco la respuesta correcta va primera (a:0) y el juego baraja.

// ---- Dos verdades (g1): país, ISO, continente, verdad, verdad, mentira, explicación. La mentira rota de posición.
const R1 = [
  ['Mónaco', 'MC', 'Europa', 'Lo gobierna la familia Grimaldi desde 1297.', 'Ingresó en la ONU en 1993.', 'Tiene frontera terrestre con Francia y con Italia.', 'Solo limita por tierra con Francia.'],
  ['Bolivia', 'BO', 'América del Sur', 'Perdió su salida al mar en la guerra del Pacífico.', 'Tiene dos capitales: una constitucional y otra sede del gobierno.', 'Su moneda es el sol.', 'Su moneda es el boliviano; el sol es la de Perú.'],
  ['Chile', 'CL', 'América del Sur', 'Es el país más largo de la Tierra de norte a sur.', 'Su desierto de Atacama es de los más áridos del mundo.', 'Ganó el Mundial de fútbol de 1962, que organizó.', 'Fue tercero en 1962; ganó Brasil.'],
  ['India', 'IN', 'Asia', 'Obtuvo la independencia del Reino Unido en 1947.', 'Nueva Delhi se inauguró oficialmente como capital en 1931.', 'Su Constitución entró en vigor en 1850.', 'Entró en vigor el 26 de enero de 1950.'],
  ['Kenia', 'KE', 'África', 'El ecuador cruza su territorio.', 'Su montaña más alta da nombre al país.', 'Tiene costa en el océano Atlántico.', 'Su costa es del océano Índico.'],
  ['Cuba', 'CU', 'América del Norte', 'Es la mayor isla del Caribe.', 'La Habana fue fundada por los españoles en el siglo XVI.', 'España le concedió la independencia en 1798.', 'España cedió Cuba tras la guerra de 1898.'],
  ['Camerún', 'CM', 'África', 'A veces se le llama «África en miniatura» por su diversidad.', 'Comparte frontera con Nigeria.', 'Su capital es Duala.', 'Su capital es Yaundé; Duala es la ciudad más poblada.'],
  ['Venezuela', 'VE', 'América del Sur', 'Alberga el Salto Ángel, la mayor caída de agua ininterrumpida del mundo.', 'Su nombre se asocia a «pequeña Venecia».', 'Limita por tierra con Perú.', 'Limita con Colombia, Brasil y Guyana.'],
  ['Austria', 'AT', 'Europa', 'Declaró su neutralidad perpetua en 1955.', 'Es miembro de la Unión Europea desde 1995.', 'Tiene costa en el mar Adriático.', 'No tiene salida al mar.'],
  ['Uruguay', 'UY', 'América del Sur', 'Ganó el primer Mundial de fútbol, en 1930, siendo anfitrión.', 'Fue pionero en regular el mercado del cannabis, en 2013.', 'Ha ganado cuatro Mundiales de fútbol.', 'Ha ganado dos: 1930 y 1950.'],
  ['Rumanía', 'RO', 'Europa', 'Su Palacio del Parlamento es de los edificios administrativos más grandes del mundo.', 'Entró en la Unión Europea en 2007.', 'Su moneda es el euro.', 'Su moneda es el leu.'],
  ['Paraguay', 'PY', 'América del Sur', 'Es uno de los dos países sudamericanos sin salida al mar.', 'Tiene dos lenguas oficiales: español y guaraní.', 'Su capital es Encarnación.', 'Su capital es Asunción.'],
  ['Arabia Saudí', 'SA', 'Asia', 'Alberga las ciudades santas de La Meca y Medina.', 'No tiene ríos permanentes.', 'Las mujeres pueden conducir legalmente desde 1998.', 'Se les permitió conducir en 2018.'],
  ['Italia', 'IT', 'Europa', 'Rodea a dos estados enclavados: San Marino y el Vaticano.', 'El Reino de Italia se proclamó en 1861.', 'Adoptó el euro en 1992.', 'El euro entró en circulación en 2002.'],
  ['Alemania', 'DE', 'Europa', 'Limita por tierra con nueve países.', 'La reunificación oficial fue en 1990.', 'Tiene costa en el mar Mediterráneo.', 'Solo tiene costa en el mar del Norte y el Báltico.'],
  ['Colombia', 'CO', 'América del Sur', 'Tiene costa en el mar Caribe y en el océano Pacífico.', 'Bogotá está a unos 2.600 m de altitud.', 'Su moneda es el bolívar.', 'Su moneda es el peso colombiano.'],
  ['Ecuador', 'EC', 'América del Sur', 'Las islas Galápagos le pertenecen.', 'Su nombre alude a la línea del ecuador.', 'Tiene frontera terrestre con Chile.', 'Limita solo con Colombia y Perú.'],
  ['Kazajistán', 'KZ', 'Asia', 'Es el mayor país del mundo sin salida al mar.', 'El cosmódromo de Baikonur está en su territorio.', 'Su capital es Almaty.', 'La capital es Astaná; Almaty es la ciudad más grande.'],
  ['Marruecos', 'MA', 'África', 'Tiene costa en el Atlántico y en el Mediterráneo.', 'Su capital es Rabat.', 'Es miembro de la Unión Europea.', 'Solicitó el ingreso en 1987 y fue rechazado; no es miembro.'],
  ['Libia', 'LY', 'África', 'Gran parte de su territorio es desierto.', 'Limita por tierra con seis países.', 'Tiene costa en el mar Rojo.', 'Su costa es mediterránea.'],
  ['Irán', 'IR', 'Asia', 'Tiene costa en el mar Caspio y en el golfo Pérsico.', 'Es república islámica desde 1979.', 'Su lengua mayoritaria es el árabe.', 'La mayoritaria es el persa.'],
  ['Indonesia', 'ID', 'Asia', 'El ecuador atraviesa su territorio.', 'Es el mayor archipiélago del mundo.', 'Fue colonia portuguesa hasta 1945.', 'Fue colonia neerlandesa.'],
  ['Filipinas', 'PH', 'Asia', 'Fue colonia española durante más de tres siglos.', 'Su nombre honra a Felipe II.', 'Su capital es Cebú.', 'Su capital es Manila.'],
  ['Líbano', 'LB', 'Asia', 'Un cedro aparece en su bandera.', 'Su capital es Beirut.', 'Limita por tierra con Jordania.', 'Limita con Siria e Israel.'],
  ['Jamaica', 'JM', 'América del Norte', 'Su lengua oficial es el inglés.', 'Se independizó del Reino Unido en 1962.', 'Pertenece a las Antillas Menores.', 'Es una de las Antillas Mayores.'],
  ['Croacia', 'HR', 'Europa', 'Tiene más de mil islas e islotes.', 'Ingresó en la Unión Europea en 2013.', 'Adoptó el euro en 2003.', 'Lo adoptó en 2023.'],
  ['Chipre', 'CY', 'Europa', 'Es una isla del Mediterráneo oriental.', 'Ingresó en la Unión Europea en 2004.', 'Su capital, Nicosia, no está dividida.', 'Nicosia está dividida por una zona de separación.'],
  ['Afganistán', 'AF', 'Asia', 'No tiene salida al mar.', 'Limita con China.', 'Su capital es Kandahar.', 'La capital es Kabul.'],
  ['Malta', 'MT', 'Europa', 'Tiene dos lenguas oficiales: maltés e inglés.', 'Ingresó en la Unión Europea en 2004.', 'Es la isla más grande del Mediterráneo.', 'La mayor es Sicilia.'],
  ['Argelia', 'DZ', 'África', 'Es el país más grande de África desde 2011.', 'Se independizó de Francia en 1962.', 'Su capital es Orán.', 'Su capital es Argel.'],
];
export const G1W = R1.map(([country, iso, continent, t1, t2, lie, x], i) => {
  const s = [t1, t2]; const k = i % 3; s.splice(k, 0, lie);
  return { id: 'g1-w' + String(i + 1).padStart(3, '0'), country, iso, continent, difficulty: 'Alta', s, lie: k, x: 'La mentira: «' + lie + '» ' + x, pv: true };
});

// ---- ¿Dónde ocurre? (g2)
const D = (n, cat, q, o, x) => ({ id: 'g2-w' + String(n).padStart(3, '0'), cat, difficulty: 'Alta', q, o, a: 0, x, pv: true });
export const G2W = [
D(1,'Suceso histórico','En 1960 se inauguró una capital planificada en el interior, trazada con forma de avión.',[['Brasil','BR'],['Argentina','AR'],['México','MX'],['Colombia','CO']],'Es Brasilia, diseñada por Lúcio Costa y Oscar Niemeyer.'),
D(2,'Suceso histórico','En 1978 se firmaron unos acuerdos en Camp David que llevaron al primer tratado de paz de Israel con un país árabe.',[['Egipto','EG'],['Jordania','JO'],['Siria','SY'],['Líbano','LB']],'El tratado se firmó en 1979.'),
D(3,'Suceso histórico','En 1991 la erupción del monte Pinatubo fue una de las mayores del siglo XX.',[['Filipinas','PH'],['Indonesia','ID'],['Japón','JP'],['Papúa Nueva Guinea','PG']],'Está en la isla de Luzón.'),
D(4,'Suceso histórico','En 1883 la erupción del Krakatoa se oyó a más de 4.500 km de distancia.',[['Indonesia','ID'],['Filipinas','PH'],['Malasia','MY'],['Japón','JP']],'El volcán está en el estrecho de la Sonda.'),
D(5,'Suceso histórico','En 1980 el país dejó de llamarse Rodesia al lograr la independencia.',[['Zimbabue','ZW'],['Zambia','ZM'],['Malaui','MW'],['Mozambique','MZ']],'Su primer primer ministro fue Robert Mugabe.'),
D(6,'Suceso histórico','En 1994 se celebraron las primeras elecciones con voto de todas las razas y ganó un hombre que había pasado 27 años preso.',[['Sudáfrica','ZA'],['Namibia','NA'],['Zimbabue','ZW'],['Botsuana','BW']],'Nelson Mandela fue elegido presidente.'),
D(7,'Suceso histórico','En 1948 abolió su ejército por decisión de su presidente de facto, José Figueres.',[['Costa Rica','CR'],['Panamá','PA'],['Nicaragua','NI'],['Honduras','HN']],'La abolición quedó recogida en la Constitución de 1949.'),
D(8,'Suceso histórico','En 1932 se inauguró un puente de arco de acero sobre una bahía, apodado «la percha».',[['Australia','AU'],['Nueva Zelanda','NZ'],['Sudáfrica','ZA'],['Canadá','CA']],'Es el puente de la bahía de Sídney.'),
D(9,'Tradición','En este país está el lago más profundo del mundo, con más de 1.600 m.',[['Rusia','RU'],['Kazajistán','KZ'],['Canadá','CA'],['Tanzania','TZ']],'Es el lago Baikal, en Siberia.'),
D(10,'Suceso histórico','En 1954 la batalla de Dien Bien Phu puso fin al dominio colonial francés en la región.',[['Vietnam','VN'],['Laos','LA'],['Camboya','KH'],['Argelia','DZ']],'Llevó a los Acuerdos de Ginebra.'),
D(11,'Suceso histórico','En 1992 comenzó el asedio más largo de una capital en la guerra moderna, de casi cuatro años.',[['Bosnia y Herzegovina','BA'],['Croacia','HR'],['Serbia','RS'],['Macedonia del Norte','MK']],'Fue el asedio de Sarajevo.'),
D(12,'Suceso histórico','En 1815 Napoleón fue derrotado definitivamente en la batalla de Waterloo.',[['Bélgica','BE'],['Francia','FR'],['Países Bajos','NL'],['Alemania','DE']],'Waterloo está al sur de Bruselas.'),
D(14,'Suceso histórico','En 1953 una expedición británica llegó por primera vez a la cima de la montaña que se alza en su frontera con China.',[['Nepal','NP'],['India','IN'],['Bután','BT'],['Pakistán','PK']],'Edmund Hillary y Tenzing Norgay subieron al Everest.'),
D(15,'Suceso histórico','En 1975 cientos de miles de civiles cruzaron la frontera en la «Marcha Verde» hacia el Sáhara Occidental.',[['Marruecos','MA'],['Argelia','DZ'],['Mauritania','MR'],['Túnez','TN']],'La convocó el rey Hasán II.'),
D(16,'Tradición','La capital de los nabateos, tallada en roca rosada, es una de las nuevas siete maravillas del mundo.',[['Jordania','JO'],['Arabia Saudí','SA'],['Siria','SY'],['Egipto','EG']],'Es Petra.'),
D(17,'Suceso histórico','En 1979 el monarca huyó del país y el líder religioso regresó del exilio.',[['Irán','IR'],['Irak','IQ'],['Turquía','TR'],['Afganistán','AF']],'El sah se marchó en enero y el ayatolá Jomeini volvió en febrero.'),
D(18,'Tradición','Las pirámides de Meroe, más numerosas que las de Egipto, se alzan en este país.',[['Sudán','SD'],['Egipto','EG'],['Etiopía','ET'],['Libia','LY']],'Fueron construidas por el reino de Kush.'),
D(19,'Tradición','Tombuctú fue un gran centro de saber islámico en la Edad Media.',[['Mali','ML'],['Níger','NE'],['Mauritania','MR'],['Senegal','SN']],'Alberga manuscritos de siglos de antigüedad.'),
D(20,'Suceso histórico','En 1915 tropas aliadas, entre ellas australianas y neozelandesas, desembarcaron en la península de Galípoli.',[['Turquía','TR'],['Grecia','GR'],['Bulgaria','BG'],['Egipto','EG']],'Galípoli está en los Dardanelos.'),
D(21,'Ley vigente','En 1893 fue el primer país del mundo en conceder el voto femenino en elecciones nacionales.',[['Nueva Zelanda','NZ'],['Australia','AU'],['Reino Unido','GB'],['Finlandia','FI']],'Australia lo hizo en 1902 y Finlandia en 1906.'),
D(22,'Suceso histórico','En 1991 trasladó su capital desde la antigua capital costera a una ciudad planificada en el centro.',[['Nigeria','NG'],['Ghana','GH'],['Camerún','CM'],['Costa de Marfil','CI']],'La nueva capital es Abuya.'),
D(23,'Suceso histórico','En 1997 trasladó su capital desde la ciudad más grande del país a una urbe en mitad de la estepa.',[['Kazajistán','KZ'],['Uzbekistán','UZ'],['Kirguistán','KG'],['Mongolia','MN']],'Pasó de Almaty a Astaná.'),
D(24,'Suceso histórico','En 1991 vivió una «guerra de diez días» tras declarar su independencia.',[['Eslovenia','SI'],['Croacia','HR'],['Macedonia del Norte','MK'],['Bosnia y Herzegovina','BA']],'Se separó de Yugoslavia.'),
D(25,'Suceso histórico','En 1990 logró la independencia tras décadas bajo administración sudafricana.',[['Namibia','NA'],['Angola','AO'],['Botsuana','BW'],['Mozambique','MZ']],'Su capital es Windhoek.'),
D(26,'Suceso histórico','En 1974 una revolución militar casi sin víctimas, simbolizada por los claveles, puso fin a una dictadura.',[['Portugal','PT'],['España','ES'],['Grecia','GR'],['Italia','IT']],'Fue la Revolución de los Claveles.'),
D(27,'Suceso histórico','En 2003 la «Revolución de las Rosas» derribó al presidente Eduard Shevardnadze.',[['Georgia','GE'],['Armenia','AM'],['Azerbaiyán','AZ'],['Ucrania','UA']],'Los manifestantes entraron en el Parlamento con rosas en la mano.'),
D(28,'Suceso histórico','En 2005 las protestas por el asesinato del ex primer ministro Rafik Hariri forzaron la retirada de las tropas sirias.',[['Líbano','LB'],['Siria','SY'],['Irak','IQ'],['Jordania','JO']],'Se la llamó la Revolución de los Cedros.'),
D(29,'Suceso histórico','En 1975 las tropas de Pol Pot tomaron la capital y vaciaron las ciudades.',[['Camboya','KH'],['Laos','LA'],['Vietnam','VN'],['Birmania','MM']],'Fue el inicio del régimen de Pol Pot.'),
D(30,'Suceso histórico','En 1960 se registró cerca de Valdivia el mayor terremoto jamás medido, de magnitud 9,5.',[['Chile','CL'],['Perú','PE'],['Argentina','AR'],['Ecuador','EC']],'Provocó un tsunami que cruzó el Pacífico.'),
];

// ---- Ojímetro (g3)
const O = (n, cat, q, u, a, x) => ({ id: 'g3-w' + String(n).padStart(3, '0'), cat, q, u, a, x, pv: true });
export const G3W = [
O(2,'Geografía','¿Cuántos metros mide la caída total del Salto Ángel?','m',979,'Unos 979 m, con una caída libre ininterrumpida de unos 807 m.'),
O(5,'Geografía','¿Cuántos kilómetros cuadrados tiene el lago Titicaca?','km²',8300,'Aproximadamente 8.300 km², compartidos por Perú y Bolivia.'),
O(6,'Geografía','¿Cuántos kilómetros cuadrados tiene Islandia?','km²',103000,'Unos 103.000 km².'),
O(10,'Geografía','¿Cuántos kilómetros cuadrados tiene la isla de Mallorca?','km²',3640,'Unos 3.640 km².'),
O(11,'Geografía','¿Cuántos kilómetros cuadrados tiene Luxemburgo?','km²',2586,'Unos 2.586 km².'),
O(12,'Geografía','¿Cuántos kilómetros cuadrados tiene Cuba?','km²',110000,'Unos 110.000 km², sumando todas sus islas.'),
O(13,'Geografía','¿Cuántos kilómetros cuadrados tiene Canadá?','km²',9985000,'Unos 9,98 millones de km², con sus aguas.'),
O(14,'Espacio','¿Cuántas horas dura un día en Marte, de mediodía a mediodía?','h',24.6,'Unas 24 h y 40 min.'),
O(17,'Espacio','¿A cuántos años luz está la estrella más cercana al Sol?','años luz',4.24,'Próxima Centauri, a unos 4,24 años luz.'),
O(19,'Espacio','¿Cuántos años tiene el universo, según las estimaciones actuales?','años',13800000000,'Unos 13.800 millones de años.'),
O(21,'Física','¿Cuántos kilómetros por segundo hay que alcanzar para escapar de la gravedad terrestre?','km/s',11.2,'Es la velocidad de escape.'),
O(22,'Física','¿Cuántos gramos pesa un centímetro cúbico de oro?','g/cm³',19.3,'El oro es unas 19 veces más denso que el agua.'),
O(23,'Física','¿A cuántos grados Celsius se funde el hierro puro?','°C',1538,'Unos 1.538 °C.'),
O(24,'Construcciones','¿Cuántas toneladas pesa la torre Eiffel?','toneladas',10100,'Unas 10.100 t en total, de las cuales unas 7.300 son de estructura metálica.'),
O(28,'Vida cotidiana','¿Cuántos pasajeros puede llevar como máximo un Airbus A380?','personas',853,'En configuración de una sola clase.'),
O(29,'Geografía','¿Cuántos kilómetros mide el estrecho de Gibraltar en su punto más estrecho?','km',14,'Unos 14 km entre Europa y África.'),
O(30,'Geografía','¿Cuántos kilómetros cuadrados tiene el Vaticano?','km²',0.44,'Unas 44 hectáreas.'),
O(31,'Física','¿A cuántos kilómetros por hora alcanza su velocidad máxima el maglev de Shanghái?','km/h',431,'Es un tren de levitación magnética.'),
O(32,'Tierra','¿Cuántos grados Celsius marcó el récord de temperatura máxima en el Valle de la Muerte?','°C',56.7,'Se registró en 1913.'),
O(33,'Animales','¿Cuántos días dura la gestación de una elefanta?','días',645,'Unos 22 meses.'),
O(35,'Construcciones','¿Cuántos metros mide la torre de Pisa?','m',56,'Unos 56 m de altura, con una inclinación de unos 4°.'),
];

// ---- Trivia (g4): correcta primero
const T = (n, cat, q, o, x) => ({ id: 'g4-w' + String(n).padStart(3, '0'), cat, d: 'Difícil', q, o, a: 0, x, pv: true });
export const G4W = [
T(4,'Historia','¿En qué año se firmó la Paz de Westfalia, que puso fin a la Guerra de los Treinta Años?',['1648','1618','1713','1555'],'Se firmó en Münster y Osnabrück.'),
T(8,'Historia','¿Cómo se llamaba la reina de los icenos que se rebeló contra Roma en Britania?',['Boudica','Zenobia','Cartimandua','Cleopatra'],'Su revuelta fue hacia el año 60.'),
T(10,'Arte y cultura','¿Quién es el autor de «El nombre de la rosa»?',['Umberto Eco','Italo Calvino','Primo Levi','Alberto Moravia'],'Se publicó en 1980.'),
T(11,'Arte y cultura','¿Qué compositor escribió la ópera «Tosca»?',['Giacomo Puccini','Giuseppe Verdi','Gioachino Rossini','Vincenzo Bellini'],'Se estrenó en 1900.'),
T(13,'Geografía','¿Qué país tiene costa a la vez en el mar Caspio y en el golfo Pérsico?',['Irán','Turkmenistán','Azerbaiyán','Kazajistán'],'Es el único que tiene costa en ambos.'),
T(14,'Geografía','¿Cuál es el mayor desierto del mundo, contando los polares?',['La Antártida','El Sáhara','El Ártico','El Gobi'],'Es un desierto por sus escasas precipitaciones.'),
T(18,'Geografía','¿Cuál es la capital de Botsuana?',['Gaborone','Windhoek','Lusaka','Maseru'],'Está cerca de la frontera con Sudáfrica.'),
T(19,'Curiosidades','¿Qué selección ganó el primer Mundial de fútbol femenino, en 1991?',['Estados Unidos','Noruega','Alemania','China'],'Se jugó en China.'),
T(20,'Curiosidades','¿Quién ganó el maratón olímpico de Roma 1960 corriendo descalzo?',['Abebe Bikila','Emil Zátopek','Haile Gebrselassie','Frank Shorter'],'Era etíope.'),
T(21,'Arte y cultura','¿Quién dirigió la película «Stalker» (1979)?',['Andréi Tarkovski','Serguéi Eisenstein','Nikita Mijalkov','Andréi Zviáguintsev'],'Se basa en una novela de los hermanos Strugatski.'),
T(22,'Arte y cultura','¿Quién dirigió «Los siete samuráis»?',['Akira Kurosawa','Yasujiro Ozu','Kenji Mizoguchi','Hayao Miyazaki'],'Es de 1954.'),
T(25,'Ciencia','¿Qué gas compone la mayor parte de la atmósfera de Venus?',['Dióxido de carbono','Nitrógeno','Metano','Oxígeno'],'Es cerca del 96 %.'),
T(27,'Ciencia','¿Qué matemático demostró en 1994-1995 el último teorema de Fermat?',['Andrew Wiles','Grigori Perelman','Terence Tao','Paul Erdős'],'La demostración tardó más de 350 años en llegar.'),
T(28,'Historia','¿En qué año se promulgó la Constitución de Cádiz, «La Pepa»?',['1812','1808','1820','1837'],'Fue el 19 de marzo.'),
T(29,'Historia','¿Qué rey de Castilla fue apodado «el Sabio»?',['Alfonso X','Alfonso VIII','Fernando III','Sancho IV'],'Impulsó la Escuela de Traductores de Toledo.'),
];

// ---- Reposición: preguntas añadidas tras descartar las que ya estaban en el banco
G2W.push(
D(31,'Suceso histórico','En 1867 vendió a Estados Unidos un enorme territorio del noroeste de América por 7,2 millones de dólares.',[['Rusia','RU'],['Reino Unido','GB'],['Canadá','CA'],['Dinamarca','DK']],'Fue la compra de Alaska.'),
D(32,'Suceso histórico','En 1986 las protestas pacíficas de la «Revolución del Poder Popular» derrocaron al dictador Ferdinand Marcos.',[['Filipinas','PH'],['Indonesia','ID'],['Tailandia','TH'],['Corea del Sur','KR']],'Marcos huyó a Hawái.'),
);
G3W.push(
O(38,'Geografía','¿Cuántos kilómetros cuadrados tiene Madagascar?','km²',587000,'Es la cuarta isla más grande del mundo.'),
O(41,'Física','¿A cuántos grados Celsius se funde el plomo?','°C',327,'Unos 327 °C.'),
O(42,'Física','¿Cuántos gramos pesa un centímetro cúbico de mercurio?','g/cm³',13.6,'Es unas 13,6 veces más denso que el agua.'),
O(43,'Animales','¿A cuántos kilómetros por hora se ha medido un halcón peregrino en picado?','km/h',389,'Es el animal más rápido conocido en picado.'),
O(47,'Geografía','¿Cuántos kilómetros cuadrados tiene el lago Victoria?','km²',68800,'Es el mayor lago de África.'),
);
G4W.push(
T(31,'Arte y cultura','¿Quién escribió «Ser y tiempo»?',['Martin Heidegger','Edmund Husserl','Karl Jaspers','Jean-Paul Sartre'],'Se publicó en 1927.'),
T(32,'Geografía','¿Cuál es la capital de Eritrea?',['Asmara','Yibuti','Adís Abeba','Mogadiscio'],'Está a unos 2.300 m de altitud.'),
T(33,'Geografía','¿Cuál es la capital de Kirguistán?',['Biskek','Taskent','Dusambé','Astaná'],'Antes se llamó Frunze.'),
T(34,'Historia','¿Qué papa convocó la Primera Cruzada en 1095?',['Urbano II','Gregorio VII','Inocencio III','Alejandro VI'],'Lo hizo en el Concilio de Clermont.'),
T(35,'Historia','¿Qué emperador romano mandó construir un muro en Britania hacia el año 122?',['Adriano','Trajano','Augusto','Marco Aurelio'],'Hoy se conserva en parte en el norte de Inglaterra.'),
T(36,'Ciencia','¿Qué científico propuso la teoría de la deriva continental en 1912?',['Alfred Wegener','Charles Lyell','James Hutton','Harry Hess'],'Su idea no se aceptó hasta décadas después.'),
T(39,'Arte y cultura','¿Quién dirigió la película muda «Metrópolis» (1927)?',['Fritz Lang','F. W. Murnau','Robert Wiene','G. W. Pabst'],'Es un clásico del expresionismo alemán.'),
T(41,'Arte y cultura','¿Qué compositor escribió el oratorio «El Mesías»?',['Georg Friedrich Händel','Johann Sebastian Bach','Joseph Haydn','Antonio Vivaldi'],'Incluye el famoso «Aleluya».'),
T(43,'Geografía','¿Cuál es la capital de Laos?',['Vientián','Phnom Penh','Hanói','Rangún'],'Está en la orilla del Mekong.'),
T(44,'Historia','¿Qué batalla de 1066 ganó Guillermo el Conquistador?',['Hastings','Stamford Bridge','Agincourt','Bosworth'],'Se libró en octubre de 1066.'),
T(46,'Arte y cultura','¿Quién escribió la tragedia griega «La Orestíada»?',['Esquilo','Sófocles','Eurípides','Aristófanes'],'Es la única trilogía trágica griega conservada completa.'),
T(47,'Historia','¿Qué rey de Francia fue apodado «el Rey Sol»?',['Luis XIV','Luis XIII','Luis XV','Luis XVI'],'Construyó el palacio de Versalles.'),
T(48,'Geografía','¿Cuál es la capital de Mozambique?',['Maputo','Lusaka','Harare','Antananarivo'],'Antes se llamó Lourenço Marques.'),
);

G3W.push(
O(49,'Cuerpo humano','¿Cuántos metros de ADN caben desplegados en el núcleo de una sola célula humana?','m',2,'Unos 2 m, enrollados en un núcleo de pocas micras.'),
O(50,'Cuerpo humano','¿Cuántas neuronas tiene aproximadamente un cerebro humano adulto?','millones',86000,'Unos 86.000 millones, según estimaciones de 2009.'),
O(51,'Espacio','¿A cuántos millones de grados Celsius se estima la temperatura del núcleo del Sol?','millones de °C',15,'Unos 15 millones de °C.'),
O(52,'Construcciones','¿Cuántos metros medía originalmente la Gran Pirámide de Guiza?','m',146.6,'Hoy mide unos 138 m por la pérdida del revestimiento y el vértice.'),
O(53,'Espacio','¿Cuántos millones de kilómetros separan la Tierra de Marte en su máxima aproximación posible?','millones',54.6,'La distancia varía mucho según las órbitas.'),
O(55,'Animales','¿Cuántos metros puede medir como máximo una ballena azul?','m',30,'Los mayores ejemplares rondan los 30 m.'),
O(57,'Animales','¿A cuántos kilómetros por hora puede correr un avestruz?','km/h',70,'Es el ave terrestre más veloz.'),
O(58,'Deporte','¿Cuántos espectadores caben aproximadamente en el estadio Santiago Bernabéu?','personas',81000,'Tras su reforma ronda las 81.000 localidades.'),
);
