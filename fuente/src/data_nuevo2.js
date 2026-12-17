// Lote de diciembre: ¿Dónde ocurre?, Dos verdades y Ojímetro. Escritos a mano.
const D = (n, cat, q, o, x) => ({ id: 'g2-q' + String(n).padStart(3, '0'), cat, difficulty: 'Alta', q, o, a: 0, x });
export const G2I = [
D(2,'Tradición','Cada diciembre se celebra la Noche de los Rábanos, con figuras talladas en rábanos gigantes.',[['México','MX'],['Guatemala','GT'],['Perú','PE'],['Colombia','CO']],'Se celebra el 23 de diciembre en Oaxaca.'),
D(3,'Suceso histórico','En 1989 una revolución derrocó al dictador, que fue juzgado y fusilado el día de Navidad.',[['Rumanía','RO'],['Bulgaria','BG'],['Hungría','HU'],['Polonia','PL']],'Fue Nicolae Ceaușescu.'),
D(4,'Suceso histórico','En 1986 explotó un reactor nuclear en una central cercana a Prípiat, hoy en este país.',[['Ucrania','UA'],['Rusia','RU'],['Bielorrusia','BY'],['Kazajistán','KZ']],'Fue el accidente de Chernóbil.'),
D(5,'Suceso histórico','En 1994 un genocidio causó cientos de miles de muertos en unos cien días.',[['Ruanda','RW'],['Burundi','BI'],['Uganda','UG'],['República Democrática del Congo','CD']],'Fue el genocidio contra los tutsis.'),
D(6,'Suceso histórico','En 1971 se declaró la independencia tras una guerra de nueve meses contra Pakistán.',[['Bangladés','BD'],['Sri Lanka','LK'],['Nepal','NP'],['Birmania','MM']],'Antes se llamaba Pakistán Oriental.'),
D(7,'Tradición','En Cuzco se celebra el Inti Raymi, una fiesta en honor al dios Sol.',[['Perú','PE'],['Bolivia','BO'],['Ecuador','EC'],['Colombia','CO']],'Se celebra cada 24 de junio, en el solsticio de invierno austral.'),
D(9,'Suceso histórico','En 1956 una revolución contra el régimen prosoviético fue aplastada por tanques soviéticos.',[['Hungría','HU'],['Chequia','CZ'],['Polonia','PL'],['Rumanía','RO']],'Los tanques entraron en noviembre de 1956.'),
D(11,'Suceso histórico','En 1969 estalló una guerra de cuatro días con El Salvador, tras unos partidos de fútbol.',[['Honduras','HN'],['Guatemala','GT'],['Nicaragua','NI'],['Costa Rica','CR']],'Se la conoce como la guerra del Fútbol.'),
D(12,'Suceso histórico','En 1973 un golpe de Estado puso fin al gobierno de Salvador Allende.',[['Chile','CL'],['Argentina','AR'],['Uruguay','UY'],['Bolivia','BO']],'Comenzó la dictadura de Pinochet.'),
D(14,'Suceso histórico','En 1975 terminó una larga guerra con la caída de Saigón.',[['Vietnam','VN'],['Camboya','KH'],['Laos','LA'],['Tailandia','TH']],'Saigón es hoy Ciudad Ho Chi Minh.'),
];
const G = (n, country, iso, continent, s, lie, x) => ({ id: 'g1-q' + String(n).padStart(3, '0'), country, iso, continent, difficulty: 'Alta', s, lie, x: 'La mentira: «' + s[lie].replace(/\.$/, '') + '.» ' + x });
export const G1I = [
G(1,'Suiza','CH','Europa',['Tiene cuatro lenguas oficiales.','Pertenece a la Unión Europea desde 1995.','Su bandera es cuadrada.'],1,'Suiza no es miembro de la UE; participa en el mercado único mediante acuerdos bilaterales.'),
G(2,'Turquía','TR','Asia',['Su capital es Ankara.','Estambul se extiende por dos continentes.','Es miembro fundador de la OTAN.'],2,'Ingresó en la OTAN en 1952; los miembros fundadores fueron doce países en 1949.'),
G(3,'Egipto','EG','África',['La mayor parte de su territorio es desierto.','El canal de Suez une el Mediterráneo con el mar Rojo.','Limita por tierra con Argelia.'],2,'Limita con Libia, Sudán e Israel, además de la franja de Gaza.'),
G(4,'Brasil','BR','América del Sur',['Limita con todos los países de Sudamérica salvo Chile y Ecuador.','Su capital, Brasilia, se inauguró en 1960.','Tiene costa en el océano Pacífico.'],2,'Solo tiene costa atlántica.'),
G(5,'Australia','AU','Oceanía',['Su capital es Canberra.','Su Gran Barrera de Coral es la mayor estructura viva del planeta.','Tiene frontera terrestre con Papúa Nueva Guinea.'],2,'Solo las separa el estrecho de Torres, así que la frontera es marítima.'),
G(6,'Noruega','NO','Europa',['Es miembro de la Unión Europea.','Su capital es Oslo.','Es uno de los mayores exportadores de petróleo de Europa.'],0,'Rechazó entrar en la UE en referéndum en 1972 y en 1994.'),
G(7,'Japón','JP','Asia',['Está formado por más de 6.800 islas.','Sus cuatro islas principales son Honshu, Hokkaido, Kyushu y Shikoku.','Comparte frontera terrestre con Corea del Sur.'],2,'Es un país insular: no tiene fronteras terrestres.'),
G(8,'Sudáfrica','ZA','África',['Tiene tres capitales: Pretoria, Ciudad del Cabo y Bloemfontein.','Lesoto es un enclave rodeado por su territorio.','Fue miembro fundador del grupo BRIC en 2006.'],2,'Se unió en 2010; el grupo original eran Brasil, Rusia, India y China.'),
G(9,'Canadá','CA','América del Norte',['Tiene la costa más larga del mundo.','Tiene más lagos que ningún otro país.','Su provincia más poblada es Columbia Británica.'],2,'La más poblada es Ontario.'),
G(10,'Indonesia','ID','Asia',['Es el país con más población musulmana del mundo.','Está formado por más de 17.000 islas.','Comparte la isla de Borneo con un único país.'],2,'La comparte con Malasia y Brunéi.'),
G(11,'Rusia','RU','Europa',['Tiene once husos horarios.','Limita por tierra con Noruega y Finlandia.','Limita por tierra con Suecia.'],2,'No tiene frontera terrestre con Suecia.'),
G(12,'Argentina','AR','América del Sur',['Comparte con Chile una de las fronteras terrestres más largas del mundo.','Su pico más alto es el Aconcagua.','Tiene costa en el océano Pacífico.'],2,'Solo tiene costa atlántica.'),
G(13,'Grecia','GR','Europa',['Tiene unas 6.000 islas e islotes.','Es miembro de la OTAN desde 1952.','Su moneda es el dracma.'],2,'Usa el euro desde 2002.'),
G(14,'Marruecos','MA','África',['Tiene costa en el Atlántico y en el Mediterráneo.','Su capital es Rabat.','Fue protectorado británico hasta 1956.'],2,'Fue protectorado francés y español.'),
G(15,'Perú','PE','América del Sur',['Comparte el lago Titicaca con Bolivia.','Un afluente que nace en su territorio se considera la fuente más lejana del Amazonas.','Limita por tierra con Venezuela.'],2,'Limita con Ecuador, Colombia, Brasil, Bolivia y Chile.'),
];
const O = (n, cat, q, u, a, x) => ({ id: 'g3-q' + String(n).padStart(3, '0'), cat, q, u, a, x });
export const G3I = [
O(3,'Espacio','¿Cuántos años tiene el sistema solar?','años',4600000000,'Unos 4.600 millones de años.'),
O(4,'Geografía','¿Cuántos kilómetros cuadrados tiene Francia metropolitana?','km²',551000,'Unos 551 000 km², sin contar los territorios de ultramar.'),
O(6,'Cuerpo humano','¿Cuántos dientes tiene un adulto con la dentición completa?','dientes',32,'Incluye las cuatro muelas del juicio.'),
O(7,'Geografía','¿Cuántos kilómetros mide la frontera entre España y Portugal?','km',1214,'Unos 1.214 km, una de las más antiguas de Europa.'),
O(9,'Construcciones','¿Cuántos kilómetros mide el canal de Panamá?','km',82,'Unos 82 km de océano a océano.'),
O(10,'Espacio','¿Cuántos segundos tarda la luz del Sol en llegar a la Tierra?','s',499,'Unos 8 minutos y 19 segundos.'),
O(12,'Geografía','¿Cuántos kilómetros cuadrados tiene Australia?','km²',7690000,'Unos 7,69 millones de km².'),
O(15,'Geografía','¿Cuántos kilómetros mide el diámetro de la Tierra en el ecuador?','km',12756,'Unos 12.756 km.'),
O(16,'Espacio','¿Cuántos kilómetros mide el diámetro del Sol?','km',1392700,'Unos 1,39 millones de km.'),
O(18,'Construcciones','¿Cuántos metros mide el Burj Khalifa?','m',828,'Es el edificio más alto del mundo.'),
O(19,'Geografía','¿Cuántos kilómetros cuadrados tiene Japón?','km²',378000,'Unos 378 000 km².'),
O(21,'Geografía','¿Cuántos kilómetros cuadrados tiene Groenlandia?','km²',2166000,'Unos 2,17 millones de km²: la mayor isla del mundo.'),
O(23,'Espacio','¿Cuántos kilómetros recorre la Tierra alrededor del Sol en un año?','km',940000000,'Unos 940 millones de km.'),
];
