// Fútbol, tanda 10 (23-dic-2026). De memoria, sin contrastar con fuentes (pv:true).
// tipo|nivel(M D)|pregunta|correcta|mala|mala|mala
const T = `
A|D|¿Qué selección perdió la final del primer Mundial de 1930?|Argentina|Estados Unidos|Yugoslavia|Brasil
A|M|¿Qué país organizó y ganó el Mundial de 1934?|Italia|Francia|Alemania|Hungría
A|D|¿Qué selección perdió las finales mundialistas de 1934 y 1962?|Checoslovaquia|Hungría|Yugoslavia|Austria
A|D|¿Qué selección perdió las finales de 1938 y 1954?|Hungría|Checoslovaquia|Austria|Suecia
A|D|¿Qué selección perdió la final del Mundial de 1958 como anfitriona?|Suecia|Francia|Checoslovaquia|Gales
A|M|¿Qué selección perdió las finales de 1974, 1978 y 2010?|Países Bajos|Argentina|Alemania|Italia
A|M|¿Qué selección ganó la final de 1966 con un polémico gol fantasma?|Inglaterra|Alemania Federal|Portugal|Unión Soviética
A|D|¿En qué estadio se jugó la final del Mundial de 1986?|Azteca|Jalisco|Universitario|Cuauhtémoc
A|D|¿En qué estadio se jugó la final del Mundial 1994?|Rose Bowl|Giants Stadium|Soldier Field|Cotton Bowl
A|D|¿En qué estadio se jugó la final del Mundial 2010?|Soccer City|Ellis Park|Green Point|Moses Mabhida
A|D|¿En qué estadio se jugó la final del Mundial 2022?|Lusail|Al Bayt|Khalifa|Al Janoub
A|D|¿En qué ciudad se jugó la final de la Eurocopa 2008?|Viena|Basilea|Berna|Zúrich
A|D|¿En qué ciudad se jugó la final de la Eurocopa 2012?|Kiev|Varsovia|Donetsk|Gdansk
A|D|¿En qué ciudad se jugó la final de la Eurocopa 2024?|Berlín|Múnich|Dortmund|Hamburgo
B|D|¿Quién centró para el gol de oro de Trezeguet en la final de la Euro 2000?|Robert Pirès|Sylvain Wiltord|Thierry Henry|Zinedine Zidane
B|D|¿Quién marcó con la cabeza dos goles en la final del Mundial 1998?|Zinedine Zidane|Youri Djorkaeff|Marcel Desailly|Emmanuel Petit
B|D|¿Qué neerlandés marcó a España en 2014 con un cabezazo en plancha desde fuera del área pequeña?|Robin van Persie|Arjen Robben|Wesley Sneijder|Stefan de Vrij
B|D|¿Quién adelantó a España de penalti ante Países Bajos en el 1-5 de 2014?|Xabi Alonso|David Villa|Diego Costa|Sergio Ramos
B|D|¿Qué colombiano marcó de volea a Uruguay uno de los mejores goles de 2014?|James Rodríguez|Juan Cuadrado|Jackson Martínez|Teófilo Gutiérrez
B|D|¿Quién marcó tres goles a España en el Mundial 2018?|Cristiano Ronaldo|Diego Costa|Harry Kane|Aleksandr Golovin
B|D|¿Qué francés marcó de volea a Argentina el 2-2 en octavos de 2018?|Benjamin Pavard|Kylian Mbappé|Antoine Griezmann|Paul Pogba
B|D|¿Quién marcó el gol de Brasil de falta lejana con efecto imposible a Francia en 1997?|Roberto Carlos|Rivaldo|Juninho|Denílson
B|D|¿Qué inglés marcó a Argentina en 1998 tras una carrera desde el centro del campo?|Michael Owen|David Beckham|Alan Shearer|Paul Scholes
B|M|¿Qué inglés fue expulsado ante Argentina en el Mundial 1998?|David Beckham|Paul Ince|Sol Campbell|Gary Neville
B|D|¿Qué italiano marcó el gol de la prórroga a Alemania en 2006 antes del de Del Piero?|Fabio Grosso|Gianluca Zambrotta|Andrea Pirlo|Alberto Gilardino
C|M|¿Quién soy? Argentino; Barcelona, PSG e Inter Miami.|Lionel Messi|Sergio Agüero|Javier Mascherano|Ezequiel Lavezzi
C|M|¿Quién soy? Francés; Mónaco, PSG y Real Madrid.|Kylian Mbappé|Aurélien Tchouaméni|Ousmane Dembélé|Ferland Mendy
C|M|¿Quién soy? Noruego; Molde, Salzburgo, Dortmund y City.|Erling Haaland|Martin Ødegaard|Alexander Sørloth|Ole Gunnar Solskjær
C|M|¿Quién soy? Inglés; Birmingham, Dortmund y Real Madrid.|Jude Bellingham|Jadon Sancho|Phil Foden|Declan Rice
C|D|¿Quién soy? Francés; Lyon y Real Madrid durante catorce temporadas antes de irme a Arabia.|Karim Benzema|Raphaël Varane|Lassana Diarra|Florent Malouda
C|D|¿Quién soy? Uruguayo; Danubio, Palermo, Nápoles, PSG, United y Valencia.|Edinson Cavani|Diego Forlán|Cristian Stuani|Abel Hernández
C|D|¿Quién soy? Español; Albacete, Barcelona, Vissel Kobe y Emirates Club.|Andrés Iniesta|David Villa|Sergi Samper|Bojan Krkić
C|D|¿Quién soy? Español; Tarrasa, Barcelona y Al-Sadd, y luego entrené a ambos.|Xavi Hernández|Gerard Piqué|Sergio Busquets|Víctor Valdés
C|D|¿Quién soy? Alemán; me formé en el Bayern, pasé por el United y terminé en el Chicago Fire.|Bastian Schweinsteiger|Philipp Lahm|Mario Gómez|Lukas Podolski
C|D|¿Quién soy? Belga; Lille, Chelsea y Real Madrid.|Eden Hazard|Thibaut Courtois|Yannick Carrasco|Kevin Mirallas
C|D|¿Quién soy? Senegalés; Metz, Salzburgo, Southampton, Liverpool y Bayern.|Sadio Mané|Papiss Cissé|El Hadji Diouf|Demba Ba
C|D|¿Quién soy? Croata nacido en Suiza; Basilea, Schalke, Sevilla y Barcelona.|Ivan Rakitić|Luka Modrić|Alen Halilović|Mateo Kovačić
D|M|¿Quién era el portero titular de España en el Mundial 2010?|Iker Casillas|Víctor Valdés|Pepe Reina|David de Gea
D|D|¿Quién fue el lateral derecho titular del Barça en la final de Champions de 2011?|Dani Alves|Martín Montoya|Adriano|Carles Puyol
D|D|¿Cuál de estos fue central titular del Real Madrid en la final de Glasgow 2002?|Iván Helguera|Aitor Karanka|Francisco Pavón|Julio César
D|D|¿Quién jugó de mediocentro con el Madrid en la final de 2002?|Claude Makélélé|Fernando Redondo|Flávio Conceição|Guti
E|D|¿Quién entrenaba al Deportivo del «Superdépor» a principios de los noventa?|Arsenio Iglesias|Javier Irureta|Carlos Alberto Silva|John Toshack
E|D|¿Qué entrenador galés llevó al Real Madrid a la Liga 1989-90 con récord de goles?|John Toshack|Radomir Antić|Leo Beenhakker|Terry Venables
E|D|¿Quién entrenaba al Celta del «Eurocelta» que goleó al Benfica 7-0?|Víctor Fernández|Miguel Ángel Lotina|Javier Irureta|Radomir Antić
E|D|¿Qué técnico ganó la Recopa de 1995 con el Zaragoza?|Víctor Fernández|Luis Costa|Radomir Antić|Txetxu Rojo
E|D|¿Qué entrenador italiano ha ganado las cinco grandes ligas europeas?|Carlo Ancelotti|Fabio Capello|Giovanni Trapattoni|Antonio Conte
F|M|¿Qué dorsal llevaba Cristiano Ronaldo en sus grandes años del Madrid?|7|9|10|11
F|D|¿Qué dorsal llevaba Haaland en el Borussia Dortmund?|9|17|19|30
F|D|¿Qué dorsal llevaba habitualmente Di Stéfano en el Real Madrid?|9|10|8|7
L|M|¿Qué club ha ganado más Bundesligas?|Bayern|Borussia Dortmund|Borussia Mönchengladbach|Hamburgo
L|D|¿Qué club ha ganado más Scudetti?|Juventus|Inter|Milan|Genoa
L|D|¿Qué equipo ganó la Liga española de 1995-96, el del doblete?|Atlético de Madrid|Valencia|Barcelona|Espanyol
L|D|¿Qué equipo italiano ganó la Serie A 2022-23 tras 33 años?|Nápoles|Lazio|Roma|Atalanta
U|M|¿Qué club ganó la Champions de 2004, sorpresa portuguesa?|Oporto|Benfica|Mónaco|Deportivo
U|D|¿Qué club alemán perdió la final de 2002 ante el Real Madrid?|Bayer Leverkusen|Bayern|Borussia Dortmund|Schalke
U|D|¿Qué equipo español perdió las finales de Champions de 2000 y 2001?|Valencia|Deportivo|Atlético|Barcelona
U|D|¿Qué equipo eliminó al Real Madrid en la semifinal de 2023 con un 4-0?|Manchester City|Liverpool|Bayern|PSG
U|D|¿Qué equipo inglés perdió las finales de Champions de 2018 y 2022 ante el Madrid?|Liverpool|Tottenham|Chelsea|Arsenal
`;
export const FUT10 = T.trim().split('\n').map(l => l.split('|'));
