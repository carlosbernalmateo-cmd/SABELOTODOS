/* Palabras de «Dibuja y adivina», por categoría y dificultad: [fácil, media, difícil].
   No son preguntas (no hay dato que verificar): solo tienen que poder dibujarse y decirse sin dudas. */
const l = s => s.split(',').map(x => x.trim());

export const PALABRAS = {
  Animales: [
    l('perro, gato, pez, pájaro, vaca, cerdo, caballo, pato, gallina, conejo, ratón, elefante, jirafa, león, serpiente, caracol, araña, mariposa, tortuga, rana, oveja, abeja, ballena, mono, búho'),
    l('canguro, pingüino, pulpo, cocodrilo, camello, delfín, erizo, ardilla, murciélago, cangrejo, tiburón, cebra, rinoceronte, pavo real, koala, foca, lobo, zorro, flamenco, hormiga, medusa, escorpión, loro, burro, reno'),
    l('camaleón, ornitorrinco, mofeta, castor, avestruz, hipopótamo, pez espada, mantis, topo, nutria, libélula, tucán, morsa, perezoso, mapache, caballito de mar, luciérnaga, pez globo, jabalí, suricata, pelícano, cisne, langosta, cigüeña, oso hormiguero'),
  ],
  Comida: [
    l('manzana, plátano, pizza, huevo, pan, queso, helado, tarta, uvas, sandía, fresa, zanahoria, naranja, limón, pera, tomate, galleta, leche, hamburguesa, piña, cereza, donut, patata, seta, piruleta'),
    l('paella, bocadillo, palomitas, chocolate, espaguetis, tortilla de patatas, sopa, cruasán, pimiento, cebolla, ajo, maíz, aguacate, brócoli, sushi, churros, yogur, perrito caliente, ensalada, coco, melocotón, calabaza, magdalena, gofre, berenjena'),
    l('gazpacho, croquetas, lentejas, mermelada, alcachofa, espárrago, gambas, jamón serrano, empanada, turrón, algodón de azúcar, fondue, kiwi, granada, aceituna, miel, mayonesa, pepinillo, lasaña, natillas, chorizo, almendra, puerro, crepe, brocheta'),
  ],
  Objetos: [
    l('casa, silla, mesa, cama, reloj, llave, libro, lápiz, pelota, paraguas, gafas, sombrero, zapato, coche, tren, avión, barco, globo, taza, tijeras, puerta, ventana, lámpara, teléfono, bicicleta'),
    l('martillo, cepillo de dientes, mochila, guitarra, cámara, televisión, nevera, escalera, candado, vela, paracaídas, ancla, corona, maleta, ordenador, micrófono, sartén, regadera, semáforo, cohete, tambor, peine, linterna, imán, sobre'),
    l('sacacorchos, brújula, reloj de arena, aspiradora, lavadora, grapadora, embudo, microscopio, telescopio, extintor, percha, rallador, batidora, buzón, trineo, hamaca, catalejo, exprimidor, pinzas, ventilador, máquina de coser, despertador, termómetro, carretilla, submarino'),
  ],
  Lugares: [
    l('playa, montaña, árbol, flor, sol, luna, estrella, nube, lluvia, río, isla, fuego, nieve, castillo, escuela, hospital, parque, bosque, mar, granja, puente, iglesia, tienda, camino, arcoíris'),
    l('volcán, desierto, cueva, cascada, faro, pirámide, aeropuerto, biblioteca, circo, zoo, cine, museo, estadio, gasolinera, cementerio, iglú, molino, piscina, restaurante, rayo, tornado, lago, puerto, fábrica, rascacielos'),
    l('oasis, acantilado, laberinto, peluquería, panadería, ayuntamiento, observatorio, invernadero, muralla, acueducto, iceberg, pantano, mercadillo, parque de atracciones, estación espacial, mina, presa, eclipse, aurora boreal, terremoto, glaciar, embarcadero, anfiteatro, rotonda, peaje'),
  ],
  Acciones: [
    l('correr, saltar, dormir, comer, beber, nadar, llorar, reír, leer, escribir, cantar, bailar, volar, pintar, pescar, cocinar, besar, abrazar, conducir, caminar, sentarse, ducharse, soplar, gritar, pensar'),
    l('estornudar, bostezar, escalar, bucear, esquiar, patinar, remar, planchar, barrer, regar, afeitarse, aplaudir, roncar, silbar, tropezar, cavar, ordeñar, fotografiar, pelear, saludar, susurrar, empujar, tirar de la cuerda, hacer la compra, peinarse'),
    l('hacer autostop, mudarse, ahorrar, discutir, recordar, madrugar, hipnotizar, felicitar, buscar un tesoro, perder el autobús, hacer cola, enamorarse, trasnochar, hacer la maleta, olvidar, copiar en un examen, pedir un deseo, hacer equilibrios, meditar, naufragar, regatear, presumir, aburrirse, espiar, soñar'),
  ],
  'Deporte y ocio': [
    l('fútbol, tenis, baloncesto, natación, ciclismo, pelota de playa, columpio, tobogán, cometa, dados, cartas, muñeca, peonza, piano, flauta, trompeta, puzle, robot, payaso, regalo, cumpleaños, disfraz, fiesta, acampada, carrera'),
    l('golf, boxeo, ajedrez, bolos, billar, dardos, surf, judo, tiro con arco, ping-pong, karaoke, yoyó, monopatín, trampolín, castillo de arena, fuegos artificiales, mago, marioneta, medalla, portería, violín, yudoca, piñata, tiovivo, noria'),
    l('esgrima, waterpolo, salto con pértiga, halterofilia, hípica, parapente, escondite, pilla-pilla, gallinita ciega, sillas musicales, rayuela, futbolín, director de orquesta, ventrílocuo, penalti, fuera de juego, árbitro, podio, maratón, relevos, crucigrama, senderismo, tragafuegos, montaña rusa, coche de choque'),
  ],
};
export const CATEGORIAS = Object.keys(PALABRAS);
export const NIVELES = ['Fácil', 'Media', 'Difícil'];
export const PUNTOS = [100, 150, 200];

const barajar = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
// primero las que nunca han salido; si no quedan, las que salieron hace más tiempo
function frescas(pool, vistas, n) {
  const pos = new Map((vistas || []).map((w, i) => [w, i]));
  return barajar(pool).sort((a, b) => (pos.get(a.w) ?? -1) - (pos.get(b.w) ?? -1)).slice(0, n);
}
/* Tres palabras para elegir: de la dificultad pedida, o una de cada con «Mezcla» */
export function opciones(cat, nivel, vistas) {
  const cats = cat === 'Mixto' || !PALABRAS[cat] ? CATEGORIAS : [cat];
  const pool = i => cats.flatMap(c => PALABRAS[c][i].map(w => ({ w, n: i, c })));
  const i = NIVELES.indexOf(nivel);
  return i >= 0 ? frescas(pool(i), vistas, 3) : [0, 1, 2].flatMap(k => frescas(pool(k), vistas, 1));
}
/* Puntos de quien acierta: según la dificultad, más hasta 50 por rapidez. Quien dibuja se lleva la mitad. */
export function puntos(n, left, total) {
  const g = PUNTOS[n] + Math.round(50 * Math.max(0, Math.min(1, left / total)));
  return { acierta: g, dibuja: Math.round(g / 2) };
}
