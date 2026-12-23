// Dos verdades, tanda 11 (23-dic-2026). De memoria, sin contrastar con fuentes (pv:true).
// país|ISO|continente(E A F N S O)|verdad|verdad|mentira|corrección
const T = `
Grecia|GR|E|Tiene miles de islas e islotes.|Usa el euro.|La Acrópolis más famosa está en Salónica.|Está en Atenas.
Italia|IT|E|Tiene volcanes activos en Sicilia.|Cerdeña forma parte del país.|La isla de Córcega le pertenece.|Córcega es francesa.
Francia|FR|E|Córcega es una de sus islas.|La Guayana Francesa está en Sudamérica.|Ginebra es una de sus ciudades.|Ginebra es suiza.
Alemania|DE|E|Hamburgo tiene uno de los mayores puertos de Europa.|El carnaval de Colonia es muy célebre.|Los Alpes no tocan su territorio.|Baviera tiene Alpes.
Reino Unido|GB|E|Gales tiene una lengua propia.|El lago Ness está en Escocia.|Dublín es una de sus ciudades.|Dublín es la capital de Irlanda.
Portugal|PT|E|Las Azores están en el Atlántico.|Coímbra tiene una universidad muy antigua.|Su punto más alto está en la península.|Es el monte Pico, en las Azores.
Japón|JP|A|Hokkaido es su gran isla septentrional.|Kioto fue capital durante siglos.|Tiene frontera terrestre con Corea del Sur.|No tiene fronteras terrestres.
China|CN|A|Hong Kong fue colonia británica.|Macao fue administrado por Portugal.|Taipéi es su capital.|Es Pekín.
India|IN|A|Su bandera tiene una rueda en el centro.|Mumbai es el centro de Bollywood.|La mayoría de su población es budista.|Es hindú.
Turquía|TR|A|La Capadocia está en su territorio.|Parte de su territorio está en Europa.|Esmirna es su capital.|Es Ankara.
Egipto|EG|F|Luxor está junto al Nilo.|Tiene costa en el mar Rojo.|La mayor parte del país es selva.|Es desierto.
Marruecos|MA|F|Marrakech tiene una célebre plaza, Yamaa el Fna.|Su monarca es un rey.|Su moneda es el dinar.|Es el dírham.
México|MX|N|Guadalajara es una de sus grandes ciudades.|La península de Baja California le pertenece.|Teotihuacan la construyeron los mayas.|No fueron los mayas ni los aztecas.
Estados Unidos|US|N|Alaska no toca el resto del país.|El Misisipi desemboca en el golfo.|El monte más alto está en Colorado.|Está en Alaska, el Denali.
Canadá|CA|N|Toronto está junto al lago Ontario.|Tiene dos océanos principales más el Ártico.|El castor no figura entre sus símbolos.|El castor es símbolo oficial.
Brasil|BR|S|São Paulo es su ciudad más poblada.|Manaos está en la Amazonia.|Su capital es Río de Janeiro.|Es Brasilia.
Argentina|AR|S|Mendoza es zona vinícola.|Las cataratas del Iguazú las comparte con Brasil.|Su moneda es el real.|Es el peso.
Perú|PE|S|Arequipa se construyó en buena parte con piedra volcánica.|Las alpacas son típicas de sus Andes.|Machu Picchu está en la costa.|Está en los Andes de Cuzco.
Chile|CL|S|El desierto de Atacama está en el norte.|Torres del Paine está en la Patagonia.|El Aconcagua está en su territorio.|Está en Argentina.
Colombia|CO|S|Medellín es su segunda ciudad.|El vallenato es un género musical propio.|El Amazonas no toca su territorio.|Sí tiene una salida al Amazonas en Leticia.
Australia|AU|O|Tasmania es una de sus islas y estados.|Sus habitantes usan el dólar australiano.|Los pingüinos no existen en sus costas.|Hay pingüinos en el sur.
Rusia|RU|E|San Petersburgo fue capital imperial.|El Transiberiano llega hasta Vladivostok.|Ucrania y Rusia no comparten frontera.|Sí la comparten.
España|ES|E|Canarias están frente a la costa africana.|El castellano convive con otras lenguas oficiales.|El Ebro desemboca en el Atlántico.|Desemboca en el Mediterráneo.
Países Bajos|NL|E|Los diques son clave contra el mar.|El queso Gouda lleva el nombre de una de sus ciudades.|Bruselas es una de sus ciudades.|Es belga.
Suiza|CH|E|El Cervino está en su frontera con Italia.|Zúrich es su ciudad más poblada.|Tiene costa mediterránea.|No tiene litoral.
Noruega|NO|E|El sol de medianoche se ve en su norte.|Exporta petróleo y gas.|Es miembro de la Unión Europea.|No lo es.
Suecia|SE|E|Gotemburgo es su segunda ciudad.|Abba nació en ese país.|Su capital es Malmö.|Es Estocolmo.
Austria|AT|E|Los Alpes cubren gran parte del país.|Innsbruck ha acogido Juegos de invierno.|Su idioma oficial es el austriaco, distinto del alemán.|El idioma oficial es el alemán.
Irlanda|IE|E|Usa el euro.|El trébol es un símbolo nacional.|Belfast es una de sus ciudades.|Belfast está en Irlanda del Norte.
Bélgica|BE|E|Brujas es famosa por sus canales.|Tiene monarquía.|Su capital es Amberes.|Es Bruselas.
`;
export const DOS11 = T.trim().split('\n').map(l => l.split('|'));
