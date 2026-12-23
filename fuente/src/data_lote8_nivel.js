// Trivia Fácil (F) y Media (M), tanda 8 (23-dic-2026). De memoria, sin contrastar con fuentes (pv:true).
// categoría(G H C A K U=Fútbol)|nivel|pregunta|correcta|mala|mala|mala
const T = `
G|F|¿En qué ciudad está el Acueducto romano más famoso de España?|Segovia|Ávila|Soria|Burgos
G|F|¿En qué ciudad está la Puerta de Alcalá?|Madrid|Alcalá de Henares|Toledo|Guadalajara
G|F|¿En qué ciudad está la plaza de San Marcos con sus palomas?|Venecia|Florencia|Verona|Milán
G|F|¿En qué ciudad está la Puerta de Brandeburgo?|Berlín|Múnich|Hamburgo|Viena
G|F|¿En qué ciudad está el Kremlin más conocido?|Moscú|San Petersburgo|Kiev|Minsk
G|F|¿En qué ciudad está el Partenón?|Atenas|Esparta|Salónica|Roma
G|F|¿En qué ciudad está Times Square?|Nueva York|Chicago|Los Ángeles|Boston
G|F|¿En qué ciudad está el puente Golden Gate?|San Francisco|Los Ángeles|Seattle|Miami
G|F|¿En qué ciudad está el Cristo Redentor?|Río de Janeiro|São Paulo|Salvador|Lisboa
G|F|¿En qué país está la ciudad de Ámsterdam?|Países Bajos|Bélgica|Dinamarca|Alemania
G|F|¿En qué país está la ciudad de Marrakech?|Marruecos|Túnez|Argelia|Egipto
G|F|¿En qué país está la ciudad de Cancún?|México|Cuba|República Dominicana|Belice
G|F|¿En qué país está la ciudad de Oporto?|Portugal|España|Brasil|Italia
G|F|¿En qué país está la ciudad de Sídney?|Australia|Nueva Zelanda|Canadá|Sudáfrica
G|F|¿Cómo se llama el gran desierto de arena del norte de África?|Sáhara|Gobi|Kalahari|Atacama
G|F|¿Qué gran cordillera tiene el Everest?|Himalaya|Andes|Alpes|Rocosas
G|M|¿Qué mar baña las costas de Valencia?|Mediterráneo|Cantábrico|Adriático|Egeo
G|M|¿Qué mar baña las costas de Asturias?|Cantábrico|Mediterráneo|del Norte|Céltico
G|M|¿Qué cordillera separa España de Francia?|Pirineos|Alpes|Sistema Ibérico|Cordillera Cantábrica
G|M|¿Qué río pasa por Sevilla?|Guadalquivir|Guadiana|Genil-Darro|Tinto
G|M|¿Qué río pasa por Londres?|Támesis|Severn|Mersey|Clyde
G|M|¿Qué río pasa por Lisboa al desembocar?|Tajo|Duero|Miño|Guadiana
G|M|¿Qué país es famoso por sus canguros y koalas y es también un continente?|Australia|Groenlandia|India|Madagascar
G|M|¿Qué isla italiana tiene el volcán Etna?|Sicilia|Cerdeña|Elba|Capri
G|M|¿Qué país tiene como símbolo la hoja de arce?|Canadá|Estados Unidos|Austria|Líbano
G|M|¿Qué país asiático se conoce como «el país del sol naciente»?|Japón|China|Corea del Sur|Tailandia
H|F|¿Qué animales prehistóricos gigantes se extinguieron antes de existir los humanos?|Los dinosaurios|Los mamuts|Los tigres de dientes de sable|Los osos cavernarios
H|F|¿Cómo se llamaban los reyes del antiguo Egipto?|Faraones|Césares|Sultanes|Zares
H|F|¿Cómo se llamaban los emperadores de Rusia?|Zares|Káiseres|Jeques|Kanes
H|F|¿Dónde vivían los señores feudales?|En castillos|En pirámides|En anfiteatros|En pagodas
H|F|¿Qué usaban los caballeros medievales para protegerse el cuerpo?|Armadura|Toga|Kimono|Túnica de lino
H|F|¿Qué pueblo construyó acueductos y calzadas por toda Europa?|Los romanos|Los vikingos|Los mayas|Los mongoles
H|F|¿Quién fue el primer ser humano en el espacio?|Gagarin|Armstrong|Aldrin|Glenn
H|F|¿En qué siglo vivimos?|XXI|XX|XXII|XIX
H|M|¿Qué civilización americana es famosa por su calendario y Palenque?|Maya|Inca|Olmeca|Mapuche
H|M|¿Qué pueblo fundó Tenochtitlan?|Los aztecas|Los mayas|Los toltecas|Los incas
H|M|¿Qué guerra comenzó en España en 1936?|La Guerra Civil|La de Independencia|La carlista|La de Sucesión
H|M|¿Qué muro dividió una ciudad durante la Guerra Fría?|El de Berlín|El de Adriano|El de las Lamentaciones|El Atlántico
H|M|¿Qué marino portugués inició la primera vuelta al mundo?|Magallanes|Vasco da Gama|Cabral|Bartolomé Dias
H|M|¿Qué emperador romano tocaba la lira según la leyenda mientras ardía Roma?|Nerón|Calígula|Cómodo|Tiberio
H|M|¿Qué militar corso llegó a ser emperador de los franceses?|Napoleón Bonaparte|Lafayette|Murat|Bernadotte
C|F|¿De dónde sale un pollito?|De un huevo|De una semilla|De un capullo|De una bellota
C|F|¿Qué necesitan las plantas para hacer la fotosíntesis además de agua?|Luz del sol|Oscuridad|Sal|Hielo
C|F|¿En qué se convierte el agua al congelarse?|Hielo|Vapor|Niebla|Rocío
C|F|¿Cuántas patas tiene un insecto?|Seis|Cuatro|Ocho|Diez
C|F|¿Qué parte del cuerpo usamos para oler?|La nariz|La lengua|El oído|La piel
C|F|¿Qué animal es conocido por cambiar de color?|El camaleón|La iguana marina|El erizo|La salamanquesa
C|M|¿Qué gas expulsamos más al respirar respecto al que inspiramos?|Dióxido de carbono|Oxígeno|Helio|Hidrógeno
C|M|¿Qué vitamina aportan sobre todo las naranjas?|Vitamina C|Vitamina D|Vitamina K|Vitamina B12
C|M|¿Qué mineral es clave en la hemoglobina?|Hierro|Calcio|Magnesio|Zinc
C|M|¿Cómo se llaman las células del sistema nervioso que transmiten impulsos?|Neuronas|Plaquetas|Osteocitos|Hepatocitos
C|M|¿Cuál es el hueso que protege el cerebro?|El cráneo|El esternón|La pelvis|El omóplato
C|M|¿Qué instrumento se usa para mirar las estrellas?|Telescopio|Microscopio|Periscopio|Estetoscopio
C|M|¿Qué galaxia habitamos?|La Vía Láctea|Andrómeda|El Triángulo|La Gran Nube de Magallanes
C|M|¿En qué escala de temperatura el agua hierve a 100 grados al nivel del mar?|Celsius|Fahrenheit|Kelvin|Rankine
A|F|¿Qué pintor se cortó parte de una oreja?|Van Gogh|Picasso|Dalí|Monet
A|F|¿Qué personaje vive en una piña bajo el mar?|Bob Esponja|Nemo|Patricio|Dory
A|F|¿Qué pez payaso busca su padre en una película de Pixar?|Nemo|Dory|Flounder|Marlín
A|F|¿Qué vaquero de juguete protagoniza «Toy Story»?|Woody|Buzz|Rex|Slinky
A|F|¿Qué león es el protagonista de «El rey león»?|Simba|Mufasa|Scar|Alex
A|F|¿Qué ogro verde vive en una ciénaga?|Shrek|Hulk|Grinch|Fiona
A|F|¿Qué familia amarilla vive en Springfield?|Los Simpson|Los Picapiedra|Los Griffin|Los Serrano
A|M|¿Qué aprendiz de mago tiene una cicatriz en forma de rayo?|Harry Potter|Frodo|Merlín|Percy Jackson
A|M|¿Qué hobbit debe destruir el anillo?|Frodo|Bilbo|Sam|Pippin
A|M|¿Qué detective vive en el 221B de Baker Street?|Sherlock Holmes|Poirot|Maigret|Marlowe
A|M|¿Quién pintó «Los girasoles» más famosos?|Van Gogh|Monet|Gauguin|Cézanne
A|M|¿Qué compositor austríaco escribió «La flauta mágica»?|Mozart|Haydn|Schubert|Strauss
A|M|¿Qué escritor creó a Sherlock Holmes?|Conan Doyle|Agatha Christie|Edgar Allan Poe|Chesterton
A|M|¿Quién escribió «El cuervo»?|Edgar Allan Poe|Lovecraft|Walt Whitman|Emily Dickinson
A|M|¿Qué autora creó a Harry Potter?|J. K. Rowling|Roald Dahl|C. S. Lewis|Enid Blyton
A|M|¿Qué película de 1997 narra el romance de Jack y Rose?|Titanic|Pearl Harbor|Ghost|Australia
K|F|¿Cuántas estaciones tiene un año?|Cuatro|Dos|Tres|Cinco
K|F|¿De qué color es el semáforo para pasar?|Verde|Rojo|Ámbar|Azul
K|F|¿Qué ave es símbolo de la paz?|La paloma|El águila|El cuervo|El búho
K|F|¿Cuántos minutos tiene una hora?|60|100|30|90
K|F|¿Cuántos ceros tiene un millón?|Seis|Cinco|Siete|Nueve
K|F|¿Qué animal dice «muu»?|La vaca|La oveja|El cerdo|La cabra
K|F|¿De qué color son normalmente los taxis de Nueva York?|Amarillo|Negro|Blanco|Rojo
K|M|¿Cuántos años hay en un siglo y medio?|150|105|200|125
K|M|¿Qué signo del zodiaco es un león?|Leo|Aries|Tauro|Capricornio
K|M|¿Qué país es famoso por el flamenco?|España|Portugal|Argentina|México
K|M|¿Cuántos puntos vale una canasta desde más allá del arco?|Tres|Dos|Uno|Cuatro
U|M|¿Qué jugador argentino fue apodado «la Pulga»?|Messi|Agüero|Tévez|Mascherano
U|M|¿Qué jugador portugués celebra gritando «Siuu»?|Cristiano Ronaldo|Pepe|Nani|Bruno Fernandes
U|M|¿Qué brasileño es llamado «O Rei»?|Pelé|Zico|Romário|Ronaldo
U|M|¿Qué argentino marcó con «la mano de Dios»?|Maradona|Kempes|Batistuta|Caniggia
U|M|¿Qué delantero sueco es famoso por hablar de sí mismo en tercera persona?|Ibrahimović|Larsson|Ljungberg|Isak
U|M|¿Qué portero español es apodado «el Santo»?|Casillas|Zubizarreta|Cañizares|Valdés
U|M|¿Qué jugador español era el «Guaje»?|David Villa|Fernando Torres|Santi Cazorla|Juan Mata
U|M|¿Qué jugador era conocido como «el Niño» en el Atlético?|Fernando Torres|David de Gea|Koke|Saúl
U|M|¿Qué capitán azulgrana de larga melena rizada jugaba de central?|Carles Puyol|Gerard Piqué|Rafael Márquez|Gabriel Milito
U|M|¿Qué croata ganó el Balón de Oro rompiendo la era Messi-Cristiano?|Luka Modrić|Ivan Rakitić|Mario Mandžukić|Davor Šuker
U|M|¿Qué uruguayo mordió a Chiellini en 2014?|Luis Suárez|Edinson Cavani|Diego Godín|José Giménez
U|M|¿Qué selección ganó el Mundial de Rusia 2018?|Francia|Croacia|Bélgica|Inglaterra
U|M|¿En qué país se jugó el Mundial de 2014?|Brasil|Sudáfrica|Rusia|Alemania
`;
export const NIVEL8 = T.trim().split('\n').map(l => l.split('|'));
