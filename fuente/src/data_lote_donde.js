// ¿Dónde ocurre?, lotes del 23-dic-2026. Escritas de memoria, sin contrastar con fuentes (pv:true).
// Una por línea: categoría(L ley, S suceso, T tradición)|enunciado|correcto ISO|otro ISO|otro ISO|otro ISO|explicación
const T = `
T|En año nuevo se comen doce uvas al ritmo de las campanadas de un famoso reloj de una plaza.|ES|PT|IT|MX|
T|Cada julio corren delante de los toros por las calles en las fiestas de un santo.|ES|FR|PT|MX|
T|En una fiesta de finales de agosto miles de personas se lanzan tomates.|ES|IT|CO|FR|
T|En febrero se libra una batalla de naranjas entre carrozas y bandos a pie en Ivrea.|IT|ES|FR|GR|
T|Cada verano dos veces al año los barrios compiten a caballo sin silla en la plaza de Siena.|IT|ES|PT|FR|
T|En su carnaval más famoso desfilan las escuelas de samba en un sambódromo.|BR|AR|CO|CU|
T|El primer día de noviembre y el siguiente se montan altares con flores de cempasúchil.|MX|GT|PE|CO|
T|En primavera la gente se lanza polvos de colores para celebrar Holi.|IN|TH|ID|MY|
T|En primavera es costumbre merendar bajo los cerezos en flor, práctica llamada hanami.|JP|CN|VN|TW|
T|En verano una fiesta de linternas flotantes despide a los antepasados durante el Obon.|JP|KH|LA|NP|
T|En Chuseok las familias preparan pasteles de arroz en forma de media luna.|KR|CN|VN|MN|
T|El Nouruz, año nuevo de primavera, se recibe con una mesa de siete objetos que empiezan por S.|IR|IL|EG|GR|
T|La fiesta de Timkat recuerda el bautismo de Jesús llevando réplicas del Arca en procesión.|ET|EG|AM|GE|
T|En una fiesta de octubre las carpas cerveceras reúnen a millones en una pradera bávara.|DE|AT|CZ|BE|
T|El 5 de noviembre se encienden hogueras para recordar una conspiración contra el Parlamento.|GB|IE|NL|AU|
T|En junio se celebra el solsticio bailando alrededor de un poste adornado con ramas.|SE|DK|PL|AT|
T|En Pascua los niños se disfrazan de brujas y van por las casas pidiendo golosinas.|SE|IS|LT|HU|
T|El 6 de diciembre miles de velas en las ventanas celebran su independencia.|FI|EE|LV|NO|
T|El 17 de mayo desfilan niños con trajes regionales llamados bunad.|NO|IS|SE|DK|
T|El 5 de diciembre los niños reciben regalos de Sinterklaas, que llega en barco desde España.|NL|LU|DE|GB|
T|El 2 de febrero una marmota pronostica cuánto durará el invierno en un pueblo de Pensilvania.|US|CA|DE|IE|
T|En julio un rodeo gigante llamado Stampede transforma la ciudad de Calgary.|CA|US|AU|MX|
T|El Inti Raymi recrea en junio la fiesta del Sol en una antigua capital imperial andina.|PE|BO|EC|CL|
T|El carnaval de Oruro, con su danza de la diablada, es patrimonio de la humanidad.|BO|PE|EC|PY|
T|La Feria de las Flores de Medellín incluye un desfile de silleteros.|CO|EC|VE|GT|
T|En Semana Santa se hacen alfombras de serrín teñido en las calles de Antigua.|GT|HN|SV|NI|
T|El 25 de abril se recuerda con claveles el fin de una dictadura.|PT|ES|GR|IT|
T|En verano se celebra el festival Fringe y un desfile militar de gaitas en un castillo.|GB|IE|FR|CA|
T|El 17 de marzo la fiesta del santo patrón tiñe de verde las calles y hasta ríos.|IE|GB|NZ|AR|
T|La noche del 31 de octubre hunde sus raíces en la fiesta celta de Samhain, muy arraigada en esta isla.|IE|FR|NO|ES|
S|En 1991 los restos de un hombre de hace unos cinco mil años aparecieron en los Alpes, cerca de la frontera con Austria.|IT|CH|SI|FR|Es Ötzi.
S|En 1940 unos jóvenes descubrieron las pinturas rupestres de Lascaux.|FR|ES|IT|BE|
S|En 1879 se dio a conocer el techo de bisontes de la cueva de Altamira.|ES|FR|PT|IT|
S|En 1922 Howard Carter halló la tumba de Tutankamón.|EG|SD|IQ|SY|
S|En 1974 unos campesinos hallaron un ejército de soldados de terracota.|CN|MN|JP|KR|
S|En 1799 soldados de Napoleón encontraron la piedra de Rosetta.|EG|JO|LB|TN|
S|En 1947 un pastor halló manuscritos antiguos en cuevas junto al mar Muerto, en la actual Cisjordania y alrededores.|PS|TR|EG|SY|Los rollos de Qumrán.
S|En 1876 Heinrich Schliemann excavaba las tumbas reales de Micenas.|GR|TR|CY|IT|
S|En 1974 se halló el esqueleto de la australopiteca Lucy.|ET|KE|TZ|ZA|
S|En 1815 la erupción del volcán Tambora alteró el clima de medio mundo.|ID|PH|PG|JP|
S|En 1902 el monte Pelée arrasó la ciudad de Saint-Pierre, en una isla del Caribe.|MQ|CU|JM|HT|
S|En 1985 la erupción del Nevado del Ruiz sepultó la localidad de Armero.|CO|EC|PE|CL|
S|En 1755 un terremoto seguido de maremoto destruyó su capital.|PT|ES|IT|MA|
S|En 2010 un terremoto devastó su capital y dejó cientos de miles de víctimas en esta nación caribeña.|HT|DO|CU|JM|
S|En 1923 el gran terremoto de Kanto arrasó buena parte de su capital.|JP|CN|TW|PH|
S|En 1986 una nube de gas del lago Nyos mató a más de mil personas.|CM|CD|RW|NG|
S|En 1984 un escape de gas en la ciudad de Bhopal causó miles de muertos.|IN|PK|BD|ID|
S|En 1958 el submarino nuclear Nautilus cruzó bajo el hielo del Polo Norte bajo esta bandera.|US|RU|GB|FR|
S|En 1903 dos hermanos volaron un avión a motor en las dunas de Kitty Hawk.|US|GB|FR|BR|
S|En 1978 nació la primera «niña probeta», Louise Brown.|GB|US|SE|AU|
S|En 1996 nació la oveja Dolly en un instituto de investigación.|GB|US|NZ|DE|
S|En 1954 se conectó a la red la primera central nuclear civil, en Óbninsk.|RU|US|FR|GB|
S|En 1825 se inauguró el primer ferrocarril público de vapor, de Stockton a Darlington.|GB|US|BE|DE|
S|En 1885 Karl Benz probó su automóvil de tres ruedas.|DE|FR|AT|IT|
S|En 1895 los hermanos Lumière ofrecieron su primera proyección de pago.|FR|US|GB|DE|
S|En 1928 Alexander Fleming observó el efecto de un moho sobre las bacterias.|GB|US|FR|DK|
S|En 1854 un médico frenó un brote de cólera quitando la palanca de una bomba de agua.|GB|FR|NL|US|
S|En 1215 un rey aceptó la Carta Magna en una pradera junto al Támesis.|GB|FR|IE|NL|
S|En 1517 un monje difundió 95 tesis contra la venta de indulgencias en Wittenberg.|DE|CH|CZ|AT|
S|En 1415 el reformador Jan Hus fue quemado durante el concilio de Constanza.|DE|CZ|IT|AT|Constanza está en la actual Alemania.
S|En 1618 varios funcionarios fueron arrojados por una ventana del castillo de su capital.|CZ|AT|PL|HU|La defenestración de Praga.
S|En 1683 un gran ejército que asediaba su capital imperial fue derrotado.|AT|HU|PL|RS|
S|En 1389 se libró la batalla del campo de los Mirlos.|XK|RS|BG|MK|
S|En 1410 una alianza de dos reinos eslavo y báltico venció a la Orden Teutónica en Grunwald.|PL|LT|LV|DE|
S|En 1314 Robert Bruce venció en Bannockburn.|GB|IE|FR|NO|
S|En 1709 Pedro el Grande venció a Suecia en Poltava.|UA|RU|PL|EE|
S|En 1863 se libró la batalla de Gettysburg.|US|CA|MX|GB|
S|En 1879 guerreros zulúes derrotaron a los británicos en Isandlwana.|ZA|ZW|BW|KE|
S|En 1896 el ejército de Menelik II venció a los italianos en Adua.|ET|ER|SO|SD|
S|En 1876 Sitting Bull y sus aliados vencieron al Séptimo de Caballería en Little Bighorn.|US|CA|MX|AR|
S|En 1954 la derrota francesa en Dien Bien Phu puso fin a una guerra colonial.|VN|LA|KH|DZ|
S|En 1942 los aliados frenaron al Eje en El Alamein.|EG|LY|TN|DZ|
S|En 1943 se rindió el 6.º Ejército alemán en Stalingrado.|RU|UA|BY|PL|
S|En 1955 se firmó el tratado que devolvió la independencia a su república tras la ocupación aliada.|AT|DE|FI|CZ|
S|En 1975 treinta y cinco países firmaron un acta final de seguridad y cooperación en su capital nórdica.|FI|SE|NO|DK|
S|En 1986 el primer ministro Olof Palme fue asesinado al salir del cine.|SE|NO|DK|FI|
S|En 1948 Mahatma Gandhi fue asesinado.|IN|PK|BD|LK|
S|En 1914 el asesinato del archiduque Francisco Fernando desencadenó una guerra.|BA|RS|AT|HR|
S|En 1963 un atentado en Dallas acabó con la vida de un presidente.|US|MX|CU|CA|
S|En 1978 las Madres ya marchaban cada jueves en la Plaza de Mayo.|AR|CL|UY|PY|
S|En el año 2000 estalló en Cochabamba la llamada «guerra del agua».|BO|PE|EC|PY|
S|En 2010 treinta y tres mineros fueron rescatados tras 69 días bajo tierra.|CL|PE|BO|MX|
S|En 2018 doce niños futbolistas y su entrenador fueron rescatados de una cueva inundada.|TH|LA|MY|VN|
S|En 1972 los supervivientes de un avión uruguayo resistieron 72 días en los Andes, en territorio de este país.|AR|CL|PE|BO|El avión cayó en Mendoza.
S|En 1912 un barco de la White Star zarpó de Southampton en su viaje inaugural.|GB|US|IE|FR|
S|En 1937 el dirigible Hindenburg ardió al aterrizar en Lakehurst.|US|DE|BR|GB|
S|En 1961 comenzó a levantarse de noche un muro que dividió su capital durante 28 años.|DE|AT|CZ|HU|
S|En 1989 una cadena humana de cientos de kilómetros unió Tallin, Riga y esta otra capital báltica; el país es:|LT|PL|BY|FI|
S|En 1974 Ali y Foreman disputaron el combate conocido como «Rumble in the Jungle».|CD|NG|GH|KE|Entonces Zaire.
S|En 1975 Ali y Frazier disputaron el «Thrilla» en su capital.|PH|MY|TH|ID|
S|En 1950 el «Maracanazo» dio el Mundial a Uruguay; se jugó en este país.|BR|UY|AR|CL|
S|En 1972 Fischer y Spasski disputaron el «match del siglo» de ajedrez en su capital, en pleno Atlántico norte.|IS|US|RU|DK|
L|Es uno de los pocos países donde el voto es obligatorio y se multa al que no acude; vota en sábado.|AU|CA|NZ|US|
L|En 1893 fue el primer país autogobernado en reconocer el voto femenino.|NZ|AU|FI|NO|
L|En 2001 despenalizó la posesión para consumo propio de todas las drogas.|PT|NL|CH|CZ|
L|En 1766 aprobó una ley de libertad de prensa considerada la primera del mundo.|SE|GB|US|FR|
L|La mayoría de las tiendas cierra los domingos por mandato legal, con excepciones como las estaciones de tren.|DE|ES|IT|US|
L|El referéndum es tan habitual que sus ciudadanos votan varias veces al año sobre leyes concretas.|CH|AT|LI|SM|
L|La pena de muerte se abolió en 1981 bajo un presidente socialista.|FR|ES|IT|BE|
L|Desde 2004 fue el primer país en prohibir fumar en todos los lugares de trabajo, incluidos los pubs.|IE|GB|NO|IT|
L|Su Constitución de 1947 renuncia a la guerra en el artículo 9.|JP|DE|IT|KR|
L|En 2021 adoptó el bitcoin como moneda de curso legal.|SV|PA|HN|AR|
`;
export const DONDE2 = T.trim().split('\n').map(l => l.split('|'));
