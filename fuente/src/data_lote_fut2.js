// Fútbol, segunda tanda del 23-dic-2026. De memoria, sin contrastar con fuentes (pv:true).
const T = `
A|¿Qué marcador tuvo el famoso «Maracanazo» a favor de Uruguay?|2-1|1-0|3-2|2-0|
A|¿En qué ciudad suiza se jugó la final del Mundial de 1954, el «milagro» alemán?|Berna|Basilea|Zúrich|Lausana|
A|¿Qué marcador tuvo la final del Mundial 1970 entre Brasil e Italia?|4-1|3-1|2-1|4-2|
A|¿Quién marcó el cuarto gol de Brasil en la final de 1970 tras una jugada coral?|Carlos Alberto|Jairzinho|Pelé|Gérson|
A|¿Qué semifinal de 1970 se conoce como «el partido del siglo»?|Italia-Alemania Federal|Brasil-Uruguay|Brasil-Inglaterra|Italia-México|Acabó 4-3.
A|¿Qué selección ganó la final del Mundial de 1974 en Múnich?|Alemania Federal|Países Bajos|Polonia|Brasil|
A|¿Quién marcó el gol de la victoria alemana en la final de 1974?|Gerd Müller|Paul Breitner|Uli Hoeneß|Franz Beckenbauer|
A|¿Qué marcador tuvo la final del Mundial 1982 ganada por Italia?|3-1|2-1|1-0|3-2|
A|¿Qué portero alemán arrolló al francés Battiston en 1982?|Harald Schumacher|Sepp Maier|Bodo Illgner|Eike Immel|
A|¿Quién marcó el gol del título argentino en la final de 1986 a pase de Maradona?|Jorge Burruchaga|Jorge Valdano|José Luis Brown|Héctor Enrique|
A|¿Quién marcó de penalti el gol de la final de Italia 90?|Andreas Brehme|Lothar Matthäus|Rudi Völler|Jürgen Klinsmann|
A|¿Quién marcó con la mano y después el «gol del siglo» en el mismo partido de 1986?|Diego Maradona|Jorge Valdano|Claudio Borghi|Ricardo Giusti|
A|¿Qué selección humilló 7-1 a Brasil en semifinales en 2014?|Alemania|Países Bajos|Argentina|Colombia|
A|¿Quién marcó el gol de la final del Mundial 2014 en la prórroga?|Mario Götze|Thomas Müller|André Schürrle|Toni Kroos|
A|¿Qué selección ganó a Argentina en el debut del Mundial 2022?|Arabia Saudí|Australia|Japón|Irán|
A|¿Qué selección eliminó a España en octavos del Mundial 2022?|Marruecos|Japón|Croacia|Portugal|
A|¿Qué selección venció a España en la fase de grupos de 2022 con un balón apurado en la línea?|Japón|Costa Rica|Alemania|Marruecos|
A|¿Quién marcó el primer gol de España en la final de la Euro 2024?|Nico Williams|Mikel Oyarzabal|Lamine Yamal|Dani Olmo|
B|¿Quién marcó el gol número doce de España ante Malta en 1983?|Juan Señor|Santillana|Hipólito Rincón|Antonio Maceda|
B|¿Qué portero español encajó el gol de Platini, por debajo del cuerpo, en la final de la Euro 84?|Luis Arconada|Andoni Zubizarreta|Francisco Buyo|José Ángel Iribar|
B|¿Qué jugador italiano dio un codazo a Luis Enrique en el Mundial 1994?|Mauro Tassotti|Paolo Maldini|Alessandro Costacurta|Antonio Benarrivo|
B|¿Qué jugador español falló un penalti en el último minuto contra Francia en la Euro 2000?|Raúl González|Gaizka Mendieta|Alfonso Pérez|Pep Guardiola|Fue en cuartos.
B|¿Quién marcó el 4-3 en el descuento de España a Yugoslavia en la Euro 2000?|Alfonso Pérez|Gaizka Mendieta|Ismael Urzaiz|Raúl|
B|¿Qué portero paró a Robben un mano a mano clave en la final de 2010 con el pie?|Iker Casillas|Víctor Valdés|Pepe Reina|David de Gea|
B|¿Qué jugador francés recibió roja por un cabezazo en la final de 2006?|Zinedine Zidane|Patrick Vieira|William Gallas|Franck Ribéry|
B|¿Quién fue la víctima del cabezazo de Zidane?|Marco Materazzi|Fabio Cannavaro|Gennaro Gattuso|Gianluca Zambrotta|
B|¿Quién salvó con la mano un gol en la línea contra Ghana en cuartos de 2010?|Luis Suárez|Diego Pérez|Jorge Fucile|Mauricio Victorino|
B|¿Quién marcó tres goles en la final del Mundial 2022?|Kylian Mbappé|Lionel Messi|Julián Álvarez|Randal Kolo Muani|
C|¿Quién soy? Portero italiano; Udinese, Mantova, Nápoles y Juventus, campeón del mundo con 40 años.|Dino Zoff|Giovanni Galli|Ivano Bordon|Franco Tancredi|
C|¿Quién soy? Alemán; Bayern y New York Cosmos, «el Káiser».|Franz Beckenbauer|Paul Breitner|Günter Netzer|Wolfgang Overath|
C|¿Quién soy? Argentino nacionalizado; River, Millonarios, Real Madrid y Espanyol.|Alfredo Di Stéfano|Héctor Rial|Omar Sívori|Néstor Rossi|
C|¿Quién soy? Húngaro; llegué al Barcelona en los años cincuenta y soy su gran mito de la época.|László Kubala|Ferenc Puskás|Zoltán Czibor|Sándor Kocsis|
C|¿Quién soy? Portugués nacido en Mozambique; Benfica, Balón de Oro 1965.|Eusébio|Mário Coluna|José Torres|Paulo Futre|
C|¿Quién soy? Norirlandés; Manchester United, Balón de Oro 1968.|George Best|Norman Whiteside|Pat Jennings|Danny Blanchflower|
C|¿Quién soy? Inglés; Manchester United, superviviente de Múnich 1958 y campeón del mundo en 1966.|Bobby Charlton|Bobby Moore|Geoff Hurst|Nobby Stiles|
C|¿Quién soy? Brasileño; América, PSV, Barcelona, Flamengo, Valencia y Vasco; campeón en 1994.|Romário|Bebeto|Careca|Müller|
C|¿Quién soy? Italiano; Roma de principio a fin, campeón en 2006.|Francesco Totti|Daniele De Rossi|Bruno Conti|Giuseppe Giannini|
C|¿Quién soy? Español; delantero del Real Madrid apodado «el Buitre».|Emilio Butragueño|Míchel|Martín Vázquez|Manolo Sanchís|
D|¿Cuál de estos NO formaba parte de la «Quinta del Buitre»?|Rafael Gordillo|Míchel|Manolo Sanchís|Martín Vázquez|
D|¿Quién fue el portero titular del Real Madrid en las tres Champions seguidas de 2016 a 2018?|Keylor Navas|Iker Casillas|Kiko Casilla|Thibaut Courtois|
D|¿Cuál de estos jugó con España la final de la Euro 2012 como lateral derecho?|Álvaro Arbeloa|Juanfran|Andoni Iraola|Martín Montoya|
E|¿Qué entrenador ganó la Champions de 2006 con el Barcelona?|Frank Rijkaard|Louis van Gaal|Radomir Antić|Pep Guardiola|
E|¿Quién entrenaba al Atlético en sus finales de Champions de 2014 y 2016?|Diego Simeone|Quique Sánchez Flores|Gregorio Manzano|Luis Aragonés|
E|¿Quién entrenaba a Argentina campeona del mundo en 2022?|Lionel Scaloni|Jorge Sampaoli|Edgardo Bauza|Gerardo Martino|
E|¿Quién entrenaba a Francia campeona en 1998?|Aimé Jacquet|Roger Lemerre|Raymond Domenech|Michel Hidalgo|
E|¿Quién entrenó a Italia campeona del mundo en 2006?|Marcello Lippi|Giovanni Trapattoni|Roberto Donadoni|Cesare Prandelli|
E|¿Quién dirigía a Brasil en el Mundial de 1982?|Telê Santana|Cláudio Coutinho|Mário Zagallo|Sebastião Lazaroni|
F|¿Qué dorsal llevaba Kaká en su gran etapa en el Milan?|22|8|10|18|
F|¿Qué dorsal llevaba Pirlo en el Milan?|21|8|10|6|
F|¿Qué número llevaba Andriy Shevchenko en el Milan?|7|9|11|10|
F|¿Qué dorsal llevaba Thierry Henry en el Arsenal?|14|12|9|10|
F|¿Qué número llevaba Totti en la Roma?|10|9|17|20|
F|¿Qué número llevó Buffon en la Juventus al volver en 2019?|77|1|12|99|
F|¿Qué dorsal usaba Guti en sus últimos años en el Madrid?|14|18|8|22|
L|¿Qué equipo fue campeón de la primera Liga española, en 1929?|Barcelona|Real Madrid|Athletic Club|Real Unión|
L|¿Cuál de estos clubes nunca ha descendido de Primera junto a Madrid y Barcelona?|Athletic Club|Valencia|Sevilla|Atlético de Madrid|
L|¿Qué equipo donostiarra ganó las Ligas de 1981 y 1982?|Real Sociedad|Athletic Club|Osasuna|Real Unión|
L|¿Quién marcó en El Molinón el gol del primer título de Liga de la Real en 1981?|Jesús Mari Zamora|López Ufarte|Satrústegui|Perico Alonso|
L|¿Qué equipo ganó las Ligas de 1983 y 1984 con Javier Clemente?|Athletic Club|Real Sociedad|Valencia|Sporting|
L|¿Qué club ganó la Liga 2013-14 empatando en el Camp Nou en la última jornada?|Atlético de Madrid|Real Madrid|Valencia|Sevilla|
L|¿Qué club ganó la Serie A 2000-01 con Batistuta?|Roma|Lazio|Juventus|Fiorentina|
U|¿Qué club portugués ganó las Copas de Europa de 1961 y 1962?|Benfica|Oporto|Sporting|Belenenses|
U|¿Qué equipo alemán ganó tres Copas de Europa seguidas entre 1974 y 1976?|Bayern|Borussia Mönchengladbach|Hamburgo|Colonia|
U|¿Qué equipo neerlandés fue el primero de su país en ganar la Copa de Europa, en 1970?|Feyenoord|Ajax|PSV|Twente|
`;
export const FUT3 = T.trim().split('\n').map(l => l.split('|'));
