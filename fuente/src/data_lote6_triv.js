// Trivia general, tanda 6 (23-dic-2026). De memoria, sin contrastar con fuentes (pv:true).
// categoría(G H C A K)|pregunta|correcta|mala|mala|mala|explicación
const T = `
G|¿En qué país están las pirámides de Meroe?|Sudán|Egipto|Libia|Etiopía|
G|¿Cuál es el punto más alto de África?|Kilimanjaro|Monte Kenia|Ras Dashen|Toubkal|
G|¿Cuál es el pico más alto de Oceanía si se cuenta Nueva Guinea?|Puncak Jaya|Kosciuszko|Monte Cook|Mauna Kea|
G|¿Cuál es el pico más alto de la Antártida?|Macizo Vinson|Erebus|Kirkpatrick|Sidley|
G|¿Cuál es el volcán activo más alto de Europa?|Etna|Vesubio|Stromboli|Teide|
G|¿Qué lago africano es el más profundo del continente?|Tanganica|Victoria|Malaui|Turkana|
G|¿Cómo se llama la llanura herbácea de Argentina?|Pampa|Puna|Chaco|Llanos|
G|¿Cómo se llama la gran sabana inundable de Venezuela y Colombia?|Los Llanos|La Pampa|El Cerrado|La Puna|
G|¿Qué humedal enorme comparten Brasil, Bolivia y Paraguay?|Pantanal|Iberá|Sudd|Okavango|
G|¿En qué país está el Sudd, uno de los mayores pantanos del mundo?|Sudán del Sur|Chad|Zambia|Botsuana|
G|¿Qué península comparten Arabia Saudí y sus vecinos?|Arábiga|Anatolia|Sinaí|Balcánica|
G|¿En qué península está Turquía casi por completo?|Anatolia|Balcánica|Arábiga|Crimea|
G|¿Qué país, además de México y Guatemala, comparte la península de Yucatán?|Belice|Honduras|El Salvador|Nicaragua|
G|¿Cuál es el país europeo más extenso íntegramente en Europa?|Ucrania|Francia|España|Suecia|
G|¿Qué país alargado del sudeste asiático tiene la cordillera Annamita como frontera occidental?|Vietnam|Laos|Camboya|Malasia|
G|¿Qué país sudamericano tiene dos capitales habitualmente citadas?|Bolivia|Ecuador|Paraguay|Perú|
G|¿Cuál es la capital más austral del mundo?|Wellington|Canberra|Montevideo|Buenos Aires|
G|¿Cuál es la capital de un Estado soberano más septentrional?|Reikiavik|Helsinki|Oslo|Tallin|
G|¿Qué ciudad es la más poblada de África en área metropolitana según la mayoría de listas?|El Cairo|Johannesburgo|Nairobi|Casablanca|
G|¿Qué ciudad de Canadá tiene mayoría francófona y es la mayor de Quebec?|Montreal|Ciudad de Quebec|Ottawa|Gatineau|
G|¿En qué país está la ciudad de Timbu?|Bután|Nepal|Birmania|Laos|
G|¿En qué país está la ciudad de Mandalay?|Birmania|Tailandia|Laos|Camboya|
G|¿En qué país está la ciudad de Isfahán?|Irán|Irak|Afganistán|Uzbekistán|
G|¿En qué país está la ciudad de Alepo?|Siria|Irak|Líbano|Jordania|
G|¿En qué país está la ciudad de Mosul?|Irak|Siria|Irán|Turquía|
G|¿En qué país está Kandahar?|Afganistán|Pakistán|Irán|Tayikistán|
G|¿En qué país está la ciudad de Lahore?|Pakistán|India|Bangladés|Afganistán|
G|¿En qué país está la ciudad de Chennai?|India|Sri Lanka|Bangladés|Malasia|
G|¿En qué país está la ciudad de Cebú?|Filipinas|Indonesia|Malasia|Vietnam|
G|¿En qué país está la ciudad de Surabaya?|Indonesia|Malasia|Filipinas|Tailandia|
G|¿En qué país está la ciudad de Kumasi?|Ghana|Nigeria|Togo|Costa de Marfil|
G|¿En qué país está la ciudad de Kano?|Nigeria|Níger|Chad|Camerún|
G|¿En qué país está la ciudad de Lubumbashi?|RD del Congo|Zambia|Angola|Congo|
G|¿En qué país está la ciudad de Arusha?|Tanzania|Kenia|Uganda|Ruanda|
G|¿En qué país está la ciudad de Valparaíso?|Chile|Perú|Argentina|Ecuador|
G|¿En qué país está la ciudad de Maracaibo?|Venezuela|Colombia|Ecuador|Panamá|
G|¿En qué país está la ciudad de Guayaquil?|Ecuador|Perú|Colombia|Venezuela|
G|¿En qué país está la ciudad de Santa Cruz de la Sierra?|Bolivia|Paraguay|Perú|Argentina|
G|¿En qué país está la ciudad de Ciudad del Este?|Paraguay|Brasil|Argentina|Uruguay|
G|¿En qué país está Punta del Este?|Uruguay|Argentina|Chile|Brasil|
H|¿Qué imperio tenía como capital Cuzco?|Inca|Azteca|Maya|Chimú|
H|¿Qué imperio tenía como capital Constantinopla antes de 1453?|Bizantino|Otomano|Sasánida|Latino de Oriente|
H|¿Qué imperio tenía por capital Ctesifonte?|Sasánida|Aqueménida|Selyúcida|Abasí|
H|¿Qué dinastía islámica tuvo su capital en Damasco?|Omeya|Abasí|Fatimí|Ayubí|
H|¿Qué dinastía islámica fundó El Cairo?|Fatimí|Omeya|Mameluca|Ayubí|
H|¿Qué dinastía china se asocia a la porcelana azul y blanca y la Ciudad Prohibida?|Ming|Tang|Han|Song|
H|¿Qué fue la última dinastía imperial china?|Qing|Ming|Yuan|Han|
H|¿Qué dinastía china unificó el país por primera vez?|Qin|Han|Zhou|Shang|
H|¿Qué imperio indio fundó Babur?|Mogol|Maurya|Gupta|Chola|
H|¿Qué emperador mogol mandó construir el Taj Mahal?|Shah Jahan|Akbar|Aurangzeb|Humayun|
H|¿Qué emperador indio se convirtió al budismo tras una guerra sangrienta?|Ashoka|Chandragupta|Kanishka|Harsha|
H|¿Qué reino africano construyó el Gran Zimbabue?|Un reino shona|El reino de Aksum|El imperio de Malí|El reino zulú|
H|¿Qué reino africano tenía como centro Aksum?|La actual Etiopía y Eritrea|La actual Nigeria|La actual Malí|El actual Congo|
H|¿Qué jefe zulú creó un poderoso reino a comienzos del siglo XIX?|Shaka|Cetshwayo|Dingane|Moshoeshoe|
H|¿Qué pueblo escandinavo se asentó en Normandía?|Los vikingos normandos|Los francos|Los sajones|Los bretones|
H|¿Qué explorador vikingo se cree que llegó a Norteamérica hacia el año mil?|Leif Erikson|Erik el Rojo|Harald Hermosa Cabellera|Ragnar|
H|¿Quién colonizó Groenlandia para los nórdicos?|Erik el Rojo|Leif Erikson|Olaf Tryggvason|Floki|
H|¿Qué compañía comercial británica gobernó gran parte de la India?|Compañía de las Indias Orientales|Compañía de la Bahía de Hudson|Compañía del Níger|Compañía de los Mares del Sur|
H|¿Qué guerra enfrentó a Reino Unido y China por el comercio de una droga?|Guerras del Opio|Rebelión de los bóxers|Guerra Taiping|Guerra sino-japonesa|
H|¿Qué rebelión de 1900 asedió las legaciones extranjeras en Pekín?|Los bóxers|Los taiping|Los turbantes amarillos|Los nian|
H|¿Qué conflicto de 1899 a 1902 enfrentó a británicos y colonos en el sur de África?|Guerra de los Bóeres|Guerra zulú|Guerra de Crimea|Guerra de Abisinia|
H|¿Qué guerra enfrentó a Paraguay contra Brasil, Argentina y Uruguay?|Guerra de la Triple Alianza|Guerra del Chaco|Guerra del Pacífico|Guerra Grande|
H|¿Qué guerra enfrentó a Bolivia y Paraguay en los años treinta?|Guerra del Chaco|Guerra del Pacífico|Guerra del Acre|Guerra de la Triple Alianza|
H|¿Qué guerra enfrentó a Chile contra Perú y Bolivia?|Guerra del Pacífico|Guerra del Chaco|Guerra del Cenepa|Guerra del Acre|
H|¿Qué tratado de 1848 cedió California a Estados Unidos?|Guadalupe Hidalgo|París|Adams-Onís|La Mesilla|
H|¿Qué tratado de 1898 puso fin a la guerra hispano-estadounidense?|Tratado de París|Tratado de Versalles|Tratado de Washington|Tratado de Madrid|
H|¿Qué tratado de 1919 puso fin a la guerra con Alemania?|Versalles|Trianón|Sèvres|Brest-Litovsk|
H|¿Qué tratado sacó a Rusia de la Primera Guerra Mundial?|Brest-Litovsk|Versalles|Lausana|Trianón|
H|¿Qué tratado de 1920 redujo drásticamente Hungría?|Trianón|Sèvres|Neuilly|Saint-Germain|
H|¿Qué acuerdo de 1929 creó el Estado de la Ciudad del Vaticano?|Pactos de Letrán|Concordato de Worms|Tratado de Westfalia|Acuerdos de Locarno|
H|¿Qué acuerdo de 1995 puso fin a la guerra de Bosnia?|Acuerdos de Dayton|Acuerdos de Oslo|Acuerdos de Camp David|Tratado de Niza|
H|¿Qué acuerdos firmaron Egipto e Israel en 1978?|Camp David|Oslo|Dayton|Ginebra|
H|¿Qué acuerdo de 1998 encauzó la paz en Irlanda del Norte?|Acuerdo de Viernes Santo|Acuerdo de Sunningdale|Tratado de Belfast de 1921|Acuerdo de Windsor|
H|¿Qué conferencia de 1885 repartió reglas sobre África?|Conferencia de Berlín|Congreso de Viena|Conferencia de Algeciras|Conferencia de Bandung|
H|¿Qué conferencia de 1955 reunió a países asiáticos y africanos?|Bandung|Yalta|Potsdam|Teherán|
C|¿Cómo se llama la fuerza que mantiene los planetas en órbita?|Gravedad|Electromagnetismo|Fuerza nuclear fuerte|Inercia|
C|¿Cómo se llama la resistencia de un cuerpo a cambiar su movimiento?|Inercia|Fricción|Impulso|Viscosidad|
C|¿Qué partícula transporta la luz?|Fotón|Gluón|Neutrino|Bosón Z|
C|¿Cómo se llaman los átomos del mismo elemento con distinto número de neutrones?|Isótopos|Isómeros|Iones|Isóbaros|
C|¿Cómo se llama un átomo que gana o pierde electrones?|Ion|Isótopo|Radical|Molécula|
C|¿Qué tipo de enlace comparte electrones?|Covalente|Iónico|Metálico|De hidrógeno|
C|¿Qué aleación forman el cobre y el estaño?|Bronce|Latón|Acero|Peltre|
C|¿Qué aleación forman el cobre y el zinc?|Latón|Bronce|Alpaca|Duraluminio|
C|¿Qué elemento principal lleva el acero además del hierro para endurecerlo?|Carbono|Azufre|Fósforo|Aluminio|
C|¿De qué está hecho el diamante?|Carbono|Silicio|Aluminio|Boro|
C|¿Cuál es el principal componente de la arena común?|Dióxido de silicio|Carbonato de sodio|Óxido de hierro|Cloruro cálcico|
C|¿Qué gas provoca el olor a huevo podrido?|Sulfuro de hidrógeno|Amoníaco|Metano|Dióxido de azufre|
C|¿Cuál es el principal componente del gas natural?|Metano|Propano|Butano|Etano|
C|¿Qué capa atmosférica está más cerca de la superficie?|Troposfera|Estratosfera|Mesosfera|Termosfera|
C|¿En qué capa está la mayor parte del ozono?|Estratosfera|Troposfera|Mesosfera|Exosfera|
C|¿Cómo se llama el aparato que mide la presión atmosférica?|Barómetro|Manómetro|Altímetro|Termómetro|
C|¿Qué estudia la entomología?|Insectos|Palabras|Peces|Rocas|
C|¿Qué estudia la ictiología?|Peces|Reptiles|Algas|Mamíferos|
C|¿Qué estudia la herpetología?|Reptiles y anfibios|Arácnidos|Gusanos|Murciélagos|
C|¿Qué estudia la espeleología?|Cuevas|Glaciares|Volcanes|Ríos|
C|¿Qué estudia la etología?|El comportamiento animal|El origen de las palabras|Las costumbres humanas antiguas|Las enfermedades|
C|¿Cómo se llama el animal que come solo plantas?|Herbívoro|Carnívoro|Omnívoro|Detritívoro|
C|¿Qué proceso usan las orugas para convertirse en mariposas?|Metamorfosis|Muda simple|Gemación|Hibernación|
C|¿Cómo se llama el letargo de algunos animales en verano?|Estivación|Hibernación|Migración|Muda|
C|¿Qué tejido une los músculos con los huesos?|Tendón|Ligamento|Cartílago|Fascia|
C|¿Qué une un hueso con otro en una articulación?|Ligamento|Tendón|Aponeurosis|Menisco|
C|¿Cuál es el músculo que separa el tórax del abdomen?|Diafragma|Esternón|Psoas|Intercostal|
C|¿Qué arteria principal sale del ventrículo izquierdo?|Aorta|Pulmonar|Carótida|Cava|
C|¿Qué molécula lleva el mensaje del ADN a los ribosomas?|ARN mensajero|ARN de transferencia|ADN polimerasa|ATP|
A|¿Qué escultura griega representa a un atleta lanzando un disco?|Discóbolo|Doríforo|Auriga|Laocoonte|
A|¿Qué escultura muestra a un sacerdote troyano atacado por serpientes?|Laocoonte|Galo moribundo|Fauno Barberini|Toro Farnesio|
A|¿Qué busto egipcio famoso se conserva en Berlín?|Nefertiti|Cleopatra|Hatshepsut|Akenatón|
A|¿En qué museo está la «Venus de Milo»?|Louvre|Británico|Vaticanos|Pérgamo|
A|¿En qué museo están los mármoles del Partenón retirados por Lord Elgin?|Museo Británico|Louvre|Pérgamo|Metropolitan|
A|¿En qué ciudad está la Galería de los Uffizi?|Florencia|Roma|Milán|Venecia|
A|¿En qué ciudad está el Rijksmuseum?|Ámsterdam|La Haya|Róterdam|Amberes|
A|¿En qué ciudad está el MoMA?|Nueva York|Chicago|Boston|Londres|
A|¿En qué ciudad está el museo Reina Sofía, donde está el «Guernica»?|Madrid|Barcelona|Bilbao|Málaga|
A|¿En qué ciudad está el Museo de Orsay?|París|Lyon|Bruselas|Ginebra|
A|¿En qué convento de Milán está «La última cena» de Leonardo?|Santa Maria delle Grazie|San Marco|Santa Croce|San Ambrosio|
A|¿Qué saga épica griega narra el regreso de Ulises?|Odisea|Ilíada|Eneida|Argonáuticas|
A|¿Quién escribió la «Eneida»?|Virgilio|Ovidio|Horacio|Homero|
A|¿Quién escribió «Las metamorfosis» en latín?|Ovidio|Virgilio|Catulo|Apuleyo|
A|¿Quién escribió «Edipo rey»?|Sófocles|Esquilo|Eurípides|Aristófanes|
A|¿Quién escribió «Medea», la tragedia griega más representada con ese título?|Eurípides|Sófocles|Esquilo|Menandro|
A|¿Qué epopeya mesopotámica narra la búsqueda de la inmortalidad de un rey de Uruk?|Gilgamesh|Enuma Elish|Atrahasis|Descenso de Inanna|
A|¿Qué epopeya india narra el rescate de Sita?|Ramayana|Mahabharata|Bhagavad-gita|Upanishads|
A|¿Qué cantar de gesta francés narra Roncesvalles?|Cantar de Roldán|Cantar de los Nibelungos|Cantar de mio Cid|Beowulf|
A|¿Qué poema anglosajón narra la lucha contra Grendel?|Beowulf|La Edda|El Kalevala|Los Nibelungos|
A|¿Cuál es la epopeya nacional de Finlandia?|Kalevala|Edda|Kalevipoeg|Saga de Njál|
A|¿Cuál es el poema épico nacional argentino de José Hernández?|Martín Fierro|Don Segundo Sombra|Facundo|La cautiva|
K|¿Cuántos jugadores tiene un equipo de béisbol defendiendo?|9|8|10|11|
K|¿Cuántos jugadores por equipo hay en el polo a caballo?|4|5|6|3|
K|¿Cuántos jugadores tiene un equipo de curling?|4|3|5|6|
K|¿En qué deporte se usa una piedra y escobas sobre hielo?|Curling|Hockey|Bobsleigh|Shuffleboard|
K|¿En qué deporte se hace un «slam dunk»?|Baloncesto|Vóleibol|Balonmano|Tenis|
K|¿En qué deporte se compite con florete, espada y sable?|Esgrima|Kendo|Tiro|Pentatlón moderno|
K|¿De qué país es originario el sumo?|Japón|Corea|Mongolia|China|
K|¿Qué carrera ciclista italiana tiene la maglia rosa?|Giro|Tour|Vuelta|Milán-San Remo|
K|¿De qué color es el maillot del líder en el Tour?|Amarillo|Rosa|Rojo|Verde|
K|¿De qué color es el maillot de líder de la Vuelta actualmente?|Rojo|Amarillo|Oro|Blanco|
K|¿En qué ciudad inglesa se juega el torneo de Wimbledon?|Londres|Mánchester|Birmingham|Liverpool|
K|¿Sobre qué superficie se juega Roland Garros?|Tierra batida|Hierba|Pista dura|Moqueta|
K|¿En qué país se celebra el Abierto de tenis de enero?|Australia|Estados Unidos|Francia|Sudáfrica|
K|¿Qué circuito urbano de F1 es famoso por su túnel y su puerto?|Mónaco|Singapur|Bakú|Yeda|
K|¿En qué país está el circuito de Spa-Francorchamps?|Bélgica|Países Bajos|Alemania|Luxemburgo|
K|¿En qué país está el circuito de Monza?|Italia|Francia|Austria|España|
K|¿En qué país está el circuito de Suzuka?|Japón|China|Corea del Sur|Malasia|
K|¿Qué carrera de resistencia francesa dura un día entero?|Las 24 Horas de Le Mans|La París-Dakar|El Rally de Montecarlo|La París-Roubaix|
`;
export const TRIV6 = T.trim().split('\n').map(l => l.split('|'));
