// Dos verdades, tanda 5 (23-dic-2026). De memoria, sin contrastar con fuentes (pv:true).
// país|ISO|continente(E A F N S O)|verdad|verdad|mentira|corrección
const T = `
España|ES|E|La Universidad de Salamanca se fundó en el siglo XIII.|El Teide es su pico más alto.|Su Constitución actual es de 1975.|Es de 1978.
España|ES|E|Ceuta y Melilla están en la costa africana.|El Ebro desemboca en el Mediterráneo.|Portugal formó parte de ella durante todo el siglo XVIII.|La unión con Portugal acabó en 1640.
Francia|FR|E|El sistema métrico nació allí durante la Revolución.|El Louvre fue un palacio real antes que museo.|Napoleón nació en París.|Nació en Córcega.
Italia|IT|E|El italiano estándar se basa en buena parte en el toscano.|Roma tiene dentro un Estado independiente.|Venecia es su capital económica.|La capital económica es Milán.
Reino Unido|GB|E|Stonehenge está en Inglaterra.|El meridiano de referencia pasa por Greenwich.|Escocia e Inglaterra comparten el mismo sistema jurídico.|Escocia tiene un sistema legal propio.
Alemania|DE|E|Se reunificó en 1990.|La imprenta de tipos móviles de Gutenberg nació allí.|El Rin desemboca en su costa.|Desemboca en los Países Bajos.
Japón|JP|A|La isla mayor es Honshu.|Okinawa estuvo bajo administración estadounidense hasta 1972.|Su Constitución vigente es de la era Meiji.|Es de 1947.
China|CN|A|El papel se inventó allí según la tradición histórica.|Pekín acogió Juegos de verano e invierno.|Su moneda se llama yen.|Se llama yuan o renminbi.
India|IN|A|El sistema decimal con el cero posicional se desarrolló allí.|El Taj Mahal es un mausoleo.|El Ganges desemboca en el mar Arábigo.|Desemboca en el golfo de Bengala.
Estados Unidos|US|N|Hawái fue el último estado en incorporarse.|Su capital no pertenece a ningún estado.|La Constitución se firmó el 4 de julio de 1776.|Se firmó en 1787; en 1776 fue la Declaración.
Canadá|CA|N|Su jefe de Estado es el monarca británico como rey de Canadá.|Nunavut se creó en 1999.|El lago Míchigan está en su frontera.|El Míchigan está por completo en EE. UU.
México|MX|N|El chocolate tiene su origen en culturas de la zona.|Comparte frontera con Belice.|Se independizó de España en 1910.|En 1910 empezó la Revolución; la independencia se consumó en 1821.
Brasil|BR|S|Fue sede de la corte portuguesa en el siglo XIX.|El Cristo Redentor está en Río.|El Amazonas nace en su territorio.|Nace en los Andes peruanos.
Argentina|AR|S|Ushuaia está en Tierra del Fuego.|Ha tenido más de un premio Nobel.|El río de la Plata la separa de Paraguay.|La separa de Uruguay.
Perú|PE|S|Las líneas de Nazca están en su costa sur.|Comparte el lago Titicaca con Bolivia.|El Amazonas no pasa por su territorio.|Sí; allí se forma.
Chile|CL|S|La isla de Pascua le pertenece.|Tiene dos premios Nobel de Literatura.|Su capital es Valparaíso.|Es Santiago; en Valparaíso está el Congreso.
Colombia|CO|S|Tiene costas en el Caribe y el Pacífico.|Cartagena tiene murallas coloniales.|El café se cultiva sobre todo en la costa del Pacífico.|Se cultiva en las laderas andinas.
Egipto|EG|F|Alejandría tuvo una célebre biblioteca.|El canal de Suez se abrió en 1869.|La presa de Asuán está en el delta del Nilo.|Está en el sur.
Grecia|GR|E|El monte Olimpo es su cima más alta.|Entró en la CEE antes que España.|Macedonia del Norte es una de sus provincias.|Es un Estado independiente.
Portugal|PT|E|El Tajo desemboca junto a Lisboa.|La república se proclamó en 1910.|Fue miembro fundador de la CEE en 1957.|Entró en 1986.
Rusia|RU|E|Kaliningrado queda separado del resto del territorio.|El Volga desemboca en el mar Caspio.|Moscú está a orillas del Nevá.|El Nevá pasa por San Petersburgo.
Suiza|CH|E|El CERN está en la frontera con Francia, junto a Ginebra.|Su abreviatura CH viene del latín.|Es miembro de la Unión Europea.|No lo es.
Austria|AT|E|Viena es sede de la OPEP.|El Danubio atraviesa su capital.|Usa el franco como moneda.|Usa el euro.
Polonia|PL|E|El río Vístula pasa por Varsovia.|Tiene costa en el Báltico.|Forma parte de la zona euro.|Usa el esloti.
Países Bajos|NL|E|El naranja se asocia a su casa real.|Róterdam tiene uno de los mayores puertos de Europa.|Sus habitantes hablan oficialmente alemán.|La lengua es el neerlandés.
Bélgica|BE|E|Waterloo está en su territorio.|Bruselas es oficialmente bilingüe.|El valón es la lengua de Flandes.|En Flandes se habla neerlandés.
Suecia|SE|E|Alfred Nobel nació en Estocolmo.|Los sami viven en su norte.|Usa el euro.|Usa la corona sueca.
Noruega|NO|E|El archipiélago de Svalbard está bajo su soberanía.|Los fiordos marcan su costa.|Su capital es Bergen.|Es Oslo.
Dinamarca|DK|E|Las islas Feroe forman parte de su reino.|Hans Christian Andersen nació en Odense.|Comparte frontera terrestre con Suecia.|Por tierra limita con Alemania.
Irlanda|IE|E|Dublín está a orillas del Liffey.|San Patricio es su patrono.|Toda la isla forma parte de la República.|Irlanda del Norte pertenece al Reino Unido.
Turquía|TR|A|El Bósforo une dos mares.|Troya se sitúa en su territorio.|Usa el alfabeto árabe.|Desde 1928 usa el latino.
Israel|IL|A|Tel Aviv se fundó a comienzos del siglo XX.|Su parlamento se llama Knéset.|Su moneda es el dinar.|Es el séquel.
Corea del Sur|KR|A|Samsung es una empresa del país.|El kimchi es un fermentado típico.|Su capital es Busán.|Es Seúl.
Tailandia|TH|A|Es una monarquía.|El budismo theravada es mayoritario.|Su moneda es la rupia.|Es el baht.
Marruecos|MA|F|Fez tiene una universidad muy antigua.|La cordillera del Atlas lo atraviesa.|Casablanca es su capital.|Es Rabat.
Kenia|KE|F|El Masái Mara está en su territorio.|El valle del Rift lo atraviesa.|Su capital es Mombasa.|Es Nairobi.
Sudáfrica|ZA|F|El parque Kruger está en su territorio.|Tiene más de diez lenguas oficiales.|El Kilimanjaro está allí.|Está en Tanzania.
Cuba|CU|N|La Habana se fundó en el siglo XVI.|España la perdió en 1898.|Es una monarquía.|Es una república socialista.
Australia|AU|O|Uluru está en el Territorio del Norte.|Tiene seis estados.|Su capital es Perth.|Es Canberra.
Nueva Zelanda|NZ|O|El maorí es lengua oficial.|Wellington es su capital.|Limita por tierra con Australia.|No tiene fronteras terrestres.
Islandia|IS|E|La mayoría de sus apellidos son patronímicos.|No tiene ejército permanente.|Su capital es Bergen.|Es Reikiavik.
Luxemburgo|LU|E|Es un gran ducado.|Tiene tres lenguas administrativas.|Tiene salida al mar del Norte.|No tiene litoral.
Malta|MT|E|El maltés es una lengua de origen semítico.|Usa el euro.|Su capital es Palermo.|Es La Valeta.
Chipre|CY|E|La isla está dividida desde 1974.|Es miembro de la UE.|Su capital es Limasol.|Es Nicosia.
Andorra|AD|E|Tiene dos copríncipes.|El catalán es su lengua oficial.|Es miembro de la Unión Europea.|No lo es.
San Marino|SM|E|Está rodeado por Italia.|Se considera una de las repúblicas más antiguas.|Es miembro de la Unión Europea.|No lo es.
Liechtenstein|LI|E|Su jefe de Estado es un príncipe.|Usa el franco suizo.|Limita con Alemania.|Solo con Suiza y Austria.
Mónaco|MC|E|Celebra un Gran Premio en sus calles.|Es de los Estados más pequeños del mundo.|Su moneda oficial es el franco monegasco.|Usa el euro.
Eslovenia|SI|E|El pico Triglav está en su territorio.|Fue parte de Yugoslavia.|No tiene ninguna costa.|Tiene una corta costa adriática.
Eslovaquia|SK|E|Bratislava está junto a dos fronteras.|Adoptó el euro en 2009.|Tiene salida al mar Negro.|No tiene litoral.
Albania|AL|E|La Madre Teresa era de etnia albanesa.|Su lengua forma una rama propia del indoeuropeo.|Es miembro de la UE.|Es candidato.
`;
export const DOS5 = T.trim().split('\n').map(l => l.split('|'));
