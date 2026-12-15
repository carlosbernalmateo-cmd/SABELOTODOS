// JUEGO 1 · Dos verdades y una mentira (Geografía avanzada)
// lie = índice (0-2) de la afirmación FALSA en `s`.
export const G1 = [
{id:'g1-01',country:'España',iso:'ES',continent:'Europa',difficulty:'Alta',s:[
 'La Isla de los Faisanes, en el río Bidasoa, cambia de administración entre España y Francia cada seis meses.',
 'Llívia es un enclave español completamente rodeado por territorio de Andorra.',
 'España tiene territorio en África continental, no solo islas: Ceuta y Melilla.'],lie:1,
 x:'Llívia es un enclave español, pero está rodeado por Francia (Cerdaña francesa), no por Andorra. Quedó separada porque el Tratado de los Pirineos (1659) cedía a Francia «los pueblos» de la Cerdaña y Llívia tenía rango de villa. La Isla de los Faisanes es un condominio cuya administración se alterna cada seis meses.'},
{id:'g1-02',country:'Francia',iso:'FR',continent:'Europa',difficulty:'Alta',s:[
 'Contando sus territorios de ultramar, es el país con más husos horarios del mundo (12).',
 'Tiene frontera terrestre con los Países Bajos.',
 'La Guayana Francesa usa una moneda propia distinta del euro.'],lie:2,
 x:'La Guayana Francesa es una región ultraperiférica de la UE y usa el euro. Francia sí tiene frontera con los Países Bajos: en la isla caribeña de San Martín. Y sus territorios repartidos por todos los océanos le dan 12 husos horarios (13 si se cuenta la reclamación antártica).'},
{id:'g1-03',country:'China',iso:'CN',continent:'Asia',difficulty:'Alta',s:[
 'Usa un único huso horario oficial pese a abarcar unos cinco husos geográficos.',
 'Tiene frontera terrestre con 14 países, empatada con Rusia como récord mundial.',
 'Pekín es la ciudad más poblada del país.'],lie:2,
 x:'Shanghái supera a Pekín en población urbana. China usa la hora de Pekín (UTC+8) en todo el territorio, y sus 14 vecinos terrestres la empatan con Rusia en el récord.'},
{id:'g1-04',country:'Rusia',iso:'RU',continent:'Europa / Asia',difficulty:'Alta',s:[
 'Kaliningrado no tiene conexión terrestre con el resto de Rusia.',
 'Tiene 11 husos horarios.',
 'Es el país con más vecinos terrestres del mundo: 17.'],lie:2,
 x:'Rusia limita con 14 países reconocidos (Noruega, Finlandia, Estonia, Letonia, Lituania, Polonia, Bielorrusia, Ucrania, Georgia, Azerbaiyán, Kazajistán, China, Mongolia y Corea del Norte), igual que China. Kaliningrado es un exclave entre Polonia y Lituania.'},
{id:'g1-05',country:'Kazajistán',iso:'KZ',continent:'Asia',difficulty:'Alta',s:[
 'Es el país sin litoral más grande del mundo.',
 'Trasladó su capital de Almaty a Astaná en 1997.',
 'Tiene una frontera terrestre corta con Afganistán.'],lie:2,
 x:'Kazajistán no limita con Afganistán: entre ambos están Uzbekistán, Turkmenistán y Tayikistán. Sí es el mayor país sin litoral (el Caspio es un mar cerrado) y movió la capital a Astaná en 1997.'},
{id:'g1-06',country:'Uzbekistán',iso:'UZ',continent:'Asia',difficulty:'Alta',s:[
 'Es uno de los dos únicos países «doblemente sin litoral», junto a Liechtenstein.',
 'Tiene frontera terrestre con Afganistán.',
 'Tiene frontera terrestre con China.'],lie:2,
 x:'Uzbekistán no toca China: Kirguistán y Tayikistán quedan en medio. Doblemente sin litoral significa que todos sus vecinos tampoco tienen costa. Su frontera con Afganistán, junto al Amu Daria, mide unos 140 km.'},
{id:'g1-07',country:'Chile',iso:'CL',continent:'América del Sur',difficulty:'Alta',s:[
 'El desierto de Atacama es el desierto no polar más árido del mundo.',
 'Rapa Nui (Isla de Pascua) pertenece administrativamente a la región de Valparaíso.',
 'Tiene una frontera terrestre corta con Ecuador.'],lie:2,
 x:'Chile limita solo con Perú, Bolivia y Argentina; Perú lo separa de Ecuador. Rapa Nui forma parte de la región de Valparaíso pese a estar a unos 3.500 km.'},
{id:'g1-08',country:'Bolivia',iso:'BO',continent:'América del Sur',difficulty:'Alta',s:[
 'Tiene una capital constitucional (Sucre) y otra sede de gobierno (La Paz).',
 'Mantiene una Armada pese a no tener costa.',
 'Perdió su salida al mar en la Guerra del Chaco contra Paraguay.'],lie:2,
 x:'Bolivia perdió el litoral en la Guerra del Pacífico (1879-1884) contra Chile. La Guerra del Chaco (1932-1935) fue contra Paraguay, pero por el territorio del Chaco. La Armada boliviana patrulla el lago Titicaca y los ríos.'},
{id:'g1-09',country:'Paraguay',iso:'PY',continent:'América del Sur',difficulty:'Alta',s:[
 'Su bandera tiene un escudo distinto en el anverso y en el reverso.',
 'Junto a Bolivia, es uno de los dos países sudamericanos sin litoral.',
 'El guaraní es cooficial, pero lo habla menos del 20 % de la población.'],lie:2,
 x:'El guaraní lo habla la gran mayoría de los paraguayos (en torno al 70 % o más, según los censos), un caso único en América de lengua indígena mayoritaria. La bandera lleva el escudo nacional en una cara y el sello de Hacienda en la otra.'},
{id:'g1-10',country:'Nepal',iso:'NP',continent:'Asia',difficulty:'Alta',s:[
 'Su bandera es la única bandera nacional no rectangular.',
 'Su hora oficial es UTC+5:45.',
 'Tiene una frontera terrestre corta con Bangladés.'],lie:2,
 x:'Nepal no limita con Bangladés: el corredor de Siliguri (India), de unos 20-25 km de ancho, los separa. Nepal solo limita con India y China. Su huso de +5:45 es uno de los pocos desplazados 45 minutos.'},
{id:'g1-11',country:'India',iso:'IN',continent:'Asia',difficulty:'Alta',s:[
 'Usa un único huso horario, UTC+5:30, para todo el país.',
 'Bangladés solo limita por tierra con India y Myanmar.',
 'El hindi es la única lengua oficial reconocida en su Constitución.'],lie:2,
 x:'A nivel de la Unión, el hindi y el inglés son lenguas oficiales, y la Constitución reconoce 22 lenguas en su Octava Lista. India rodea a Bangladés salvo por un tramo de frontera con Myanmar y su costa.'},
{id:'g1-12',country:'Indonesia',iso:'ID',continent:'Asia',difficulty:'Alta',s:[
 'Comparte islas con cuatro países: Malasia, Brunéi, Papúa Nueva Guinea y Timor Oriental.',
 'Está trasladando su capital de Yakarta a Nusantara, en Borneo.',
 'Su moneda es el ringgit.'],lie:2,
 x:'La moneda de Indonesia es la rupia; el ringgit es de Malasia. Indonesia comparte Borneo (con Malasia y Brunéi), Nueva Guinea (con Papúa Nueva Guinea) y Timor (con Timor Oriental). Dato en evolución: el traslado de la capital a Nusantara (anunciado en 2019, obras desde 2022) sigue en marcha y su calendario ha cambiado varias veces; verifica el estado actual.'},
{id:'g1-13',country:'Turquía',iso:'TR',continent:'Asia / Europa',difficulty:'Alta',s:[
 'Su única frontera con Azerbaiyán es con el exclave de Najicheván.',
 'Estambul se extiende por dos continentes.',
 'Tiene una frontera terrestre corta con Líbano.'],lie:2,
 x:'Turquía limita con Grecia, Bulgaria, Georgia, Armenia, Azerbaiyán (Najicheván, unos 17 km), Irán, Irak y Siria. Líbano no está entre ellos: limita solo con Siria e Israel.'},
{id:'g1-14',country:'Egipto',iso:'EG',continent:'África / Asia',difficulty:'Alta',s:[
 'Es transcontinental: la península del Sinaí está en Asia.',
 'La gran mayoría de su población vive en el valle y el delta del Nilo, una pequeña fracción del territorio.',
 'La presa de Asuán creó el lago Victoria.'],lie:2,
 x:'La Gran Presa de Asuán creó el lago Nasser (compartido con Sudán, donde se llama lago Nubia). El lago Victoria está entre Uganda, Kenia y Tanzania y es una de las fuentes del Nilo Blanco.'},
{id:'g1-15',country:'Sudáfrica',iso:'ZA',continent:'África',difficulty:'Alta',s:[
 'Tiene tres capitales: Pretoria, Ciudad del Cabo y Bloemfontein.',
 'El cabo Agulhas, su punto más austral, marca por convención la separación entre el Atlántico y el Índico.',
 'Tiene 8 lenguas oficiales.'],lie:2,
 x:'Sudáfrica tenía 11 lenguas oficiales y en 2023 añadió la lengua de signos sudafricana (12). Pretoria es la capital ejecutiva, Ciudad del Cabo la legislativa y Bloemfontein la judicial. Es habitual pensar que el cabo de Buena Esperanza separa los océanos, pero es Agulhas.'},
{id:'g1-16',country:'Lesoto',iso:'LS',continent:'África',difficulty:'Alta',s:[
 'Todo su territorio está por encima de 1.000 m de altitud.',
 'Es uno de los tres estados soberanos totalmente rodeados por otro, junto a San Marino y el Vaticano.',
 'Su capital es Gaborone.'],lie:2,
 x:'La capital de Lesoto es Maseru; Gaborone es la capital de Botsuana. Lesoto tiene el punto más bajo más alto de cualquier país (unos 1.400 m).'},
{id:'g1-17',country:'Etiopía',iso:'ET',continent:'África',difficulty:'Alta',s:[
 'Usa un calendario propio de 13 meses.',
 'Salvo la ocupación italiana de 1936-1941, nunca fue colonizada.',
 'Conserva salida al mar Rojo tras la independencia de Eritrea.'],lie:2,
 x:'Con la independencia de Eritrea (1993), Etiopía quedó sin litoral y desde entonces depende sobre todo del puerto de Yibuti. Su calendario tiene 12 meses de 30 días y un decimotercero de 5 o 6.'},
{id:'g1-18',country:'Namibia',iso:'NA',continent:'África',difficulty:'Alta',s:[
 'La franja de Caprivi da al país acceso al río Zambeze.',
 'El desierto del Namib se considera uno de los más antiguos del mundo.',
 'Fue colonia portuguesa hasta 1975.'],lie:2,
 x:'Namibia fue colonia alemana (África del Sudoeste Alemana), luego la administró Sudáfrica, y se independizó en 1990. Las colonias portuguesas que se independizaron en 1975 fueron Angola y Mozambique, entre otras.'},
{id:'g1-19',country:'Mongolia',iso:'MN',continent:'Asia',difficulty:'Alta',s:[
 'Es el país soberano menos densamente poblado del mundo.',
 'Ulán Bator es la capital más fría del mundo por temperatura media anual.',
 'Tiene una frontera terrestre corta con Kazajistán.'],lie:2,
 x:'Mongolia y Kazajistán no se tocan: los separa una franja de unos 37 km entre Rusia y China. Mongolia solo limita con Rusia y China.'},
{id:'g1-20',country:'Canadá',iso:'CA',continent:'América del Norte',difficulty:'Alta',s:[
 'Tiene la línea de costa más larga del mundo.',
 'Desde 2022 comparte frontera terrestre con Dinamarca en la isla Hans.',
 'Su frontera con EE. UU. discurre íntegramente por tierra firme.'],lie:2,
 x:'Buena parte de la frontera Canadá-EE. UU. pasa por agua: los Grandes Lagos, el río San Lorenzo y estrechos del Pacífico. En 2022 ambos países acordaron dividir la isla Hans, poniendo fin a la «Guerra del Whisky».'},
{id:'g1-21',country:'Estados Unidos',iso:'US',continent:'América del Norte',difficulty:'Alta',s:[
 'Sus puntos más septentrional, más occidental y más oriental (por longitud) están en Alaska.',
 'Point Roberts (Washington) solo es accesible por tierra pasando por Canadá.',
 'Alaska se compró a España en 1867.'],lie:2,
 x:'Alaska se compró al Imperio ruso en 1867 por 7,2 millones de dólares. Las islas Aleutianas cruzan el meridiano 180, por lo que el punto más oriental por longitud también está en Alaska.'},
{id:'g1-22',country:'Japón',iso:'JP',continent:'Asia',difficulty:'Alta',s:[
 'Según el recuento oficial de 2023, tiene más de 14.000 islas.',
 'Su punto más austral, Okinotorishima, se protege con hormigón para que el mar no lo sumerja.',
 'Su Constitución establece expresamente que Tokio es la capital.'],lie:2,
 x:'Ni la Constitución ni ninguna ley designa expresamente a Tokio como capital; lo es de facto por albergar la Dieta, el Gobierno y el Palacio Imperial. El recuento de 2023 dio 14.125 islas.'},
{id:'g1-23',country:'Australia',iso:'AU',continent:'Oceanía',difficulty:'Alta',s:[
 'Tiene más de 10.000 playas.',
 'Canberra se creó como compromiso entre Sídney y Melbourne.',
 'Su territorio antártico reclamado es más pequeño que Tasmania.'],lie:2,
 x:'El Territorio Antártico Australiano es la mayor reclamación antártica: alrededor del 42 % del continente, más extenso que la propia Australia… y muchísimo mayor que Tasmania.'},
{id:'g1-24',country:'Nueva Zelanda',iso:'NZ',continent:'Oceanía',difficulty:'Alta',s:[
 'Fue el primer país autogobernado en conceder el voto a las mujeres, en 1893.',
 'Tiene un topónimo maorí de más de 80 letras, uno de los más largos del mundo.',
 'Su única lengua oficial por ley es el inglés.'],lie:2,
 x:'Por ley, las lenguas oficiales son el maorí (1987) y la lengua de signos neozelandesa (2006). El inglés es la lengua dominante, pero oficial solo de facto.'},
{id:'g1-25',country:'Kiribati',iso:'KI',continent:'Oceanía',difficulty:'Alta',s:[
 'Es el único país situado en los cuatro hemisferios.',
 'En 1995 desplazó la línea internacional de cambio de fecha para que todo el país tuviera el mismo día.',
 'Su capital es Funafuti.'],lie:2,
 x:'La capital de Kiribati es Tarawa (Tarawa Sur); Funafuti es la capital de Tuvalu. Tras el cambio de 1995, las islas Line de Kiribati tienen el huso más adelantado del mundo, UTC+14.'},
{id:'g1-26',country:'Islandia',iso:'IS',continent:'Europa',difficulty:'Alta',s:[
 'No tiene ejército permanente.',
 'La mayoría de los apellidos son patronímicos, no apellidos de familia.',
 'Más de la mitad de su electricidad procede del petróleo.'],lie:2,
 x:'Casi toda la electricidad de Islandia es renovable, principalmente hidroeléctrica y geotérmica. Es miembro de la OTAN pese a no tener fuerzas armadas permanentes.'},
{id:'g1-27',country:'Noruega',iso:'NO',continent:'Europa',difficulty:'Alta',s:[
 'Tiene frontera terrestre con Rusia.',
 'El Tratado de Svalbard permite a ciudadanos de los países firmantes residir y trabajar allí en igualdad de condiciones.',
 'Es miembro de la Unión Europea desde 1994.'],lie:2,
 x:'Noruega rechazó la adhesión a la UE en referéndum dos veces (1972 y 1994). Participa en el mercado único a través del Espacio Económico Europeo y en Schengen.'},
{id:'g1-28',country:'Finlandia',iso:'FI',continent:'Europa',difficulty:'Alta',s:[
 'Las islas Åland son autónomas y oficialmente monolingües en sueco.',
 'Tiene alrededor de 188.000 lagos.',
 'Su punto más alto supera los 2.000 m.'],lie:2,
 x:'El punto más alto de Finlandia está en la ladera del monte Halti, a unos 1.324 m (la cima está en Noruega). Finlandia es un país mayoritariamente llano.'},
{id:'g1-29',country:'Países Bajos',iso:'NL',continent:'Europa',difficulty:'Alta',s:[
 'En Baarle-Nassau hay enclaves belgas, y dentro de algunos de ellos hay enclaves neerlandeses.',
 'Ámsterdam es la capital constitucional, pero el Gobierno y el Parlamento están en La Haya.',
 'Su punto más alto en Europa, el Vaalserberg, mide unos 822 m.'],lie:2,
 x:'El Vaalserberg mide unos 322 m. El punto más alto de todo el Reino de los Países Bajos es el monte Scenery, en la isla caribeña de Saba (887 m).'},
{id:'g1-30',country:'Italia',iso:'IT',continent:'Europa',difficulty:'Alta',s:[
 'Contiene dos estados soberanos dentro de su territorio: el Vaticano y San Marino.',
 'Campione d’Italia es un enclave italiano rodeado por Suiza.',
 'Tiene frontera terrestre con Croacia.'],lie:2,
 x:'Italia limita con Francia, Suiza, Austria y Eslovenia (además de San Marino y el Vaticano). Eslovenia la separa de Croacia en Istria.'},
{id:'g1-31',country:'Alemania',iso:'DE',continent:'Europa',difficulty:'Alta',s:[
 'Büsingen am Hochrhein es un enclave alemán rodeado por Suiza.',
 'La sede del Gobierno se trasladó de Bonn a Berlín tras la reunificación.',
 'Tiene frontera terrestre con 8 países.'],lie:2,
 x:'Alemania limita con 9 países: Dinamarca, Polonia, Chequia, Austria, Suiza, Francia, Luxemburgo, Bélgica y Países Bajos. Büsingen usa el franco suizo y está en la unión aduanera suiza.'},
{id:'g1-32',country:'Reino Unido',iso:'GB',continent:'Europa',difficulty:'Alta',s:[
 'Tiene frontera terrestre con Chipre a través de las bases soberanas de Akrotiri y Dhekelia.',
 'No tiene una constitución codificada en un único documento.',
 'Escocia tiene su propia moneda oficial, distinta de la libra esterlina.'],lie:2,
 x:'Escocia usa la libra esterlina. Tres bancos escoceses emiten sus propios billetes, pero son libras esterlinas, no una moneda distinta. Las bases de Akrotiri y Dhekelia son territorio británico en Chipre.'},
{id:'g1-33',country:'Portugal',iso:'PT',continent:'Europa',difficulty:'Alta',s:[
 'Su frontera con España es de las más antiguas de Europa; en lo esencial data del Tratado de Alcañices (1297).',
 'Las Azores se asientan sobre la dorsal mesoatlántica.',
 'Portugal reconoce oficialmente la soberanía española sobre Olivenza.'],lie:2,
 x:'Portugal no reconoce oficialmente la soberanía española sobre Olivenza, administrada por España desde 1801. Es una disputa latente, sin conflicto activo.'},
{id:'g1-34',country:'Dinamarca',iso:'DK',continent:'Europa',difficulty:'Alta',s:[
 'Groenlandia forma parte del Reino de Dinamarca.',
 'Su bandera, el Dannebrog, se considera la bandera nacional más antigua en uso continuo.',
 'Groenlandia es miembro de la Unión Europea.'],lie:2,
 x:'Groenlandia salió de las Comunidades Europeas en 1985 tras un referéndum (es el único territorio que lo ha hecho antes del Brexit). Hoy es un País y Territorio de Ultramar asociado a la UE.'},
{id:'g1-35',country:'Brasil',iso:'BR',continent:'América del Sur',difficulty:'Alta',s:[
 'Limita con todos los países de Sudamérica excepto Chile y Ecuador.',
 'Brasilia se inauguró como capital en 1960.',
 'Tiene frontera terrestre con 12 países.'],lie:2,
 x:'Brasil tiene 10 vecinos: Uruguay, Argentina, Paraguay, Bolivia, Perú, Colombia, Venezuela, Guyana, Surinam y Francia (por la Guayana Francesa).'},
{id:'g1-36',country:'Argentina',iso:'AR',continent:'América del Sur',difficulty:'Alta',s:[
 'El Aconcagua es la montaña más alta fuera de Asia.',
 'Ushuaia se considera una de las ciudades más australes del mundo.',
 'Su reclamación antártica no se solapa con la de ningún otro país.'],lie:2,
 x:'La reclamación antártica argentina se solapa con la de Chile y con la del Reino Unido. Todas están congeladas por el Tratado Antártico de 1959.'},
{id:'g1-37',country:'Perú',iso:'PE',continent:'América del Sur',difficulty:'Alta',s:[
 'Comparte el lago Titicaca con Bolivia.',
 'La fuente más lejana del Amazonas se sitúa en los Andes peruanos.',
 'Machu Picchu está en el departamento de Puno.'],lie:2,
 x:'Machu Picchu está en la región de Cusco. Puno es la región del lago Titicaca. La fuente más lejana del Amazonas suele situarse en la zona del nevado Mismi o la cordillera de Chila (Arequipa), aunque hay propuestas alternativas.'},
{id:'g1-38',country:'México',iso:'MX',continent:'América del Norte',difficulty:'Alta',s:[
 'Tiene 32 entidades federativas: 31 estados y la Ciudad de México.',
 'Limita por tierra con Estados Unidos, Guatemala y Belice.',
 'Su nombre oficial es «República Mexicana».'],lie:2,
 x:'El nombre oficial según la Constitución es «Estados Unidos Mexicanos». «República Mexicana» es una forma habitual pero no oficial.'},
{id:'g1-39',country:'Panamá',iso:'PA',continent:'América Central',difficulty:'Alta',s:[
 'El dólar estadounidense es de curso legal, junto al balboa.',
 'Al cruzar el canal del Atlántico al Pacífico, el barco avanza en general hacia el sureste.',
 'El canal funciona a nivel del mar, sin esclusas.'],lie:2,
 x:'El canal de Panamá usa esclusas que elevan los barcos unos 26 m hasta el lago Gatún. Por la forma del istmo, la entrada del Pacífico queda al sureste de la del Atlántico.'},
{id:'g1-40',country:'Malta',iso:'MT',continent:'Europa',difficulty:'Alta',s:[
 'Es el estado miembro más pequeño de la Unión Europea.',
 'El maltés es la única lengua semítica oficial de la UE.',
 'Fue colonia británica hasta 1990.'],lie:2,
 x:'Malta se independizó del Reino Unido en 1964 y se convirtió en república en 1974. La última base británica cerró en 1979.'}
];
