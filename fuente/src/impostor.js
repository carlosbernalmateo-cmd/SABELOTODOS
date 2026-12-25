/* El impostor: reglas sin pantalla (la versión online reutilizará este archivo).
   Todos reciben la misma palabra menos uno; cada cual da una pista y se vota. */
export const MIN_JUGADORES = 3, MAX_JUGADORES = 12;

/* Palabras por categoría: cosas conocidas, que den juego para pistas. */
export const PALABRAS = {
  'Animales': 'Perro|Gato|Elefante|Jirafa|Pingüino|Delfín|Tiburón|Canguro|León|Caballo|Vaca|Cerdo|Gallina|Águila|Búho|Loro|Serpiente|Cocodrilo|Tortuga|Rana|Abeja|Hormiga|Mariposa|Araña|Pulpo|Ballena|Camello|Oso panda|Koala|Murciélago|Caracol|Flamenco',
  'Comida': 'Pizza|Paella|Tortilla de patatas|Hamburguesa|Sushi|Croquetas|Helado|Chocolate|Palomitas|Churros|Gazpacho|Lentejas|Espaguetis|Ensalada|Bocadillo|Turrón|Queso|Jamón|Sandía|Plátano|Fresa|Limón|Aguacate|Cebolla|Yogur|Galletas|Tarta|Café|Zumo|Chicle|Miel|Pan',
  'Lugares': 'Playa|Montaña|Hospital|Aeropuerto|Biblioteca|Cine|Supermercado|Colegio|Gimnasio|Museo|Zoo|Circo|Cementerio|Iglesia|Estadio|Peluquería|Farmacia|Restaurante|Discoteca|Parque de atracciones|Desierto|Selva|Isla|Castillo|Cárcel|Piscina|Camping|Ascensor|Faro|Panadería|Gasolinera|Comisaría',
  'Objetos': 'Paraguas|Reloj|Espejo|Llave|Mochila|Bicicleta|Guitarra|Cámara de fotos|Escalera|Tijeras|Cepillo de dientes|Almohada|Nevera|Lavadora|Microondas|Televisión|Gafas|Sombrero|Zapatilla|Vela|Globo|Dado|Linterna|Maleta|Sartén|Martillo|Brújula|Ventilador|Sofá|Teléfono|Cometa|Imán',
  'Oficios': 'Bombero|Médico|Profesor|Cocinero|Policía|Astronauta|Piloto|Camarero|Dentista|Fontanero|Electricista|Peluquero|Panadero|Agricultor|Pescador|Pintor|Carpintero|Veterinario|Periodista|Juez|Mago|Payaso|Socorrista|Cartero|Jardinero|Arquitecto|Fotógrafo|Taxista|Actor|Árbitro|Enfermero|Detective',
  'Deportes y ocio': 'Fútbol|Baloncesto|Tenis|Natación|Ciclismo|Esquí|Surf|Boxeo|Golf|Ajedrez|Parchís|Escondite|Karaoke|Pesca|Senderismo|Patinaje|Bolos|Billar|Dardos|Pádel|Voleibol|Esgrima|Yoga|Buceo|Escalada|Equitación|Judo|Atletismo|Balonmano|Videojuegos|Puzle|Futbolín',
  'Fiestas y momentos': 'Cumpleaños|Boda|Navidad|Carnaval|Halloween|Nochevieja|Vacaciones|Mudanza|Examen|Entrevista de trabajo|Primera cita|Siesta|Atasco|Apagón|Tormenta|Concierto|Fuegos artificiales|Acampada|Picnic|Rebajas|Recreo|Desayuno|Ducha|Resfriado|Nevada|Mundial de fútbol|Viaje en tren|Sorteo de lotería|Comunión|Feria|Desfile|Excursión',
};
export const CATEGORIAS = Object.keys(PALABRAS);
/* id = palabra: se puede reordenar o borrar sin descolocar lo ya visto */
export const BANCO = CATEGORIAS.flatMap(cat => PALABRAS[cat].split('|').map(w => ({ id: w, w, cat })));

const azar = (n, rnd) => Math.floor(rnd() * n);

/* Palabra que aún no haya salido; al agotarse la categoría se vuelve a las que hace más que salieron. */
export function elegirPalabra(cat, vistas = [], rnd = Math.random) {
  const todas = BANCO.filter(p => cat === 'Mixto' || p.cat === cat);
  let libres = todas.filter(p => !vistas.includes(p.id));
  if (!libres.length) { const viejas = vistas.filter(id => todas.some(p => p.id === id)).slice(0, Math.ceil(todas.length / 2)); libres = todas.filter(p => viejas.includes(p.id)); }
  if (!libres.length) libres = todas;
  return libres[azar(libres.length, rnd)];
}

/* Reparte una ronda: quién es el impostor y quién habla primero (independientes). */
export function repartir(ids, palabra, rnd = Math.random) {
  if (ids.length < MIN_JUGADORES || ids.length > MAX_JUGADORES) throw new Error('jugadores fuera de rango');
  const ini = azar(ids.length, rnd);
  return { ids: [...ids], w: palabra.w, cat: palabra.cat, imp: ids[azar(ids.length, rnd)], orden: [...ids.slice(ini), ...ids.slice(0, ini)] };
}

/* Resultado: si señalan a otro gana el impostor; si le pillan, aún gana adivinando la palabra. */
export function ganaImpostor(ronda, acusado, adivina = false) { return acusado !== ronda.imp || !!adivina; }

/* Impostor que gana: 2 puntos. Si pierde: 1 punto para cada uno de los demás. */
export function puntuar(marcador, ronda, gana) {
  const m = { ...marcador };
  for (const id of ronda.ids) m[id] = (m[id] || 0) + (gana ? (id === ronda.imp ? 2 : 0) : (id === ronda.imp ? 0 : 1));
  return m;
}
