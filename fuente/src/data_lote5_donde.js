// ¿Dónde ocurre?, tanda 5 (23-dic-2026). De memoria, sin contrastar con fuentes (pv:true).
// categoría(L S T)|enunciado|correcto ISO|otro|otro|otro|explicación
const T = `
T|En septiembre hay torres humanas de varios pisos como tradición centenaria.|ES|AD|IT|PT|
T|En noviembre se sueltan miles de farolillos flotantes en la fiesta de Loy Krathong.|TH|LA|VN|KH|
T|En febrero se celebra el Festival de la Nieve con enormes esculturas en Sapporo.|JP|KR|CN|RU|
T|Cada invierno se levantan palacios de hielo iluminados en la ciudad de Harbin.|CN|MN|KZ|RU|
T|El festival de Diwali llena las casas de lamparillas.|IN|LK|MM|MY|
T|En la luna llena de mayo se iluminan las calles con linternas por Vesak en esta isla.|LK|JP|PH|ID|
T|El Carnaval de Venecia se distingue por sus máscaras.|IT|FR|AT|HR|
T|En invierno figuras cubiertas de pieles, los kukeri, ahuyentan los malos espíritus con cencerros.|BG|RO|GR|RS|
T|El 6 de enero un nadador rescata una cruz lanzada al agua en muchos puertos.|GR|BG|CY|HR|
T|En la noche de Walpurgis se encienden hogueras y canta la primavera en plazas universitarias.|SE|FI|EE|CZ|
T|El Festival de Gerewol reúne a jóvenes wodaabe maquillados para un concurso de belleza masculina.|NE|TD|ML|SD|
T|En el umhlanga o danza de los juncos miles de jóvenes llevan cañas a la reina madre.|SZ|LS|ZA|BW|
T|El Festival de Gnawa reúne música ritual en Esauira.|MA|DZ|TN|MR|
T|En la Guelaguetza de julio los pueblos de Oaxaca comparten danzas y productos.|MX|GT|PE|BO|
T|La fiesta de la Vendimia llena Mendoza de carros alegóricos.|AR|CL|UY|ES|
T|El Mardi Gras de Nueva Orleans desfila lanzando collares de colores.|US|FR|CA|BR|
T|En el Holmenkollen se vive cada año una fiesta del salto de esquí.|NO|SE|AT|FI|
S|En 1469 se casaron en Valladolid Isabel y Fernando.|ES|PT|IT|FR|
S|En 1307 el rey Felipe el Hermoso mandó detener a los templarios.|FR|GB|IT|DE|
S|En 1453 terminó la guerra de los Cien Años con la batalla de Castillon.|FR|GB|BE|NL|
S|En 1527 las tropas imperiales saquearon la ciudad eterna.|IT|AT|DE|ES|
S|En 1631 la erupción del Vesubio causó miles de muertes.|IT|GR|ES|PT|
S|En 1666 un gran incendio arrasó la City.|GB|NL|FR|DE|
S|En 1773 colonos arrojaron té al agua del puerto.|US|CA|GB|JM|
S|En 1791 los esclavizados se alzaron en la colonia de Saint-Domingue.|HT|CU|JM|DO|
S|En 1867 el emperador Maximiliano fue fusilado en Querétaro.|MX|AT|FR|GT|
S|En 1889 se proclamó la república y el emperador Pedro II partió al exilio.|BR|PT|AR|UY|
S|En 1903 una sublevación llevó a la separación del istmo.|PA|CO|CR|NI|
S|En 1905 el acorazado Potemkin se amotinó frente a Odesa, hoy en este país.|UA|RU|RO|GE|
S|En 1910 cayó la monarquía de Manuel II.|PT|ES|IT|BR|
S|En 1916 un levantamiento en Semana Santa tomó el edificio de Correos.|IE|GB|MT|FI|
S|En 1919 tropas británicas masacraron a una multitud en Amritsar.|IN|PK|BD|LK|
S|En 1930 Gandhi encabezó la marcha de la sal.|IN|PK|NP|ZA|
S|En 1934 comenzó la Larga Marcha.|CN|VN|MN|KP|
S|En 1937 la aviación alemana e italiana bombardeó Guernica.|ES|FR|IT|DE|
S|En 1968 tuvo lugar la matanza de Tlatelolco.|MX|AR|CL|BR|
S|En 1976 los escolares de Soweto se rebelaron contra una lengua impuesta.|ZA|ZW|NA|KE|
S|En 1979 cayó la dictadura de los Somoza.|NI|SV|GT|HN|
S|En 1989 los tanques desalojaron la plaza de Tiananmén.|CN|KP|VN|MM|
S|En 1994 un genocidio acabó con cientos de miles de tutsis.|RW|BI|UG|CD|
S|En 1995 la secta Aum atacó el metro con gas sarín.|JP|KR|CN|TW|
S|En 2004 la Revolución Naranja llenó la plaza de la Independencia.|UA|GE|BY|MD|
S|En 2003 la Revolución de las Rosas forzó la dimisión de Shevardnadze.|GE|AM|UA|AZ|
L|Fue el primer país en legalizar la eutanasia a escala nacional, con una ley en vigor desde 2002.|NL|CH|SE|CA|
L|Su Constitución todavía prefiere al varón sobre la mujer en la sucesión a la Corona.|ES|SE|NL|NO|
L|En 1980 cambió su ley de sucesión para que herede el primogénito sea hombre o mujer.|SE|DK|GB|ES|
L|La mayoría de edad para votar en elecciones generales es de 16 años desde 2007.|AT|DE|FR|IT|
`;
export const DONDE5 = T.trim().split('\n').map(l => l.split('|'));
