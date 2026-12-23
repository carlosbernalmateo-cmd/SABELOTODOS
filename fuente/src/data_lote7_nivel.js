// Trivia Fácil (F) y Media (M), tanda 7 (23-dic-2026). De memoria, sin contrastar con fuentes (pv:true).
// categoría(G H C A K U=Fútbol)|nivel|pregunta|correcta|mala|mala|mala
const T = `
G|F|¿En qué país está la torre Eiffel?|Francia|Bélgica|Suiza|Italia
G|F|¿En qué país está la Estatua de la Libertad?|Estados Unidos|Canadá|Francia|Reino Unido
G|F|¿En qué país está la Gran Muralla?|China|Japón|Mongolia|Corea del Sur
G|F|¿En qué país está Machu Picchu?|Perú|Bolivia|México|Colombia
G|F|¿En qué ciudad está el Coliseo?|Roma|Atenas|Nápoles|Estambul
G|F|¿En qué país está el monte Fuji?|Japón|China|Filipinas|Nepal
G|F|¿En qué ciudad está la Alhambra?|Granada|Córdoba|Sevilla|Toledo
G|F|¿En qué ciudad está la Giralda?|Sevilla|Córdoba|Málaga|Cádiz
G|F|¿En qué ciudad está el Big Ben?|Londres|Edimburgo|Dublín|Mánchester
G|F|¿Qué islas españolas tienen como mayor ciudad Las Palmas y Santa Cruz?|Canarias|Baleares|Cíes|Columbretes
G|F|¿Qué país tiene forma alargada entre los Andes y el Pacífico, con vino y desierto?|Chile|Argentina|Ecuador|Uruguay
G|F|¿En qué continente está la selva amazónica?|América del Sur|África|Asia|América Central
G|F|¿En qué país viven los canguros en libertad?|Australia|Sudáfrica|Brasil|India
G|F|¿En qué país se habla principalmente portugués en Sudamérica?|Brasil|Argentina|Perú|Paraguay
G|M|¿Cuál es la capital de Nigeria antes de 1991?|Lagos|Kano|Ibadán|Acra
G|M|¿Cuál es la capital de Ucrania?|Kiev|Járkov|Odesa|Leópolis
G|M|¿Cuál es la capital de Corea del Sur?|Seúl|Busán|Incheon|Daegu
G|M|¿Cuál es la capital de Nepal?|Katmandú|Pokhara|Lhasa|Timbu
G|M|¿Cuál es la capital de Senegal?|Dakar|Bamako|Abiyán|Conakri
G|M|¿Cuál es la capital de Angola?|Luanda|Maputo|Kinsasa|Windhoek
G|M|¿Cuál es la capital de Azerbaiyán?|Bakú|Ereván|Tiflis|Taskent
G|M|¿Cuál es la capital de Armenia?|Ereván|Bakú|Tiflis|Biskek
G|M|¿Cuál es la capital de Georgia?|Tiflis|Batumi|Ereván|Sochi
G|M|¿Cuál es la capital de Letonia?|Riga|Vilna|Tallin|Kaunas
G|M|¿Cuál es la capital de Lituania?|Vilna|Riga|Tallin|Kaunas
G|M|¿Cuál es la capital de Estonia?|Tallin|Riga|Vilna|Tartu
G|M|¿Cuál es la capital de Eslovaquia?|Bratislava|Liubliana|Brno|Košice
G|M|¿Cuál es la capital de Malta?|La Valeta|Mdina|Nicosia|Sliema
G|M|¿Cuál es la capital de Chipre?|Nicosia|Limasol|Larnaca|La Valeta
G|M|¿Cuál es la capital de Sri Lanka más poblada y comercial?|Colombo|Kandy|Galle|Jaffna
G|M|¿Cuál es la capital de Jordania?|Amán|Petra|Áqaba|Damasco
G|M|¿Cuál es la capital de Siria?|Damasco|Alepo|Beirut|Amán
G|M|¿Cuál es la capital del Líbano?|Beirut|Trípoli|Sidón|Damasco
G|M|¿En qué país están los fiordos de Milford Sound?|Nueva Zelanda|Noruega|Chile|Canadá
H|F|¿Qué civilización construyó las pirámides de Guiza?|La egipcia|La maya|La griega|La romana
H|F|¿Qué navegante dirigió las carabelas en 1492?|Cristóbal Colón|Vasco da Gama|Fernando de Magallanes|Hernán Cortés
H|F|¿Qué pueblo nórdico navegaba en drakkars?|Los vikingos|Los celtas|Los hunos|Los persas
H|F|¿Cómo se llamaban los guerreros que luchaban en el anfiteatro romano?|Gladiadores|Centuriones|Legionarios|Pretorianos
H|F|¿Quiénes eran los caballeros japoneses con katana?|Samuráis|Ninjas campesinos|Sumos|Mandarines
H|F|¿Qué reina egipcia se relacionó con Julio César y Marco Antonio?|Cleopatra|Nefertiti|Hatshepsut|Isis
H|F|¿Qué material da nombre a la época anterior a la de los metales?|La piedra|El barro|El hueso|La madera
H|F|¿Qué emperador francés fue vencido en Waterloo?|Napoleón|Luis XIV|Carlomagno|Luis XVI
H|M|¿Qué rey franco fue coronado emperador en el año 800?|Carlomagno|Clodoveo|Carlos Martel|Pipino
H|M|¿Qué ciudad italiana dio origen al Renacimiento?|Florencia|Milán|Nápoles|Turín
H|M|¿Qué general cruzó el Rubicón?|Julio César|Pompeyo|Marco Antonio|Craso
H|M|¿Qué líder indio promovió la no violencia contra el dominio británico?|Gandhi|Nehru|Bose|Jinnah
H|M|¿Qué presidente sudafricano pasó 27 años preso?|Nelson Mandela|Desmond Tutu|Thabo Mbeki|Frederik de Klerk
H|M|¿Qué dictador italiano encabezó el fascismo?|Mussolini|Hitler|Franco|Salazar
H|M|¿Qué revolución comenzó en Rusia en 1917?|La bolchevique|La francesa|La industrial|La cultural
H|M|¿Qué peste asoló Europa en el siglo XIV?|La peste negra|La gripe española|El cólera|La viruela
H|M|¿Qué invento de Gutenberg revolucionó la difusión de libros?|La imprenta|La brújula|El papel|El telescopio
H|M|¿Qué ciudad japonesa sufrió la segunda bomba atómica?|Nagasaki|Kioto|Osaka|Yokohama
H|M|¿En qué país empezó la Revolución Industrial?|Reino Unido|Francia|Alemania|Estados Unidos
H|M|¿Qué muralla levantaron los romanos en Britania por orden de un emperador hispano?|La de Adriano|La de Antonino|La de Trajano|La de Aureliano
C|F|¿Qué planeta habitamos?|La Tierra|Marte|Venus|Júpiter
C|F|¿Qué órgano bombea la sangre?|El corazón|El pulmón|El hígado|El riñón
C|F|¿Con qué órgano pensamos?|El cerebro|El corazón|El estómago|El bazo
C|F|¿Con qué órganos respiramos?|Los pulmones|Los riñones|Los intestinos|Las amígdalas
C|F|¿Qué satélite natural tiene la Tierra?|La Luna|Titán|Fobos|Europa
C|F|¿En qué estado está el hielo?|Sólido|Líquido|Gaseoso|Plasma
C|F|¿Qué astro da luz y calor a la Tierra?|El Sol|La Luna|Venus|Sirio
C|F|¿Qué fuerza nos mantiene pegados al suelo?|La gravedad|El magnetismo|La fricción|La inercia
C|F|¿Qué animal es el más alto del mundo?|La jirafa|El elefante|El camello|El avestruz
C|F|¿Qué insecto produce miel?|La abeja|La avispa|La hormiga|La mariposa
C|M|¿Qué parte de la planta absorbe agua del suelo?|La raíz|La hoja|La flor|El tallo
C|M|¿Qué pigmento hace verdes a las plantas?|Clorofila|Melanina|Caroteno|Hemoglobina
C|M|¿Qué planeta es el más caliente?|Venus|Mercurio|Marte|Júpiter
C|M|¿Cómo se llaman los animales sin columna vertebral?|Invertebrados|Vertebrados|Mamíferos|Reptiles
C|M|¿Qué pigmento da color a la piel?|Melanina|Queratina|Colágeno|Clorofila
C|M|¿Quién propuso la teoría de la relatividad?|Einstein|Newton|Galileo|Planck
C|M|¿Qué científico observó las lunas de Júpiter en 1610?|Galileo|Kepler|Copérnico|Newton
C|M|¿Qué animal es un anfibio?|La rana|La tortuga|El lagarto|El delfín
C|M|¿Qué animal marino es un mamífero?|El delfín|El tiburón|El atún|El pulpo
C|M|¿Cómo se llama el cambio de líquido a gas?|Evaporación|Condensación|Fusión|Solidificación
A|F|¿Qué personaje de Cervantes lucha contra molinos?|Don Quijote|El Cid|Lazarillo|Don Juan
A|F|¿Qué ratón creó Walt Disney como símbolo?|Mickey|Jerry|Speedy|Pixie
A|F|¿Qué niño no quiere crecer y vive en Nunca Jamás?|Peter Pan|Pinocho|Pulgarcito|Oliver Twist
A|F|¿A qué muñeco de madera le crece la nariz?|Pinocho|Woody|Geppetto|Pulgarcito
A|F|¿Qué cuento tiene un lobo y una niña con caperuza?|Caperucita Roja|Cenicienta|Blancanieves|Rapunzel
A|F|¿Qué princesa pierde un zapato de cristal?|Cenicienta|Blancanieves|Bella|Aurora
A|F|¿Qué superhéroe es de Gotham?|Batman|Superman|Spider-Man|Flash
A|F|¿Qué instrumento tiene teclas blancas y negras?|El piano|La guitarra|El violín|La flauta
A|F|¿Qué instrumento de seis cuerdas es típico del flamenco?|La guitarra|El laúd|El arpa|El banjo
A|M|¿Quién pintó «Guernica»?|Picasso|Dalí|Miró|Goya
A|M|¿Quién escribió las «Rimas y leyendas»?|Bécquer|Espronceda|Rosalía de Castro|Larra
A|M|¿Quién escribió «La isla del tesoro»?|Stevenson|Defoe|Salgari|Melville
A|M|¿Quién escribió «Robinson Crusoe»?|Daniel Defoe|Jonathan Swift|Stevenson|Dickens
A|M|¿Quién escribió «Oliver Twist»?|Dickens|Mark Twain|Thackeray|Walter Scott
A|M|¿Quién escribió «Las aventuras de Tom Sawyer»?|Mark Twain|Jack London|Dickens|Louisa May Alcott
A|M|¿Qué director creó «E.T.»?|Spielberg|Lucas|Cameron|Scorsese
A|M|¿Quién creó la saga «Star Wars»?|George Lucas|Ridley Scott|Spielberg|Coppola
A|M|¿Qué director manchego ganó un Óscar por «Todo sobre mi madre»?|Almodóvar|Amenábar|Trueba|Garci
A|M|¿Qué grupo sueco hizo famosa «Dancing Queen»?|ABBA|Roxette|Europe|Ace of Base
K|F|¿Cuántos días tiene una semana?|Siete|Cinco|Seis|Ocho
K|F|¿Qué color sale de mezclar rojo y blanco?|Rosa|Naranja|Morado|Marrón
K|F|¿Cuántos meses tiene un año?|Doce|Diez|Once|Trece
K|F|¿Qué animal es conocido como el mejor amigo del ser humano?|El perro|El gato|El caballo|El loro
K|F|¿Qué fruta amarilla y curvada comen los monos en los dibujos?|El plátano|El mango|La pera|El limón
K|F|¿Con qué se hace el pan, sobre todo?|Harina|Azúcar|Arroz entero|Patata
K|F|¿De qué animal sale la leche más consumida?|La vaca|La oveja|La cabra|La búfala
K|F|¿Qué color tiene una esmeralda?|Verde|Rojo|Azul|Amarillo
K|F|¿Cuántos lados tiene un triángulo?|Tres|Cuatro|Cinco|Dos
K|M|¿Qué número romano es la D?|500|1000|100|50
K|M|¿Cuántos años tiene un lustro?|Cinco|Diez|Cuatro|Veinte
K|M|¿Cuántos años tiene un milenio?|Mil|Cien|Diez mil|Quinientos
K|M|¿Qué país es famoso por los tulipanes y los molinos?|Países Bajos|Dinamarca|Bélgica|Suiza
K|M|¿Qué arroz valenciano es el plato más internacional de España?|La paella|El arroz a banda|El arroz negro|La fideuá
K|M|¿Qué bebida se obtiene de las hojas de una planta y es típica de la tarde inglesa?|El té|El café|El mate|El cacao
K|M|¿Qué fruto se usa para hacer chocolate?|El cacao|El café|La algarroba|El coco
K|M|¿En qué deporte destaca la jugada del «jaque mate»?|Ajedrez|Damas|Go|Backgammon
U|M|¿Qué club juega de local en el Bernabéu?|Real Madrid|Atlético|Rayo|Getafe
U|M|¿Qué club inglés juega en Anfield?|Liverpool|Everton|Manchester United|Arsenal
U|M|¿Qué club inglés juega en Old Trafford?|Manchester United|Manchester City|Leeds|Aston Villa
U|M|¿Qué club juega en San Mamés?|Athletic Club|Real Sociedad|Osasuna|Alavés
U|M|¿Qué club juega en Mestalla?|Valencia|Levante|Villarreal|Elche
U|M|¿Qué club italiano viste de rayas blancas y negras y es la «Vecchia Signora»?|Juventus|Udinese|Milan|Inter
U|M|¿Qué club alemán tiene el «muro amarillo» en su estadio?|Borussia Dortmund|Bayern|Schalke 04|Colonia
U|M|¿Qué selección es conocida como la «Canarinha»?|Brasil|Colombia|Ecuador|Australia
U|M|¿Qué selección es la «Azzurra»?|Italia|Francia|Uruguay|Argentina
U|M|¿Qué selección es la «Oranje»?|Países Bajos|Dinamarca|Bélgica|Costa de Marfil
U|M|¿Qué club argentino juega en La Bombonera?|Boca Juniors|River Plate|San Lorenzo|Racing
U|M|¿Qué club escocés viste de verde y blanco a rayas horizontales?|Celtic|Rangers|Hibernian|Aberdeen
U|M|¿Qué club portugués juega en el Estádio da Luz?|Benfica|Sporting|Oporto|Braga
U|M|¿Qué club francés juega en el Parque de los Príncipes?|PSG|Marsella|Lyon|Mónaco
U|M|¿Qué club neerlandés es famoso por su cantera De Toekomst?|Ajax|PSV|Feyenoord|AZ
U|M|¿Qué apodo tiene el Atlético de Madrid?|Colchoneros|Merengues|Leones|Pericos
U|M|¿Qué equipo es conocido como los «periquitos»?|Espanyol|Betis|Cádiz|Celta
U|M|¿Qué equipo español juega de verdiblanco en Heliópolis?|Betis|Córdoba|Racing|Elche
U|M|¿Qué equipo es el «submarino amarillo»?|Villarreal|Cádiz|Las Palmas|Alcorcón
U|M|¿Qué equipo gallego juega en Riazor?|Deportivo|Celta|Lugo|Compostela
`;
export const NIVEL7 = T.trim().split('\n').map(l => l.split('|'));
