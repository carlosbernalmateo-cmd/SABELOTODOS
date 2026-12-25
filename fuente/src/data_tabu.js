/* Palabra prohibida (g25): «palabra a adivinar: las cinco que no se pueden decir».
   Lo ya visto se recuerda por la palabra, así que se puede reordenar o borrar sin problema. */
const T = {
  Cosas: `
Paraguas: lluvia, mojarse, abrir, mango, varillas
Reloj: hora, tiempo, muñeca, agujas, minutos
Espejo: reflejo, mirarse, cristal, baño, cara
Nevera: frío, comida, congelador, cocina, leche
Almohada: cama, dormir, cabeza, blanda, plumas
Tijeras: cortar, papel, pelo, filo, peluquero
Llave: puerta, cerradura, abrir, cerrar, casa
Gafas: ver, ojos, cristales, miope, sol
Mochila: espalda, colegio, libros, cargar, excursión
Escoba: barrer, suelo, bruja, polvo, recogedor
Vela: cera, fuego, mecha, cumpleaños, apagón
Sofá: sentarse, salón, cojines, televisión, siesta
Lavadora: ropa, detergente, centrifugar, sucia, tambor
Cepillo de dientes: boca, pasta, lavarse, cerdas, muelas
Maleta: viaje, ruedas, ropa, aeropuerto, equipaje
Martillo: clavo, golpear, herramienta, pared, carpintero
Globo: inflar, aire, fiesta, explotar, helio
Imán: atraer, metal, nevera, polo, pegar
Lápiz: escribir, goma, punta, madera, mina
Bombilla: luz, encender, lámpara, idea, electricidad
Toalla: secar, ducha, playa, rizo, mojado
Escalera: subir, peldaños, bajar, piso, mano
Sartén: freír, aceite, mango, tortilla, cocina
Cinturón: pantalón, hebilla, agujeros, sujetar, cuero
Ventilador: aire, calor, aspas, verano, fresco
Brújula: norte, aguja, orientarse, mapa, dirección
Termómetro: temperatura, fiebre, grados, médico, mercurio
Cometa: volar, viento, hilo, cielo, niños
Ancla: barco, fondo, mar, pesada, puerto
Buzón: cartas, correo, cartero, meter, portal
Candado: cerrar, llave, bici, combinación, seguridad
Calendario: días, meses, año, fecha, pared
Sacapuntas: lápiz, afilar, virutas, estuche, girar
Paracaídas: saltar, avión, altura, abrir, aire
Peine: pelo, púas, calvo, cepillo, desenredar
Enchufe: corriente, cable, pared, cargador, agujeros
Hamaca: colgar, árboles, tumbarse, balancear, siesta
Taladro: agujero, broca, pared, ruido, herramienta
Mando: televisión, botones, canales, pilas, distancia
Regadera: plantas, agua, jardín, flores, chorro
Corcho: botella, vino, tapón, abrir, alcornoque
Cubo de Rubik: colores, girar, caras, puzle, resolver
Extintor: fuego, incendio, rojo, espuma, apagar
`,
  Animales: `
Jirafa: cuello, alto, manchas, África, sabana
Elefante: trompa, colmillos, grande, orejas, memoria
Pingüino: hielo, ave, frío, nadar, blanco
Canguro: saltar, bolsa, Australia, cría, patas
Camello: joroba, desierto, agua, arena, dromedario
Tiburón: mar, dientes, aleta, peligroso, película
Murciélago: noche, volar, cueva, vampiro, boca abajo
Camaleón: color, lengua, cambiar, reptil, ojos
Pulpo: tentáculos, ocho, mar, tinta, ventosas
Abeja: miel, colmena, picar, reina, flor
Caracol: concha, lento, baba, cuernos, lluvia
Loro: hablar, repetir, plumas, pirata, colores
Búho: noche, ojos, sabio, ulular, ave
Erizo: púas, pinchar, bola, pequeño, bosque
Koala: eucalipto, Australia, dormir, árbol, oso
Cocodrilo: dientes, río, reptil, lágrimas, verde
Delfín: mar, inteligente, saltar, mamífero, silbido
Cebra: rayas, blanco, negro, caballo, África
Hormiga: pequeña, antenas, fila, trabajar, cigarra
Araña: tejer, ocho, patas, veneno, Spiderman
Tortuga: caparazón, lenta, liebre, huevos, vieja
Flamenco: rosa, pata, ave, cuello, baile
Gorila: mono, pecho, fuerte, selva, grande
Ardilla: nuez, árbol, cola, bellota, roedor
Luciérnaga: bicho, noche, brillar, insecto, verano
Pavo real: cola, plumas, abanico, presumir, colores
Castor: presa, río, dientes, madera, cola
Medusa: picar, playa, transparente, mar, gelatina
Mariposa: alas, oruga, colores, volar, capullo
Lobo: aullar, luna, manada, Caperucita, perro
Cangrejo: pinzas, lado, playa, caparazón, marisco
Ballena: enorme, mar, chorro, mamífero, cantar
Serpiente: veneno, reptar, lengua, piel, manzana
Cigüeña: bebé, nido, París, campanario, ave
Burro: orejas, rebuznar, terco, carga, caballo
Gallo: cantar, mañana, cresta, quiquiriquí, corral
Topo: tierra, túnel, ciego, excavar, agujero
Mofeta: oler, mal, rayas, cola, apestar
Foca: pelota, hielo, nadar, bigotes, circo
Reno: cuernos, Navidad, trineo, nieve, Papá Noel
`,
  Comida: `
Paella: arroz, Valencia, domingo, marisco, sartén
Tortilla de patatas: huevo, cebolla, sartén, española, pincho
Pizza: Italia, queso, horno, masa, porción
Churros: chocolate, freír, desayuno, feria, azúcar
Gazpacho: tomate, frío, verano, sopa, Andalucía
Sushi: Japón, arroz, pescado, crudo, palillos
Palomitas: cine, maíz, explotar, mantequilla, sal
Helado: frío, verano, cucurucho, sabor, derretir
Chocolate: cacao, dulce, tableta, negro, Suiza
Jamón: cerdo, ibérico, cortar, pata, bellota
Turrón: Navidad, almendra, duro, blando, dulce
Croquetas: bechamel, freír, abuela, jamón, rebozar
Sandía: verde, roja, pepitas, verano, agua
Plátano: amarillo, mono, pelar, Canarias, fruta
Limón: ácido, amarillo, zumo, exprimir, cítrico
Aceituna: olivo, anchoa, hueso, verde, aperitivo
Ajo: diente, vampiro, olor, cocinar, cabeza
Cebolla: llorar, capas, cortar, tortilla, anillos
Huevo frito: yema, clara, sartén, aceite, puntilla
Pan: harina, horno, barra, miga, bocadillo
Queso: leche, ratón, agujeros, vaca, curado
Miel: abejas, dulce, colmena, pegajoso, tarro
Hamburguesa: carne, pan, americana, patatas, queso
Macarrones: pasta, tomate, Italia, queso, tubo
Yogur: leche, cuchara, natural, postre, envase
Piña: tropical, corona, pizza, fruta, almíbar
Fresa: roja, nata, fruta, semillas, pequeña
Zanahoria: naranja, conejo, vista, huerta, rallar
Café: taza, despertar, negro, grano, desayuno
Zumo: naranja, exprimir, fruta, beber, vaso
Tarta: cumpleaños, velas, dulce, porción, pastel
Lentejas: legumbre, plato, hierro, cuchara, guiso
Aguacate: guacamole, verde, hueso, México, tostada
Coco: palmera, duro, leche, tropical, blanco
Chicle: masticar, globo, pegar, menta, tragar
Galleta: mojar, leche, María, dulce, crujiente
Kebab: carne, turco, pan, salsa, rollo
Fabada: Asturias, alubias, chorizo, pesada, cuchara
Pimienta: moler, picante, negra, sal, especia
Nuez: cáscara, fruto seco, cerebro, ardilla, abrir
`,
  Lugares: `
Playa: arena, mar, verano, toalla, olas
Biblioteca: libros, silencio, leer, prestar, estanterías
Hospital: médico, enfermo, urgencias, cama, ambulancia
Aeropuerto: avión, vuelo, maleta, embarque, pista
Cine: película, pantalla, palomitas, butaca, entrada
Museo: cuadros, arte, exposición, visitar, antiguo
Zoo: animales, jaulas, visitar, leones, familia
Desierto: arena, calor, camello, Sáhara, seco
Volcán: lava, erupción, montaña, fuego, ceniza
Faro: luz, barcos, costa, torre, mar
Castillo: rey, torre, foso, medieval, princesa
Gimnasio: pesas, ejercicio, músculos, máquinas, sudar
Farmacia: medicinas, receta, cruz, verde, pastillas
Estadio: fútbol, gradas, partido, público, césped
Iglesia: cura, misa, campana, rezar, boda
Supermercado: comprar, carro, caja, comida, pasillos
Cementerio: muertos, tumbas, flores, fantasmas, enterrar
Peluquería: mechas, cortar, tijeras, tinte, espejo
Granja: animales, campo, vacas, gallinas, establo
Circo: payaso, carpa, trapecio, leones, malabares
Isla: agua, rodeada, mar, náufrago, palmera
Cueva: oscura, murciélagos, roca, prehistoria, entrar
Puente: río, cruzar, orillas, pasar, colgante
Selva: árboles, Amazonas, monos, lluvia, tropical
Iglú: hielo, esquimal, frío, nieve, casa
Pirámide: Egipto, faraón, triángulo, momia, desierto
Parque de atracciones: montaña rusa, noria, entrada, colas, diversión
Gasolinera: coche, combustible, repostar, surtidor, depósito
Ayuntamiento: alcalde, pueblo, plaza, edificio, gobierno
Discoteca: bailar, música, noche, copas, DJ
Acuario: peces, delfines, cristal, pecera, tiburones
Camping: tienda, dormir, campo, saco, caravana
Cascada: agua, caer, río, altura, catarata
Ascensor: subir, botones, pisos, puertas, escalera
Buhardilla: tejado, arriba, inclinado, trastos, ático
Submarino: agua, fondo, periscopio, barco, amarillo
Observatorio: estrellas, telescopio, cielo, planetas, cúpula
`,
  'Oficios y acciones': `
Bombero: fuego, manguera, camión, apagar, casco
Astronauta: espacio, cohete, Luna, traje, NASA
Fontanero: tubería, agua, grifo, atasco, arreglar
Cocinero: comida, restaurante, gorro, plato, chef
Piloto: avión, volar, cabina, conducir, aeropuerto
Dentista: muelas, boca, caries, empaste, torno
Payaso: circo, nariz, risa, maquillaje, zapatos
Detective: investigar, lupa, pistas, crimen, misterio
Jardinero: plantas, césped, flores, regar, podar
Árbitro: partido, silbato, tarjeta, fútbol, falta
Cartero: sello, buzón, correo, repartir, paquete
Socorrista: playa, piscina, salvar, ahogarse, flotador
Mago: truco, varita, chistera, conejo, ilusión
Veterinario: animales, médico, mascota, perro, vacuna
Pintor: cuadro, pincel, colores, brocha, pared
Estornudar: nariz, resfriado, achís, pañuelo, alergia
Bostezar: sueño, boca, aburrido, contagiar, abrir
Roncar: dormir, ruido, noche, nariz, molestar
Silbar: labios, soplar, sonido, canción, pájaro
Bucear: agua, gafas, respirar, fondo, botella
Esquiar: nieve, montaña, pista, bastones, invierno
Pescar: caña, anzuelo, mar, río, cebo
Planchar: ropa, arrugas, caliente, vapor, camisa
Madrugar: temprano, despertador, mañana, sueño, levantarse
Aparcar: coche, sitio, plaza, maniobra, zona azul
Regatear: precio, mercado, rebajar, vendedor, fútbol
Bailar: música, mover, pareja, pista, ritmo
Brindar: copa, chocar, salud, celebrar, beber
Aplaudir: manos, palmas, público, teatro, ovación
Hipnotizar: dormir, péndulo, ojos, mente, mago
Hacer autostop: dedo, carretera, coche, llevar, pulgar
Tejer: lana, agujas, bufanda, punto, abuela
Surfear: ola, tabla, mar, playa, equilibrio
Escalar: montaña, cuerda, subir, roca, arnés
Ordeñar: vaca, leche, ubre, granja, cubo
Mudarse: casa, cajas, camión, cambiar, piso
Copiar en un examen: chuleta, mirar, compañero, profesor, trampa
`,
  'Ocio y cultura': `
Ajedrez: tablero, rey, jaque, peón, piezas
Fútbol: balón, portería, gol, equipo, pie
Baloncesto: canasta, aro, botar, altos, NBA
Tenis: raqueta, pelota, red, Nadal, saque
Parchís: dado, fichas, contar, casillas, colores
Escondite: contar, buscar, pillar, juego, niños
Karaoke: cantar, micrófono, letra, canción, pantalla
Carnaval: disfraz, máscara, febrero, Cádiz, fiesta
Navidad: diciembre, árbol, regalos, Belén, villancicos
Halloween: calabaza, disfraz, miedo, octubre, caramelos
San Fermín: toros, Pamplona, encierro, julio, pañuelo
Fallas: Valencia, fuego, ninot, marzo, petardos
Boda: novios, anillo, casarse, iglesia, banquete
Cumpleaños: tarta, velas, regalo, felicidades, soplar
Vampiro: sangre, colmillos, Drácula, noche, ajo
Momia: vendas, Egipto, faraón, tumba, sarcófago
Sirena: mar, cola, pez, cantar, mujer
Dragón: fuego, alas, escamas, caballero, volar
Pirata: barco, parche, tesoro, loro, pata de palo
Superhéroe: capa, poderes, salvar, cómic, villano
Fantasma: sábana, miedo, muerto, atravesar, casa
Unicornio: rosa, caballo, mágico, arcoíris, fantasía
Crucigrama: palabras, casillas, periódico, horizontal, vertical
Puzle: piezas, encajar, imagen, montar, mil
Guitarra: cuerdas, tocar, música, acústica, española
Piano: teclas, blancas, negras, tocar, cola
Tambor: golpear, palillos, ruido, redoble, Semana Santa
Teatro: actor, escenario, obra, telón, público
Ópera: cantar, soprano, teatro, voz, lírica
Cómic: viñetas, dibujos, bocadillo, superhéroes, tebeo
Videojuego: consola, mando, pantalla, PlayStation, niveles
Lotería: número, décimo, premio, Gordo, Navidad
Siesta: dormir, tarde, sofá, comer, España
Vacaciones: verano, viaje, descanso, trabajo, playa
Selfi: foto, móvil, brazo, cara, palo
Emoji: cara, móvil, icono, mensaje, amarillo
Meme: internet, gracioso, imagen, viral, compartir
Wifi: internet, contraseña, inalámbrico, router, señal
`,
};

export const TABU_CATS = Object.keys(T);
export const TABU = TABU_CATS.flatMap(cat => T[cat].trim().split('\n').map(l => {
  const [w, resto] = l.split(': ');
  return { w, no: resto.split(', '), cat };
}));
