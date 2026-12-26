// Modo competitivo: preguntas por puntuación. "#n" = casilla n; pregunta|correcta|3 falsas. De memoria, sin contrastar con fuentes.
export const DEP = `
#1
¿Cuántos jugadores tiene un equipo de fútbol sobre el campo al empezar?|11|10|9|12
¿En qué deporte se usa una canasta?|Baloncesto|Voleibol|Balonmano|Waterpolo
¿Cuántas cartas tiene una baraja española clásica con ochos y nueves?|48|40|52|36
#2
¿En qué juego se grita «¡Bingo!»?|Bingo|Dominó|Parchís|Oca
¿Cuántos palos tiene la baraja francesa?|Cuatro|Dos|Tres|Cinco
¿En qué deporte compite Fernando Alonso?|Fórmula 1|Motociclismo|Rally raid en moto|Golf
#3
¿Cuántos puntos vale un tiro desde más allá de la línea exterior en baloncesto?|3|2|1|4
¿En qué ciudad se celebraron los Juegos Olímpicos de 1992?|Barcelona|Seúl|Atlanta|Sídney
¿Cuántas casillas tiene un tablero de ajedrez de un solo color?|32|64|28|36
#4
¿Cuántos minutos dura cada tiempo de un partido de fútbol?|45|40|30|50
¿En qué arte marcial se compite por cinturones y su nombre significa «camino de la suavidad»?|Judo|Kárate|Taekwondo|Aikido
¿En qué deporte destacó Michael Phelps?|Natación|Atletismo|Remo|Gimnasia
#5
¿Cuál es la distancia de una maratón en kilómetros, redondeada a un decimal?|42,2|40,0|45,5|39,8
¿En qué país se originó el sumo?|Japón|China|Corea|Mongolia
¿Cuántos jugadores tiene un equipo de rugby union en el campo?|15|13|11|18
¿Qué ciclista español ganó cinco Tours seguidos?|Miguel Induráin|Pedro Delgado|Alberto Contador|Federico Bahamontes
¿En qué deporte se lanza la jabalina?|Atletismo|Halterofilia|Esgrima|Tiro
#6
¿Cuáles son las armas de la esgrima olímpica?|Florete, espada y sable|Florete, daga y sable|Espada, estoque y sable|Florete, lanza y espada
¿Cómo se llama el trofeo de golf entre Europa y Estados Unidos?|Copa Ryder|Copa Davis|Copa Walker|Copa América
#7
¿En qué ciudad se celebraron los primeros Juegos Olímpicos modernos?|Atenas|París|Londres|Roma
¿Cómo se llaman los tres golpes bajo par en un hoyo de golf?|Albatros|Águila|Birdie|Cóndor
¿Cuántos puntos se necesitan para ganar un set normal de tenis de mesa?|11|21|15|9
¿Cómo se llama el último jugador defensivo especialista en voleibol?|Líbero|Colocador|Opuesto|Central
#8
¿En qué ciudad se celebraron los Juegos Olímpicos de 1968?|Ciudad de México|Tokio|Múnich|Montreal
¿Cuántas medallas de oro ganó Michael Phelps en Pekín 2008?|8|6|7|9
¿Quién fue el primer ajedrecista campeón del mundo oficial?|Wilhelm Steinitz|Emanuel Lasker|José Raúl Capablanca|Paul Morphy
¿Cómo se llama la pista de curling?|Hoja|Calle|Tatami|Ring
¿En qué año ganó Ángel Nieto su primer mundial de motociclismo?|1969|1965|1972|1975
#9
¿En qué ciudad se celebraron los Juegos Olímpicos de 1952?|Helsinki|Oslo|Londres|Melbourne
¿Quién ganó el Masters de Augusta de 1980, siendo el primer europeo en hacerlo?|Severiano Ballesteros|Bernhard Langer|Nick Faldo|Sandy Lyle
¿Qué fondista checo ganó 5000, 10000 y maratón en 1952?|Emil Zátopek|Paavo Nurmi|Lasse Virén|Alain Mimoun
¿Qué ajedrecista cubano fue campeón del mundo de 1921 a 1927?|Capablanca|Alekhine|Euwe|Lasker
¿En qué ciudad se celebraron los Juegos de invierno de 1972?|Sapporo|Grenoble|Innsbruck|Lake Placid
#10
¿Qué ajedrecista neerlandés arrebató el título a Alekhine en 1935?|Max Euwe|Mijaíl Botvínnik|Paul Keres|Reuben Fine
¿Quién fue el primer campeón español de esquí olímpico, en Sapporo 1972?|Francisco Fernández Ochoa|Blanca Fernández Ochoa|Luis Arias|Juan Manuel Fernández Ochoa
¿En qué ciudad se celebraron los Juegos Olímpicos de 1920?|Amberes|París|Ámsterdam|Estocolmo
¿Sobre cuántos metros se corre la prueba olímpica de obstáculos en atletismo?|3000|2000|5000|1500
¿Qué boxeador venció a George Foreman en Kinsasa en 1974?|Muhammad Ali|Joe Frazier|Ken Norton|Larry Holmes
#11
¿Quién ganó el primer Tour de Francia?|Maurice Garin|Henri Cornet|Lucien Petit-Breton|Louis Trousselier
¿En qué ciudad se celebraron los Juegos Olímpicos de 1928?|Ámsterdam|Amberes|Los Ángeles|Berlín
#12
¿Quién ganó la maratón olímpica de 1896?|Spiridon Louis|Kharilaos Vasilakos|Edwin Flack|Albin Lermusiaux
¿Quién ganó el primer Giro de Italia en 1909?|Luigi Ganna|Carlo Galetti|Costante Girardengo|Giovanni Gerbi
¿Qué ciclista belga ganó la primera Vuelta a España en 1935?|Gustaaf Deloor|Sylvère Maes|Romain Maes|Antoon Dignef
¿En qué año se celebró el primer torneo de Wimbledon?|1877|1868|1884|1891
¿Qué país ganó el primer Mundial de rugby en 1987?|Nueva Zelanda|Francia|Australia|Inglaterra
¿Qué ajedrecista fue campeón del mundo de 1960 a 1961?|Mijaíl Tal|Vasili Smyslov|Tigrán Petrosián|Mijaíl Botvínnik
#13
¿Quién ganó el primer mundial de Fórmula 1 en 1950?|Giuseppe Farina|Juan Manuel Fangio|Luigi Fagioli|Alberto Ascari
¿Quién fue campeón del mundo de ajedrez entre 1957 y 1958?|Vasili Smyslov|Mijaíl Tal|David Bronstein|Paul Keres
¿Quién ganó el primer Wimbledon masculino?|Spencer Gore|Frank Hadow|William Renshaw|John Hartley
¿Qué atleta británico bajó por primera vez de 4 minutos en la milla?|Roger Bannister|John Landy|Chris Chataway|Sydney Wooderson
¿En qué año corrió Bannister la milla en menos de cuatro minutos?|1954|1952|1956|1949
¿Qué piloto ganó el mundial de Fórmula 1 de 1970 a título póstumo?|Jochen Rindt|Ronnie Peterson|Piers Courage|Bruce McLaren
#14
¿Quién fue el primer español medallista olímpico de atletismo, plata en 1980?|Jordi Llopart|José Marín|José Manuel Abascal|Antonio Corgos
¿Quién ganó la primera Lieja-Bastoña-Lieja en 1892?|Léon Houa|Maurice Garin|Josef Fischer|Arthur Linton
¿Qué ciclista ganó la primera París-Roubaix en 1896?|Josef Fischer|Maurice Garin|Charles Meyer|Arthur Linton
¿En qué año se disputó el primer Gran Premio de Fórmula 1 del mundial, en Silverstone?|1950|1946|1948|1952
¿Quién ganó el primer Open Británico de golf en 1860?|Willie Park|Tom Morris padre|Tom Morris hijo|Allan Robertson
¿En qué año se disputó la primera regata Oxford-Cambridge?|1829|1839|1856|1815
#15
¿Quién ganó el primer Gran Premio de Francia automovilístico, en 1906?|Ferenc Szisz|Felice Nazzaro|Christian Lautenschlager|Victor Hémery
¿Qué atleta estadounidense fue el primer campeón olímpico moderno, en triple salto?|James Connolly|Thomas Burke|Robert Garrett|Ellery Clark
¿Quién ganó el primer Derby de Epsom en 1780 (nombre del caballo)?|Diomed|Eclipse|Herod|Highflyer
¿Quién ganó los primeros 100 metros olímpicos en 1896?|Thomas Burke|Fritz Hofmann|Francis Lane|Alajos Szokolyi
¿En qué año se disputó la primera Copa América de vela en la isla de Wight?|1851|1845|1870|1887
¿Quién fue el primer nadador campeón olímpico de 100 m libre en 1896?|Alfréd Hajós|Paul Neumann|Otto Herschmann|Ioannis Malokinis
#1
¿En qué deporte se marcan goles con las manos en una pista cubierta?|Balonmano|Fútbol sala|Voleibol|Rugby
¿Qué deporte se practica en una piscina con balón?|Waterpolo|Remo|Surf|Buceo
#2
¿En qué deporte hay que hacer «jaque mate»?|Ajedrez|Damas|Go|Backgammon
¿Qué deporte practica un ciclista en el Tour?|Ciclismo en ruta|BMX|Ciclocrós|Triatlón
#3
¿Qué deporte combina natación, ciclismo y carrera?|Triatlón|Pentatlón|Decatlón|Biatlón
#4
¿En qué deporte se hace un «strike» derribando los diez bolos?|Bolos|Petanca|Billar|Croquet
#6
¿En qué ciudad se celebraron los Juegos Olímpicos de 2000?|Sídney|Atlanta|Atenas|Melbourne
#7
¿En qué ciudad se celebraron los Juegos Olímpicos de 1996?|Atlanta|Barcelona|Los Ángeles|Sídney
#11
¿En qué ciudad se celebraron los Juegos Olímpicos de 1956, salvo la hípica?|Melbourne|Helsinki|Roma|Londres
`;
