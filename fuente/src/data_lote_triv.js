// Trivia general, lotes del 23-dic-2026. Escritas de memoria, sin contrastar con fuentes (pv:true).
// Una por línea: categoría(G H C A K)|pregunta|correcta|mala|mala|mala|explicación
const T = `
G|¿Cuál es el río que pasa por Florencia?|Arno|Tíber|Po|Adigio|
G|¿Qué río baña la ciudad de Praga?|Moldava|Elba|Morava|Óder|
G|¿Qué río atraviesa Cracovia y Varsovia?|Vístula|Óder|Niemen|Bug|
G|¿En qué río está Liubliana?|Ljubljanica|Sava|Drava|Soča|
G|¿Qué estrecho separa Alaska de Rusia?|Bering|Davis|Hudson|Tartaria|
G|¿Qué estrecho separa Sumatra de la península de Malaca?|Malaca|Sonda|Formosa|Torres|
G|¿Qué estrecho separa Australia de Nueva Guinea?|Torres|Bass|Cook|Magallanes|
G|¿Qué estrecho separa Tasmania de Australia continental?|Bass|Torres|Foveaux|Cook|
G|¿Cómo se llama el estrecho entre las dos islas principales de Nueva Zelanda?|Estrecho de Cook|Estrecho de Bass|Estrecho de Tasman|Estrecho de Foveaux|
G|¿Qué estrecho une el mar Rojo con el golfo de Adén?|Bab el-Mandeb|Ormuz|Tirán|Gubal|
G|¿Qué canal une el mar del Norte con el Báltico atravesando Alemania?|Canal de Kiel|Canal de Göta|Canal de Corinto|Canal Meno-Danubio|
G|¿Qué país tiene la isla de Sumba y la de Flores?|Indonesia|Filipinas|Malasia|Timor Oriental|
G|¿A qué país pertenece la isla de Zanzíbar?|Tanzania|Kenia|Mozambique|Comoras|
G|¿A qué país pertenece la isla de Sokotra?|Yemen|Omán|Somalia|Yibuti|
G|¿De qué país forman parte las islas Lofoten?|Noruega|Islandia|Finlandia|Suecia|
G|¿A qué Estado pertenece la isla de Bornholm?|Dinamarca|Suecia|Polonia|Alemania|
G|¿A qué país pertenece la isla de Gotland?|Suecia|Finlandia|Estonia|Letonia|
G|¿Cuál es la capital de Tayikistán?|Dusambé|Biskek|Samarcanda|Asjabad|
G|¿Cuál es la capital de Lesoto?|Maseru|Mbabane|Gaborone|Windhoek|
G|¿Cuál es la principal ciudad de Guinea Ecuatorial en la isla de Bioko?|Malabo|Bata|Libreville|Santo Tomé|Fue la capital hasta enero de 2026.
G|¿Cuál es la capital de Papúa Nueva Guinea?|Port Moresby|Lae|Honiara|Suva|
G|¿Cuál es la capital de las islas Salomón?|Honiara|Port Vila|Apia|Nukualofa|
G|¿Cuál es la capital de Tonga?|Nukualofa|Apia|Funafuti|Suva|
G|¿Cuál es la capital de Baréin?|Manama|Doha|Mascate|Kuwait|
G|¿Cuál es la capital de Omán?|Mascate|Manama|Salalah|Doha|
G|¿Qué país tiene por capital Tegucigalpa?|Honduras|Nicaragua|Guatemala|El Salvador|
G|¿En qué país está la ciudad de Samarcanda?|Uzbekistán|Kazajistán|Turkmenistán|Tayikistán|
G|¿En qué país está el templo de Borobudur?|Indonesia|Malasia|Tailandia|Birmania|
G|¿En qué país está la llanura de Bagan, llena de pagodas?|Birmania|Tailandia|Camboya|Sri Lanka|
G|¿En qué país está la roca fortaleza de Sigiriya?|Sri Lanka|India|Nepal|Tailandia|
G|¿En qué país están las ruinas de Tikal?|Guatemala|México|Honduras|Belice|
G|¿En qué país está la ciudad de Cartagena de Indias?|Colombia|Venezuela|Panamá|Ecuador|
G|¿En qué país está el glaciar Perito Moreno?|Argentina|Chile|Perú|Bolivia|
G|¿En qué país está la meseta de Tassili n'Ajjer?|Argelia|Libia|Marruecos|Níger|
G|¿En qué país está el desierto de Wadi Rum?|Jordania|Arabia Saudí|Irak|Siria|
G|¿En qué país está el volcán Cotopaxi?|Ecuador|Perú|Colombia|Chile|
G|¿En qué país está el volcán Popocatépetl?|México|Guatemala|Costa Rica|El Salvador|
G|¿En qué país está el monte Ararat?|Turquía|Armenia|Irán|Georgia|
G|¿En qué país está el monte Olimpo más alto, el de los dioses?|Grecia|Chipre|Albania|Turquía|
G|¿Cuál es el desierto cálido del sur de África con nombre san, repartido sobre todo en Botsuana?|Kalahari|Namib|Karoo|Danakil|
G|¿Qué desierto separa India de Pakistán?|Thar|Lut|Gobi|Cholistán-Kavir|
G|¿Qué cordillera separa la India de la meseta del Tíbet?|Himalaya|Karakórum|Hindu Kush|Altái|
G|¿Qué cordillera cruza Marruecos, Argelia y Túnez?|Atlas|Rif|Ahaggar|Tibesti|
G|¿Qué cadena montañosa forma la columna de la península italiana?|Apeninos|Alpes|Dolomitas|Abruzos|
G|¿Cómo se llama la mayor selva tropical de África, la de la cuenca de qué río?|Congo|Níger|Zambeze|Nilo|
G|¿En qué océano están las islas Seychelles?|Índico|Pacífico|Atlántico|Ártico|
G|¿Qué mar separa Italia de los Balcanes?|Adriático|Jónico|Tirreno|Egeo|
G|¿Qué país no tiene ríos permanentes y es el más grande de Oriente Próximo?|Arabia Saudí|Irán|Irak|Yemen|
G|¿Qué país africano está completamente rodeado por Sudáfrica?|Lesoto|Botsuana|Esuatini|Namibia|Esuatini limita también con Mozambique.
G|¿Cuál es el único país de Centroamérica sin costa en el Pacífico?|Belice|Honduras|Nicaragua|El Salvador|
G|¿Qué país centroamericano no tiene costa en el Caribe?|El Salvador|Belice|Honduras|Costa Rica|
H|¿Qué emperador romano dividió el poder en la Tetrarquía?|Diocleciano|Constantino|Trajano|Teodosio|
H|¿Con qué emperador alcanzó Roma su máxima extensión?|Trajano|Augusto|Adriano|Marco Aurelio|
H|¿Qué emperador escribió las «Meditaciones»?|Marco Aurelio|Adriano|Séneca|Juliano|
H|¿Quién derrotó a Aníbal en la batalla de Zama?|Escipión el Africano|Fabio Máximo|Cayo Mario|Pompeyo|
H|¿Qué líder galo se rindió a César en Alesia?|Vercingétorix|Ambiórix|Orgétorix|Breno|
H|¿Qué esclavo tracio encabezó una gran rebelión contra Roma?|Espartaco|Criso|Viriato|Euno|
H|¿Qué caudillo lusitano resistió a Roma hasta ser asesinado por sus propios hombres?|Viriato|Indíbil|Mandonio|Retógenes|
H|¿En qué batalla del año 9 perdió Roma tres legiones en Germania?|Bosque de Teutoburgo|Adrianópolis|Carras|Cannas|
H|¿En qué batalla murió Craso ante los partos?|Carras|Accio|Farsalia|Filipos|
H|¿En qué batalla derrotó César a Pompeyo?|Farsalia|Filipos|Munda|Accio|
H|¿En qué batalla murió el emperador Valente ante los godos?|Adrianópolis|Campos Cataláunicos|Puente Milvio|Frigidus|
H|¿Qué batalla dio a Constantino el control de Roma en 312?|Puente Milvio|Adrianópolis|Campos Cataláunicos|Naissus|
H|¿Qué emperador bizantino mandó compilar el «Corpus iuris civilis»?|Justiniano|Heraclio|Constantino XI|Basilio II|
H|¿Qué general reconquistó el norte de África e Italia para Justiniano?|Belisario|Narsés|Aecio|Estilicón|
H|¿Qué rey franco fundó la dinastía merovingia como poder en la Galia y se bautizó?|Clodoveo|Meroveo|Carlos Martel|Pipino el Breve|
H|¿Quién detuvo el avance musulmán en la batalla de Poitiers?|Carlos Martel|Carlomagno|Pelayo|Pipino el Breve|
H|¿Qué califa omeya de Córdoba se proclamó como tal en 929?|Abderramán III|Abderramán I|Alhakén II|Almanzor|
H|¿Quién construyó Medina Azahara?|Abderramán III|Almanzor|Alhakén I|Abderramán II|
H|¿Qué caudillo de Al-Ándalus saqueó Santiago de Compostela en 997?|Almanzor|Tariq|Muza|Yusuf ibn Tasufín|
H|¿Quién dirigió a los normandos en la conquista de Inglaterra?|Guillermo el Conquistador|Harald Hardrada|Rollón|Canuto el Grande|
H|¿Qué sultán recuperó Jerusalén para los musulmanes en 1187?|Saladino|Baibars|Nur al-Din|Solimán|
H|¿Qué mongol fundó la dinastía Yuan en China?|Kublai Kan|Gengis Kan|Ogodéi|Tamerlán|
H|¿Qué viajero veneciano dictó el «Libro de las maravillas»?|Marco Polo|Niccolò de Conti|Ibn Battuta|Giovanni Caboto|
H|¿Qué viajero nacido en Tánger recorrió el mundo islámico en el siglo XIV?|Ibn Battuta|Ibn Jaldún|Al-Idrisi|Ibn Yubair|
H|¿Qué rey de Malí es célebre por su fastuosa peregrinación a La Meca?|Mansa Musa|Sundiata Keita|Askia Muhammad|Sonni Ali|
H|¿Qué navegante portugués dobló por primera vez el cabo de Buena Esperanza?|Bartolomeu Dias|Vasco da Gama|Pedro Álvares Cabral|Diogo Cão|
H|¿Qué portugués llegó a Brasil en 1500?|Pedro Álvares Cabral|Vasco da Gama|Fernando de Magallanes|Américo Vespucio|
H|¿Quién exploró el Amazonas navegando desde los Andes hasta el Atlántico en 1542?|Francisco de Orellana|Gonzalo Pizarro|Lope de Aguirre|Álvar Núñez Cabeza de Vaca|
H|¿Quién fue el primer europeo que describió las cataratas del Iguazú?|Álvar Núñez Cabeza de Vaca|Hernando de Soto|Sebastián Caboto|Pedro de Mendoza|
H|¿Qué fraile denunció los abusos contra los indígenas en la «Brevísima relación»?|Bartolomé de las Casas|Antonio de Montesinos|Toribio de Motolinía|Bernardino de Sahagún|
H|¿Qué emperador mexica recibió a Cortés en Tenochtitlan?|Moctezuma II|Cuauhtémoc|Cuitláhuac|Ahuízotl|
H|¿Quién fue el último gobernante mexica de Tenochtitlan?|Cuauhtémoc|Cuitláhuac|Moctezuma II|Nezahualcóyotl|
H|¿Qué inca mandó ejecutar Pizarro en Cajamarca?|Atahualpa|Huáscar|Manco Inca|Túpac Amaru|
H|¿Qué rey inglés rompió con Roma para anular su matrimonio?|Enrique VIII|Enrique VII|Eduardo VI|Jacobo I|
H|¿Qué esposa de Enrique VIII, madre de Isabel I, murió decapitada?|Ana Bolena|Juana Seymour|Ana de Cléveris|Catalina Parr|
H|¿Qué zar fundó San Petersburgo?|Pedro el Grande|Iván el Terrible|Alejandro I|Miguel I|
H|¿Quién fue el primer zar de Rusia coronado como tal?|Iván IV|Iván III|Boris Godunov|Miguel Románov|
H|¿Qué rey francés promulgó el Edicto de Nantes?|Enrique IV|Luis XIII|Francisco I|Carlos IX|
H|¿Qué rey francés revocó el Edicto de Nantes?|Luis XIV|Luis XV|Enrique III|Luis XIII|
H|¿Qué cardenal gobernó Francia como ministro de Luis XIII?|Richelieu|Mazarino|Fleury|Retz|
H|¿Qué guerra terminó con la Paz de Westfalia?|Guerra de los Treinta Años|Guerra de los Siete Años|Guerra de Sucesión Española|Guerra de los Cien Años|
H|¿Qué militar y político gobernó Inglaterra como Lord Protector?|Oliver Cromwell|Thomas Fairfax|Guillermo de Orange|Thomas Cromwell|
H|¿Qué rey inglés fue decapitado en 1649?|Carlos I|Jacobo II|Carlos II|Jacobo I|
H|¿Qué ministro de Carlos IV y favorito de la reina llegó a ser llamado Príncipe de la Paz?|Manuel Godoy|Floridablanca|Aranda|Jovellanos|
H|¿Qué general español venció a los franceses en Bailén?|Castaños|Palafox|Álvarez de Castro|Riego|
H|¿Qué militar proclamó en 1820 la Constitución de Cádiz en Cabezas de San Juan?|Rafael del Riego|Torrijos|Espartero|O'Donnell|
H|¿Qué ministro impulsó la desamortización de 1836?|Mendizábal|Madoz|Narváez|Bravo Murillo|
H|¿Qué general fue regente de España entre 1840 y 1843?|Espartero|Narváez|Prim|Serrano|
H|¿Qué general apoyó la llegada de Amadeo de Saboya y murió asesinado en 1870?|Prim|Serrano|Topete|Pavía|
H|¿Quién fue el primer presidente de la Primera República española?|Estanislao Figueras|Pi y Margall|Emilio Castelar|Nicolás Salmerón|
H|¿Qué político diseñó el sistema de la Restauración?|Cánovas del Castillo|Sagasta|Maura|Canalejas|
H|¿Qué diputada defendió el voto femenino en las Cortes de 1931?|Clara Campoamor|Victoria Kent|Margarita Nelken|Federica Montseny|
H|¿Quién fue la primera mujer ministra en España, en 1936?|Federica Montseny|Dolores Ibárruri|Clara Campoamor|Victoria Kent|
H|¿Quién fue el canciller que logró la unificación alemana de 1871?|Bismarck|Metternich|Moltke|Guillermo I|
H|¿Qué líder militar lideró la «Expedición de los Mil» en Sicilia?|Garibaldi|Cavour|Mazzini|Víctor Manuel II|
H|¿Qué presidente mexicano de origen zapoteco se enfrentó al emperador Maximiliano?|Benito Juárez|Porfirio Díaz|Santa Anna|Lerdo de Tejada|
H|¿Qué mariscal ganó la batalla de Ayacucho?|Antonio José de Sucre|Simón Bolívar|José de San Martín|Santander|
H|¿Quién creó la bandera argentina?|Manuel Belgrano|San Martín|Mariano Moreno|Rivadavia|
H|¿Qué poeta y revolucionario cubano murió en Dos Ríos en 1895?|José Martí|Antonio Maceo|Máximo Gómez|Carlos Manuel de Céspedes|
H|¿Qué presidente de EE. UU. compró Luisiana a Napoleón?|Thomas Jefferson|James Madison|John Adams|James Monroe|
H|¿A qué país compró Estados Unidos Alaska en 1867?|Rusia|Reino Unido|Dinamarca|Canadá|
H|¿Quién era presidente de EE. UU. al acabar la Segunda Guerra Mundial en el Pacífico?|Harry Truman|Franklin Roosevelt|Dwight Eisenhower|Herbert Hoover|
H|¿Qué secretario general soviético impulsó la perestroika?|Gorbachov|Brézhnev|Andrópov|Jruschov|
H|¿Quién denunció los crímenes de Stalin en 1956?|Jruschov|Brézhnev|Molotov|Malenkov|
H|¿Qué sindicato polaco lideró Lech Wałęsa?|Solidaridad|Libertad|Dignidad|Unidad|
H|¿Qué dictador rumano fue ejecutado en 1989?|Ceaușescu|Honecker|Zhivkov|Husák|
H|¿Qué mariscal gobernó Yugoslavia hasta 1980?|Tito|Milošević|Tuđman|Izetbegović|
H|¿Qué general turco fundó la república moderna?|Mustafa Kemal Atatürk|İsmet İnönü|Enver Pachá|Abdülhamid II|
H|¿Quién fue el primer presidente de Ghana y referente del panafricanismo?|Kwame Nkrumah|Jomo Kenyatta|Julius Nyerere|Patrice Lumumba|
H|¿Qué líder congoleño fue asesinado en 1961?|Patrice Lumumba|Mobutu|Joseph Kasa-Vubu|Moïse Tshombe|
H|¿Qué presidente egipcio nacionalizó el canal de Suez?|Nasser|Sadat|Mubarak|Faruq|
H|¿Qué general chileno encabezó el golpe de 1973?|Augusto Pinochet|Carlos Prats|Gustavo Leigh|René Schneider|
H|¿Qué presidenta argentina fue derrocada en 1976?|Isabel Perón|Eva Perón|Cristina Fernández|Isabel Frei|
C|¿Qué elemento es líquido a temperatura ambiente además del mercurio?|Bromo|Cloro|Yodo|Galio|
C|¿Qué símbolo químico tiene el wolframio?|W|Wo|Wf|Tg|
C|¿Qué símbolo químico tiene el antimonio?|Sb|An|At|Am|
C|¿Qué elemento toma su nombre del Sol?|Helio|Selenio|Telurio|Cerio|
C|¿Qué elemento debe su nombre a la Luna?|Selenio|Telurio|Argón|Helio|
C|¿Cuál es el tercer gas más abundante del aire seco?|Argón|Dióxido de carbono|Neón|Hidrógeno|
C|¿Qué partícula subatómica no tiene carga eléctrica y está en el núcleo?|Neutrón|Protón|Electrón|Positrón|
C|¿Qué reveló el experimento de la lámina de oro dirigido por Rutherford?|Que el átomo tiene núcleo|Que existen los neutrones|Que hay isótopos|Que existen los quarks|
C|¿Quién formuló la tabla periódica dejando huecos para elementos por descubrir?|Mendeléyev|Lavoisier|Dalton|Meyer|
C|¿Qué unidad del SI mide la presión?|Pascal|Newton|Bar|Tesla|
C|¿Qué magnitud se mide en henrios?|Inductancia|Capacidad|Resistencia|Flujo magnético|
C|¿Qué magnitud se mide en faradios?|Capacidad eléctrica|Carga|Inductancia|Potencial|
C|¿Qué magnitud se mide en teslas?|Densidad de flujo magnético|Flujo magnético|Intensidad luminosa|Conductancia|
C|¿Qué unidad mide la dosis de radiación con efecto biológico?|Sievert|Becquerel|Gray|Curie|
C|¿Qué mide un sismógrafo?|Ondas sísmicas|Presión atmosférica|Humedad|Radiación|
C|¿Qué mide un higrómetro?|Humedad|Densidad de líquidos|Velocidad del viento|Presión|
C|¿Qué mide un anemómetro?|Velocidad del viento|Lluvia|Humedad|Altitud|
C|¿Qué orgánulo fabrica las proteínas?|Ribosoma|Mitocondria|Vacuola|Centriolo|
C|¿Qué base del ADN se empareja con la adenina?|Timina|Citosina|Guanina|Uracilo|
C|¿Qué base sustituye a la timina en el ARN?|Uracilo|Citosina|Guanina|Inosina|
C|¿Qué monje es considerado el padre de la genética?|Gregor Mendel|Charles Darwin|Thomas Morgan|Francis Galton|
C|¿Qué científica obtuvo la famosa «fotografía 51» del ADN en su laboratorio?|Rosalind Franklin|Barbara McClintock|Marie Curie|Lise Meitner|
C|¿Quién descubrió el bacilo de la tuberculosis?|Robert Koch|Louis Pasteur|Joseph Lister|Paul Ehrlich|
C|¿Quién introdujo la antisepsia en la cirugía?|Joseph Lister|Ignaz Semmelweis|Robert Koch|John Snow|
C|¿Quién relacionó un brote de cólera en Londres con una bomba de agua?|John Snow|Joseph Lister|Florence Nightingale|Edwin Chadwick|
C|¿Quién describió la circulación de la sangre en 1628?|William Harvey|Miguel Servet|Vesalio|Galeno|
C|¿Quién aisló la insulina junto a Charles Best en 1921?|Frederick Banting|Alexander Fleming|Edward Jenner|Paul Langerhans|
C|¿Qué glándula regula el metabolismo con la tiroxina?|Tiroides|Hipófisis|Suprarrenal|Timo|
C|¿En qué parte del cuerpo está el hueso escafoides además del pie?|Muñeca|Codo|Rodilla|Hombro|
C|¿Qué parte del cerebro coordina el equilibrio?|Cerebelo|Tálamo|Hipocampo|Bulbo|
C|¿Qué estructura cerebral es clave para formar recuerdos nuevos?|Hipocampo|Amígdala|Cerebelo|Putamen|
C|¿La falta de qué vitamina causa el beriberi?|Vitamina B1|Vitamina B12|Vitamina C|Niacina|
C|¿Qué planeta rota en sentido contrario a la mayoría además de Urano tumbado?|Venus|Marte|Neptuno|Mercurio|
C|¿Qué luna de Júpiter es la de mayor actividad volcánica?|Ío|Europa|Ganimedes|Calisto|
C|¿Cómo se llaman las dos lunas de Marte?|Fobos y Deimos|Ío y Europa|Titán y Rea|Nix e Hidra|
C|¿Qué luna es la mayor de Neptuno?|Tritón|Nereida|Proteo|Oberón|
C|¿De qué planeta es luna Titania?|Urano|Saturno|Neptuno|Júpiter|
C|¿Cuál es la estrella más cercana al Sol?|Próxima Centauri|Sirio|Estrella de Barnard|Alfa Centauri A|
C|¿Cuál es la estrella más brillante del cielo nocturno?|Sirio|Canopus|Vega|Polar|
C|¿En qué constelación está la estrella Betelgeuse?|Orión|Tauro|Can Mayor|Escorpio|
C|¿En qué constelación está la Estrella Polar?|Osa Menor|Osa Mayor|Casiopea|Dragón|
C|¿Qué sonda fue la primera en sobrevolar Plutón?|New Horizons|Voyager 2|Cassini|Pioneer 11|
C|¿Qué misión llevó a la sonda Huygens a Titán?|Cassini|Galileo|Juno|Voyager 1|
C|¿Quién dio el primer paseo espacial?|Alexéi Leónov|Yuri Gagarin|Ed White|Gherman Titov|
C|¿Qué perra fue el primer animal en orbitar la Tierra?|Laika|Strelka|Belka|Félicette|
C|¿Qué roca ígnea es la más común en el fondo oceánico?|Basalto|Granito|Caliza|Pizarra|
C|¿Qué mineral ocupa el 1 en la escala de Mohs?|Talco|Yeso|Calcita|Fluorita|
C|¿Qué roca metamórfica procede de la caliza?|Mármol|Pizarra|Gneis|Cuarcita|
C|¿Cómo se llamaba el supercontinente que reunía casi todas las tierras hace unos 300 millones de años?|Pangea|Gondwana|Laurasia|Rodinia|
C|¿Qué matemático resolvió la conjetura de Poincaré y rechazó la medalla Fields?|Grigori Perelmán|Andrew Wiles|Cédric Villani|Terence Tao|
C|¿Qué filósofo y matemático ideó las coordenadas cartesianas?|Descartes|Pascal|Leibniz|Fermat|
C|¿Quiénes desarrollaron independientemente el cálculo infinitesimal?|Newton y Leibniz|Euler y Gauss|Descartes y Fermat|Pascal y Bernoulli|
C|¿Qué número es la base de los logaritmos naturales?|e|pi|phi|i|
A|¿Quién pintó «Los cazadores en la nieve»?|Brueghel el Viejo|El Bosco|Avercamp|Friedrich|
A|¿Quién pintó «El caminante sobre el mar de nubes»?|Caspar David Friedrich|Turner|Constable|Delacroix|
A|¿Quién pintó «La balsa de la Medusa»?|Géricault|Delacroix|Courbet|Turner|
A|¿Quién pintó «La muerte de Marat»?|Jacques-Louis David|Ingres|Goya|Delacroix|
A|¿Quién pintó «Impresión, sol naciente»?|Monet|Manet|Renoir|Pissarro|
A|¿Quién pintó «El almuerzo sobre la hierba» que escandalizó en 1863?|Manet|Monet|Degas|Cézanne|
A|¿Qué pintor es famoso por sus escenas de bailarinas de ballet?|Degas|Renoir|Toulouse-Lautrec|Seurat|
A|¿Quién pintó «Tarde de domingo en la isla de la Grande Jatte»?|Seurat|Signac|Cézanne|Renoir|
A|¿Quién pintó «La persistencia de la memoria»?|Dalí|Magritte|Miró|Max Ernst|
A|¿Quién pintó «La traición de las imágenes», con «Esto no es una pipa»?|Magritte|Dalí|Duchamp|De Chirico|
A|¿Qué artista expuso un urinario titulado «Fuente»?|Marcel Duchamp|Man Ray|Picabia|Warhol|
A|¿Quién pintó las latas de sopa Campbell?|Andy Warhol|Roy Lichtenstein|Jasper Johns|Keith Haring|
A|¿Qué pintor valenciano es conocido por la luz de sus playas?|Sorolla|Zuloaga|Fortuny|Pinazo|
A|¿Quién esculpió «El éxtasis de santa Teresa»?|Bernini|Borromini|Canova|Miguel Ángel|
A|¿Qué escultor vasco firmó «El peine del viento»?|Chillida|Oteiza|Ibarrola|Basterretxea|
A|¿Qué arquitecto diseñó el metro de Bilbao?|Norman Foster|Frank Gehry|Calatrava|Arata Isozaki|
A|¿Quién diseñó la Ville Savoye?|Le Corbusier|Walter Gropius|Mies van der Rohe|Adolf Loos|
A|¿Qué escuela de diseño fundó Walter Gropius?|Bauhaus|De Stijl|Arts and Crafts|Vjutemás|
A|¿Quién escribió «La Celestina»?|Fernando de Rojas|Juan Ruiz|Jorge Manrique|Juan de la Encina|
A|¿Quién escribió el «Libro de buen amor»?|Arcipreste de Hita|Don Juan Manuel|Gonzalo de Berceo|Marqués de Santillana|
A|¿Quién escribió «El conde Lucanor»?|Don Juan Manuel|Alfonso X|Arcipreste de Talavera|Berceo|
A|¿Quién escribió «Los pazos de Ulloa»?|Emilia Pardo Bazán|Rosalía de Castro|Fernán Caballero|Clarín|
A|¿Quién escribió «Luces de bohemia»?|Valle-Inclán|Baroja|Unamuno|Benavente|
A|¿Quién escribió «Niebla», donde el protagonista visita a su autor?|Unamuno|Azorín|Baroja|Pérez de Ayala|
A|¿Quién escribió «El árbol de la ciencia»?|Pío Baroja|Unamuno|Azorín|Blasco Ibáñez|
A|¿Quién escribió «Nada», premio Nadal de 1944?|Carmen Laforet|Ana María Matute|Carmen Martín Gaite|Mercè Rodoreda|
A|¿Quién escribió «La plaza del Diamante»?|Mercè Rodoreda|Montserrat Roig|Ana María Matute|Carmen Laforet|
A|¿Quién escribió «Los santos inocentes»?|Miguel Delibes|Cela|Juan Marsé|Sánchez Ferlosio|
A|¿Quién escribió «Como agua para chocolate»?|Laura Esquivel|Isabel Allende|Ángeles Mastretta|Rosario Castellanos|
A|¿Quién escribió «Rojo y negro»?|Stendhal|Balzac|Zola|Flaubert|
A|¿Quién escribió «Germinal»?|Émile Zola|Victor Hugo|Balzac|Maupassant|
A|¿Quién escribió «El conde de Montecristo»?|Alejandro Dumas|Victor Hugo|Julio Verne|Eugène Sue|
A|¿Quién escribió «Cumbres borrascosas»?|Emily Brontë|Charlotte Brontë|Anne Brontë|George Eliot|
A|¿Quién escribió «El corazón de las tinieblas»?|Joseph Conrad|Rudyard Kipling|E. M. Forster|Graham Greene|
A|¿Quién escribió «La montaña mágica»?|Thomas Mann|Hermann Hesse|Robert Musil|Günter Grass|
A|¿Quién escribió «El lobo estepario»?|Hermann Hesse|Thomas Mann|Kafka|Joseph Roth|
A|¿Quién escribió «Esperando a Godot»?|Samuel Beckett|Ionesco|Harold Pinter|Jean Genet|
A|¿Quién escribió «Casa de muñecas»?|Henrik Ibsen|August Strindberg|Chéjov|Bernard Shaw|
A|¿Quién escribió «El jardín de los cerezos»?|Chéjov|Gorki|Turguénev|Gógol|
A|¿Quién escribió «Almas muertas»?|Gógol|Turguénev|Dostoyevski|Pushkin|
A|¿Quién escribió «Padres e hijos»?|Turguénev|Tolstói|Goncharov|Chéjov|
A|¿Qué autor japonés escribió «Tokio blues»?|Haruki Murakami|Yukio Mishima|Kenzaburo Oe|Yasunari Kawabata|
A|¿Quién escribió «Un mundo feliz»?|Aldous Huxley|George Orwell|Ray Bradbury|H. G. Wells|
A|¿En qué novela de Philip K. Dick se basa «Blade Runner»?|¿Sueñan los androides con ovejas eléctricas?|Ubik|El hombre en el castillo|Minority Report|
A|¿Quién compuso «El Mesías»?|Händel|Bach|Haydn|Purcell|
A|¿Quién compuso «La traviata»?|Verdi|Puccini|Donizetti|Bellini|
A|¿Quién compuso «La bohème»?|Puccini|Verdi|Leoncavallo|Mascagni|
A|¿Quién compuso «El barbero de Sevilla» más representado?|Rossini|Mozart|Donizetti|Paisiello|
A|¿Quién compuso el «Bolero» estrenado en 1928?|Ravel|Debussy|Satie|Fauré|
A|¿Quién compuso la suite «Iberia» para piano?|Isaac Albéniz|Enrique Granados|Falla|Mompou|
A|¿Qué director rodó «Viridiana»?|Luis Buñuel|Carlos Saura|Berlanga|Bardem|
A|¿Quién dirigió «Bienvenido, Míster Marshall»?|Luis García Berlanga|Juan Antonio Bardem|Fernán Gómez|Edgar Neville|
A|¿Quién dirigió «Mar adentro»?|Alejandro Amenábar|Pedro Almodóvar|Julio Medem|Fernando León|
A|¿Quién dirigió «El espíritu de la colmena»?|Víctor Erice|Carlos Saura|José Luis Cuerda|Mario Camus|
A|¿Quién dirigió «Amanece, que no es poco»?|José Luis Cuerda|Berlanga|Álex de la Iglesia|Fernando Trueba|
A|¿Qué película dio el primer Óscar extranjero a España, para José Luis Garci?|Volver a empezar|Belle Époque|La colmena|Canción de cuna|
A|¿Quién dirigió «La dolce vita»?|Fellini|Visconti|Antonioni|De Sica|
A|¿Quién dirigió «Ladrón de bicicletas»?|Vittorio De Sica|Rossellini|Visconti|Fellini|
A|¿Quién dirigió «El séptimo sello»?|Ingmar Bergman|Dreyer|Tarkovski|Lars von Trier|
A|¿Quién dirigió «Los 400 golpes»?|François Truffaut|Godard|Chabrol|Resnais|
K|¿Qué animal tiene tres corazones?|Pulpo|Estrella de mar|Medusa|Tiburón|
K|¿Qué animal es el pez más grande?|Tiburón ballena|Tiburón peregrino|Manta gigante|Pez luna|
K|¿En qué especie es el macho quien lleva las crías en una bolsa hasta que nacen?|Caballito de mar|Pingüino emperador|Sapo|Canguro|
K|¿Cómo se llama la cría de la rana?|Renacuajo|Alevín|Larva ninfa|Lechón|
K|¿Cómo se llama un grupo de cuervos en inglés, con nombre siniestro?|A murder|A pack|A school|A pride|
K|¿Qué animal duerme de pie con medio cerebro y puede hacerlo en vuelo?|Fragata|Pingüino|Búho|Loro|
K|¿Qué insecto transmite la malaria?|Mosquito Anopheles|Mosquito Aedes|Mosca tsé-tsé|Chinche|
K|¿Qué insecto transmite la enfermedad del sueño africana?|Mosca tsé-tsé|Mosquito Culex|Pulga|Garrapata|
K|¿De qué parte del árbol canelo se obtiene la especia?|La corteza|La raíz|La semilla|La hoja|
K|¿Qué especia son los botones florales secos?|Clavo|Nuez moscada|Cardamomo|Anís estrellado|
K|¿De qué planta sale la vainilla?|Una orquídea|Un cactus|Un helecho|Una palmera|
K|¿De qué cereal se hace el sake?|Arroz|Cebada|Mijo|Sorgo|
K|¿De qué planta se obtiene el tequila?|Agave azul|Nopal|Caña de azúcar|Aloe|
K|¿De qué se destila originalmente el ron?|Caña de azúcar|Maíz|Remolacha|Centeno|
K|¿Qué fruto seco lleva el mazapán?|Almendra|Avellana|Nuez|Pistacho|
K|¿Qué país es el origen de la moussaka más conocida con berenjena y bechamel?|Grecia|Italia|Líbano|Bulgaria|
K|¿De qué país es el ceviche considerado patrimonio propio y plato bandera?|Perú|Ecuador|Chile|México|
K|¿De qué región italiana es típico el pesto con albahaca?|Liguria|Toscana|Lombardía|Sicilia|
K|¿Qué queso se usa tradicionalmente en el tiramisú?|Mascarpone|Ricotta|Mozzarella|Gorgonzola|
K|¿Qué queso francés azul madura en cuevas y es de leche de oveja?|Roquefort|Camembert|Brie|Comté|
K|¿Qué queso asturiano es azul y madura en cuevas?|Cabrales|Idiazábal|Tetilla|Mahón|
K|¿Qué deporte se juega con un volante?|Bádminton|Squash|Pádel|Pelota vasca|
K|¿En qué deporte se hace un «ippon»?|Judo|Boxeo|Esgrima|Taekwondo|
K|¿Qué arte marcial brasileño se practica con música?|Capoeira|Jiu-jitsu|Vale tudo|Huka-huka|
K|¿Cuántas cartas tiene la baraja francesa sin comodines?|52|48|54|40|
K|¿Qué pieza de ajedrez no puede retroceder?|Peón|Caballo|Alfil|Rey|
K|¿Qué piedra preciosa es una variedad roja del corindón?|Rubí|Granate|Espinela|Topacio|
K|¿De qué mineral es variedad la esmeralda?|Berilo|Corindón|Cuarzo|Topacio|
K|¿La amatista es una variedad de qué mineral?|Cuarzo|Berilo|Corindón|Calcita|
K|¿Qué material orgánico es el ámbar?|Resina fósil|Coral fósil|Marfil|Cera|
K|¿Qué animal produce la seda?|Una polilla|Una araña de jardín|Una abeja|Un escarabajo|
K|¿De qué animal procede la lana cachemira?|Cabra|Oveja|Conejo|Alpaca|
K|¿De qué animal es la lana angora clásica de prendas suaves?|Conejo|Cabra|Llama|Yak|
K|¿Qué signo del zodiaco está representado por un arquero?|Sagitario|Capricornio|Acuario|Aries|
K|¿En el horóscopo chino, qué animal abre el ciclo?|Rata|Dragón|Tigre|Buey|
K|¿Cómo se llama el miedo a los espacios cerrados?|Claustrofobia|Agorafobia|Acrofobia|Nictofobia|
K|¿Cómo se llama el miedo a las arañas?|Aracnofobia|Entomofobia|Ofidiofobia|Zoofobia|
K|¿Qué idioma tiene la palabra «tsunami» en su origen?|Japonés|Chino|Indonesio|Coreano|
K|¿De qué idioma viene la palabra «ojalá»?|Árabe|Hebreo|Latín|Griego|
K|¿De qué lengua proviene la palabra «chocolate»?|Náhuatl|Quechua|Maya yucateco moderno|Taíno|
K|¿Qué palabra española viene del quechua?|Cancha|Canoa|Huracán|Tomate|
K|¿Cuál de estas palabras viene del taíno?|Hamaca|Cóndor|Aguacate|Pampa|
K|¿Cuántas letras tiene el alfabeto griego?|24|26|22|28|
K|¿Qué sistema de lectura táctil usa puntos en relieve?|Braille|Morse|Moon|Semáforo|
`;
export const TRIV2 = T.trim().split('\n').map(l => l.split('|'));
