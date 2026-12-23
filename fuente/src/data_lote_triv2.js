// Trivia general, segunda tanda del 23-dic-2026. De memoria, sin contrastar con fuentes (pv:true).
// Una por línea: categoría(G H C A K)|pregunta|correcta|mala|mala|mala|explicación
const T = `
G|¿Cuál es la segunda ciudad más poblada de Francia?|Marsella|Lyon|Toulouse|Niza|
G|¿Qué ciudad es el principal puerto de Países Bajos?|Róterdam|Ámsterdam|La Haya|Utrecht|
G|¿Qué ciudad italiana es la de Romeo y Julieta?|Verona|Mantua|Padua|Vicenza|
G|¿Qué ciudad belga es la sede principal de las instituciones de la UE?|Bruselas|Amberes|Brujas|Lieja|
G|¿En qué ciudad tiene su sede el Banco Central Europeo?|Fráncfort|Bruselas|Luxemburgo|Estrasburgo|
G|¿En qué ciudad está la sede principal del Parlamento Europeo para los plenos?|Estrasburgo|Bruselas|Luxemburgo|La Haya|
G|¿En qué ciudad está la Corte Internacional de Justicia?|La Haya|Ginebra|Viena|Nueva York|
G|¿En qué ciudad tiene su sede la UNESCO?|París|Ginebra|Roma|Nueva York|
G|¿En qué ciudad tiene su sede la FAO?|Roma|Ginebra|París|Viena|
G|¿En qué ciudad está la sede de la OPEP?|Viena|Riad|Ginebra|Doha|
G|¿En qué ciudad está la sede de la Organización Mundial de la Salud?|Ginebra|Nueva York|París|Viena|
G|¿Cómo se llama oficialmente hoy la antigua Bombay?|Mumbai|Kolkata|Chennai|Pune|
G|¿Cómo se llama hoy la antigua ciudad de Leningrado?|San Petersburgo|Volgogrado|Nizhni Nóvgorod|Ekaterimburgo|
G|¿Cómo se llama hoy la antigua Stalingrado?|Volgogrado|San Petersburgo|Samara|Tula|
G|¿Cómo se llama hoy la antigua Saigón?|Ciudad Ho Chi Minh|Hanói|Da Nang|Hue|
G|¿Cómo se llama hoy la antigua Edo?|Tokio|Kioto|Osaka|Nara|
G|¿Cómo se llamaba antiguamente Sri Lanka en Europa?|Ceilán|Siam|Birmania|Formosa|
G|¿Qué isla fue conocida como Formosa?|Taiwán|Hainan|Luzón|Okinawa|
G|¿Qué país asiático fue conocido como Persia?|Irán|Irak|Siria|Afganistán|
G|¿Cómo se llamaba Zimbabue antes de 1980?|Rodesia|Niasalandia|Bechuanalandia|Tanganica|
G|¿Qué país actual fue Alto Volta?|Burkina Faso|Malí|Níger|Benín|
G|¿Qué país actual se llamó Dahomey?|Benín|Togo|Ghana|Gabón|
G|¿Qué país actual fue la Guayana Holandesa?|Surinam|Guyana|Belice|Curazao|
G|¿Qué parque nacional de Tanzania es famoso por la gran migración de ñus?|Serengueti|Kruger|Etosha|Tsavo|
G|¿En qué estado de EE. UU. está el Gran Cañón?|Arizona|Utah|Nevada|Colorado|
G|¿En qué estado de EE. UU. está casi todo el parque de Yellowstone?|Wyoming|Montana|Idaho|Colorado|
G|¿En qué estado de EE. UU. está la ciudad de Chicago?|Illinois|Michigan|Indiana|Ohio|
G|¿Cuál es la capital del estado de Nueva York?|Albany|Nueva York|Búfalo|Rochester|
G|¿Cuál es la capital de Florida?|Tallahassee|Miami|Orlando|Tampa|
G|¿Cuál es la provincia canadiense francófona?|Quebec|Ontario|Manitoba|Alberta|
G|¿En qué provincia española está la ciudad de Úbeda?|Jaén|Córdoba|Granada|Ciudad Real|
G|¿En qué provincia española está Ronda?|Málaga|Cádiz|Sevilla|Granada|
G|¿En qué provincia está Albarracín?|Teruel|Cuenca|Guadalajara|Zaragoza|
G|¿En qué provincia está Santillana del Mar?|Cantabria|Asturias|Burgos|Vizcaya|
G|¿En qué provincia está Peñíscola?|Castellón|Valencia|Tarragona|Alicante|
G|¿En qué provincia está el desierto de Tabernas?|Almería|Murcia|Granada|Málaga|
G|¿En qué comunidad están las Bardenas Reales?|Navarra|Aragón|La Rioja|Castilla y León|
G|¿En qué provincia están Las Médulas?|León|Lugo|Zamora|Ourense|
G|¿En qué provincia está la Ciudad Encantada?|Cuenca|Teruel|Guadalajara|Albacete|
G|¿Qué río pasa por Zaragoza?|Ebro|Tajo|Duero|Segre|
G|¿Qué río pasa por Valladolid?|Pisuerga|Duero|Tormes|Esla|
G|¿Qué río pasa por Salamanca?|Tormes|Duero|Águeda|Tajo|
G|¿Qué río pasa por Toledo?|Tajo|Guadiana|Júcar|Jarama|
G|¿Qué río pasa por Badajoz?|Guadiana|Tajo|Guadalquivir|Tinto|
G|¿Qué río pasa por Murcia?|Segura|Júcar|Turia|Vinalopó|
G|¿Qué río atravesaba Valencia antes de ser desviado?|Turia|Júcar|Mijares|Palancia|
H|¿En qué época se levantó Stonehenge?|Neolítico y Edad del Bronce|Edad del Hierro|Época romana|Época vikinga|
H|¿Qué civilización construyó el palacio de Cnosos?|Minoica|Micénica|Fenicia|Etrusca|
H|¿Qué pueblo fundó Ampurias en la península ibérica?|Griegos|Fenicios|Cartagineses|Romanos|
H|¿Qué faraón impulsó el culto a Atón?|Akenatón|Ramsés II|Tutankamón|Keops|
H|¿Qué reina egipcia se representó con barba faraónica y levantó su templo en Deir el-Bahari?|Hatshepsut|Nefertiti|Cleopatra|Nefertari|
H|¿Qué ciudad griega tenía dos reyes a la vez?|Esparta|Atenas|Tebas|Corinto|
H|¿Qué legislador ateniense es asociado al inicio de la democracia en 508 a. C.?|Clístenes|Solón|Dracón|Pericles|
H|¿Qué rey persa fue derrotado por Alejandro?|Darío III|Jerjes I|Ciro II|Artajerjes II|
H|¿Qué rey de Esparta murió en las Termópilas?|Leónidas|Agesilao|Pausanias|Cleómenes|
H|¿Qué pueblo mandaba Atila?|Hunos|Godos|Vándalos|Ávaros|
H|¿Qué pueblo germánico se asentó en el norte de África?|Vándalos|Suevos|Francos|Lombardos|
H|¿Qué pueblo germánico tuvo un reino en la Gallaecia?|Suevos|Vándalos|Alanos|Burgundios|
H|¿Qué ciudad fue capital del reino visigodo en Hispania?|Toledo|Mérida|Sevilla|Barcelona|
H|¿Quién fue el primer rey del reino de Asturias, vencedor de Covadonga?|Pelayo|Favila|Alfonso I|Fruela|
H|¿Qué rey aragonés conquistó Mallorca?|Jaime I|Pedro III|Alfonso II|Pedro IV|
H|¿Qué rey venció en las Navas junto a navarros y aragoneses?|Alfonso VIII|Fernando III|Alfonso X|Alfonso IX|
H|¿Cómo se llamaba el Cid?|Rodrigo Díaz de Vivar|Fernán González|Guzmán el Bueno|Álvar Fáñez|
H|¿Quién fue el último rey nazarí de Granada?|Boabdil|Muley Hacén|El Zagal|Yusuf III|
H|¿Qué reina es conocida como «la Loca»?|Juana I|Isabel I|Urraca|Petronila|
H|¿Qué rey español es llamado el Hechizado?|Carlos II|Felipe IV|Carlos IV|Luis I|
H|¿Qué rey español abdicó y volvió al trono tras morir su hijo Luis I?|Felipe V|Carlos IV|Fernando VI|Amadeo I|
H|¿Qué batalla de 1643 se considera el inicio del declive de los tercios?|Rocroi|Nördlingen|Las Dunas|Pavía|
H|¿Quién mandaba la flota de la Liga Santa en 1571?|Juan de Austria|Álvaro de Bazán|Andrea Doria|Alejandro Farnesio|
H|¿Qué almirante español defendió Cartagena de Indias en 1741?|Blas de Lezo|Gravina|Churruca|Barceló|
H|¿Qué militar español ayudó a la independencia de EE. UU. tomando Pensacola?|Bernardo de Gálvez|Blas de Lezo|Floridablanca|Ambrosio O'Higgins|
H|¿Qué rey francés huyó y fue detenido en Varennes?|Luis XVI|Luis XVIII|Carlos X|Luis Felipe|
H|¿Qué líder jacobino se asocia al Terror?|Robespierre|Danton|La Fayette|Mirabeau|
H|¿En qué isla fue desterrado Napoleón por primera vez?|Elba|Santa Elena|Córcega|Malta|
H|¿Qué canciller austríaco dominó el Congreso de Viena?|Metternich|Talleyrand|Castlereagh|Hardenberg|
H|¿Qué enfermera británica destacó en la guerra de Crimea, «la dama de la lámpara»?|Florence Nightingale|Elizabeth Fry|Clara Barton|Edith Cavell|
H|¿Quién fundó la Cruz Roja tras ver la batalla de Solferino?|Henry Dunant|Florence Nightingale|Alfred Nobel|Jean Jaurès|
H|¿Qué emperador japonés da nombre a la era de modernización desde 1868?|Meiji|Taisho|Showa|Edo|
H|¿Qué emperatriz viuda dominó la China de finales del siglo XIX?|Cixi|Wu Zetian|Longyu|Ci'an|
H|¿Qué político chino fundó el Kuomintang y la república?|Sun Yat-sen|Chiang Kai-shek|Mao Zedong|Zhou Enlai|
H|¿Qué primer ministro británico aplicó el apaciguamiento en Múnich en 1938?|Chamberlain|Churchill|Baldwin|Attlee|
H|¿Qué primer ministro británico sucedió a Churchill en 1945?|Clement Attlee|Anthony Eden|Harold Macmillan|Neville Chamberlain|
H|¿Cómo se llamó la operación alemana de invasión de la URSS?|Barbarroja|León Marino|Tifón|Ciudadela|
H|¿Cómo se llamó el desembarco de Normandía?|Operación Overlord|Operación Torch|Market Garden|Operación Dinamo|
H|¿Qué operación evacuó a los aliados de Dunkerque?|Dinamo|Overlord|Torch|Husky|
H|¿Qué proyecto desarrolló la bomba atómica estadounidense?|Manhattan|Apolo|Ultra|Venona|
H|¿Qué plan estadounidense ayudó a reconstruir Europa?|Plan Marshall|Plan Dawes|Plan Young|Plan Morgenthau|
H|¿Qué alianza militar creó el bloque soviético en 1955?|Pacto de Varsovia|COMECON|Kominform|Pacto Anticomintern|
H|¿Qué bahía fue escenario de una invasión fallida a Cuba en 1961?|Bahía de Cochinos|Guantánamo|Matanzas|Cienfuegos|
C|¿Qué escala de temperatura empieza en el cero absoluto?|Kelvin|Celsius|Fahrenheit|Réaumur|
C|¿Cómo se llama el paso directo de sólido a gas?|Sublimación|Evaporación|Condensación|Fusión|
C|¿Cómo se llama el paso de gas a líquido?|Condensación|Solidificación|Sublimación|Vaporización|
C|¿Qué estado de la materia se conoce como el cuarto?|Plasma|Condensado|Gel|Coloide|
C|¿Qué fenómeno explica que un lápiz parezca roto dentro del agua?|Refracción|Reflexión|Difracción|Dispersión|
C|¿Qué color de la luz visible tiene la longitud de onda más larga?|Rojo|Violeta|Verde|Azul|
C|¿Qué radiación tiene más energía?|Rayos gamma|Rayos X|Ultravioleta|Microondas|
C|¿Qué ley relaciona voltaje, corriente y resistencia?|Ley de Ohm|Ley de Coulomb|Ley de Faraday|Ley de Ampère|
C|¿Qué principio explica por qué flota un barco?|Arquímedes|Pascal|Bernoulli|Torricelli|
C|¿Qué científico descubrió la inducción electromagnética?|Faraday|Maxwell|Volta|Ohm|
C|¿Quién inventó la primera pila eléctrica?|Alessandro Volta|Luigi Galvani|Benjamin Franklin|Georg Ohm|
C|¿Quién descubrió la radiactividad en 1896?|Henri Becquerel|Marie Curie|Pierre Curie|Röntgen|
C|¿Qué dos elementos descubrieron los Curie?|Polonio y radio|Uranio y torio|Radio y radón|Francio y polonio|
C|¿Qué gas descubrieron en el Sol antes que en la Tierra?|Helio|Hidrógeno|Neón|Argón|
C|¿Cuál es la fórmula química del ozono?|O3|O2|O4|OH|
C|¿Qué ácido hay en el estómago?|Clorhídrico|Sulfúrico|Nítrico|Acético|
C|¿Qué ácido da el sabor al vinagre?|Acético|Cítrico|Láctico|Málico|
C|¿Qué compuesto es la sal común?|Cloruro de sodio|Carbonato cálcico|Sulfato de sodio|Cloruro potásico|
C|¿Qué pH tiene una disolución neutra a 25 grados?|7|0|10|14|
C|¿Qué tipo de sangre tiene ambos antígenos A y B?|AB|0|A|B|
C|¿Qué célula transporta el oxígeno?|Glóbulo rojo|Glóbulo blanco|Plaqueta|Neurona|
C|¿Qué proteína forma pelo y uñas?|Queratina|Elastina|Miosina|Albúmina|
C|¿Cuál es el órgano interno más grande?|Hígado|Pulmón|Cerebro|Estómago|
C|¿En qué órgano se produce la bilis?|Hígado|Vesícula biliar|Páncreas|Bazo|
C|¿Qué parte del ojo regula la entrada de luz cambiando la pupila?|Iris|Córnea|Cristalino|Retina|
C|¿Dónde están los conos y bastones?|Retina|Iris|Córnea|Esclerótica|
C|¿Qué parte del oído contiene la cóclea?|Oído interno|Oído medio|Oído externo|Tímpano|
C|¿Qué tipo de animal es la ballena?|Mamífero|Pez|Reptil|Anfibio|
C|¿Qué clase de animal es la salamandra?|Anfibio|Reptil|Pez|Mamífero|
C|¿Las arañas pertenecen a qué grupo?|Arácnidos|Insectos|Crustáceos|Miriápodos|
C|¿A qué grupo pertenecen los cangrejos?|Crustáceos|Moluscos|Arácnidos|Equinodermos|
C|¿A qué grupo pertenece la estrella de mar?|Equinodermos|Moluscos|Cnidarios|Crustáceos|
C|¿A qué grupo pertenece el calamar?|Moluscos|Peces|Cnidarios|Crustáceos|
C|¿Qué reino incluye las setas?|Fungi|Plantae|Animalia|Protista|
C|¿Cómo se llama el proceso de división celular que produce gametos?|Meiosis|Mitosis|Fisión binaria|Gemación|
C|¿En qué planeta está la Gran Mancha Roja?|Júpiter|Saturno|Neptuno|Marte|
C|¿Qué planeta enano está en el cinturón de asteroides?|Ceres|Eris|Haumea|Makemake|
C|¿Cómo se llama el punto de la órbita más cercano al Sol?|Perihelio|Afelio|Perigeo|Apogeo|
C|¿Cómo se llama el punto de la órbita lunar más cercano a la Tierra?|Perigeo|Apogeo|Perihelio|Cénit|
A|¿Quién pintó «Las señoritas de Avignon»?|Picasso|Braque|Matisse|Juan Gris|
A|¿Qué pintor francés lideró el fauvismo?|Matisse|Cézanne|Braque|Chagall|
A|¿Qué movimiento artístico fundaron Picasso y Braque?|Cubismo|Futurismo|Surrealismo|Dadaísmo|
A|¿Quién escribió el primer «Manifiesto del surrealismo»?|André Breton|Louis Aragon|Tristan Tzara|Paul Éluard|
A|¿Qué pintor neerlandés es célebre por cuadrículas de colores primarios?|Mondrian|Van Doesburg|Klee|Kandinsky|
A|¿Qué pintora mexicana es famosa por sus autorretratos?|Frida Kahlo|Remedios Varo|Leonora Carrington|María Izquierdo|
A|¿Qué muralista mexicano se casó con Frida Kahlo?|Diego Rivera|Siqueiros|Orozco|Tamayo|
A|¿Quién pintó «American Gothic»?|Grant Wood|Edward Hopper|Norman Rockwell|Andrew Wyeth|
A|¿Quién pintó «Nighthawks», los noctámbulos en un bar?|Edward Hopper|Grant Wood|Rockwell|O'Keeffe|
A|¿Qué pintor estadounidense es famoso por el «dripping»?|Jackson Pollock|Mark Rothko|Willem de Kooning|Franz Kline|
A|¿Qué artista colombiano pinta figuras voluminosas?|Fernando Botero|Obregón|Negret|Grau|
A|¿Quién pintó «La fragua de Vulcano»?|Velázquez|Ribera|Zurbarán|Murillo|
A|¿Qué pintor es famoso por sus Inmaculadas sevillanas?|Murillo|Zurbarán|Alonso Cano|Valdés Leal|
A|¿Quién pintó «Los fusilamientos del 3 de mayo»?|Goya|David|Gisbert|Rosales|
A|¿Qué orden arquitectónico tiene capiteles con hojas de acanto?|Corintio|Dórico|Jónico|Toscano|
A|¿Qué orden griego tiene volutas en el capitel?|Jónico|Dórico|Corintio|Toscano|
A|¿Qué estilo usa arcos apuntados y bóvedas de crucería?|Gótico|Románico|Renacentista|Neoclásico|
A|¿Quién construyó la cúpula de la catedral de Florencia?|Brunelleschi|Alberti|Bramante|Giotto|
A|¿Qué arquitecto catalán firmó la Casa Batlló?|Gaudí|Domènech i Montaner|Puig i Cadafalch|Jujol|
A|¿Quién diseñó el Palau de la Música Catalana?|Domènech i Montaner|Gaudí|Puig i Cadafalch|Sert|
A|¿Qué arquitecta anglo-iraquí ganó el Pritzker en 2004?|Zaha Hadid|Kazuyo Sejima|Carme Pigem|Denise Scott Brown|
A|¿Quién compuso la «Marcha nupcial» de «El sueño de una noche de verano»?|Mendelssohn|Wagner|Schumann|Weber|
A|¿Quién compuso «El anillo del nibelungo»?|Wagner|Richard Strauss|Bruckner|Mahler|
A|¿Quién compuso «El Danubio azul»?|Johann Strauss hijo|Johann Strauss padre|Richard Strauss|Franz Lehár|
A|¿Quién compuso los «Nocturnos» más célebres para piano del Romanticismo?|Chopin|Liszt|Schumann|Field|
A|¿Quién compuso «Los planetas»?|Gustav Holst|Elgar|Britten|Vaughan Williams|
A|¿Quién compuso la música de «West Side Story»?|Leonard Bernstein|Stephen Sondheim|Gershwin|Richard Rodgers|
A|¿Quién cantaba en Queen?|Freddie Mercury|Brian May|Roger Taylor|John Deacon|
A|¿Qué cantante es conocido como el Rey del Pop?|Michael Jackson|Elvis Presley|Prince|James Brown|
A|¿Quién escribió «Marinero en tierra»?|Rafael Alberti|Lorca|Pedro Salinas|Jorge Guillén|
A|¿Qué poeta chilena ganó el Nobel en 1945?|Gabriela Mistral|Alfonsina Storni|Juana de Ibarbourou|Violeta Parra|
A|¿Quién escribió «El Decamerón»?|Boccaccio|Dante|Petrarca|Chaucer|
A|¿Quién escribió «Los cuentos de Canterbury»?|Chaucer|Malory|Milton|Spenser|
A|¿Quién escribió «El paraíso perdido»?|John Milton|John Donne|William Blake|Alexander Pope|
A|¿Quién escribió «Fausto»?|Goethe|Schiller|Heine|Lessing|
A|¿Quién escribió «El retrato de Dorian Gray»?|Oscar Wilde|Bram Stoker|Stevenson|Henry James|
A|¿Quién creó al detective Hércules Poirot?|Agatha Christie|Conan Doyle|Dorothy Sayers|Simenon|
A|¿Quién creó al comisario Maigret?|Georges Simenon|Maurice Leblanc|Gaston Leroux|Agatha Christie|
A|¿Quién creó al detective Pepe Carvalho?|Vázquez Montalbán|Eduardo Mendoza|Juan Madrid|García Pavón|
K|¿Cómo se llama el miedo a las alturas?|Acrofobia|Aerofobia|Agorafobia|Claustrofobia|
K|¿Qué anillo olímpico va en el centro de la fila superior?|Negro|Azul|Rojo|Verde|
K|¿Qué país regaló el árbol de Navidad de Trafalgar Square cada año?|Noruega|Suecia|Finlandia|Canadá|
K|¿Qué ciudad alemana da nombre al perfume «agua de Colonia»?|Colonia|Bonn|Düsseldorf|Aquisgrán|
K|¿De qué ciudad toman el nombre los pantalones vaqueros en inglés, «jeans»?|Génova|Nimes|Marsella|Nápoles|
K|¿Qué tela toma su nombre de la ciudad francesa de Nimes?|Denim|Gasa|Damasco|Muselina|
K|¿Qué tela lleva el nombre de una ciudad siria?|Damasco|Muselina|Percal|Organza|
K|¿Qué baile rioplatense es patrimonio de la humanidad a propuesta de Argentina y Uruguay?|Tango|Chamamé|Chacarera|Zamba|
K|¿Qué instrumento es típico del tango?|Bandoneón|Acordeón diatónico|Concertina|Armonio|
K|¿Qué instrumento de cuerda es típico del fado junto a la voz?|Guitarra portuguesa|Bandurria|Mandolina|Laúd|
K|¿Qué instrumento australiano es un tubo de madera que se sopla?|Didyeridú|Kalimba|Shofar|Quena|
K|¿Qué instrumento japonés de tres cuerdas se toca con púa grande?|Shamisen|Koto|Biwa|Shakuhachi|
K|¿Qué plato japonés es pescado crudo sin arroz?|Sashimi|Nigiri|Maki|Tempura|
K|¿Qué salsa italiana lleva huevo, pecorino y guanciale?|Carbonara|Amatriciana|Arrabbiata|Puttanesca|
K|¿Qué plato francés es un guiso de verduras provenzal?|Ratatouille|Cassoulet|Bullabesa|Quiche|
K|¿Qué sopa fría lleva almendra y ajo?|Ajoblanco|Gazpacho|Salmorejo|Vichyssoise|
K|¿De qué ciudad es típico el salmorejo?|Córdoba|Sevilla|Málaga|Jaén|
K|¿Qué dulce navideño se asocia a Jijona?|Turrón|Mazapán|Polvorón|Mantecado|
K|¿Qué municipio sevillano es famoso por sus mantecados?|Estepa|Écija|Osuna|Carmona|
K|¿De qué uva y zona sale el cava mayoritariamente?|Penedés|Rioja Alta|Jerez|Rías Baixas|
K|¿En qué marco de Cádiz se produce el fino?|Jerez|Montilla|Condado|Málaga|
`;
export const TRIV3 = T.trim().split('\n').map(l => l.split('|'));
