// Ojímetro, lotes del 23-dic-2026. Cifras de memoria y redondeadas, sin contrastar con fuentes (pv:true).
// Una por línea: categoría|pregunta|unidad|número|explicación
const T = `
Deporte|¿Cuántos metros mide de alto una portería de fútbol?|m|2.44|
Deporte|¿Cuántos metros de radio tiene el círculo central de un campo de fútbol?|m|9.15|
Deporte|¿A qué distancia se lanza un tiro libre de baloncesto del tablero?|m|4.6|Unos 4,6 m.
Deporte|¿Cuánto mide de alto la red de tenis en el centro?|cm|91.4|
Deporte|¿Cuánto mide de largo una mesa de ping-pong?|m|2.74|
Deporte|¿Cuántos hoyuelos tiene aproximadamente una pelota de golf?|hoyuelos|336|
Deporte|¿Cuántos gramos pesa la jabalina masculina?|g|800|
Deporte|¿Cuántas vallas se saltan en los 110 metros vallas?|vallas|10|
Deporte|¿Cuántos kilómetros de ciclismo tiene un triatlón Ironman?|km|180|
Deporte|¿Cuántos metros se nadan en un triatlón olímpico?|m|1500|
Deporte|¿Cuántos kilómetros se corren en un triatlón olímpico?|km|10|
Deporte|¿Cuántos segundos es el récord mundial de Usain Bolt en 200 metros?|s|19.19|Berlín 2009.
Deporte|¿Cuántos goles marcó Just Fontaine en el Mundial de 1958?|goles|13|
Deporte|¿Cuántos goles marcó Miroslav Klose en total en los Mundiales?|goles|16|
Deporte|¿Cuántos goles marcó Pelé en los Mundiales?|goles|12|
Deporte|¿Cuántas Copas de Europa ganó Paco Gento?|copas|6|
Deporte|¿Cuántos Tours de Francia ganó Miguel Induráin?|Tours|5|
Deporte|¿Cuántos títulos de Grand Slam individuales ganó Roger Federer?|títulos|20|
Deporte|¿Cuántos oros ganó Michael Phelps en Pekín 2008?|oros|8|
Deporte|¿Cuántos campeonatos de la NBA ganó Michael Jordan?|anillos|6|
Deporte|¿Cuántos puntos anotó Wilt Chamberlain en su partido récord?|puntos|100|
Deporte|¿Cuántos puntos anotó Kobe Bryant en su mejor partido?|puntos|81|
Deporte|¿Cuántos minutos duró el partido de Wimbledon 2010 entre Isner y Mahut?|minutos|665|11 horas y 5 minutos.
Cuerpo humano|¿Cuántos pares de costillas tenemos normalmente?|pares|12|
Cuerpo humano|¿Cuántas vértebras cervicales tenemos?|vértebras|7|
Cuerpo humano|¿Cuántos pares de nervios craneales hay?|pares|12|
Cuerpo humano|¿Cuántos centímetros crece el pelo en un mes?|cm|1.2|
Animales|¿Cuántos días dura la gestación de una perra?|días|63|
Animales|¿Cuántos meses dura la gestación de una yegua?|meses|11|
Animales|¿Cuántos días tarda en eclosionar un huevo de gallina?|días|21|
Animales|¿Cuántos dientes tiene un perro adulto?|dientes|42|
Animales|¿Cuántos dientes tiene un gato adulto?|dientes|30|
Animales|¿Cuántos estómagos o cámaras tiene el estómago de una vaca?|cámaras|4|
Animales|¿Cuántas patas tiene una araña?|patas|8|
Animales|¿Cuántos metros mide la envergadura del albatros viajero?|m|3.3|
Animales|¿Cuántos kilos pesa una cría de ballena azul al nacer?|kg|2500|
Animales|¿Cuántos huevos puede poner una abeja reina en un día?|huevos|2000|
Animales|¿Cuántos centímetros puede medir la lengua de una jirafa?|cm|45|
Espacio|¿Cuántos kilómetros por segundo recorre la luz?|km/s|299792|
Espacio|¿Cuántos grados de inclinación tiene el eje de la Tierra?|grados|23.4|
Espacio|¿Cada cuántos años pasa el cometa Halley?|años|76|
Espacio|¿Cuántas constelaciones reconoce oficialmente la Unión Astronómica Internacional?|constelaciones|88|
Espacio|¿Cuántos minutos duró el primer vuelo espacial de Gagarin?|minutos|108|
Espacio|¿Cuál es la edad del universo en miles de millones de años?|miles de millones de años|13.8|
Historia|¿Cuántos años duró el reinado de Felipe II de España?|años|42|
Historia|¿Cuántas esposas tuvo Enrique VIII?|esposas|6|
Historia|¿Cuántos días duró el pontificado de Juan Pablo I?|días|33|
Historia|¿Cuántos artículos tiene la Constitución española?|artículos|169|
Historia|¿Cuántas enmiendas tiene la Constitución de Estados Unidos?|enmiendas|27|
Historia|¿Cuántos pasajeros del Mayflower viajaron a América, sin tripulación?|pasajeros|102|
Construcciones|¿Cuántas columnas tiene aproximadamente la Mezquita de Córdoba en pie?|columnas|856|
Construcciones|¿Cuántos arcos tiene el acueducto de Segovia?|arcos|167|
Construcciones|¿Cuántas plantas habitables tiene el Burj Khalifa, aproximadamente?|plantas|163|
Cultura|¿Cuántas sinfonías compuso Beethoven?|sinfonías|9|
Cultura|¿Cuántos cantos tiene la «Divina Comedia»?|cantos|100|
Cultura|¿Cuántos versos tiene un soneto?|versos|14|
Cultura|¿Cuántos capítulos tiene la primera parte del Quijote?|capítulos|52|
Cultura|¿Cuántas piezas negras y blancas hay al empezar una partida de ajedrez?|piezas|32|
Cultura|¿Cuántas casillas tiene el tablero del parchís en su recorrido común?|casillas|68|
Cultura|¿Cuántas fichas tiene cada jugador en el backgammon?|fichas|15|
Cultura|¿Cuántas etapas suele tener el Camino de Santiago francés desde Saint-Jean-Pied-de-Port?|etapas|33|Depende de la guía.
Comida|¿Cuántas calorías tiene un gramo de grasa?|kcal|9|
Comida|¿Cuántas calorías tiene un gramo de proteína?|kcal|4|
Comida|¿Cuántas calorías tiene un gramo de alcohol?|kcal|7|
Vida cotidiana|¿Cuántos centímetros de diámetro tiene un CD?|cm|12|
Vida cotidiana|¿Cuántas cartas tiene una baraja española completa con ochos y nueves?|cartas|48|
Vida cotidiana|¿Cuántos bytes tiene un kibibyte?|bytes|1024|
Física|¿A qué temperatura en grados Celsius está el cero absoluto, en valor positivo de grados bajo cero?|°C bajo cero|273.15|
Física|¿A cuántos grados coinciden las escalas Celsius y Fahrenheit, bajo cero?|grados bajo cero|40|
Física|¿Cuántos hectopascales es la presión atmosférica normal al nivel del mar?|hPa|1013|
Tierra|¿Cuántos kilómetros de radio tiene la Tierra?|km|6371|
Tierra|¿Qué porcentaje del agua de la Tierra es dulce, aproximadamente?|%|2.5|
Tierra|¿Cuántos centímetros se separan al año Europa y América, aproximadamente?|cm|2.5|
Geografía|¿Cuántas islas principales habitadas tiene Canarias, contando La Graciosa?|islas|8|
Geografía|¿Cuántos países atraviesa o bordea el Danubio?|países|10|
Geografía|¿Cuántos estados tiene México, sin contar la capital?|estados|31|
Geografía|¿Cuántas regiones administrativas tiene Italia?|regiones|20|
Geografía|¿Cuántos países forman el Reino Unido?|naciones|4|
Instituciones|¿Cuántos senadores tiene Estados Unidos?|senadores|100|
Instituciones|¿Cuántos magistrados tiene el Tribunal Constitucional español?|magistrados|12|
`;
export const OJI2 = T.trim().split('\n').map(l => l.split('|'));
