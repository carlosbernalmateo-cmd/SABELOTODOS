// Fútbol, lotes del 23-dic-2026. Escritas de memoria, sin contrastar con fuentes (pv:true).
// Una por línea: tipo|pregunta|correcta|mala|mala|mala|explicación  (tipos como en data_futbol.js)
const T = `
A|¿Qué equipo goleó 4-0 al Barcelona de Cruyff en la final de la Champions de 1994?|Milan|Juventus|Ajax|Manchester United|Se jugó en Atenas.
A|¿Quién marcó con una vaselina lejana el 3-0 del Milan al Barcelona en la final de 1994?|Dejan Savićević|Daniele Massaro|Marcel Desailly|Roberto Donadoni|Massaro marcó los dos primeros.
A|¿Qué club rumano ganó la Copa de Europa de 1986 al Barcelona en Sevilla?|Steaua de Bucarest|Dinamo de Bucarest|Universitatea Craiova|Rapid de Bucarest|El portero Duckadam paró cuatro penaltis.
A|¿Qué delantero marcó dos goles para el Dortmund en la final de la Champions 1997?|Karl-Heinz Riedle|Stéphane Chapuisat|Heiko Herrlich|Paulo Sousa|Ambos en la primera parte.
A|¿Quién marcó el 2-0 del Milan en la final de Atenas 2007 ante el Liverpool?|Filippo Inzaghi|Kaká|Clarence Seedorf|Alberto Gilardino|Inzaghi hizo los dos goles; recortó Kuyt.
A|¿Qué jugador marcó de penalti el empate del Dortmund en la final de Wembley 2013?|İlkay Gündoğan|Robert Lewandowski|Marco Reus|Mario Götze|Antes había marcado Mandžukić.
A|¿Quién empató para el Atlético en la final de la Champions de Milán 2016?|Yannick Carrasco|Antoine Griezmann|Fernando Torres|Saúl Ñíguez|Griezmann había fallado un penalti.
A|¿Qué jugador del Atlético estrelló su penalti en el poste en la tanda de la final de 2016?|Juanfran|Gabi|Koke|Filipe Luís|Cristiano marcó el definitivo.
A|¿Quién marcó de chilena-volea acrobática para la Juventus en la final de Cardiff 2017?|Mario Mandžukić|Paulo Dybala|Gonzalo Higuaín|Sami Khedira|Fue el 1-1; el Madrid ganó 4-1.
A|¿Quién marcó el gol del Real Madrid en la final de París 2022 contra el Liverpool?|Vinícius Júnior|Karim Benzema|Federico Valverde|Rodrygo|Courtois hizo una gran actuación.
A|¿Quién marcó el gol del Manchester City en la final de Estambul 2023?|Rodri Hernández|Erling Haaland|İlkay Gündoğan|Kevin De Bruyne|Ganó 1-0 al Inter.
A|¿Qué jugador marcó dos goles para el PSG en el 5-0 al Inter de la final de 2025?|Désiré Doué|Ousmane Dembélé|Bradley Barcola|Khvicha Kvaratskhelia|La final fue en Múnich.
A|¿En qué estadio se jugó la final de la Champions 2025?|Allianz Arena|Wembley|Puskás Aréna|Estadio Olímpico de Berlín|
A|¿Qué marcador tuvo la final del Mundial 2006 antes de los penaltis?|1-1|0-0|2-2|2-1|Marcaron Zidane y Materazzi.
A|¿Qué selección eliminó a España en octavos del Mundial 2018 en los penaltis?|Rusia|Croacia|Portugal|Marruecos|
A|¿Qué selección eliminó a España en octavos del Mundial 2006?|Francia|Alemania|Italia|Brasil|Francia ganó 3-1.
A|¿Contra qué selección perdió España 0-2 en 2014 y quedó eliminada en la fase de grupos?|Chile|Australia|Países Bajos|México|Antes había caído 1-5 con Países Bajos.
A|¿Qué selección eliminó a España en octavos de la Eurocopa 2016?|Italia|Alemania|Portugal|Croacia|Italia ganó 2-0.
A|¿Quién marcó el penalti decisivo de España contra Italia en la Eurocopa 2008?|Cesc Fàbregas|David Villa|Santi Cazorla|Xavi Hernández|
A|¿Quién marcó de penalti a lo Panenka en las semifinales de la Euro 2012 contra Portugal?|Sergio Ramos|Xabi Alonso|Andrés Iniesta|Cesc Fàbregas|
A|¿Qué selección ganó la Eurocopa 2004 venciendo en la final a la anfitriona, Portugal?|Grecia|República Checa|Países Bajos|Rusia|Ganó 1-0.
A|¿Quién dio el gol de oro a Francia en la final de la Eurocopa 2000?|David Trezeguet|Sylvain Wiltord|Zinedine Zidane|Thierry Henry|Wiltord había empatado en el descuento.
A|¿Quién marcó los dos goles de Brasil en la final del Mundial 2002?|Ronaldo Nazário|Rivaldo|Ronaldinho|Cafú|Ante Alemania, en Yokohama.
B|¿Quién falló el último penalti de Italia en la final del Mundial 1994?|Roberto Baggio|Franco Baresi|Daniele Massaro|Demetrio Albertini|
B|¿Qué defensa colombiano marcó en propia puerta ante Estados Unidos en el Mundial 1994?|Andrés Escobar|Luis Fernando Herrera|Wilson Pérez|Alexis Mendoza|
B|¿Qué portero inglés salió adelantado en el gol lejano de Ronaldinho en 2002?|David Seaman|Nigel Martyn|David James|Paul Robinson|Fue de falta, en cuartos.
B|¿Qué jugador holandés marcó en el último minuto a Argentina en cuartos de Francia 1998 tras un control en largo?|Dennis Bergkamp|Patrick Kluivert|Marc Overmars|Ronald de Boer|El pase fue de Frank de Boer.
B|¿Qué portero español se tragó el balón ante Nigeria en el Mundial de 1998?|Andoni Zubizarreta|Santiago Cañizares|José Molina|Toni Jiménez|España perdió 3-2.
B|¿Quién marcó el gol de España a Paraguay en cuartos del Mundial 2010?|David Villa|Fernando Torres|Pedro Rodríguez|Andrés Iniesta|Casillas había parado un penalti.
B|¿A qué paraguayo le paró Casillas un penalti en cuartos del Mundial 2010?|Óscar Cardozo|Nelson Valdez|Lucas Barrios|Roque Santa Cruz|
B|¿Quién sirvió el córner del gol de Sergio Ramos en Lisboa 2014?|Luka Modrić|Toni Kroos|Ángel Di María|Marcelo|
B|¿Qué portero del Liverpool cometió dos errores graves en la final de 2018?|Loris Karius|Simon Mignolet|Alisson Becker|Danny Ward|
B|¿Quién marcó el gol del Barcelona en Stamford Bridge en el descuento de la semifinal de 2009?|Andrés Iniesta|Samuel Eto'o|Lionel Messi|Bojan Krkić|
B|¿Qué jugador del Chelsea había marcado de volea en aquella semifinal de 2009 contra el Barça?|Michael Essien|Frank Lampard|Didier Drogba|Florent Malouda|
B|¿Qué delantero marcó de vaselina en el Camp Nou en 2012 para el Chelsea antes del descanso?|Ramires|Fernando Torres|Didier Drogba|Juan Mata|Torres marcó el 2-2 al final.
B|¿Quién marcó tres goles para el Real Madrid al PSG en 17 minutos en 2022?|Karim Benzema|Vinícius Júnior|Rodrygo|Luka Modrić|Octavos de la Champions 2021-22.
B|¿Quién marcó dos goles en el descuento al City en la semifinal de 2022?|Rodrygo|Marco Asensio|Eduardo Camavinga|Vinícius Júnior|Benzema cerró de penalti en la prórroga.
B|¿Quién marcó dos goles tarde al Bayern en la semifinal de 2024 en el Bernabéu?|Joselu|Rodrygo|Brahim Díaz|Lucas Vázquez|
B|¿Quién marcó el gol de la Roma que eliminó al Barcelona en 2018 con el 3-0?|Kostas Manolas|Edin Džeko|Daniele De Rossi|Stephan El Shaarawy|De cabeza.
B|¿Qué jugador del United marcó de penalti en París en 2019 para remontar al PSG?|Marcus Rashford|Romelu Lukaku|Paul Pogba|Anthony Martial|
B|¿Quién marcó de falta casi desde el centro del campo el último minuto de la Recopa 1995, para el Zaragoza?|Nayim|Gustavo Poyet|Juan Esnáider|Miguel Pardeza|Ante el Arsenal en París.
B|¿Qué portero del Sevilla marcó de cabeza en la UEFA 2007 ante el Shakhtar?|Andrés Palop|Morgan De Sanctis|David Cobeño|Javi Varas|
B|¿Quién marcó el gol del Atlético en la prórroga de la Europa League 2010 ante el Fulham?|Diego Forlán|Sergio Agüero|Simão Sabrosa|José Antonio Reyes|Forlán hizo los dos.
C|¿Quién soy? Alemán; Borussia Mönchengladbach, Bayern, Inter y MetroStars, Balón de Oro 1990.|Lothar Matthäus|Jürgen Klinsmann|Andreas Brehme|Rudi Völler|
C|¿Quién soy? Brasileño; Grêmio, PSG, Barcelona, Milan, Flamengo y Atlético Mineiro.|Ronaldinho|Rivaldo|Deco|Giovanni|
C|¿Quién soy? Uruguayo; Nacional, Groningen, Ajax, Liverpool, Barcelona y Atlético.|Luis Suárez|Edinson Cavani|Diego Forlán|Cristian Stuani|
C|¿Quién soy? Colombiano; River, Porto, Atlético, Mónaco, United y Chelsea.|Radamel Falcao|Jackson Martínez|Carlos Bacca|Adrián Ramos|
C|¿Quién soy? Marfileño; Le Mans, Guingamp, Marsella, Chelsea, Shanghái y Galatasaray.|Didier Drogba|Salomon Kalou|Aruna Dindane|Gervinho|
C|¿Quién soy? Francés; PSG, Arsenal, Real Madrid, Liverpool, City, Fenerbahçe, Bolton, Chelsea y Juventus.|Nicolas Anelka|Djibril Cissé|Louis Saha|Sylvain Wiltord|
C|¿Quién soy? Rumano; Steaua, Real Madrid, Brescia, Barcelona y Galatasaray.|Gheorghe Hagi|Gheorghe Popescu|Florin Răducioiu|Dan Petrescu|
C|¿Quién soy? Chileno; Cobreloa, Colo-Colo, River, Udinese, Barcelona, Arsenal y United.|Alexis Sánchez|Arturo Vidal|Eduardo Vargas|Jorge Valdivia|
C|¿Quién soy? Galés; United, y nunca salí de él como profesional: 963 partidos oficiales.|Ryan Giggs|Gary Speed|Craig Bellamy|Mark Hughes|
C|¿Quién soy? Polaco; Lech Poznań, Dortmund, Bayern y Barcelona.|Robert Lewandowski|Jakub Błaszczykowski|Arkadiusz Milik|Łukasz Piszczek|
C|¿Quién soy? Belga; Genk, Chelsea, Werder Bremen, Wolfsburgo y diez años en el City.|Kevin De Bruyne|Eden Hazard|Romelu Lukaku|Dries Mertens|
C|¿Quién soy? Egipcio; Al Mokawloon, Basilea, Chelsea, Fiorentina, Roma y Liverpool.|Mohamed Salah|Mohamed Elneny|Ahmed Hegazi|Mido|
D|¿Cuál de estos era el delantero centro titular de España en la final de la Eurocopa 2008?|Fernando Torres|David Villa|Dani Güiza|Álvaro Negredo|Villa estaba lesionado.
D|¿Qué pareja de centrales jugó la final del Mundial 2010 con España?|Piqué y Puyol|Ramos y Puyol|Piqué y Marchena|Ramos y Albiol|Ramos jugó de lateral derecho.
D|¿Quién marcó los dos goles de España en la final de la Euro 2024?|Nico Williams y Oyarzabal|Lamine Yamal y Olmo|Morata y Nico Williams|Fabián y Oyarzabal|España 2, Inglaterra 1.
D|¿Cuál de estos formó el centro del campo del Barça en la final de Roma 2009 junto a Xavi e Iniesta?|Sergio Busquets|Seydou Keita|Yaya Touré|Rafael Márquez|Touré jugó de central.
D|¿Quién era el portero del Arsenal de los «Invencibles» de 2003-04?|Jens Lehmann|David Seaman|Manuel Almunia|Łukasz Fabiański|
D|¿Cuál de estos era central titular del Arsenal invencible junto a Sol Campbell?|Kolo Touré|Martin Keown|Philippe Senderos|William Gallas|
D|¿Qué tres delanteros formaban el tridente «MSN» del Barcelona?|Messi, Suárez y Neymar|Messi, Sánchez y Villa|Messi, Sandro y Neymar|Mbappé, Salah y Neymar|
D|¿Qué tres neerlandeses marcaron la época del Milan de Sacchi?|Gullit, Van Basten y Rijkaard|Gullit, Bergkamp y Kluivert|Davids, Seedorf y Rijkaard|Van Basten, Koeman y Gullit|
D|¿Qué portero fue titular con Francia en la final del Mundial 1998?|Fabien Barthez|Bernard Lama|Grégory Coupet|Lionel Charbonnier|
E|¿Qué entrenador dirigió a España en el Mundial 2010?|Vicente del Bosque|Luis Aragonés|Julen Lopetegui|José Antonio Camacho|
E|¿Quién entrenaba a España en el Mundial de 2002?|José Antonio Camacho|Javier Clemente|Iñaki Sáez|Luis Aragonés|
E|¿Quién entrenaba a España en la Eurocopa 2004?|Iñaki Sáez|José Antonio Camacho|Luis Aragonés|Javier Clemente|
E|¿Qué técnico ganó la Champions de 2012 con el Chelsea como interino?|Roberto Di Matteo|Guus Hiddink|André Villas-Boas|Rafael Benítez|
E|¿Quién entrenaba al Valencia campeón de la Liga 2001-02 y 2003-04?|Rafael Benítez|Héctor Cúper|Claudio Ranieri|Quique Sánchez Flores|
E|¿Quién era el seleccionador de Portugal campeón de la Eurocopa 2016?|Fernando Santos|Paulo Bento|Carlos Queiroz|Roberto Martínez|
E|¿Qué entrenador ganó el Mundial 2002 con Brasil?|Luiz Felipe Scolari|Carlos Alberto Parreira|Mário Zagallo|Vanderlei Luxemburgo|
E|¿Qué seleccionador ganó el Mundial 1986 con Argentina?|Carlos Bilardo|César Luis Menotti|Alfio Basile|Daniel Passarella|
E|¿Qué entrenador guio a Marruecos a semifinales del Mundial 2022?|Walid Regragui|Vahid Halilhodžić|Hervé Renard|Badou Zaki|
E|¿Quién ganó la Champions de 2005 como entrenador del Liverpool?|Rafael Benítez|Gérard Houllier|Roy Evans|Kenny Dalglish|
F|¿Con qué dorsal jugaba Xavi en el Barcelona en sus años de capitán?|6|8|4|10|
F|¿Qué dorsal llevaba Sergio Ramos casi toda su etapa en el Real Madrid?|4|15|2|3|
F|¿Qué número usaba Iván Zamorano en el Inter, con un signo «+» en medio para sumar 9?|18|36|27|45|Era 1+8.
F|¿Qué dorsal llevaba Fernando Torres en el Liverpool?|9|19|14|11|
L|¿Qué equipo ganó la Premier 2015-16 partiendo como gran sorpresa?|Leicester City|Tottenham|Southampton|West Ham|
L|¿Quién marcó en el minuto 94 el gol que dio al City la Premier 2011-12?|Sergio Agüero|Edin Džeko|Mario Balotelli|David Silva|Ante el QPR.
L|¿Qué equipo terminó la Premier 2003-04 sin perder ningún partido?|Arsenal|Chelsea|Manchester United|Liverpool|
L|¿Qué equipo ganó la Liga española en 1999-2000 por primera vez en su historia?|Deportivo|Celta|Mallorca|Real Sociedad|
L|¿Qué futbolista del Deportivo falló el penalti que costó la Liga en 1994?|Miroslav Đukić|Bebeto|Donato|Fran|En la última jornada ante el Valencia.
L|¿Qué portero del Valencia paró aquel penalti de Đukić?|José Luis González|Andoni Zubizarreta|Santiago Cañizares|José Manuel Sempere|
L|¿En qué estadio perdió el Real Madrid las Ligas de 1992 y 1993 en la última jornada?|Heliodoro Rodríguez López|Balaídos|Mestalla|Riazor|El Tenerife le ganó dos veces.
L|¿Qué equipo dio al Barcelona las Ligas de 1992 y 1993 al vencer al Real Madrid?|Tenerife|Las Palmas|Albacete|Logroñés|
L|¿En qué temporada ganó el Nápoles su primer Scudetto?|1986-87|1984-85|1988-89|1989-90|Con Maradona.
L|¿Qué equipo ganó la Bundesliga 2023-24 sin perder un partido?|Bayer Leverkusen|Stuttgart|RB Leipzig|Borussia Dortmund|
L|¿Qué club ascendido ganó la Bundesliga 1997-98?|Kaiserslautern|Wolfsburgo|Friburgo|Hertha Berlín|Con Otto Rehhagel.
L|¿Qué equipo encadenó siete ligas francesas seguidas en los años 2000?|Lyon|Marsella|Burdeos|Mónaco|
L|¿Qué jugador marcó cinco goles en nueve minutos con el Bayern en 2015?|Robert Lewandowski|Thomas Müller|Mario Gómez|Arjen Robben|Ante el Wolfsburgo.
U|¿Qué club ganó la primera edición con el nombre de Europa League, en 2010?|Atlético de Madrid|Fulham|Porto|Sevilla|
U|¿Qué equipo inglés ganó dos Copas de Europa seguidas en 1979 y 1980?|Nottingham Forest|Aston Villa|Leeds United|Ipswich Town|
U|¿Qué club inglés ganó la Copa de Europa de 1982?|Aston Villa|Liverpool|Nottingham Forest|Everton|
U|¿Qué club ganó la Copa de Europa de 1983 con gol de Felix Magath?|Hamburgo|Bayern|Juventus|Anderlecht|
U|¿Qué club belga ganó la Recopa de 1988 y luego la Supercopa de Europa?|Malinas|Anderlecht|Brujas|Standard de Lieja|
U|¿Qué equipo ruso ganó la Copa de la UEFA de 2005 en Lisboa?|CSKA Moscú|Zenit|Spartak Moscú|Rubin Kazán|
U|¿Qué equipo alemán ganó la Europa League 2022 en Sevilla?|Eintracht Fráncfort|Bayer Leverkusen|RB Leipzig|Borussia Dortmund|Ante el Rangers, en penaltis.
U|¿Qué equipo español ganó la Europa League 2021 al Manchester United?|Villarreal|Sevilla|Real Betis|Valencia|
U|¿Qué club italiano ganó la Europa League 2024 con un triplete de Ademola Lookman?|Atalanta|Roma|Fiorentina|Lazio|
U|¿Qué club griego ganó la Conference League 2024?|Olympiacos|PAOK|AEK Atenas|Panathinaikos|
U|¿Qué equipo inglés ganó la Europa League 2025?|Tottenham|Manchester United|Chelsea|West Ham|
U|¿Qué equipo ucraniano ganó la última Copa de la UEFA, en 2009?|Shakhtar Donetsk|Dinamo Kiev|Metalist Járkov|Dnipro|
U|¿Qué club italiano ganó la Copa de la UEFA en 1999 con Crespo y Buffon?|Parma|Lazio|Inter|Juventus|
O|¿Qué club brasileño ganó la Libertadores y el Mundial de Clubes de 2012?|Corinthians|Santos|São Paulo|Internacional|Venció al Chelsea.
O|¿Qué equipo argentino ganó la final de la Libertadores 2018 jugada en Madrid?|River Plate|Boca Juniors|Racing|Independiente|
O|¿Qué brasileño marcó dos goles al final para dar la Libertadores 2019 al Flamengo?|Gabriel Barbosa|Bruno Henrique|Giorgian De Arrascaeta|Éverton Ribeiro|
O|¿Quién marcó en la prórroga el gol de la Copa América 2024 para Argentina?|Lautaro Martínez|Julián Álvarez|Ángel Di María|Lionel Messi|Ante Colombia.
O|¿Qué selección ganó la Copa África celebrada a principios de 2024?|Costa de Marfil|Nigeria|Sudáfrica|Senegal|
O|¿Qué selección ganó la Copa África de 2012 que dirigía Hervé Renard?|Zambia|Ghana|Costa de Marfil|Malí|
O|¿Qué selección ganó la primera edición de la Liga de Naciones de la UEFA, en 2019?|Portugal|Países Bajos|Inglaterra|Suiza|
O|¿Qué selección ganó el oro olímpico masculino de Atlanta 96?|Nigeria|Argentina|Brasil|Camerún|
O|¿Quién marcó el gol del oro de España en los Juegos de Barcelona 92 en el último minuto?|Kiko Narváez|Alfonso Pérez|Luis Enrique|Pep Guardiola|España 3, Polonia 2.
`;
export const FUT2 = T.trim().split('\n').map(l => l.split('|'));
