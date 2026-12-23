// Dos verdades y una mentira, lotes del 23-dic-2026. Escritas de memoria, sin contrastar con fuentes (pv:true).
// Una por línea: país|ISO|continente|verdad|verdad|mentira|corrección   (continente: E A F N S O)
const T = `
Japón|JP|A|El monte Fuji es un volcán que entró en erupción por última vez a comienzos del siglo XVIII.|Su línea de alta velocidad Tokio-Osaka se estrenó en 1964.|Su emperador ejerce el poder ejecutivo y nombra libremente al primer ministro.|El emperador tiene un papel simbólico; el primer ministro lo designa la Dieta.
Francia|FR|E|Su territorio con ultramar abarca más de diez husos horarios.|Su frontera terrestre más larga es con Brasil.|La torre Eiffel se levantó para la Exposición Universal de 1900.|Fue para la Exposición de 1889.
Italia|IT|E|La Universidad de Bolonia se considera la más antigua de Europa en funcionamiento.|Se convirtió en república tras un referéndum en 1946.|El Vesubio es su volcán activo más alto.|El más alto es el Etna.
Alemania|DE|E|Limita por tierra con nueve países.|Bonn fue la capital de la República Federal.|El Muro de Berlín se levantó en 1948.|Se levantó en 1961.
Reino Unido|GB|E|El metro de Londres es el más antiguo del mundo.|Carece de una constitución recogida en un solo documento.|Gales tiene su propia moneda distinta de la libra.|Usa la libra esterlina.
Portugal|PT|E|Su alianza con Inglaterra se remonta al siglo XIV.|Es uno de los mayores productores de corcho del mundo.|Fue neutral en la Primera Guerra Mundial.|Participó del lado aliado.
Grecia|GR|E|Los primeros Juegos Olímpicos modernos se celebraron en su capital.|Su alfabeto tiene 24 letras.|Creta es la segunda isla más grande del país.|Creta es la mayor; la segunda es Eubea.
Irlanda|IE|E|Tiene dos lenguas oficiales, irlandés e inglés.|El arpa es su emblema oficial.|Forma parte de la OTAN desde 1949.|No es miembro de la OTAN.
Islandia|IS|E|Su parlamento, el Althing, se remonta al año 930.|Gran parte de su calefacción es geotérmica.|Pertenece a la Unión Europea desde 1995.|No pertenece a la UE.
Noruega|NO|E|Entrega el Premio Nobel de la Paz.|Rechazó entrar en la UE en dos referéndums.|Entrega el Premio Nobel de Literatura.|Literatura se concede en Suecia.
Suecia|SE|E|Cambió la circulación de la izquierda a la derecha en 1967.|Mantiene la corona como moneda.|Participó como beligerante en la Segunda Guerra Mundial.|Fue neutral.
Finlandia|FI|E|Fue parte del Imperio ruso como gran ducado autónomo.|Ingresó en la OTAN en 2023.|Su idioma es de la misma familia que el sueco.|El finés es urálico; el sueco, germánico.
Dinamarca|DK|E|Su bandera se cuenta entre las más antiguas en uso.|Groenlandia forma parte de su reino.|Adoptó el euro en 2002.|Conserva la corona danesa.
Países Bajos|NL|E|Buena parte de su territorio está bajo el nivel del mar.|La sede del Gobierno está en La Haya.|La Haya es su capital constitucional.|La capital es Ámsterdam.
Bélgica|BE|E|Tiene tres lenguas oficiales.|El saxofón lo inventó un belga.|Se independizó de Francia en 1830.|Se independizó de los Países Bajos.
Suiza|CH|E|Tiene cuatro lenguas nacionales.|Ingresó en la ONU en 2002.|Las mujeres votan en las elecciones federales desde 1918.|Desde 1971.
Austria|AT|E|Mozart nació en Salzburgo.|Su Constitución recoge la neutralidad permanente desde 1955.|Tiene costa en el mar Adriático.|No tiene litoral.
Polonia|PL|E|Marie Curie nació en su capital.|Desapareció del mapa como Estado durante más de un siglo.|Copérnico nació en Varsovia.|Nació en Toruń.
Chequia|CZ|E|Checoslovaquia se dividió pacíficamente en 1993.|La palabra «robot» la popularizó un escritor checo.|Su moneda es el euro.|Es la corona checa.
Hungría|HU|E|El cubo de Rubik lo inventó un húngaro.|El lago Balaton es el mayor de Europa Central.|Su lengua es eslava.|El húngaro es urálico.
Rumanía|RO|E|Su idioma es una lengua romance.|El delta del Danubio está en su mayor parte en su territorio.|Perteneció a la Unión Soviética como república.|Nunca fue república soviética.
Bulgaria|BG|E|Usa el alfabeto cirílico.|Es un gran productor de aceite de rosa.|Su capital es Plovdiv.|Es Sofía.
Croacia|HR|E|La corbata toma su nombre de soldados croatas.|Adoptó el euro en 2023.|Dubrovnik es su capital.|La capital es Zagreb.
Serbia|RS|E|Nikola Tesla era de etnia serbia.|No tiene salida al mar.|Es miembro de la Unión Europea.|Es candidato, no miembro.
Estonia|EE|E|Permite votar por internet en elecciones nacionales.|Su lengua está emparentada con el finés.|Su capital es Riga.|Es Tallin.
Letonia|LV|E|Su capital es la mayor ciudad de los tres Estados bálticos.|Ingresó en la UE en 2004.|Tiene frontera con Polonia.|No limita con Polonia.
Lituania|LT|E|Fue la primera república soviética en declarar la independencia en 1990.|El Gran Ducado que lleva su nombre llegó hasta el mar Negro.|No tiene salida al mar.|Tiene costa báltica.
Ucrania|UA|E|La central de Chernóbil está en su territorio.|Su bandera representa cielo y campos de trigo.|Su río principal es el Volga.|Es el Dniéper.
Rusia|RU|E|El lago Baikal es el más profundo del mundo.|Abarca once husos horarios.|Los Urales son su punto más alto.|El más alto es el Elbrús, en el Cáucaso.
Turquía|TR|A|Santa Sofía fue iglesia, mezquita y museo, y hoy vuelve a ser mezquita.|Estambul se extiende por dos continentes.|Su capital es Estambul.|Es Ankara.
China|CN|A|Toda su parte continental usa oficialmente una sola hora.|Limita por tierra con catorce países.|La Gran Muralla se construyó entera en una sola dinastía.|Se levantó a lo largo de muchas dinastías.
India|IN|A|El ajedrez tiene su origen más antiguo en esa región.|La rupia es su moneda.|El inglés no tiene ningún estatus oficial.|Es lengua oficial junto al hindi.
Corea del Sur|KR|A|Su alfabeto, el hangul, se creó en el siglo XV.|Organizó los Juegos Olímpicos de 1988.|Comparte frontera terrestre con China.|Su única frontera terrestre es con Corea del Norte.
Tailandia|TH|A|Nunca fue colonia europea.|Su nombre antiguo era Siam.|Conduce por la derecha.|Se conduce por la izquierda.
Vietnam|VN|A|Es uno de los mayores exportadores de café del mundo.|Su escritura actual usa el alfabeto latino.|Fue colonia británica.|Formó parte de la Indochina francesa.
Indonesia|ID|A|Tiene miles de islas.|El dragón de Komodo vive en algunas de sus islas.|Fue colonia portuguesa en su mayor parte hasta 1945.|Fue colonia neerlandesa.
Filipinas|PH|A|Su nombre honra a un rey español.|España la cedió a Estados Unidos en 1898.|Es mayoritariamente musulmana.|Es mayoritariamente católica.
Nepal|NP|A|Su bandera no es rectangular.|Buda nació en la actual Lumbini.|Fue colonia británica.|No fue colonizado.
Bután|BT|A|Mide el progreso con la «Felicidad Nacional Bruta».|La televisión no llegó oficialmente hasta 1999.|Tiene costa en la bahía de Bengala.|No tiene litoral.
Mongolia|MN|A|Es uno de los países con menor densidad de población.|El festival Naadam incluye lucha, arco y carreras de caballos.|Limita con Kazajistán.|No hay frontera; los separa un estrecho tramo entre Rusia y China.
Kazajistán|KZ|A|Alberga el cosmódromo de Baikonur.|Es el mayor país sin salida al mar.|Su capital es Almatý.|La capital es Astaná.
Uzbekistán|UZ|A|Es uno de los dos países doblemente sin litoral.|Bujará y Jiva están en su territorio.|Limita con China.|No limita con China.
Irán|IR|A|El persa es su lengua oficial.|La mayoría de su población es musulmana chií.|La mayoría de su población es árabe.|La mayoría es persa.
Irak|IQ|A|Las ruinas de Babilonia están en su territorio.|El Tigris y el Éufrates lo atraviesan.|No tiene ninguna salida al mar.|Tiene una corta costa en el golfo Pérsico.
Israel|IL|A|El mar Muerto está en su frontera oriental.|El hebreo moderno se revitalizó como lengua hablada.|El río Jordán desemboca en el Mediterráneo.|Desemboca en el mar Muerto.
Jordania|JO|A|Su único puerto marítimo es Áqaba.|Es una monarquía.|Las ruinas de Palmira están en su territorio.|Palmira está en Siria.
Arabia Saudí|SA|A|No tiene ríos permanentes.|Permite conducir a las mujeres desde 2018.|Riad es la ciudad donde nació Mahoma.|Nació en La Meca.
Qatar|QA|A|Organizó el Mundial de fútbol de 2022.|Su única frontera terrestre es con Arabia Saudí.|Fue colonia francesa.|Fue protectorado británico.
Singapur|SG|A|Es una ciudad-Estado.|Se separó de Malasia en 1965.|Su bandera muestra un león.|Muestra una media luna y cinco estrellas.
Sri Lanka|LK|A|Antes se llamaba Ceilán.|Es un gran exportador de té.|La mayoría de su población es hindú.|La mayoría es budista.
Pakistán|PK|A|El K2 está en la frontera de la zona que administra con China.|Se creó en 1947.|Su capital es Karachi.|Es Islamabad.
Bangladés|BD|A|Fue Pakistán Oriental hasta 1971.|Los Sundarbans, gran manglar, se extienden por su territorio.|Limita con China.|No limita con China.
Malasia|MY|A|Parte de su territorio está en la isla de Borneo.|Su monarca se turna entre sultanes de varios estados.|Las torres Petronas están en Johor Bahru.|Están en Kuala Lumpur.
Camboya|KH|A|Su bandera muestra un templo.|El lago Tonlé Sap invierte el sentido de su río según la estación.|Fue colonia neerlandesa.|Fue protectorado francés.
Egipto|EG|F|La península del Sinaí está en Asia.|La Gran Pirámide fue la construcción más alta del mundo durante milenios.|El Nilo lo atraviesa de norte a sur fluyendo hacia el sur.|Fluye hacia el norte.
Marruecos|MA|F|Rabat es su capital.|Tiene costas atlántica y mediterránea.|Fue colonia italiana.|Fue protectorado francés y español.
Argelia|DZ|F|Es el país más extenso de África.|Se independizó de Francia en 1962.|La mayor parte de su población vive en el Sáhara.|Vive en la franja costera del norte.
Etiopía|ET|F|Usa un calendario propio de trece meses.|La sede de la Unión Africana está en su capital.|Tiene puertos en el mar Rojo.|No tiene litoral desde la independencia de Eritrea.
Kenia|KE|F|Su capital es Nairobi.|El suajili es idioma oficial.|El Kilimanjaro está en su territorio.|El Kilimanjaro está en Tanzania.
Tanzania|TZ|F|Zanzíbar forma parte del país.|Su capital oficial es Dodoma.|El lago Victoria está por completo en su territorio.|Lo comparte con Uganda y Kenia.
Nigeria|NG|F|Es el país más poblado de África.|Su industria del cine se conoce como Nollywood.|Su capital es Lagos.|Es Abuya.
Ghana|GH|F|Antes se llamaba Costa de Oro.|El lago Volta es uno de los mayores embalses del mundo.|Fue colonia francesa.|Fue británica.
Senegal|SN|F|Gambia queda casi rodeada por su territorio.|Dakar está en el extremo occidental de África continental.|Su idioma oficial es el inglés.|Es el francés.
Sudáfrica|ZA|F|Tiene tres ciudades con funciones de capital.|Rodea por completo a Lesoto.|Mandela fue presidente dos mandatos completos.|Solo uno, de 1994 a 1999.
Madagascar|MG|F|Los lémures son nativos de la isla.|Es un gran productor de vainilla.|Su población habla mayoritariamente suajili.|Habla malgache.
Namibia|NA|F|El desierto del Namib llega hasta el océano.|Fue colonia alemana.|Su capital es Walvis Bay.|Es Windhoek.
Botsuana|BW|F|El delta del Okavango desemboca tierra adentro.|Los diamantes son clave en su economía.|Tiene costa en el océano Índico.|No tiene litoral.
Ruanda|RW|F|Se la llama «el país de las mil colinas».|Su Parlamento tiene mayoría de mujeres en la cámara baja.|Fue colonia portuguesa.|Fue alemana y luego belga.
Liberia|LR|F|Su capital honra al presidente estadounidense Monroe.|La fundaron esclavos libertos llegados de Estados Unidos.|Fue colonia británica hasta 1960.|Proclamó su independencia en 1847.
Malí|ML|F|Tombuctú está en su territorio.|El río Níger lo atraviesa.|Tiene costa en el golfo de Guinea.|No tiene litoral.
Seychelles|SC|F|Produce el coco de mar, la semilla más grande del mundo.|Es el país menos poblado de África.|Está en el océano Atlántico.|Está en el Índico.
Canadá|CA|N|Tiene la línea de costa más larga del mundo.|El francés y el inglés son oficiales a nivel federal.|Su capital es Toronto.|Es Ottawa.
Estados Unidos|US|N|No tiene idioma oficial fijado en la Constitución.|La Estatua de la Libertad fue un regalo de Francia.|Nueva York nunca fue capital del país.|Fue la primera capital bajo la Constitución.
México|MX|N|Su capital se asienta sobre un antiguo lago.|Es el país con más hispanohablantes.|Chichén Itzá es una ciudad azteca.|Es maya.
Guatemala|GT|N|El quetzal es ave nacional y moneda.|Tiene costas en dos océanos.|Es el único país centroamericano sin volcanes.|Tiene numerosos volcanes.
Cuba|CU|N|Es la isla más grande del Caribe.|El tocororo es su ave nacional.|Conduce por la izquierda.|Conduce por la derecha.
Costa Rica|CR|N|Abolió su ejército a finales de los años cuarenta.|«Pura vida» es su saludo típico.|Fue el país que construyó el canal que une los océanos.|El canal es de Panamá.
Panamá|PA|N|Usa el dólar estadounidense junto al balboa.|Se separó de Colombia en 1903.|El Gobierno estadounidense sigue administrando su canal.|Panamá lo administra desde finales de 1999.
Jamaica|JM|N|Es la cuna del reggae.|Su bandera no tiene rojo, blanco ni azul.|Su idioma oficial es el francés.|Es el inglés.
Haití|HT|N|Fue la primera república negra independiente.|Comparte isla con República Dominicana.|Se independizó de España.|Se independizó de Francia en 1804.
República Dominicana|DO|N|Santo Domingo es la ciudad europea habitada más antigua de América.|El merengue es su música emblemática.|Está en la isla de Puerto Rico.|Está en La Española.
Honduras|HN|N|Las ruinas mayas de Copán están en su territorio.|Tiene una breve costa en el Pacífico.|Su capital es San Pedro Sula.|Es Tegucigalpa.
Nicaragua|NI|N|En el lago Cocibolca se han registrado tiburones.|Rubén Darío es su poeta más célebre.|Limita con Guatemala.|No tienen frontera común.
El Salvador|SV|N|Adoptó el bitcoin como moneda de curso legal en 2021.|Es el país más pequeño de Centroamérica continental.|Tiene costa en el Caribe.|Solo en el Pacífico.
Brasil|BR|S|Su idioma oficial es el portugués.|Brasilia se inauguró en 1960.|Limita con todos los países de Sudamérica.|No limita con Chile ni con Ecuador.
Argentina|AR|S|El Aconcagua está en su territorio.|El tango nació en el Río de la Plata.|Ganó su primer Mundial de fútbol en 1930.|El primero fue en 1978.
Perú|PE|S|La papa se domesticó en los Andes de esa zona.|Machu Picchu fue dado a conocer al mundo en 1911.|Cuzco es su capital actual.|Es Lima.
Colombia|CO|S|Es un gran productor de esmeraldas.|García Márquez nació allí.|Comparte frontera con Chile.|No tienen frontera.
Venezuela|VE|S|El Salto Ángel está en su territorio.|Tiene enormes reservas de petróleo.|Su moneda es el peso.|Es el bolívar.
Ecuador|EC|S|Su moneda oficial es el dólar estadounidense.|El Chimborazo es el punto más alejado del centro de la Tierra.|Limita con Brasil.|No limitan.
Uruguay|UY|S|Organizó y ganó el primer Mundial de fútbol.|Montevideo es su capital.|Es el país más pequeño de Sudamérica.|El menor es Surinam.
Paraguay|PY|S|El guaraní es idioma oficial junto al español.|La represa de Itaipú la comparte con Brasil.|Tiene salida al océano Atlántico.|No tiene litoral.
Guyana|GY|S|El inglés es su idioma oficial.|La catarata Kaieteur está en su territorio.|Fue colonia francesa hasta 1966.|Fue británica.
Australia|AU|O|La Gran Barrera de Coral está frente a Queensland.|Melbourne es la capital del estado de Victoria.|Sídney es su capital federal.|Es Canberra.
Nueva Zelanda|NZ|O|Fue el primer país autogobernado donde las mujeres votaron, en 1893.|El kiwi es un ave que no vuela.|Tiene serpientes venenosas autóctonas en tierra.|No tiene serpientes terrestres autóctonas.
Fiyi|FJ|O|Suva es su capital.|El rugby es el deporte nacional de facto.|Está en el océano Índico.|Está en el Pacífico.
Kiribati|KI|O|Tiene territorio en los cuatro hemisferios.|Su capital está en el atolón de Tarawa.|Fue colonia francesa.|Fue británica.
Vanuatu|VU|O|Tiene volcanes activos.|Port Vila es su capital.|Fue administrada conjuntamente por España y Portugal.|Fue un condominio franco-británico.
Tuvalu|TV|O|Su dominio de internet «.tv» le genera ingresos.|Está amenazado por la subida del mar.|Es el país más poblado de Polinesia.|Es de los menos poblados del mundo.
Palaos|PW|O|Tiene un lago con medusas apenas urticantes.|Fue administrado por Estados Unidos tras la Segunda Guerra Mundial.|Pertenece a la Melanesia.|Está en Micronesia.
`;
export const DOS2 = T.trim().split('\n').map(l => l.split('|'));
