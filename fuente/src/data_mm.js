import { GR9 } from './data_lote9_mm.js';
import { GR10 } from './data_t2_mm.js';
// «Mayor o menor»: cada grupo es un tema; solo se comparan elementos del mismo grupo.
// Etiquetas cortas, sin cifras ni paréntesis. Valores aproximados (redondeados) de fuentes habituales.
const GR = [
  ['gestacion', 'Animales', '¿Qué gestación dura MÁS?', 'días', [
    ['Elefante africano', 645], ['Jirafa', 450], ['Caballo', 340], ['Vaca', 283], ['Ser humano', 270], ['Oveja', 150], ['Gata', 65], ['Perra', 63], ['Coneja', 31], ['Rata', 22]]],
  ['densidad', 'Ciencia', '¿Qué material es MÁS DENSO?', 'g/cm³', [
    ['Osmio', 22.6], ['Oro', 19.3], ['Mercurio', 13.5], ['Plomo', 11.3], ['Plata', 10.5], ['Cobre', 8.96], ['Hierro', 7.87], ['Aluminio', 2.7], ['Magnesio', 1.74], ['Litio', 0.53]]],
  ['atomico', 'Ciencia', '¿Qué elemento tiene MAYOR número atómico?', '', [
    ['Hidrógeno', 1], ['Carbono', 6], ['Oxígeno', 8], ['Sodio', 11], ['Calcio', 20], ['Hierro', 26], ['Cobre', 29], ['Plata', 47], ['Estaño', 50], ['Oro', 79], ['Plomo', 82], ['Uranio', 92]]],
  ['orbitas', 'Espacio', '¿Qué planeta tarda MÁS en dar la vuelta al Sol?', 'días', [
    ['Mercurio', 88], ['Venus', 225], ['Tierra', 365], ['Marte', 687], ['Júpiter', 4333], ['Saturno', 10759], ['Urano', 30687], ['Neptuno', 60190]]],
  ['altitud', 'Geografía', '¿Qué ciudad está a MÁS altitud?', 'm', [
    ['La Paz', 3640], ['Cuzco', 3400], ['Quito', 2850], ['Bogotá', 2640], ['Adís Abeba', 2355], ['Ciudad de México', 2240], ['Katmandú', 1400], ['Brasilia', 1170], ['Madrid', 660], ['Berna', 540], ['Múnich', 520]]],
  ['tuneles', 'Construcciones', '¿Qué túnel es MÁS LARGO?', 'km', [
    ['Base de San Gotardo', 57], ['Seikan', 54], ['Eurotúnel', 50], ['Base de Lötschberg', 34.6], ['Guadarrama', 28.4], ['Simplón', 19.8], ['Mont Blanc', 11.6], ['Cadí', 5]]],
  ['guerras', 'Historia', '¿Qué conflicto duró MÁS años?', 'años', [
    ['Reconquista', 781], ['Guerra de los Cien Años', 116], ['Guerra de los Treinta Años', 30], ['Guerra de Vietnam', 20], ['Guerra del Peloponeso', 27], ['Guerra de los Siete Años', 7], ['Segunda Guerra Mundial', 6], ['Primera Guerra Mundial', 4], ['Guerra Civil española', 3]]],
  ['cuerpo', 'Ciencia', '¿Qué cifra del cuerpo humano es MAYOR?', '', [
    ['Huesos de un adulto', 206], ['Huesos de un recién nacido', 300], ['Dientes de un adulto', 32], ['Dientes de leche', 20], ['Vértebras cervicales', 7], ['Pares de costillas', 12], ['Huesos de una mano', 27], ['Cromosomas humanos', 46]]],
  ['montanas', 'Cultura general', '¿Qué montaña es MÁS ALTA?', 'm', [
    ['Everest', 8849], ['K2', 8611], ['Mont Blanc', 4806], ['Kilimanjaro', 5895], ['Mulhacén', 3479], ['Teide', 3715], ['Aconcagua', 6961],
    ['Monte Fuji', 3776], ['Elbrús', 5642], ['Denali', 6190], ['Matterhorn', 4478], ['Ben Nevis', 1345], ['Vesubio', 1281], ['Etna', 3357], ['Aneto', 3404], ['Pico de Orizaba', 5636]]],
  ['rios', 'Geografía', '¿Qué río es MÁS LARGO?', 'km', [
    ['Nilo', 6650], ['Amazonas', 6400], ['Yangtsé', 6300], ['Danubio', 2850], ['Volga', 3530], ['Congo', 4700], ['Ganges', 2525], ['Orinoco', 2140], ['Rin', 1230],
    ['Ebro', 910], ['Guadalquivir', 657], ['Sena', 777], ['Támesis', 346], ['Tajo', 1007], ['Duero', 897], ['Misisipi', 3770]]],
  ['paises-sup', 'Geografía', '¿Qué país tiene MÁS superficie?', 'km²', [
    ['Rusia', 17100000], ['Canadá', 9980000], ['China', 9600000], ['Brasil', 8510000], ['Australia', 7690000], ['India', 3290000], ['Argentina', 2780000], ['Kazajistán', 2720000],
    ['Argelia', 2380000], ['México', 1960000], ['Egipto', 1000000], ['Perú', 1285000], ['Chile', 756000], ['España', 506000], ['Alemania', 357000], ['Japón', 378000], ['Italia', 301000],
    ['Reino Unido', 243000], ['Cuba', 110000], ['Portugal', 92000], ['Suiza', 41000], ['Países Bajos', 41500], ['Bélgica', 30500], ['Luxemburgo', 2600]]],
  ['paises-hab', 'Demografía', '¿Qué país tiene MÁS habitantes?', 'millones', [
    ['India', 1450], ['China', 1410], ['Estados Unidos', 340], ['Indonesia', 280], ['Nigeria', 225], ['Brasil', 212], ['México', 129], ['Japón', 124], ['Etiopía', 126], ['Egipto', 112],
    ['Rusia', 144], ['Alemania', 84], ['Francia', 68], ['Italia', 59], ['Colombia', 52], ['España', 48], ['Argentina', 46], ['Polonia', 37], ['Canadá', 40], ['Australia', 27],
    ['Bélgica', 11.8], ['Portugal', 10.4], ['Suiza', 8.9], ['Islandia', 0.39], ['Luxemburgo', 0.66]]],
  ['ciudades-es', 'Demografía', '¿Qué ciudad española tiene MÁS habitantes?', 'habitantes', [
    ['Madrid', 3400000], ['Barcelona', 1670000], ['Valencia', 825000], ['Sevilla', 685000], ['Málaga', 590000], ['Murcia', 475000], ['Palma', 430000], ['Bilbao', 345000],
    ['Valladolid', 300000], ['Granada', 230000], ['Pamplona', 205000], ['Santander', 172000], ['Salamanca', 145000], ['Segovia', 52000], ['Soria', 40000], ['Teruel', 36000]]],
  ['construcciones', 'Construcciones', '¿Qué construcción es MÁS ALTA?', 'm', [
    ['Burj Khalifa', 828], ['Shanghai Tower', 632], ['Empire State', 443], ['Torre Eiffel', 330], ['Torre de Collserola', 288], ['Torres del Golden Gate', 227], ['Torre Picasso', 157],
    ['Gran Pirámide de Guiza', 139], ['Atomium', 102], ['Giralda', 97], ['Big Ben', 96], ['Estatua de la Libertad', 93], ['Torre de Pisa', 56], ['Coliseo de Roma', 48],
    ['Cristo Redentor', 38], ['Torre del Oro', 36], ['Acueducto de Segovia', 28]]],
  ['velocidad', 'Ciencia', '¿Cuál es MÁS RÁPIDO?', 'km/h', [
    ['Concorde', 2179], ['Sonido en el aire', 1235], ['Avión de pasajeros', 900], ['Tren de levitación de Shanghái', 430], ['Halcón peregrino en picado', 320], ['AVE', 300],
    ['Guepardo', 110], ['Galgo', 65], ['Usain Bolt', 44], ['Persona caminando', 5]]],
  ['peso-animal', 'Animales', '¿Qué animal pesa MÁS?', 'kg', [
    ['Ballena azul', 150000], ['Elefante africano', 6000], ['Rinoceronte blanco', 2300], ['Hipopótamo', 1500], ['Jirafa', 1200], ['Caballo', 500], ['Gorila', 160],
    ['Avestruz', 120], ['Panda gigante', 100], ['Labrador', 30], ['Gato doméstico', 4.5]]],
  ['vida-animal', 'Animales', '¿Qué animal vive MÁS años?', 'años', [
    ['Tiburón de Groenlandia', 270], ['Ballena de Groenlandia', 200], ['Tortuga gigante', 150], ['Elefante africano', 65], ['Caballo', 28], ['Gato', 15], ['Perro', 13],
    ['Conejo', 9], ['Hámster', 2.5], ['Ratón', 2]]],
  ['diametros', 'Espacio', '¿Qué astro tiene MAYOR diámetro?', 'km', [
    ['Sol', 1392700], ['Júpiter', 139820], ['Saturno', 116460], ['Urano', 50724], ['Tierra', 12742], ['Venus', 12104], ['Marte', 6779], ['Mercurio', 4879], ['Luna', 3474], ['Plutón', 2377]]],
  ['dist-sol', 'Espacio', '¿Qué planeta está MÁS LEJOS del Sol?', 'millones de km', [
    ['Neptuno', 4495], ['Urano', 2871], ['Saturno', 1434], ['Júpiter', 778], ['Marte', 228], ['Tierra', 150], ['Venus', 108], ['Mercurio', 58]]],
  ['lagos', 'Geografía', '¿Qué lago tiene MÁS superficie?', 'km²', [
    ['Mar Caspio', 371000], ['Lago Superior', 82100], ['Lago Victoria', 68800], ['Lago Míchigan', 58000], ['Lago Baikal', 31500], ['Lago Ladoga', 17700], ['Lago Ontario', 18960],
    ['Lago Titicaca', 8372], ['Mar Muerto', 605], ['Lago Lemán', 580], ['Lago de Garda', 370], ['Lago de Como', 146]]],
  ['mares', 'Geografía', '¿Qué océano o mar tiene MÁS superficie?', 'km²', [
    ['Océano Pacífico', 165000000], ['Océano Atlántico', 106000000], ['Océano Índico', 70500000], ['Océano Antártico', 20000000], ['Océano Ártico', 14000000],
    ['Mar Caribe', 2750000], ['Mar Mediterráneo', 2500000], ['Mar del Norte', 575000], ['Mar Rojo', 438000], ['Mar Báltico', 377000]]],
  ['profundidad', 'Geografía', '¿Qué lugar es MÁS PROFUNDO?', 'm', [
    ['Fosa de las Marianas', 10935], ['Mar Mediterráneo', 5267], ['Mar Negro', 2212], ['Lago Baikal', 1642], ['Mar Báltico', 459], ['Mar del Norte', 700], ['Lago Titicaca', 281]]],
  ['islas', 'Geografía', '¿Qué isla tiene MÁS superficie?', 'km²', [
    ['Groenlandia', 2166000], ['Nueva Guinea', 786000], ['Borneo', 748000], ['Madagascar', 587000], ['Honshu', 228000], ['Gran Bretaña', 209000], ['Cuba', 111000], ['Irlanda', 84400],
    ['Sicilia', 25700], ['Córcega', 8680], ['Mallorca', 3640], ['Tenerife', 2034], ['Menorca', 695], ['Ibiza', 572]]],
  ['cascadas', 'Geografía', '¿Qué cascada es MÁS ALTA?', 'm', [
    ['Salto Ángel', 979], ['Kaieteur', 226], ['Cataratas Victoria', 108], ['Cataratas del Iguazú', 82], ['Cataratas del Niágara', 51], ['Gullfoss', 32]]],
  ['temperaturas', 'Ciencia', '¿Cuál alcanza MAYOR temperatura?', '°C', [
    ['Superficie del Sol', 5500], ['Punto de fusión del tungsteno', 3422], ['Punto de fusión del hierro', 1538], ['Punto de fusión del oro', 1064], ['Punto de fusión del aluminio', 660],
    ['Superficie de Venus', 465], ['Punto de fusión del plomo', 327], ['Punto de fusión del estaño', 232], ['Ebullición del agua', 100], ['Cuerpo humano sano', 37]]],
  ['kcal', 'Ciencia', '¿Qué alimento tiene MÁS calorías por cada 100 g?', 'kcal', [
    ['Aceite de oliva', 884], ['Mantequilla', 717], ['Azúcar', 387], ['Miel', 304], ['Pan blanco', 265], ['Pechuga de pollo cocida', 165], ['Huevo cocido', 155], ['Arroz cocido', 130],
    ['Plátano', 89], ['Leche entera', 61], ['Manzana', 52], ['Lechuga', 15]]],
  ['deportes', 'Deportes', '¿Qué medida es MÁS LARGA?', 'm', [
    ['Pista de vóleibol', 18], ['Pista de pádel', 20], ['Pista de tenis', 23.77], ['Pista de baloncesto', 28], ['Pista de balonmano', 40], ['Piscina olímpica', 50],
    ['Campo de fútbol', 105], ['Vuelta a una pista de atletismo', 400]]],
  ['antiguedad', 'Historia', '¿Qué monumento es MÁS ANTIGUO?', 'años', [
    ['Stonehenge', 5000], ['Gran Pirámide de Guiza', 4500], ['Partenón', 2450], ['Coliseo de Roma', 1950], ['Acueducto de Segovia', 1900], ['Alhambra', 790], ['Machu Picchu', 570],
    ['Taj Mahal', 370], ['Torre Eiffel', 137], ['Empire State', 95], ['Burj Khalifa', 16]]],
  ['idiomas', 'Cultura general', '¿Qué idioma tiene MÁS hablantes nativos?', 'millones', [
    ['Chino mandarín', 940], ['Español', 485], ['Inglés', 380], ['Hindi', 345], ['Portugués', 236], ['Ruso', 148], ['Japonés', 123], ['Francés', 80], ['Alemán', 76], ['Italiano', 63]]],
  ['organizaciones', 'Instituciones', '¿Cuál tiene MÁS miembros?', '', [
    ['Estados miembros de la ONU', 193], ['Miembros de la Unión Africana', 55], ['Estados de EE. UU.', 50], ['Miembros de la OTAN', 32], ['Miembros de la Unión Europea', 27],
    ['Cantones de Suiza', 26], ['Miembros de la Liga Árabe', 22]]],
];
export const G11M = GR.flatMap(([g, cat, ask, u, items]) => items.map(([q, a], i) => ({ id: `g11-${g}-${String(i + 1).padStart(2, '0')}`, g, cat, ask, u, q, a, x: '' })));
// tandas posteriores: amplían un grupo (ids -n) o crean uno nuevo, sin repetir etiquetas
export const G11N = GR9.concat(GR10).flatMap(([g, cat, ask, u, items]) => {
  const ya = new Set((GR.find(x => x[0] === g)?.[4] || []).map(x => x[0]));
  return items.filter(([q]) => !ya.has(q)).map(([q, a], i) => ({ id: `g11-${g}-n${String(i + 1).padStart(2, '0')}`, g, cat, ask, u, q, a, x: '', pv: true }));
});
