// Modo competitivo: preguntas por puntuación. "#n" = casilla n; pregunta|correcta|3 falsas. De memoria, sin contrastar con fuentes.
export const CUR = `
#1
¿De qué color es el cielo despejado a mediodía?|Azul|Verde|Rojo|Amarillo
¿Qué animal hace «muu»?|La vaca|La oveja|El cerdo|El pato
¿Cuántos días tiene una semana?|Siete|Cinco|Seis|Ocho
¿Con qué ingrediente principal se hace el guacamole?|Aguacate|Pepino|Calabacín|Guisante
¿Cuántos meses tiene un año?|12|10|11|13
¿Qué fruta amarilla y curvada se pela antes de comer?|Plátano|Limón|Pera|Mango
#2
¿Cuál es el ingrediente principal de la tortilla francesa?|Huevo|Patata|Harina|Leche
¿Qué moneda se usa en España?|Euro|Dólar|Libra|Franco
¿Cuántos colores tiene el arcoíris tradicionalmente?|Siete|Seis|Cinco|Nueve
¿Qué idioma se habla mayoritariamente en Brasil?|Portugués|Español|Inglés|Italiano
¿Qué número romano es la X?|10|5|50|100
¿En qué mes se celebra la Navidad?|Diciembre|Enero|Noviembre|Febrero
#3
¿De qué país es originaria la pizza?|Italia|Grecia|Francia|Estados Unidos
¿Qué especia da el color amarillo tradicional a la paella?|Azafrán|Canela|Comino|Nuez moscada
¿Cuántos lados tiene un hexágono?|6|5|7|8
¿Qué animal es el símbolo de la compañía Ferrari?|Caballo|Toro|León|Jaguar
#4
¿De qué se hace tradicionalmente el hummus?|Garbanzos|Lentejas|Alubias|Guisantes
¿Qué signo del zodiaco se representa con un cangrejo?|Cáncer|Escorpio|Piscis|Capricornio
¿Cuántos años son un lustro?|5|10|4|50
#5
¿Qué dios griego era el mensajero de los dioses?|Hermes|Apolo|Ares|Hefesto
¿Cuál es la moneda de Suiza?|Franco suizo|Euro|Corona|Marco
¿Qué marca de coches tiene cuatro aros en el logotipo?|Audi|BMW|Opel|Mercedes
¿Cuántos años cumple una pareja en las bodas de plata?|25|50|20|30
#6
¿Cuál es la moneda de Dinamarca?|Corona danesa|Euro|Zloty|Florín
¿Qué diosa romana equivale a la griega Afrodita?|Venus|Juno|Minerva|Diana
¿Qué número es la M romana?|1000|500|100|5000
¿Qué animal aparece en el logotipo de Lacoste?|Cocodrilo|Lagarto|Caimán con corona|Dragón
¿Cuántos años son las bodas de oro?|50|25|60|40
#7
¿Cuál es la moneda de Polonia?|Zloty|Forinto|Corona|Leu
¿De qué país es típico el kimchi?|Corea|Japón|China|Vietnam
¿Qué piedra preciosa se asocia a las bodas de los 60 años?|Diamante|Rubí|Zafiro|Esmeralda
¿Cómo se llama el alfabeto de puntos en relieve para ciegos?|Braille|Morse|Semáforo|Baudot
¿Qué letra griega viene después de beta?|Gamma|Delta|Épsilon|Alfa
#8
¿Cuál es la moneda de Hungría?|Forinto|Zloty|Leu|Lev
¿Quién inventó el sistema de lectura para ciegos con puntos?|Louis Braille|Valentin Haüy|Charles Barbier|Samuel Howe
¿Cuál era la diosa egipcia representada como gata?|Bastet|Sejmet|Hathor|Neftis
¿De qué país es la moneda llamada baht?|Tailandia|Vietnam|Camboya|Laos
¿Cuántos grados tienen los ángulos internos de un pentágono en total?|540|360|720|450
¿Qué número romano es «CD»?|400|600|150|900
#9
¿Cómo se llamaba la moneda de Bulgaria antes del euro?|Lev|Leu|Lek|Lari
¿Qué musa presidía la historia?|Clío|Calíope|Urania|Talía
¿Cuál es la moneda de Vietnam?|Dong|Kip|Riel|Kyat
¿Cuántos años son las bodas de rubí?|40|35|45|55
¿Qué inventor patentó la dinamita?|Alfred Nobel|Samuel Colt|John Ericsson|Ascanio Sobrero
¿Qué letra griega es la última del alfabeto?|Omega|Psi|Sigma|Ómicron
#10
¿Cuál es la moneda de Georgia?|Lari|Dram|Manat|Lek
¿Qué musa era la de la astronomía?|Urania|Clío|Erato|Euterpe
¿Qué español inventó el submarino de propulsión eléctrica de 1888?|Isaac Peral|Narciso Monturiol|Juan de la Cierva|Cosme García
¿Quién inventó el autogiro?|Juan de la Cierva|Leonardo Torres Quevedo|Isaac Peral|Emilio Herrera
¿Cuál es la moneda de Etiopía?|Birr|Nakfa|Chelín|Franco
¿Qué dios nórdico tenía el martillo Mjölnir?|Thor|Odín|Tyr|Freyr
#11
¿Cuál es la moneda de Albania?|Lek|Leu|Lari|Denar
¿Qué ingeniero diseñó el transbordador aéreo «Spanish Aerocar» del Niágara?|Leonardo Torres Quevedo|Juan de la Cierva|Ildefonso Cerdá|Alberto de Palacio
¿Cuál es la moneda de Armenia?|Dram|Manat|Lari|Som
¿Qué musa presidía la danza?|Terpsícore|Polimnia|Melpómene|Euterpe
¿Qué número romano es «XCIV»?|94|96|114|146
#12
¿Cuál es la moneda de Bangladés?|Taka|Rupia|Ngultrum|Rufiyaa
¿Cuál es la moneda de Guatemala?|Quetzal|Lempira|Córdoba|Colón
¿Cómo se llaman los cuervos de Odín?|Hugin y Munin|Geri y Freki|Skoll y Hati|Magni y Modi
¿Qué musa presidía la tragedia?|Melpómene|Talía|Polimnia|Calíope
¿Quién fue el principal colaborador de Samuel Morse en su telégrafo?|Alfred Vail|Charles Wheatstone|William Cooke|Joseph Henry
¿Cuál es la moneda de Perú?|Sol|Boliviano|Guaraní|Sucre
#13
¿Cuál es la moneda de Bután?|Ngultrum|Taka|Kyat|Rufiyaa
¿Cuál es la moneda de Maldivas?|Rufiyaa|Rupia maldiva|Ngultrum|Taka
¿Cuál es la moneda de Mauritania?|Uguiya|Dalasi|Cedi|Naira
¿Cómo se llaman los lobos de Odín?|Geri y Freki|Hugin y Munin|Skoll y Hati|Fenrir y Garm
¿Cuál es la moneda de Gambia?|Dalasi|Cedi|Leone|Uguiya
¿Cuántos años son las bodas de coral?|35|45|30|20
#14
¿Cuál es la moneda de Lesoto?|Loti|Lilangeni|Pula|Kwacha
¿Cuál es la moneda de Esuatini?|Lilangeni|Loti|Pula|Metical
¿Cuál es la moneda de Botsuana?|Pula|Rand|Kwanza|Loti
¿Cuál es la moneda de Samoa?|Tala|Paanga|Vatu|Kina
¿Cuál es la moneda de Vanuatu?|Vatu|Tala|Kina|Paanga
¿Cuál es la moneda de Papúa Nueva Guinea?|Kina|Vatu|Tala|Kip
#15
¿Cómo se llama la ardilla que recorre el árbol Yggdrasil?|Ratatoskr|Nidhogg|Veðrfölnir|Heidrun
¿Cómo se llama la cabra cuya ubre da hidromiel en el Valhalla?|Heidrun|Audumbla|Eikthyrnir|Saehrimnir
¿Cómo se llama el jabalí que se sirve cada noche en el Valhalla?|Saehrimnir|Gullinbursti|Hildisvini|Heidrun
¿Cuál es la moneda de Tonga?|Paanga|Tala|Vatu|Loti
¿Cuál es la moneda de Cabo Verde?|Escudo|Dobra|Franco CFA|Metical
¿Cuál es la moneda de Santo Tomé y Príncipe?|Dobra|Escudo|Kwanza|Ekwele
#3
¿Qué número romano representa la V?|5|10|50|15
¿Cuántos lados tiene un octógono?|8|6|7|10
#4
¿Cuántos años tiene un siglo?|100|10|50|1000
#5
¿Cómo se llama el miedo a las arañas?|Aracnofobia|Claustrofobia|Acrofobia|Ofidiofobia
`;
