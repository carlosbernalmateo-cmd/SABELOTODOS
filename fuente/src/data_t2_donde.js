// «¿Dónde ocurre?» con inventos, ciencia, arte y deporte (24-dic-2026). Tipo|enunciado|ISO correcto|3 distractores|nota. De memoria (pv).
export const DONDET2 = `
S|Un profesor de arquitectura ideó en 1974 un cubo de colores para explicar el movimiento en tres dimensiones.|HU|CZ|PL|AT|
S|Un ingeniero patentó en 1958 el ladrillo de plástico encajable con tubos interiores, en una fábrica de juguetes de madera.|DK|SE|DE|NL|
S|En 1891 un profesor de educación física colgó dos cestas de melocotones para inventar un deporte de invierno bajo techo.|US|CA|GB|SE|
S|Un militar retirado enseñó en el siglo XIX un juego de raqueta y volante que tomó el nombre de la finca de un duque.|GB|IN|FR|MY|
S|En 1969 nació un deporte de raqueta que se juega entre paredes, ideado por un empresario en su casa de Acapulco.|MX|AR|ES|US|
S|A finales del siglo XIX un maestro fundó el judo a partir de antiguas técnicas de combate.|JP|KR|CN|TH|
S|En 1895 un instructor de gimnasia de la YMCA creó el voleibol con el nombre de «mintonette».|US|CA|BR|JP|
S|En 1930 un profesor de una asociación cristiana de jóvenes inventó el fútbol sala para jugar en canchas de baloncesto.|UY|BR|AR|PY|
S|En 1800 un profesor de Pavía anunció un aparato que producía corriente continua apilando discos de metal.|IT|FR|GB|CH|
S|En 1898 un matrimonio de científicos anunció el hallazgo de dos nuevos elementos, uno bautizado por la patria de ella.|FR|PL|GB|DE|
S|Un monje de un monasterio de Brno cruzó guisantes durante años y formuló las leyes de la herencia.|CZ|AT|DE|HU|
S|En 1953 dos investigadores anunciaron en un pub de Cambridge que habían hallado el secreto de la vida.|GB|US|CH|FR|
S|En 1964 un físico teórico predijo desde Edimburgo una partícula que tardaría casi medio siglo en detectarse.|GB|CH|US|BE|
S|En un museo de su capital se exhibe la «Mona Lisa», robada en 1911 por un antiguo empleado.|FR|IT|GB|ES|
S|En 1893 un pintor creó «El grito» inspirado en un atardecer junto a un fiordo.|NO|SE|DK|NL|
S|En 1889 un pintor ingresado en un sanatorio de Saint-Rémy pintó un cielo nocturno en remolinos.|FR|NL|BE|IT|
S|Un arquitecto comenzó en 1883 a dirigir una basílica que seguía en obras más de un siglo después.|ES|IT|FR|PT|
S|En 1913 se estrenó un ballet que provocó un escándalo entre el público de un teatro de los Campos Elíseos.|FR|RU|AT|GB|
S|En 1824 un compositor sordo estrenó su última sinfonía.|AT|DE|CZ|CH|
S|En 1742 se estrenó el oratorio «El Mesías» de Händel.|IE|GB|DE|IT|
S|En 1871 se estrenó la ópera «Aida», encargada para un teatro nuevo.|EG|IT|TR|GR|
S|En 1936 Jesse Owens ganó cuatro medallas de oro ante el régimen que predicaba la superioridad racial.|DE|IT|US|FI|
S|En 1960 un corredor descalzo ganó el maratón olímpico.|IT|ET|JP|AU|
S|En 1968 un saltador de altura sorprendió pasando el listón de espaldas en unos Juegos.|MX|DE|JP|CA|
S|En 1954 un atleta bajó por primera vez de cuatro minutos en la milla.|GB|AU|NZ|US|
S|En 1903 salió el primer Tour ciclista, organizado por un periódico deportivo.|FR|BE|IT|CH|
S|En 1877 se disputó el primer torneo de Wimbledon.|GB|FR|US|AU|

`.trim().split('\n').map(l => l.split('|'));
