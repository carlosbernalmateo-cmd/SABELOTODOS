// Ampliación JUEGO 1 (rondas 41-61). lie = índice de la afirmación falsa.
export const G1B = [
{id:'g1-41',country:'Suiza',iso:'CH',continent:'Europa',difficulty:'Alta',s:[
 'Tiene cuatro lenguas nacionales: alemán, francés, italiano y romanche.',
 'Su Constitución no llama «capital» a Berna, sino «ciudad federal».',
 'Es miembro de la Unión Europea desde 2002.'],lie:2,
 x:'Suiza no pertenece a la UE; lo que hizo en 2002 fue entrar en la ONU, tras un referéndum. Se relaciona con la UE mediante acuerdos bilaterales y forma parte de Schengen.'},
{id:'g1-42',country:'Austria',iso:'AT',continent:'Europa',difficulty:'Alta',s:[
 'No tiene salida al mar.',
 'Limita con ocho países.',
 'Su punto más alto es el Mont Blanc.'],lie:2,
 x:'El techo de Austria es el Grossglockner (unos 3.798 m). El Mont Blanc está entre Francia e Italia. Los ocho vecinos de Austria son Alemania, Chequia, Eslovaquia, Hungría, Eslovenia, Italia, Suiza y Liechtenstein.'},
{id:'g1-43',country:'Grecia',iso:'GR',continent:'Europa',difficulty:'Alta',s:[
 'Contando sus islas, tiene la costa más larga de los países mediterráneos.',
 'En el monte Athos hay una comunidad monástica autónoma a la que no pueden entrar mujeres.',
 'Atenas fue su primera capital tras la independencia.'],lie:2,
 x:'Las primeras capitales de la Grecia independiente fueron Egina y después Nauplia; Atenas lo es desde 1834.'},
{id:'g1-44',country:'Polonia',iso:'PL',continent:'Europa',difficulty:'Alta',s:[
 'Tiene frontera terrestre con Rusia a través de Kaliningrado.',
 'Cracovia fue la capital antes que Varsovia.',
 'Tiene costa en el mar Negro.'],lie:2,
 x:'Polonia solo tiene costa en el mar Báltico. Cracovia fue capital hasta finales del siglo XVI, cuando la corte se trasladó a Varsovia.'},
{id:'g1-45',country:'Ucrania',iso:'UA',continent:'Europa',difficulty:'Alta',s:[
 'Es el país más extenso situado íntegramente en Europa.',
 'Limita con siete países.',
 'Kiev está a orillas del Danubio.'],lie:2,
 x:'Kiev está junto al río Dniéper. El Danubio solo toca Ucrania en su tramo final, en el delta, al sur de Odesa. Sus vecinos son Rusia, Bielorrusia, Polonia, Eslovaquia, Hungría, Rumanía y Moldavia.'},
{id:'g1-46',country:'Irán',iso:'IR',continent:'Asia',difficulty:'Alta',s:[
 'Su calendario oficial es solar y el año empieza en el equinoccio de primavera (Nouruz).',
 'Tiene costa en el mar Caspio y en el golfo Pérsico.',
 'Su lengua oficial es el árabe.'],lie:2,
 x:'La lengua oficial de Irán es el persa (farsi), una lengua indoeuropea, no semítica como el árabe.'},
{id:'g1-47',country:'Arabia Saudí',iso:'SA',continent:'Asia',difficulty:'Alta',s:[
 'No tiene ningún río permanente.',
 'Tiene costa en el mar Rojo y en el golfo Pérsico.',
 'Tiene frontera terrestre con Egipto.'],lie:2,
 x:'Arabia Saudí y Egipto no comparten frontera terrestre: los separan el mar Rojo y el golfo de Aqaba. Sus vecinos terrestres son Jordania, Irak, Kuwait, Catar, Emiratos, Omán y Yemen.'},
{id:'g1-48',country:'Filipinas',iso:'PH',continent:'Asia',difficulty:'Alta',s:[
 'Tiene más de 7.000 islas.',
 'Su nombre procede del rey Felipe II de España.',
 'El español sigue siendo lengua oficial según su Constitución.'],lie:2,
 x:'La Constitución de 1987 establece como oficiales el filipino y el inglés; del español solo dice que se promoverá de forma voluntaria. Dejó de ser oficial en 1987.'},
{id:'g1-49',country:'Corea del Sur',iso:'KR',continent:'Asia',difficulty:'Alta',s:[
 'Cerca de la mitad de su población vive en el área metropolitana de Seúl.',
 'La zona desmilitarizada con Corea del Norte mide unos 4 km de ancho.',
 'Tiene frontera terrestre con China.'],lie:2,
 x:'La única frontera terrestre de Corea del Sur es con Corea del Norte, así que en la práctica funciona casi como una isla.'},
{id:'g1-50',country:'Vietnam',iso:'VN',continent:'Asia',difficulty:'Alta',s:[
 'Mide más de 1.600 km de norte a sur y en su punto más estrecho apenas unos 50 km.',
 'Es uno de los mayores exportadores de café del mundo.',
 'Su capital es Ciudad Ho Chi Minh.'],lie:2,
 x:'La capital es Hanói. Ciudad Ho Chi Minh (antigua Saigón) es la ciudad más poblada.'},
{id:'g1-51',country:'Tailandia',iso:'TH',continent:'Asia',difficulty:'Alta',s:[
 'Nunca fue colonizada por una potencia europea.',
 'Hasta 1939 se llamaba Siam.',
 'Su calendario oficial usa el mismo número de año que el calendario europeo.'],lie:2,
 x:'Tailandia usa la era budista, que va 543 años por delante: 2026 es el año 2569.'},
{id:'g1-52',country:'Marruecos',iso:'MA',continent:'África',difficulty:'Alta',s:[
 'Tiene costa en el Atlántico y en el Mediterráneo.',
 'Su capital es Rabat, no Casablanca.',
 'Tiene frontera terrestre con Túnez.'],lie:2,
 x:'Entre Marruecos y Túnez está Argelia. La frontera terrestre entre Marruecos y Argelia está cerrada desde 1994.'},
{id:'g1-53',country:'Argelia',iso:'DZ',continent:'África',difficulty:'Alta',s:[
 'Es el país más extenso de África.',
 'Más del 80 % de su territorio es desierto del Sahara.',
 'Su capital es Orán.'],lie:2,
 x:'La capital es Argel. Orán es la segunda ciudad del país. Argelia es el mayor país africano desde la división de Sudán en 2011.'},
{id:'g1-54',country:'Nigeria',iso:'NG',continent:'África',difficulty:'Alta',s:[
 'Su capital es Abuja desde 1991, no Lagos.',
 'Es el país más poblado de África.',
 'Su lengua oficial es el francés.'],lie:2,
 x:'La lengua oficial de Nigeria es el inglés (fue colonia británica). Allí se hablan más de 500 lenguas, entre ellas hausa, yoruba e igbo.'},
{id:'g1-55',country:'R. D. del Congo',iso:'CD',continent:'África',difficulty:'Alta',s:[
 'Su salida al océano Atlántico mide solo unas decenas de kilómetros.',
 'Es el segundo país más extenso de África.',
 'El río Congo no cruza el ecuador.'],lie:2,
 x:'El río Congo cruza el ecuador dos veces, por eso recibe lluvias de ambos hemisferios y su caudal es muy regular.'},
{id:'g1-56',country:'Madagascar',iso:'MG',continent:'África',difficulty:'Alta',s:[
 'Es la cuarta isla más grande del mundo.',
 'La gran mayoría de sus especies de fauna y flora son endémicas.',
 'Su lengua oficial es el portugués.'],lie:2,
 x:'Las lenguas oficiales son el malgache y el francés (fue colonia francesa). El malgache es una lengua austronesia, emparentada con lenguas de Borneo.'},
{id:'g1-57',country:'Colombia',iso:'CO',continent:'América del Sur',difficulty:'Alta',s:[
 'Es el único país sudamericano con costa en el Pacífico y en el Caribe.',
 'Tiene frontera terrestre con Panamá.',
 'Bogotá está a menos de 500 m de altitud.'],lie:2,
 x:'Bogotá está a unos 2.600 m de altitud, en la cordillera Oriental de los Andes.'},
{id:'g1-58',country:'Venezuela',iso:'VE',continent:'América del Sur',difficulty:'Alta',s:[
 'Allí está el Salto Ángel, la cascada más alta del mundo.',
 'Tiene costa en el mar Caribe.',
 'Tiene frontera terrestre con Ecuador.'],lie:2,
 x:'Venezuela limita con Colombia, Brasil y Guyana. Colombia la separa de Ecuador. El Salto Ángel tiene unos 979 m de caída.'},
{id:'g1-59',country:'Cuba',iso:'CU',continent:'América Central y Caribe',difficulty:'Alta',s:[
 'Es la isla más grande del Caribe.',
 'Estados Unidos mantiene una base naval en la bahía de Guantánamo.',
 'Su capital es Santiago de Cuba.'],lie:2,
 x:'La capital es La Habana. Santiago de Cuba es la segunda ciudad. La base de Guantánamo se arrienda a EE. UU. desde 1903.'},
{id:'g1-60',country:'Uruguay',iso:'UY',continent:'América del Sur',difficulty:'Alta',s:[
 'Es el país hispanohablante más pequeño de Sudamérica.',
 'Alrededor de la mitad de su población vive en el área de Montevideo.',
 'Tiene frontera terrestre con Paraguay.'],lie:2,
 x:'Uruguay solo limita con Argentina y Brasil.'},
{id:'g1-61',country:'Rumanía',iso:'RO',continent:'Europa',difficulty:'Alta',s:[
 'La mayor parte del delta del Danubio está en su territorio.',
 'Su lengua es romance, como el español o el italiano.',
 'Tiene frontera terrestre con Grecia.'],lie:2,
 x:'Rumanía limita con Ucrania, Moldavia, Hungría, Serbia y Bulgaria. Bulgaria la separa de Grecia.'}
];
