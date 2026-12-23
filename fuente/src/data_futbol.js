// Sección de FÚTBOL (22-dic-2026). Categoría 'Fútbol' dentro de Trivia (g4).
// PENDIENTE DE VERIFICAR: escritas de memoria, sin contrastar con fuentes (pv:true).
// Tipos: A partidos míticos · B el detalle del gol · C quién soy (trayectoria) · D el once ·
//        E entrenadores · F dorsales · L cinco grandes ligas · U competiciones europeas · O otras ligas y torneos.
// La respuesta correcta va primera (a:0) y el juego baraja las opciones.
let N = 0;
const F = (t, d, q, o, x) => ({ id: 'g4-fb' + String(++N).padStart(3, '0'), cat: 'Fútbol', d, q, o, a: 0, x, t, pv: true });
export const G4FB = [];
const add = (...r) => G4FB.push(...r);

// ---------- A · Partidos míticos ----------
add(
F('A','Difícil','¿Quién marcó en el primer minuto de la final de la Champions 2005 en Estambul, con 36 años?',['Paolo Maldini','Hernán Crespo','Andriy Shevchenko','Kaká'],'Maldini adelantó al Milan en el primer minuto; el Liverpool remontó un 3-0 y ganó en los penaltis.'),
F('A','Difícil','¿Qué portero del Liverpool detuvo el penalti decisivo a Shevchenko en la final de 2005?',['Jerzy Dudek','Pepe Reina','Chris Kirkland','Scott Carson'],'Dudek paró el penalti de Shevchenko y el Liverpool ganó 3-2 la tanda.'),
F('A','Difícil','¿Qué jugador checo entró por el lesionado Kewell en 2005 y marcó el segundo gol del Liverpool?',['Vladimír Šmicer','Milan Baroš','Dietmar Hamann','Djibril Cissé'],'Šmicer marcó el 3-2 en la remontada; Gerrard y Xabi Alonso marcaron los otros dos.'),
F('A','Difícil','¿Quién marcó el gol de la victoria del Manchester United en la final de 1999 en el Camp Nou, en el descuento?',['Ole Gunnar Solskjær','Teddy Sheringham','Dwight Yorke','Andy Cole'],'Sheringham empató en el 91 y Solskjær marcó el 2-1 en el 93, ante el Bayern.'),
F('A','Difícil','¿Quién empató de cabeza en el minuto 88 de la final de la Champions 2012 para el Chelsea?',['Didier Drogba','Frank Lampard','Juan Mata','Fernando Torres'],'Drogba remató un córner de Mata en el Allianz Arena; después marcó el penalti decisivo.'),
F('A','Difícil','¿Quién marcó el 1-1 en el minuto 93 de la final de Lisboa 2014 entre Real Madrid y Atlético?',['Sergio Ramos','Gareth Bale','Cristiano Ronaldo','Karim Benzema'],'Cabezazo a córner de Modrić; el Madrid ganó 4-1 en la prórroga.'),
F('A','Difícil','¿Quién marcó el primer gol de la final de la Champions 2014, adelantando al Atlético?',['Diego Godín','Diego Costa','Juanfran','Gabi'],'Godín marcó de cabeza en el minuto 36, tras un córner, con Casillas fuera de su línea.'),
F('A','Difícil','¿Quién marcó el 2-1 del Real Madrid en la prórroga de la final de 2014?',['Gareth Bale','Marcelo','Cristiano Ronaldo','Ángel Di María'],'Bale marcó en el minuto 110; luego marcaron Marcelo y Cristiano (de penalti).'),
F('A','Difícil','¿Qué capitán del Chelsea resbaló al lanzar el penalti que podía darle la Champions en Moscú 2008?',['John Terry','Frank Lampard','Michael Essien','Ashley Cole'],'Terry falló; después Anelka lanzó el siguiente y Van der Sar se lo paró.'),
F('A','Difícil','¿Qué portero del Bayern detuvo tres penaltis al Valencia en la final de la Champions 2001?',['Oliver Kahn','Bernd Dreher','Jens Lehmann','Claudio Pizarro'],'La final de Milán acabó 1-1 y el Bayern ganó 5-4 en los penaltis.'),
F('A','Difícil','¿Quién marcó cuatro goles en la final de la Copa de Europa de 1960, el 7-3 del Real Madrid al Eintracht?',['Ferenc Puskás','Alfredo Di Stéfano','Paco Gento','Luis del Sol'],'Puskás marcó cuatro y Di Stéfano tres, en Hampden Park.'),
F('A','Difícil','¿Quién marcó los dos goles del Inter en la final de la Champions de 2010 contra el Bayern?',['Diego Milito','Samuel Eto\'o','Wesley Sneijder','Goran Pandev'],'Se jugó en el Bernabéu; Mourinho cerró el triplete del Inter.'),
F('A','Difícil','¿Quién abrió el marcador en el minuto 4 de la final de Berlín 2015 entre Juventus y Barcelona?',['Ivan Rakitić','Luis Suárez','Neymar','Andrés Iniesta'],'Rakitić marcó el 0-1; Suárez y Neymar completaron el 3-1.'),
F('A','Difícil','¿Quién marcó el primer gol del Barcelona en la final de Roma 2009 contra el Manchester United?',['Samuel Eto\'o','Lionel Messi','Thierry Henry','Xavi Hernández'],'Eto\'o marcó en el minuto 10 y Messi cerró con un cabezazo.'),
F('A','Difícil','¿Qué portero fue expulsado en el minuto 18 de la final de la Champions de 2006 en París?',['Jens Lehmann','Manuel Almunia','Víctor Valdés','Petr Čech'],'El Arsenal jugó casi toda la final con diez y perdió 2-1 ante el Barcelona.'),
F('A','Difícil','¿Quién marcó el gol de la victoria del Barcelona en la final de 2006, ya en el minuto 81?',['Juliano Belletti','Samuel Eto\'o','Henrik Larsson','Ludovic Giuly'],'Belletti marcó a pase de Larsson; fue uno de sus escasos goles con el Barça.'),
F('A','Difícil','¿Qué jugador del Liverpool se lesionó en el minuto 30 de la final de 2018 tras un agarrón de Sergio Ramos?',['Mohamed Salah','Sadio Mané','Roberto Firmino','Jordan Henderson'],'El Madrid ganó 3-1 en Kiev, con dos errores del portero Karius y una chilena de Bale.'),
F('A','Difícil','¿Quién marcó el 4-0 del Liverpool al Barcelona en la semifinal de 2019 tras un córner sacado rápido?',['Divock Origi','Georginio Wijnaldum','Mohamed Salah','Sadio Mané'],'Origi marcó el primero y el cuarto; Wijnaldum marcó los otros dos.'),
F('A','Difícil','¿Qué jugador marcó un hat-trick al Ajax en la semifinal de 2019, con el tercero en el minuto 96?',['Lucas Moura','Harry Kane','Dele Alli','Son Heung-min'],'El Tottenham remontó en Ámsterdam y llegó a su primera final.'),
F('A','Difícil','¿Quién marcó el 6-1 en el minuto 95 de la remontada del Barcelona al PSG en 2017?',['Sergi Roberto','Luis Suárez','Neymar','Lionel Messi'],'El PSG había ganado 4-0 en la ida, con dos goles de Di María.'),
F('A','Difícil','¿Qué jugador superó a Ronaldo Nazário como máximo goleador de la historia de los Mundiales en el 7-1 a Brasil de 2014?',['Miroslav Klose','Thomas Müller','Toni Kroos','André Schürrle'],'Klose llegó a 16 goles en 2014, récord histórico durante años (después fue superado).'),
F('A','Difícil','¿Qué jugador brasileño se perdió la semifinal de 2014 contra Alemania por sanción?',['Thiago Silva','Neymar','David Luiz','Dani Alves'],'Neymar se perdió el partido por lesión; Thiago Silva, por acumulación de amarillas.'),
F('A','Difícil','¿Quién dio la asistencia del gol de Götze en la final del Mundial 2014?',['André Schürrle','Thomas Müller','Toni Kroos','Mesut Özil'],'Schürrle centró desde la izquierda; Götze controló de pecho y marcó en el minuto 113.'),
F('A','Difícil','¿A quién sustituyó Mario Götze en la final del Mundial 2014?',['Miroslav Klose','Thomas Müller','Mesut Özil','Per Mertesacker'],'Klose salió en el 88; Götze marcó el 1-0 en la prórroga.'),
F('A','Difícil','¿Qué suplente asistió a Iniesta en el gol de la final del Mundial 2010?',['Cesc Fàbregas','Fernando Torres','Jesús Navas','Xabi Alonso'],'Iniesta marcó en el minuto 116, en Johannesburgo, ante Países Bajos.'),
F('A','Difícil','¿Qué holandés falló un mano a mano ante Casillas en el minuto 62 de la final de 2010?',['Arjen Robben','Wesley Sneijder','Robin van Persie','Dirk Kuyt'],'Casillas le sacó el balón con el pie en un mano a mano.'),
F('A','Difícil','¿Qué holandés fue expulsado en la prórroga de la final de 2010?',['John Heitinga','Mark van Bommel','Nigel de Jong','Joris Mathijsen'],'Heitinga vio la segunda amarilla en el minuto 109.'),
F('A','Difícil','¿Qué jugador francés estrelló su penalti en el larguero durante la tanda de la final del Mundial 2006?',['David Trezeguet','Thierry Henry','Sylvain Wiltord','Franck Ribéry'],'Italia ganó 5-3 en los penaltis; Zidane había sido expulsado en la prórroga.'),
F('A','Difícil','¿Quién empató de cabeza para Italia en la final del Mundial 2006?',['Marco Materazzi','Fabio Cannavaro','Luca Toni','Alessandro Del Piero'],'Materazzi, el mismo que luego provocó la expulsión de Zidane.'),
F('A','Difícil','¿De qué país era el árbitro del Argentina-Inglaterra de 1986, el de la «mano de Dios»?',['Túnez','Brasil','Chile','Suiza'],'Ali Bin Nasser fue el árbitro; el línea búlgaro Bogdan Dochev tampoco vio la mano.'),
F('A','Difícil','¿Quién marcó tres goles en el Italia-Brasil de 1982 en el estadio de Sarriá?',['Paolo Rossi','Marco Tardelli','Giancarlo Antognoni','Bruno Conti'],'Italia ganó 3-2 y eliminó al Brasil de Zico, Sócrates y Falcão.'),
F('A','Difícil','¿En qué ciudad española se jugó el Alemania-Austria de 1982 conocido como «pacto»?',['Gijón','Oviedo','Valladolid','Vigo'],'Un 1-0 de Hrubesch dejó fuera a Argelia; se jugó en El Molinón.'),
F('A','Difícil','¿En qué estadio se jugó el Italia-Alemania 4-3 del Mundial 1970, «el partido del siglo»?',['Estadio Azteca','Estadio Jalisco','Estadio Olímpico Universitario','Estadio Cuauhtémoc'],'Se jugó en la Ciudad de México, con prórroga y cinco goles en ella.'),
F('A','Difícil','¿Qué jugador alemán siguió jugando con el brazo en cabestrillo en la semifinal del Mundial de 1970?',['Franz Beckenbauer','Gerd Müller','Uwe Seeler','Sepp Maier'],'Beckenbauer se dislocó el hombro y terminó el partido vendado.'),
F('A','Difícil','¿De qué país era el juez de línea que validó el «gol fantasma» de Hurst en la final de 1966?',['Unión Soviética','Suiza','Brasil','Alemania Occidental'],'Tofiq Bahramov (de la URSS, actual Azerbaiyán) dio el gol por el que Inglaterra ganó 4-2.'),
F('A','Difícil','¿Quién marcó un hat-trick en la final del Mundial 1966?',['Geoff Hurst','Bobby Charlton','Martin Peters','Roger Hunt'],'Es el único jugador con tres goles en una final masculina hasta 2022, cuando lo igualó Mbappé.'),
F('A','Difícil','¿Quién marcó el gol de la victoria de Uruguay ante Brasil en el «Maracanazo» de 1950?',['Alcides Ghiggia','Juan Alberto Schiaffino','Obdulio Varela','Óscar Míguez'],'Uruguay ganó 2-1 en el Maracaná; Ghiggia marcó en el minuto 79.'),
F('A','Difícil','¿Quién marcó el 3-2 de Alemania a Hungría en la final del «Milagro de Berna» (1954)?',['Helmut Rahn','Fritz Walter','Max Morlock','Hans Schäfer'],'Hungría ganaba 2-0 y llevaba 31 partidos invicta.'),
F('A','Difícil','¿Quién marcó el único gol de la final de la Eurocopa 2004, que ganó Grecia a Portugal?',['Angelos Charisteas','Zisis Vryzas','Theofanis Gekas','Giorgos Karagounis'],'Charisteas marcó de cabeza, tras un córner, en el estadio da Luz de Lisboa.'),
F('A','Difícil','¿Qué entrenador alemán llevó a Grecia a ganar la Eurocopa de 2004?',['Otto Rehhagel','Berti Vogts','Jupp Heynckes','Ottmar Hitzfeld'],'Rehhagel ya había ganado una Bundesliga con el recién ascendido Kaiserslautern en 1998.'),
F('A','Difícil','¿Qué selección jugó la Eurocopa de 1992 sustituyendo a Yugoslavia y acabó ganándola?',['Dinamarca','Suecia','Escocia','Checoslovaquia'],'Dinamarca ganó la final 2-0 a Alemania, con goles de Jensen y Vilfort.'),
F('A','Difícil','¿Quién dio el pase del gol de Torres en la final de la Eurocopa 2008?',['Xavi Hernández','Andrés Iniesta','Cesc Fàbregas','David Silva'],'España ganó 1-0 a Alemania en Viena; Xavi fue el mejor jugador del torneo.'),
F('A','Difícil','¿Quién marcó el 2-0 de España a Italia en la final de la Eurocopa 2012, justo antes del descanso?',['Jordi Alba','David Silva','Fernando Torres','Juan Mata'],'Alba marcó tras un pase de Xavi; Torres y Mata completaron el 4-0.'),
F('A','Difícil','¿Quién marcó el gol de la final de la Eurocopa 2016, en la prórroga?',['Éder','Nani','Renato Sanches','Ricardo Quaresma'],'Éder, que había entrado desde el banquillo, marcó en el minuto 109.'),
F('A','Difícil','¿Qué delantero francés estrelló un balón en el poste en el minuto 92 de la final de la Eurocopa 2016?',['André-Pierre Gignac','Olivier Giroud','Antoine Griezmann','Anthony Martial'],'Gignac disparó al poste con el 0-0 en el tiempo reglamentario.'),
F('A','Difícil','¿Quién marcó el gol de Inglaterra en el minuto 2 de la final de la Eurocopa 2020?',['Luke Shaw','Harry Kane','Raheem Sterling','Mason Mount'],'Fue el gol más rápido de una final de Eurocopa; Bonucci empató y Italia ganó en los penaltis.'),
F('A','Difícil','¿Qué portero italiano paró el último penalti a Saka en la final de la Eurocopa 2020?',['Gianluigi Donnarumma','Salvatore Sirigu','Alex Meret','Gianluigi Buffon'],'Donnarumma fue elegido mejor jugador del torneo.'),
F('A','Difícil','¿Quién marcó la volea del 2-0 de Países Bajos a la URSS en la final de la Eurocopa 1988?',['Marco van Basten','Ruud Gullit','Frank Rijkaard','Ronald Koeman'],'Fue una volea imposible desde un ángulo cerradísimo, tras un centro de Mühren.'),
F('A','Difícil','¿Qué portero holandés paró un penalti a Belanov en la final de la Eurocopa 1988?',['Hans van Breukelen','Piet Schrijvers','Stanley Menzo','Edwin van der Sar'],'Fue la final de Múnich, ganada 2-0 por los holandeses.'),
F('A','Difícil','¿Quién marcó el «gol de oro» de la final de la Eurocopa de 1996 para Alemania?',['Oliver Bierhoff','Jürgen Klinsmann','Mehmet Scholl','Matthias Sammer'],'Bierhoff había entrado como suplente y marcó dos goles a Chequia.'),
F('A','Difícil','¿Quién empató en el minuto 94 para Francia en la final de la Eurocopa 2000 contra Italia?',['Sylvain Wiltord','Thierry Henry','Youri Djorkaeff','Nicolas Anelka'],'Trezeguet marcó después el gol de oro en la prórroga.'),
F('A','Difícil','¿Cuántos goles marcó Platini en la Eurocopa de 1984, récord de un solo torneo?',['9','7','8','11'],'Marcó nueve goles en solo cinco partidos, incluidos dos hat-tricks.'),
F('A','Difícil','¿Qué jugador checoslovaco marcó el penalti «a lo Panenka» que ganó la Eurocopa 1976?',['Antonín Panenka','Zdeněk Nehoda','Ladislav Jurkemik','Karol Dobiaš'],'Chutó suave al centro y el portero alemán Sepp Maier ya se había lanzado.'),
F('A','Difícil','¿Qué defensa italiano falló el primer penalti de la tanda de la final del Mundial 1994?',['Franco Baresi','Daniele Massaro','Roberto Baggio','Demetrio Albertini'],'Baresi, que se había recuperado de una lesión, falló; después fallaron Massaro y Baggio.'),
F('A','Difícil','¿En qué estadio se jugó la final del Mundial 1994 entre Brasil e Italia?',['Rose Bowl, Pasadena','Giants Stadium','Soldier Field','Foxboro Stadium'],'Fue la primera final de un Mundial decidida por penaltis.'),
F('A','Difícil','¿Con qué parte del cuerpo marcó Zidane sus dos goles en la final del Mundial 1998?',['De cabeza','De volea','De pie derecho','De pie izquierdo'],'Ambos fueron a córner, antes del descanso; Petit marcó el 3-0.'),
F('A','Difícil','¿Qué jugador marcó el 3-0 en el descuento de la final del Mundial 1998?',['Emmanuel Petit','Christophe Dugarry','Youri Djorkaeff','Didier Deschamps'],'Francia ganó a Brasil 3-0 en el Stade de France.'),
F('A','Difícil','¿Qué francés fue expulsado en la final del Mundial 1998?',['Marcel Desailly','Zinedine Zidane','Lilian Thuram','Laurent Blanc'],'Desailly vio la segunda amarilla en el minuto 68, y aun así Francia ganó.'),
F('A','Difícil','¿Qué portero ganó el Balón de Oro del Mundial 2002, siendo el primer portero en lograrlo?',['Oliver Kahn','Gianluigi Buffon','Rüştü Reçber','Iker Casillas'],'Aun así su error ante Ronaldo en la final fue decisivo.'),
F('A','Difícil','¿Qué jugador marcó un doblete en la final del Mundial 2002, entre ellos el gol tras un fallo de Kahn?',['Ronaldo','Rivaldo','Ronaldinho','Kléberson'],'Brasil ganó 2-0 a Alemania; Ronaldo terminó con ocho goles.'),
F('A','Difícil','¿Quién marcó el 2-0 de Argentina en la final del Mundial 2022 antes de que Mbappé se activara?',['Ángel Di María','Julián Álvarez','Alexis Mac Allister','Rodrigo De Paul'],'Di María marcó tras un contraataque; Mbappé marcó dos goles en dos minutos.'),
F('A','Difícil','¿Qué portero paró un mano a mano a Kolo Muani en el minuto 123 de la final del Mundial 2022?',['Emiliano Martínez','Franco Armani','Gerónimo Rulli','Hugo Lloris'],'Sin esa parada, Francia habría ganado; Argentina ganó en los penaltis 4-2.'),
F('A','Difícil','¿Qué jugador francés falló un penalti en la tanda de la final del Mundial 2022 junto a Tchouaméni?',['Kingsley Coman','Antoine Griezmann','Olivier Giroud','Randal Kolo Muani'],'Coman fue parado por Dibu Martínez; Tchouaméni lanzó fuera.'),
F('A','Difícil','¿Quién marcó el gol de la victoria de Arabia Saudí contra Argentina en el Mundial 2022?',['Salem Al-Dawsari','Saleh Al-Shehri','Mohammed Al-Owais','Salman Al-Faraj'],'Messi adelantó a Argentina de penalti; Al-Shehri empató (48\') y Al-Dawsari marcó el 2-1 (53\').'),
F('A','Difícil','¿Qué portero fue el héroe de Marruecos en los penaltis de octavos del Mundial 2022 contra España?',['Yassine Bounou','Munir Mohamedi','Achraf Hakimi','Hakim Ziyech'],'Bounou detuvo los penaltis de Soler y Busquets; Sarabia estrelló el suyo en el poste. Marruecos ganó 3-0 en la tanda.'),
F('A','Difícil','¿Quién marcó el gol en propia puerta en la final del Mundial 2018 entre Francia y Croacia?',['Mario Mandžukić','Ivan Perišić','Domagoj Vida','Luka Modrić'],'Mandžukić desvió una falta de Griezmann; Francia ganó 4-2.'),
F('A','Difícil','¿Qué jugador ganó el Balón de Oro del Mundial de Rusia 2018?',['Luka Modrić','Kylian Mbappé','Antoine Griezmann','Eden Hazard'],'Mbappé fue mejor jugador joven y Harry Kane fue Bota de Oro con seis goles.'),
F('A','Difícil','¿Quién falló un penalti en el minuto 120 de los cuartos del Mundial 2010 estrellando el balón en el larguero, tras la mano de Suárez?',['Asamoah Gyan','Kevin-Prince Boateng','John Mensah','Dede Ayew'],'Uruguay pasó en los penaltis y Suárez fue expulsado por la mano en la línea.'),
F('A','Difícil','¿A quién marcó Agüero el gol del título del Manchester City en el minuto 93 en 2012?',['Queens Park Rangers','Sunderland','Stoke City','Bolton'],'City ganó 3-2 con dos goles en el descuento y le arrebató el título al United por diferencia de goles.'),
F('A','Difícil','¿Quién marcó el gol que dio la Liga al Atlético en el Camp Nou en 2014?',['Diego Godín','Diego Costa','Koke','Arda Turan'],'Godín marcó de cabeza el 1-1; el Atlético no ganaba la Liga desde 1996.'),
F('A','Difícil','¿Qué club se proclamó campeón de la Bundesliga 2000-01 en el descuento del último partido, con un gol de Patrik Andersson?',['Bayern Múnich','Schalke 04','Bayer Leverkusen','Borussia Dortmund'],'Andersson marcó de falta en Hamburgo; el Schalke se creyó campeón durante cuatro minutos.'),
F('A','Difícil','¿Qué equipo ganó el 5 de mayo de 2002 al Inter por 4-2 y le arrebató el Scudetto en la última jornada?',['Lazio','Roma','Udinese','Parma'],'La Juventus ganó la liga; los jugadores del Inter, con Ronaldo, lloraron en el Olímpico.'),
F('A','Difícil','¿Qué jugador marcó en propia puerta el gol de oro de la final de la Copa de la UEFA 2001?',['Delfí Geli','Sami Hyypiä','Jordi Cruyff','Gary McAllister'],'Liverpool ganó 5-4 al Alavés en la prórroga, con el gol de oro en propia puerta de Geli.'),
);

// ---------- B · El detalle del gol ----------
add(
F('B','Difícil','¿Quién centró para la volea de Zidane en la final de la Champions de 2002?',['Roberto Carlos','Luis Figo','Fernando Morientes','Steve McManaman'],'Centro de Roberto Carlos desde la izquierda; Zidane remató con la izquierda en Hampden Park.'),
F('B','Difícil','¿Qué joven portero sustituyó a César lesionado en la final de la Champions de 2002 y salvó al Madrid con varias paradas?',['Iker Casillas','Albano Bizzarri','Dani','Ricardo'],'Casillas tenía 20 años y entró en el minuto 68 con el 2-1.'),
F('B','Difícil','¿A qué portero marcó Cristiano Ronaldo su chilena en el Juventus-Real Madrid de cuartos de 2018?',['Gianluigi Buffon','Wojciech Szczęsny','Marco Storari','Mattia Perin'],'Fue el 0-2, en el minuto 64; el estadio de Turín aplaudió en pie.'),
F('B','Difícil','¿Quién centró para la chilena de Cristiano ante la Juventus en 2018?',['Dani Carvajal','Marcelo','Toni Kroos','Lucas Vázquez'],'Fue un centro desde la derecha; el gol está en el podio de los mejores de Cristiano.'),
F('B','Difícil','¿A qué equipo marcó Messi un gol casi idéntico al de Maradona a Inglaterra, en la Copa del Rey 2007?',['Getafe','Espanyol','Valencia','Athletic Club'],'Regateó a varios rivales y al portero desde la mitad del campo, como Maradona en 1986.'),
F('B','Difícil','¿Cuántos goles oficiales marcó Messi en 2012, récord en un año natural?',['91','82','85','79'],'Superó los 85 que Gerd Müller había marcado en 1972, según el recuento más difundido.'),
F('B','Difícil','¿A qué portero marcó Zlatan Ibrahimović su chilena a 25 metros en un amistoso con Suecia de 2012?',['Joe Hart','David James','Ben Foster','Scott Carson'],'Ganó el premio Puskás de 2013; fue en la inauguración del Friends Arena de Estocolmo.'),
F('B','Difícil','¿Qué jugador ganó el primer premio Puskás en 2009?',['Cristiano Ronaldo','Lionel Messi','Wayne Rooney','Dani Alves'],'Fue por un gol de falta lejana con el Manchester United ante el Oporto.'),
F('B','Difícil','¿Qué brasileño ganó el premio Puskás de 2011 con un gol ante el Flamengo?',['Neymar','Ganso','Hulk','Ronaldinho'],'Fue un gol con el Santos de un regate y un disparo.'),
F('B','Difícil','¿A qué selección marcó James Rodríguez su volea ganadora del Mundial 2014?',['Uruguay','Brasil','Grecia','Japón'],'Fue en octavos, en el Maracaná; ganó el premio Puskás de 2014.'),
F('B','Difícil','¿Qué delantero marcó el gol más rápido de la historia de los Mundiales, a los 11 segundos?',['Hakan Şükür','Vaclav Masek','Clint Dempsey','Ernst Lehner'],'Fue Turquía-Corea del Sur, por el tercer puesto del Mundial 2002.'),
F('B','Difícil','¿Qué portero francés encajó la falta imposible de Roberto Carlos en 1997?',['Fabien Barthez','Bernard Lama','Lionel Charbonnier','Grégory Coupet'],'Fue en el Torneo de Francia; el balón rodeó la barrera y entró.'),
F('B','Difícil','¿Quién marcó una chilena en el minuto 89 que clasificó al Barça para la Champions 2001?',['Rivaldo','Luis Enrique','Patrick Kluivert','Luis Figo'],'Marcó tres goles al Valencia en la última jornada y el último fue de chilena.'),
F('B','Difícil','¿Cuántos goles marcó Haaland en su primera Premier League (2022-23), récord de la competición?',['36','32','34','38'],'Superó los 34 de Shearer y Cole en temporadas de 42 partidos.'),
F('B','Difícil','¿Qué jugador marcó 32 goles en la Premier 2017-18 en su primera temporada en el Liverpool?',['Mohamed Salah','Sadio Mané','Roberto Firmino','Philippe Coutinho'],'Batió el récord de la liga de 38 partidos, que ahora tiene Haaland.'),
F('B','Difícil','¿Cuántos goles marcó Lewandowski en la Bundesliga 2020-21, récord de la competición?',['41','38','40','43'],'Superó los 40 de Gerd Müller en 1971-72.'),
F('B','Difícil','¿Cuántos goles marcó Lewandowski en solo nueve minutos, entrando como suplente ante el Wolfsburgo en 2015?',['5','4','3','6'],'Entró en el descanso con 0-1 y el Bayern ganó 5-1; los marcó en el minuto 51 al 60.'),
F('B','Difícil','¿Cuántos goles marcó Ronaldo Nazário en la Liga 1996-97 con el Barcelona?',['34','28','40','22'],'Con 20 años, en su única temporada en el club, y fue Pichichi pese a no ganar la liga.'),
F('B','Difícil','¿Qué delantero marcó 36 goles en la Serie A 2015-16 con el Napoli, récord de la liga?',['Gonzalo Higuaín','Edinson Cavani','Dries Mertens','Carlos Tévez'],'Superó el récord de 35 que tenía Gunnar Nordahl desde 1950.'),
F('B','Difícil','¿Qué delantero igualó en 2020 los 36 goles de Higuaín en una Serie A?',['Ciro Immobile','Cristiano Ronaldo','Romelu Lukaku','Lautaro Martínez'],'Immobile ganó la Bota de Oro con la Lazio en 2019-20.'),
F('B','Difícil','¿Quién marcó 13 goles en un solo Mundial, el de 1958?',['Just Fontaine','Pelé','Sándor Kocsis','Gerd Müller'],'Es el récord de un mundial y no ha sido superado.'),
F('B','Difícil','¿Qué ruso marcó cinco goles en un solo partido del Mundial 1994, ante Camerún?',['Oleg Salenko','Dmitri Radchenko','Igor Dobrovolski','Valeri Karpin'],'Rusia ganó 6-1; compartió la Bota de Oro con Stoichkov.'),
F('B','Difícil','¿Qué jugador del Dortmund marcó con una vaselina a los 16 segundos de entrar en la final de 1997?',['Lars Ricken','Matthias Sammer','Karl-Heinz Riedle','Andreas Möller'],'Fue el 3-1 a la Juventus en Múnich, con un disparo sin dejarla caer.'),
F('B','Difícil','¿Quién marcó de cabeza el gol de la final de la Champions 1993, el primer título europeo de un club francés?',['Basile Boli','Abedi Pelé','Rudi Völler','Alen Bokšić'],'El Olympique de Marsella ganó 1-0 al Milan en Múnich.'),
F('B','Difícil','¿Quién marcó de tacón el gol de la final de la Copa de Europa de 1987 para el Oporto contra el Bayern?',['Rabah Madjer','Fernando Gomes','Paulo Futre','Juary'],'Madjer igualó de tacón y Juary marcó el 2-1 en Viena.'),
F('B','Difícil','¿Quién marcó el gol de falta de la final de la Copa de Europa de 1992, el primero del Barça, en Wembley?',['Ronald Koeman','Hristo Stoichkov','José Mari Bakero','Michael Laudrup'],'Fue en la prórroga, contra la Sampdoria: la primera Copa de Europa del Barça.'),
F('B','Difícil','¿Qué jugador marcó el gol del Bayern en la final de la Champions 2020 ante el PSG?',['Kingsley Coman','Robert Lewandowski','Thomas Müller','Serge Gnabry'],'Coman se había formado en el PSG; el entrenador era Hansi Flick.'),
F('B','Difícil','¿Quién marcó el gol del Chelsea en la final de la Champions 2021 contra el Manchester City?',['Kai Havertz','Mason Mount','Timo Werner','Christian Pulisic'],'Se jugó en Oporto; el entrenador era Thomas Tuchel.'),
F('B','Difícil','¿Quién marcó en el minuto 89 el 2-1 de la final de la Champions 2013 en Wembley?',['Arjen Robben','Franck Ribéry','Mario Mandžukić','Thomas Müller'],'Fue un gol del Bayern a pase de Ribéry, contra el Dortmund.'),
F('B','Difícil','¿Qué defensa español marcó el 1-0 a Alemania en la semifinal del Mundial 2010?',['Carles Puyol','Gerard Piqué','Sergio Ramos','Xabi Alonso'],'Cabeceó un córner de Xavi en el minuto 73.'),
F('B','Difícil','¿Cuántos goles marcó David Villa en el Mundial 2010?',['5','4','7','3'],'Marcó dos a Honduras y uno a Chile, Portugal y Paraguay.'),
F('B','Difícil','¿Qué jugador ganó la Bota de Oro del Mundial 2010 por criterio de asistencias?',['Thomas Müller','David Villa','Wesley Sneijder','Diego Forlán'],'Los cuatro acabaron con cinco goles, pero Müller tuvo más asistencias.'),
F('B','Difícil','¿Qué uruguayo ganó el Balón de Oro del Mundial 2010?',['Diego Forlán','Luis Suárez','Edinson Cavani','Álvaro Pereira'],'Uruguay acabó cuarto, con Forlán como líder.'),
F('B','Difícil','¿Quién ganó el Balón de Oro del Mundial 2006 pese a ser expulsado en la final?',['Zinedine Zidane','Fabio Cannavaro','Andrea Pirlo','Thierry Henry'],'Expulsado en la prórroga por el cabezazo a Materazzi.'),
F('B','Difícil','¿Qué delantero italiano marcó seis goles en Italia 90 y fue el máximo goleador del torneo?',['Salvatore Schillaci','Roberto Baggio','Gianluca Vialli','Andrea Carnevale'],'Schillaci jugaba en la Juventus y fue Balón de Oro del Mundial.'),
F('B','Difícil','¿Qué delantero croata ganó la Bota de Oro del Mundial 1998 con seis goles?',['Davor Šuker','Zvonimir Boban','Robert Prosinečki','Alen Bokšić'],'Croacia fue tercera en su primer mundial.'),
F('B','Difícil','¿Qué argentino fue el máximo goleador del Mundial de 1978?',['Mario Kempes','Leopoldo Luque','Daniel Passarella','Daniel Bertoni'],'Marcó seis goles, incluidos dos en la final contra los Países Bajos.'),
F('B','Difícil','¿Quién marcó de penalti en el minuto 2 de la final del Mundial 1974, antes de que un alemán tocara el balón?',['Johan Neeskens','Johan Cruyff','Rob Rensenbrink','Johnny Rep'],'Alemania remontó y ganó 2-1 con goles de Breitner y Müller.'),
F('B','Difícil','¿Quién marcó el gol de la victoria de España en la final de la Eurocopa 1964, en el minuto 84?',['Marcelino','Chus Pereda','Luis Suárez','Amancio'],'España ganó 2-1 a la URSS en el Bernabéu; Pereda marcó el primero.'),
F('B','Difícil','¿Qué mexicano ganó cinco Pichichis entre 1985 y 1990 con el Atlético de Madrid y el Real Madrid?',['Hugo Sánchez','Javier Hernández','Luis Hernández','Cuauhtémoc Blanco'],'En 1989-90 marcó 38 goles con el Madrid.'),
F('B','Difícil','¿Cuántos Pichichis ha ganado Lionel Messi?',['8','6','7','9'],'Superó los seis de Telmo Zarra.'),
F('B','Difícil','¿Qué holandés ganó el Pichichi de 2002-03 con el Deportivo?',['Roy Makaay','Ruud van Nistelrooy','Patrick Kluivert','Pierre van Hooijdonk'],'Marcó 29 goles; luego fichó por el Bayern.'),
F('B','Difícil','¿Qué uruguayo ganó la Bota de Oro europea en 2009 con el Atlético de Madrid?',['Diego Forlán','Luis Suárez','Edinson Cavani','Sebastián Abreu'],'Marcó 32 goles en la Liga 2008-09; un año después ganó la Europa League con el Atlético.'),
F('B','Difícil','¿Cuántas Botas de Oro europeas ganó Messi?',['6','4','5','7'],'Cristiano ganó cuatro y Lewandowski dos.'),
F('B','Difícil','¿Qué portero ganó el Balón de Oro en 1963 vistiendo siempre de negro?',['Lev Yashin','Gordon Banks','Dino Zoff','Sepp Maier'],'Es el único portero que ha ganado el Balón de Oro.'),
F('B','Difícil','¿Qué jugador del Milan ganó el Balón de Oro en 1995, el primer africano en lograrlo?',['George Weah','Roberto Baggio','Marcel Desailly','Jean-Pierre Papin'],'El liberiano jugaba en el Milan y luego fue presidente de Liberia.'),
F('B','Difícil','¿Qué defensa ganó el Balón de Oro en 2006 tras ganar el Mundial con Italia?',['Fabio Cannavaro','Gianluigi Buffon','Alessandro Nesta','Paolo Maldini'],'Es uno de los pocos defensas que lo ha ganado.'),
F('B','Difícil','¿Quién ganó el Balón de Oro de 2001?',['Michael Owen','Raúl','David Beckham','Luís Figo'],'Fue por una gran temporada del Liverpool.'),
F('B','Difícil','¿Quién ganó el Balón de Oro de 2004?',['Andriy Shevchenko','Ronaldinho','Thierry Henry','Pavel Nedvěd'],'Era delantero del Milan.'),
F('B','Difícil','¿Quién ganó el Balón de Oro de 2003?',['Pavel Nedvěd','Thierry Henry','Paolo Maldini','Zinedine Zidane'],'El checo jugaba en la Juventus.'),
F('B','Difícil','¿Qué holandés ganó tres Balones de Oro (1988, 1989 y 1992)?',['Marco van Basten','Ruud Gullit','Johan Cruyff','Frank Rijkaard'],'Se retiró pronto por una lesión en el tobillo.'),
F('B','Difícil','¿Quién ganó tres Balones de Oro seguidos entre 1983 y 1985?',['Michel Platini','Diego Maradona','Karl-Heinz Rummenigge','Zbigniew Boniek'],'Jugaba en la Juventus.'),
F('B','Difícil','¿Qué árbitro italiano pitó la final del Mundial 2002?',['Pierluigi Collina','Roberto Rosetti','Massimo Busacca','Nicola Rizzoli'],'Es famoso por su cabeza rapada.'),
F('B','Difícil','¿Qué árbitro inglés dirigió la final del Mundial 2010 y mostró 14 amarillas?',['Howard Webb','Mark Clattenburg','Graham Poll','Mike Dean'],'También expulsó a Heitinga.'),
F('B','Difícil','¿Qué defensa croata recibió tres amarillas del árbitro Poll en el Mundial 2006?',['Josip Šimunić','Robert Kovač','Darijo Srna','Niko Kovač'],'Fue en el Croacia-Australia; Poll se olvidó de expulsarlo.'),
F('B','Difícil','¿En qué Mundial se estrenó el VAR?',['Rusia 2018','Brasil 2014','Sudáfrica 2010','Catar 2022'],'La tecnología de línea de gol había debutado en Brasil 2014.'),
F('B','Difícil','¿Qué árbitro ecuatoriano dirigió el Italia-Corea del Sur del Mundial 2002?',['Byron Moreno','Óscar Ruiz','Carlos Chandía','Horacio Elizondo'],'Su actuación fue muy criticada: expulsó a Totti y anuló un gol a Italia.'),
);

// ---------- C · ¿Quién soy? (trayectoria) ----------
const W = (d, clubs, ans, wrong, x) => add(F('C', d, `He jugado en ${clubs}. ¿Quién soy?`, [ans, ...wrong], x));
W('Difícil','Groningen, PSV, Chelsea, Real Madrid, Bayern Múnich y, al final, otra vez Groningen','Arjen Robben',['Wesley Sneijder','Rafael van der Vaart','Ruud van Nistelrooy'],'Ganó la Champions 2013 con el Bayern.');
W('Difícil','Malmö, Ajax, Juventus, Inter, Barcelona, Milan, PSG, Manchester United, LA Galaxy y otra vez Milan','Zlatan Ibrahimović',['Henrik Larsson','Samuel Eto\'o','Edinson Cavani'],'Ganó ligas en cuatro países distintos.');
W('Difícil','Mónaco, Juventus, Arsenal, Barcelona y New York Red Bulls','Thierry Henry',['Nicolas Anelka','David Trezeguet','Patrick Vieira'],'Se fue del Arsenal al Barça en 2007 y ganó la Champions 2009.');
W('Difícil','Brescia, Inter, Milan, Juventus y New York City','Andrea Pirlo',['Gennaro Gattuso','Daniele De Rossi','Xavi Hernández'],'Ganó el Mundial 2006 y el «regista» fue clave en el Milan y en la Juve.');
W('Difícil','Real Sociedad, Liverpool, Real Madrid y Bayern Múnich','Xabi Alonso',['Sergio Busquets','Michael Carrick','Mikel Arteta'],'Marcó un gol en la Champions 2005 en la final de Estambul.');
W('Difícil','Boca Juniors, Corinthians, West Ham, Manchester United, Manchester City, Juventus y Boca Juniors','Carlos Tévez',['Javier Mascherano','Hernán Crespo','Gabriel Batistuta'],'Jugó en Manchester con los dos equipos rivales.');
W('Difícil','Atlético de Madrid, Liverpool, Chelsea, Milan, Atlético de Madrid y Sagan Tosu','Fernando Torres',['David Villa','Raúl','Álvaro Morata'],'Ganó el Mundial 2010 y la Champions 2012.');
W('Difícil','São Paulo, Milan, Real Madrid, Milan y Orlando City','Kaká',['Ronaldinho','Rivaldo','Robinho'],'Balón de Oro 2007.');
W('Difícil','Mallorca, Barcelona, Inter, Anzhi, Chelsea, Everton y Sampdoria','Samuel Eto\'o',['Didier Drogba','Yaya Touré','Michael Essien'],'Ganó el triplete con el Barça en 2009 y con el Inter en 2010.');
W('Difícil','Ajax, Sampdoria, Real Madrid, Inter, Milan y Botafogo','Clarence Seedorf',['Edgar Davids','Patrick Kluivert','Marc Overmars'],'Es el único jugador que ha ganado la Champions con tres clubes distintos.');
W('Difícil','Sporting de Portugal, Manchester United, Real Madrid, Juventus, otra vez Manchester United y Al Nassr','Cristiano Ronaldo',['Luís Figo','Nani','Rui Costa'],'Ganó la Champions con Manchester United y Real Madrid.');
W('Difícil','Manchester United, Real Madrid, LA Galaxy, Milan y PSG','David Beckham',['Gary Neville','Michael Owen','Steve McManaman'],'Fue capitán de Inglaterra durante varios años.');
W('Difícil','Brøndby, Lazio, Juventus, Barcelona, Real Madrid, Vissel Kobe y Ajax','Michael Laudrup',['Brian Laudrup','Peter Schmeichel','Jon Dahl Tomasson'],'Ganó la Liga con el Barça y, después, con el Real Madrid en la 94-95.');
W('Difícil','Sporting de Portugal, Barcelona, Real Madrid e Inter','Luís Figo',['Rui Costa','Deco','Pauleta'],'Su traspaso al Madrid en 2000 fue una de las traiciones más famosas.');
W('Difícil','Cruzeiro, PSV, Barcelona, Inter, Real Madrid, Milan y Corinthians','Ronaldo Nazário',['Romário','Rivaldo','Adriano'],'Balón de Oro 1997 y 2002.');
W('Difícil','Deportivo de La Coruña, Barcelona, Milan y Olympiacos','Rivaldo',['Djalminha','Roberto Carlos','Edmundo'],'Balón de Oro 1999.');
W('Difícil','West Ham, Chelsea, Manchester City y New York City','Frank Lampard',['Steven Gerrard','Paul Scholes','Michael Ballack'],'Es el máximo goleador de la historia del Chelsea.');
W('Difícil','Ajax, Inter y Arsenal','Dennis Bergkamp',['Jaap Stam','Marc Overmars','Edgar Davids'],'Tenía miedo a volar.');
W('Difícil','Auxerre, Marsella, Nîmes, Leeds United y Manchester United','Eric Cantona',['Jean-Pierre Papin','Zinedine Zidane','Robert Pirès'],'Se retiró en 1997 tras ganar cuatro Premier.');
W('Difícil','Liverpool, Real Madrid, Newcastle, Manchester United y Stoke City','Michael Owen',['Robbie Fowler','Emile Heskey','Steve McManaman'],'Balón de Oro 2001.');
W('Difícil','Nantes, Marsella, Celta de Vigo, Real Madrid, Chelsea y PSG','Claude Makélélé',['Patrick Vieira','Emmanuel Petit','Didier Deschamps'],'Su nombre da título a una posición en el campo.');
W('Difícil','River Plate, Parma, Lazio, Inter, Chelsea, Milan y Génova','Hernán Crespo',['Gabriel Batistuta','Claudio López','Javier Zanetti'],'Marcó dos goles en la final de Estambul en 2005.');
W('Difícil','Newell\'s, River Plate, Boca Juniors, Fiorentina, Roma, Inter y Al-Arabi','Gabriel Batistuta',['Hernán Crespo','Claudio Caniggia','Diego Simeone'],'Ganó el Scudetto con la Roma en 2001.');
W('Difícil','Sporting de Gijón, Zaragoza, Valencia, Barcelona, Atlético de Madrid, New York City, Melbourne City y Vissel Kobe','David Villa',['Fernando Llorente','Álvaro Negredo','Roberto Soldado'],'Ganó el Mundial 2010 y la Champions 2011.');
W('Difícil','Arsenal, Barcelona, Chelsea, Mónaco y Como','Cesc Fàbregas',['Santi Cazorla','Mikel Arteta','Jack Wilshere'],'Asistió a Iniesta en la final de 2010.');
W('Difícil','River Plate, Corinthians, West Ham, Liverpool, Barcelona, Hebei China Fortune y Estudiantes','Javier Mascherano',['Esteban Cambiasso','Carlos Tévez','Fernando Gago'],'Ganó dos medallas de oro olímpicas.');
W('Difícil','Sevilla, Barcelona, Juventus, PSG, São Paulo y Pumas UNAM','Dani Alves',['Cafú','Maicon','Marcelo'],'Es uno de los jugadores con más títulos de la historia.');
W('Difícil','Schalke 04, Werder Bremen, Real Madrid, Arsenal, Fenerbahçe y Başakşehir','Mesut Özil',['Toni Kroos','Sami Khedira','Marco Reus'],'Campeón del mundo en 2014.');
W('Difícil','Independiente, Atlético de Madrid, Manchester City y Barcelona','Sergio Agüero',['Carlos Tévez','Gonzalo Higuaín','Diego Milito'],'Tuvo que retirarse en 2021 por un problema cardíaco.');
W('Difícil','River Plate, Real Madrid, Nápoles, Juventus, Milan, Chelsea y Inter Miami','Gonzalo Higuaín',['Hernán Crespo','Sergio Agüero','Lisandro López'],'Marcó 36 goles en la Serie A 2015-16.');
W('Difícil','Rosario Central, Benfica, Real Madrid, Manchester United, PSG, Juventus y Benfica','Ángel Di María',['Ezequiel Lavezzi','Javier Pastore','Éver Banega'],'Marcó en las finales de 2021 y 2022 con Argentina.');
W('Difícil','Southampton, Tottenham, Real Madrid y Los Angeles FC','Gareth Bale',['Aaron Ramsey','Luka Modrić','Dele Alli'],'Marcó una chilena en la final de la Champions 2018.');
W('Difícil','Independiente, Manchester United, Villarreal, Atlético de Madrid, Inter y Peñarol','Diego Forlán',['Luis Suárez','Edinson Cavani','Sebastián Abreu'],'Balón de Oro del Mundial 2010.');
W('Difícil','Vicenza, Fiorentina, Juventus, Milan, Bolonia, Inter y Brescia','Roberto Baggio',['Alessandro Del Piero','Gianfranco Zola','Francesco Totti'],'Falló el último penalti del Mundial 1994.');
W('Difícil','Ajax, Real Madrid, Inter, Galatasaray, Niza y Al-Gharafa','Wesley Sneijder',['Rafael van der Vaart','Klaas-Jan Huntelaar','Dirk Kuyt'],'Ganó el triplete con el Inter en 2010.');
W('Difícil','Heerenveen, PSV, Manchester United, Real Madrid, Hamburgo y Málaga','Ruud van Nistelrooy',['Patrick Kluivert','Dennis Bergkamp','Pierre van Hooijdonk'],'Marcó en diez partidos seguidos de Premier.');
W('Difícil','Ajax, Milan, Barcelona, Newcastle, Valencia, PSV y Lille','Patrick Kluivert',['Marc Overmars','Jimmy Floyd Hasselbaink','Edgar Davids'],'Marcó el gol de la final de 1995 con el Ajax.');
W('Difícil','Ajax, Milan, Juventus, Barcelona, Inter, Tottenham, Ajax y Crystal Palace','Edgar Davids',['Clarence Seedorf','Frank Rijkaard','Phillip Cocu'],'Jugó con unas gafas protectoras por un glaucoma.');
W('Difícil','Ajax, Sporting de Portugal, Real Zaragoza, Milan y Ajax','Frank Rijkaard',['Ruud Gullit','Ronald Koeman','Danny Blind'],'Más tarde dirigió al Barça campeón de Europa.');
W('Difícil','Groningen, Ajax, PSV, Barcelona y Feyenoord','Ronald Koeman',['Frank Rijkaard','Marco van Basten','Jan Wouters'],'Marcó el gol de la primera Copa de Europa del Barça.');
W('Difícil','CSKA Sofía, Barcelona, Parma, Barcelona, Al-Nassr, Kashiwa Reysol, Chicago Fire y DC United','Hristo Stoichkov',['Emil Kostadinov','Krasimir Balakov','Dimitar Berbatov'],'Balón de Oro 1994.');
W('Difícil','Castellón, Valencia, Lazio, Barcelona y Middlesbrough','Gaizka Mendieta',['Miguel Ángel Angulo','Rubén Baraja','Kily González'],'Fue el rey del Valencia finalista de Champions en 2000 y 2001.');
W('Difícil','Eintracht Fráncfort, Fenerbahçe, PSG y Bolton','Jay-Jay Okocha',['Nwankwo Kanu','Finidi George','Taribo West'],'Mediapunta nigeriano, famoso por su regate.');
W('Difícil','Parma, Juventus, PSG, Juventus y Parma','Gianluigi Buffon',['Gianluca Pagliuca','Francesco Toldo','Angelo Peruzzi'],'Fue campeón del mundo en 2006.');
W('Difícil','Real Madrid, Schalke 04, Al Sadd y New York Cosmos','Raúl González',['Fernando Morientes','Raúl Tamudo','Guti'],'Máximo goleador del Real Madrid durante años.');


// ---------- D · El once (alineaciones y cambios) ----------
add(
F('D','Difícil','¿Qué delantero fue titular en la final del Mundial 2010: Pedro, Torres o Llorente?',['Pedro','Fernando Torres','Fernando Llorente','Juan Mata'],'Del Bosque jugó con Villa de punta y Pedro por la banda; Torres entró más tarde.'),
F('D','Difícil','¿Quién fue el lateral izquierdo titular de España en la final del Mundial 2010?',['Joan Capdevila','Jordi Alba','Raúl Albiol','Fernando Navarro'],'Capdevila jugaba en el Villarreal.'),
F('D','Difícil','¿Qué central acompañó a Piqué en el eje de la defensa de España en la final del Mundial 2010?',['Carles Puyol','Sergio Ramos','Joan Capdevila','Raúl Albiol'],'Ramos jugó de lateral derecho.'),
F('D','Difícil','¿Qué lateral derecho del Liverpool fue titular en la final de Estambul 2005 y salió en el descanso?',['Steve Finnan','Josemi','Jamie Carragher','Djimi Traoré'],'Rafa Benítez metió a Hamann y pasó a una defensa de tres.'),
F('D','Difícil','¿Qué entrenador cambió el sistema al descanso de la final de 2005 metiendo a Hamann?',['Rafa Benítez','Gérard Houllier','Carlo Ancelotti','Alex Ferguson'],'Pasó a defensa de tres y el Liverpool remontó.'),
F('D','Difícil','¿Qué lateral izquierdo jugó la final del Mundial 2022 con Argentina?',['Nicolás Tagliafico','Marcos Acuña','Nahuel Molina','Gonzalo Montiel'],'Montiel marcó el penalti decisivo, pero había entrado desde el banquillo.'),
F('D','Difícil','¿Qué joven delantero acompañó a Messi en el ataque de Argentina en la final del Mundial 2022?',['Julián Álvarez','Lautaro Martínez','Paulo Dybala','Joaquín Correa'],'Jugaba en el Manchester City.'),
F('D','Difícil','¿Qué jugador marcó el penalti que dio el título a Argentina en el Mundial 2022?',['Gonzalo Montiel','Lionel Messi','Paulo Dybala','Leandro Paredes'],'Había entrado desde el banquillo.'),
F('D','Difícil','¿Qué volante argentino del Brighton fue titular en la final del Mundial 2022?',['Alexis Mac Allister','Leandro Paredes','Guido Rodríguez','Giovani Lo Celso'],'Dio la asistencia del 2-0 a Di María.'),
F('D','Difícil','¿Qué portero francés se perdió el Mundial 2022 por lesión antes del torneo?',['Mike Maignan','Alphonse Areola','Steve Mandanda','Brice Samba'],'Lloris era el capitán.'),
F('D','Difícil','¿Qué delantero se perdió el Mundial 2022 por lesión pese a ser el Balón de Oro 2022?',['Karim Benzema','Kylian Mbappé','Olivier Giroud','Antoine Griezmann'],'Se lesionó en Catar antes del debut de Francia.'),
F('D','Difícil','¿Qué portero de Alemania lideró la defensa en la final del Mundial 2014 jugando casi como libero?',['Manuel Neuer','Roman Weidenfeller','Ron-Robert Zieler','Marc-André ter Stegen'],'Su juego fuera del área fue una novedad del torneo.'),
F('D','Difícil','¿Qué brasileño nacionalizado español fue el pivote de España en la Eurocopa 2008?',['Marcos Senna','Thiago Alcántara','Diego Costa','Deco'],'Jugaba en el Villarreal y fue titular en la final.'),
);

// ---------- E · Entrenadores ----------
add(
F('E','Difícil','¿Qué entrenador ganó tres Europa League seguidas con el Sevilla (2014, 2015 y 2016)?',['Unai Emery','Michel','Jorge Sampaoli','Juande Ramos'],'Después ganó también la Europa League de 2021 con el Villarreal.'),
F('E','Difícil','¿Qué entrenador del Valencia ganó dos Ligas (2002 y 2004) y la Copa de la UEFA 2004?',['Rafa Benítez','Claudio Ranieri','Héctor Cúper','Quique Sánchez Flores'],'Se fue al Liverpool en 2004 y ganó la Champions de 2005.'),
F('E','Difícil','¿Qué entrenador llevó al Valencia a dos finales seguidas de la Champions (2000 y 2001)?',['Héctor Cúper','Rafa Benítez','Claudio Ranieri','Luis Aragonés'],'Perdió ante el Real Madrid y ante el Bayern.'),
F('E','Difícil','¿Qué entrenador del Deportivo ganó la Liga 1999-2000?',['Javier Irureta','Arsenio Iglesias','Fabio Capello','Joaquín Caparrós'],'Fue la primera Liga del club gallego.'),
F('E','Difícil','¿Qué entrenador del Atlético ganó el doblete de Liga y Copa en 1995-96?',['Radomir Antić','Luis Aragonés','Jesús Gil','Cacho Heredia'],'Con Kiko y Penev en ataque.'),
F('E','Difícil','¿Qué entrenador ganó dos Ligas seguidas con la Real Sociedad (1981 y 1982)?',['Alberto Ormaetxea','Javier Clemente','Luis Aragonés','Miguel Muñoz'],'Con Arconada, Zamora y Satrústegui.'),
F('E','Difícil','¿Qué entrenador del Athletic ganó la Liga y la Copa de 1983-84?',['Javier Clemente','Jupp Heynckes','Ernesto Valverde','Howard Kendall'],'Con un equipo formado solo por jugadores vascos.'),
F('E','Difícil','¿Qué entrenador alemán ganó la Champions de 1998 con el Real Madrid?',['Jupp Heynckes','Ottmar Hitzfeld','Berti Vogts','Hansi Flick'],'Ganó 1-0 a la Juventus con gol de Mijatović, la Séptima.'),
F('E','Difícil','¿Quién marcó el gol de la Séptima, la final de la Champions 1998 entre Real Madrid y Juventus?',['Predrag Mijatović','Raúl González','Fernando Morientes','Davor Šuker'],'Fue en Ámsterdam; la jugada tuvo un posible fuera de juego.'),
F('E','Difícil','¿Qué entrenador italiano ganó la Liga con el Real Madrid en 2007, en su segunda etapa?',['Fabio Capello','Carlo Ancelotti','Claudio Ranieri','Marcello Lippi'],'Había ganado la Liga 1996-97 en su primera etapa y fue despedido tras ganarla.'),
F('E','Difícil','¿Qué entrenador del Real Madrid fue despedido tras ganar la Liga 2002-03?',['Vicente del Bosque','Carlos Queiroz','Fabio Capello','Jorge Valdano'],'Había ganado dos Ligas y dos Champions con el club.'),
F('E','Difícil','¿Qué entrenador ganó tres Champions consecutivas con el Real Madrid entre 2016 y 2018?',['Zinedine Zidane','Carlo Ancelotti','Rafa Benítez','Julen Lopetegui'],'Es el único entrenador con tres Champions seguidas.'),
F('E','Difícil','¿Cuántas Champions ha ganado Carlo Ancelotti como entrenador (hasta 2024)?',['5','4','3','6'],'Dos con el Milan y tres con el Real Madrid.'),
F('E','Difícil','¿Qué entrenador portugués ganó la Champions con el Oporto en 2004 y con el Inter en 2010?',['José Mourinho','Carlos Queiroz','Jorge Jesus','Fernando Santos'],'También ganó una Copa de la UEFA con el Oporto en 2003.'),
F('E','Difícil','¿Qué entrenador consiguió el triplete del Manchester United en 1998-99?',['Alex Ferguson','Matt Busby','Ron Atkinson','Carlo Ancelotti'],'Ganó la Premier, la FA Cup y la Champions.'),
F('E','Difícil','¿Qué entrenador del Arsenal ganó la Premier 2003-04 sin perder ningún partido?',['Arsène Wenger','George Graham','Bruce Rioch','Unai Emery'],'Los «Invencibles» acabaron con 26 victorias y 12 empates.'),
F('E','Difícil','¿Qué equipo cortó la racha de 49 partidos sin perder del Arsenal en 2004?',['Manchester United','Chelsea','Liverpool','Everton'],'Fue en Old Trafford, con polémica por el «pizzagate».'),
F('E','Difícil','¿Qué entrenador ganó la Premier con el Leicester en 2015-16?',['Claudio Ranieri','Nigel Pearson','Roberto Martínez','Craig Shakespeare'],'Se jugaba la liga con una cuota de 5000-1 antes del inicio.'),
F('E','Difícil','¿Qué delantero del Leicester marcó en 11 partidos seguidos de Premier en la 2015-16?',['Jamie Vardy','Riyad Mahrez','Shinji Okazaki','Andy King'],'Rompió el récord de Van Nistelrooy.'),
F('E','Difícil','¿Qué entrenador alemán ganó la Premier 2019-20 con el Liverpool?',['Jürgen Klopp','Rafa Benítez','Brendan Rodgers','Roy Hodgson'],'Fue la primera liga del club en 30 años.'),
F('E','Difícil','¿Qué entrenador italiano ganó la Premier 2016-17 con el Chelsea?',['Antonio Conte','Carlo Ancelotti','Roberto Di Matteo','Maurizio Sarri'],'Había ganado tres Scudetti con la Juventus.'),
F('E','Difícil','¿Qué entrenador ganó la Europa League 2019 con el Chelsea en Bakú?',['Maurizio Sarri','Antonio Conte','Frank Lampard','Thomas Tuchel'],'El Chelsea ganó 4-1 al Arsenal con dos goles de Hazard.'),
F('E','Difícil','¿Qué entrenador alemán ganó la Champions 2021 con el Chelsea?',['Thomas Tuchel','Jürgen Klopp','Julian Nagelsmann','Hansi Flick'],'Llegó en enero a un equipo que había despedido a Lampard.'),
F('E','Difícil','¿Qué entrenador ganó el sextete del Bayern en 2020?',['Hansi Flick','Jupp Heynckes','Niko Kovač','Pep Guardiola'],'Ganó seis títulos en un año.'),
F('E','Difícil','¿Qué entrenador consiguió el triplete del Bayern en 2013?',['Jupp Heynckes','Pep Guardiola','Louis van Gaal','Ottmar Hitzfeld'],'Ganó Bundesliga, Copa y Champions.'),
F('E','Difícil','¿Qué entrenador del Barça ganó el sextete en 2009?',['Pep Guardiola','Frank Rijkaard','Luis Enrique','Tito Vilanova'],'Ganó Liga, Copa, Champions, Supercopa de España, Supercopa de Europa y Mundial de Clubes.'),
F('E','Difícil','¿Qué entrenador del Barça ganó la primera Copa de Europa del club en Wembley en 1992?',['Johan Cruyff','Louis van Gaal','Terry Venables','Radomir Antić'],'Con el equipo del Dream Team.'),
F('E','Difícil','¿Qué técnico italiano dirigió al Milan que ganó 4-0 al Barça en la final de 1994?',['Fabio Capello','Arrigo Sacchi','Carlo Ancelotti','Giovanni Trapattoni'],'Massaro marcó dos goles; Savićević y Desailly, los otros dos.'),
F('E','Difícil','¿Qué entrenador italiano dirigió al Milan campeón de Europa en 1989 y 1990?',['Arrigo Sacchi','Fabio Capello','Nils Liedholm','Carlo Ancelotti'],'Con Gullit, Van Basten y Rijkaard.'),
F('E','Difícil','¿Qué entrenador argentino-francés es famoso por el «catenaccio» del Inter de los años 60?',['Helenio Herrera','Nereo Rocco','Giovanni Trapattoni','Arrigo Sacchi'],'Ganó dos Copas de Europa seguidas con el Inter.'),
F('E','Difícil','¿Qué entrenador sueco ganó el Scudetto de 2000 con la Lazio?',['Sven-Göran Eriksson','Roberto Mancini','Dino Zoff','Fabio Capello'],'Fue el último año en que Lazio ganó la liga.'),
F('E','Difícil','¿Qué entrenador ganó el Scudetto de 2001 con la Roma?',['Fabio Capello','Luciano Spalletti','Carlo Ancelotti','Claudio Ranieri'],'Con Totti, Batistuta y Montella.'),
F('E','Difícil','¿Qué entrenador ganó la Serie A de 2022-23 con el Napoli, la primera en 33 años?',['Luciano Spalletti','Gennaro Gattuso','Maurizio Sarri','Rafa Benítez'],'Victor Osimhen marcó 26 goles.'),
F('E','Difícil','¿Qué entrenador ganó la Bundesliga de 2023-24 sin perder un solo partido con el Bayer Leverkusen?',['Xabi Alonso','Julian Nagelsmann','Thomas Tuchel','Hansi Flick'],'Rompió la racha de 11 títulos del Bayern.'),
F('E','Difícil','¿Qué entrenador ganó la Europa League 2024 con el Atalanta?',['Gian Piero Gasperini','Simone Inzaghi','Antonio Conte','Massimiliano Allegri'],'Lookman marcó un hat-trick en la final de Dublín contra el Leverkusen.'),
F('E','Difícil','¿Qué entrenador llevó al Sporting de Portugal a ganar la liga 2020-21 y 2023-24?',['Rúben Amorim','Jorge Jesus','Marco Silva','Nuno Espírito Santo'],'Después fue al Manchester United.'),
F('E','Difícil','¿Qué entrenador dirigió a España en la Euro 2024, que ganó la final 2-1 a Inglaterra?',['Luis de la Fuente','Luis Enrique','Julen Lopetegui','Robert Moreno'],'Ya había dirigido a la sub-21 y a la sub-19.'),
F('E','Difícil','¿Qué entrenador sustituyó a Lopetegui dos días antes del Mundial 2018?',['Fernando Hierro','Roberto Moreno','Vicente del Bosque','Luis Enrique'],'España cayó en octavos ante Rusia en los penaltis.'),
F('E','Difícil','¿Qué entrenador italiano ganó el Mundial 1982 con Italia?',['Enzo Bearzot','Arrigo Sacchi','Azeglio Vicini','Marcello Lippi'],'Con Paolo Rossi, Zoff y Tardelli.'),
F('E','Difícil','¿Qué entrenador ganó el Mundial de 1934 y 1938 con Italia?',['Vittorio Pozzo','Enzo Bearzot','Marcello Lippi','Giovanni Trapattoni'],'Es el único entrenador con dos Mundiales.'),
F('E','Difícil','¿Qué brasileño ganó el Mundial como jugador (1958 y 1962) y como seleccionador (1970)?',['Mário Zagallo','Carlos Alberto Parreira','Telê Santana','Luiz Felipe Scolari'],'También fue ayudante en 1994.'),
F('E','Difícil','¿Qué alemán ganó el Mundial como jugador (1974) y como seleccionador (1990)?',['Franz Beckenbauer','Berti Vogts','Jupp Derwall','Helmut Schön'],'El «Kaiser».'),
F('E','Difícil','¿Qué entrenador dirigió a Francia en el Mundial 2010, con la huelga de los jugadores?',['Raymond Domenech','Laurent Blanc','Didier Deschamps','Jacques Santini'],'Anelka fue expulsado de la selección.'),
F('E','Difícil','¿Qué delantero fue expulsado de la selección francesa en el Mundial 2010 tras un insulto al entrenador?',['Nicolas Anelka','Franck Ribéry','Thierry Henry','Karim Benzema'],'Los jugadores se negaron a entrenar.'),
F('E','Difícil','¿Qué entrenador holandés dirigió a Corea del Sur hasta las semifinales del Mundial 2002?',['Guus Hiddink','Louis van Gaal','Dick Advocaat','Bert van Marwijk'],'Se hizo muy popular en el país.'),
F('E','Difícil','¿Qué entrenador dirigió al PSV campeón de Europa en 1988?',['Guus Hiddink','Louis van Gaal','Johan Cruyff','Rinus Michels'],'Ganó en los penaltis al Benfica en Stuttgart.'),
F('E','Difícil','¿Qué entrenador del Ajax ganó la Champions de 1995?',['Louis van Gaal','Rinus Michels','Johan Cruyff','Co Adriaanse'],'Con jugadores muy jóvenes: Kluivert, Seedorf, Davids.'),
F('E','Difícil','¿Qué entrenador ganó dos Copas de Europa seguidas con el Nottingham Forest en 1979 y 1980?',['Brian Clough','Bob Paisley','Alex Ferguson','Don Revie'],'El club pasó de ascender a ganar Europa en pocos años.'),
F('E','Difícil','¿Qué entrenador británico ganó tres Copas de Europa con el Liverpool?',['Bob Paisley','Bill Shankly','Joe Fagan','Kenny Dalglish'],'Ganó en 1977, 1978 y 1981.'),
F('E','Difícil','¿Qué entrenador del Celtic ganó la Copa de Europa de 1967 con jugadores nacidos cerca de Glasgow?',['Jock Stein','Matt Busby','Bill Shankly','Alex Ferguson'],'Fue el primer club británico en conseguirlo.'),
F('E','Difícil','¿Quién fue el entrenador del Manchester United campeón de Europa en 1968?',['Matt Busby','Alex Ferguson','Ron Atkinson','Tommy Docherty'],'Ganó 4-1 al Benfica en Wembley.'),
F('E','Difícil','¿Qué entrenador alemán ganó la Champions de 1997 con el Dortmund y la de 2001 con el Bayern?',['Ottmar Hitzfeld','Jupp Heynckes','Udo Lattek','Giovanni Trapattoni'],'Es de los pocos entrenadores con dos Champions con equipos distintos.'),
F('E','Difícil','¿Qué entrenador dirigió al Marsella campeón de Europa en 1993?',['Raymond Goethals','Gérard Houllier','Arsène Wenger','Guy Roux'],'Un belga de 71 años.'),
F('E','Difícil','¿Qué entrenador dirigió al Auxerre durante más de 40 años y ganó el doblete de 1996?',['Guy Roux','Arsène Wenger','Gérard Houllier','Aimé Jacquet'],'Es uno de los entrenadores más longevos en un mismo club.'),
);

// ---------- F · Dorsales ----------
add(
F('F','Difícil','¿Qué dorsal llevó Zidane en el Real Madrid?',['5','10','21','7'],'En la Juventus llevó el 21 y en la selección el 10.'),
F('F','Difícil','¿Qué dorsal llevó Zidane en la Juventus?',['21','10','5','8'],'En el Real Madrid fue el 5.'),
F('F','Difícil','¿Qué dorsal llevó Cristiano Ronaldo en el Sporting de Portugal?',['28','7','10','17'],'Al llegar al Manchester United quiso el 28, pero le dieron el 7.'),
F('F','Difícil','¿Qué dorsal llevó Beckham en el Real Madrid? Se dice que lo eligió por Michael Jordan.',['23','7','32','10'],'En el Manchester United llevaba el 7.'),
F('F','Difícil','¿Qué dorsal llevó Messi en su debut oficial con el primer equipo del Barça en 2004?',['30','19','10','14'],'Después llevó el 19 y heredó el 10 de Ronaldinho en 2008.'),
F('F','Difícil','¿Qué dorsal llevó Messi en el Barça justo antes de heredar el 10?',['19','30','14','7'],'Heredó el 10 en 2008, cuando se marchó Ronaldinho.'),
F('F','Difícil','¿Qué dorsal llevaba Iniesta con España en el Mundial 2010?',['6','8','10','21'],'Con el Barça llevaba el 8; era Xavi quien llevaba el 6.'),
F('F','Difícil','¿Qué dorsal llevaba Xavi con España en el Mundial 2010?',['8','6','10','14'],'Con el Barça llevaba el 6.'),
F('F','Difícil','¿Qué dorsal llevó Sergio Ramos con España en el Mundial 2010?',['15','4','2','3'],'En el Real Madrid llevaba el 4.'),
F('F','Difícil','¿Qué dorsal llevó Capdevila con España en el Mundial 2010?',['11','3','12','17'],'Villa llevó el 7 y Torres el 9.'),
F('F','Difícil','¿Qué dorsal llevó Cruyff, también en la selección y en el Barça?',['14','10','9','4'],'Lo eligió por casualidad en 1970 y lo mantuvo.'),
F('F','Difícil','¿Qué dorsal retiró el Milan en honor de Paolo Maldini?',['3','6','10','5'],'Su hijo podría usarlo si juega en el club.'),
F('F','Difícil','¿Qué dorsal retiró el Milan en honor de Franco Baresi?',['6','3','10','5'],'Fue su único dorsal en el club.'),
F('F','Difícil','¿Qué club retiró el dorsal 10 de Maradona?',['Napoli','Boca Juniors','Barcelona','Sevilla'],'Lo retiró en el año 2000.'),
F('F','Difícil','¿Qué dorsal llevaba Buffon en el Parma?',['77','1','12','22'],'En la Juventus llevó el 1.'),
F('F','Difícil','¿Qué dorsal llevó Cantona en el Manchester United?',['7','10','9','11'],'Más tarde lo llevaron Beckham y Cristiano.'),
F('F','Difícil','¿Qué dorsal llevó Maradona en el Mundial de 1982 en España?',['10','9','8','12'],'En 1978 Maradona quedó fuera de la lista del Mundial.'),
F('F','Difícil','¿Qué dorsal llevó Ronaldinho en el Barça?',['10','8','11','9'],'Se lo cedió a Messi en 2008.'),
F('F','Difícil','¿Qué dorsal llevaba Puyol en el Barcelona?',['5','3','4','6'],'Llevó el brazalete de capitán.'),
F('F','Difícil','¿Qué dorsal llevó Raúl en el Real Madrid?',['7','9','10','8'],'El 7 pasó luego a Cristiano.'),
F('F','Difícil','¿Qué dorsal llevó Roberto Carlos en el Real Madrid?',['3','2','6','11'],'Llevó el 3 durante muchos años.'),
F('F','Difícil','¿Qué dorsal llevó Ronaldo Nazário en el Real Madrid?',['9','10','11','7'],'Con Zidane, Figo y Raúl formaba la delantera galáctica.'),
);

add(
F('D','Difícil','¿Quién marcó el 4-0 de España a Italia en la final de la Eurocopa 2012 tras entrar desde el banquillo?',['Juan Mata','Fernando Torres','Pedro','Santi Cazorla'],'Torres, también suplente, marcó el 3-0 y asistió a Mata.'),
);

// ---------- L · Las cinco grandes ligas ----------
add(
F('L','Difícil','¿Qué equipo ganó la primera Premier League, en 1992-93?',['Manchester United','Blackburn Rovers','Arsenal','Aston Villa'],'Fue la primera liga del United en 26 años.'),
F('L','Difícil','¿Qué club ganó la Premier de 1994-95 con Kenny Dalglish de entrenador y Shearer en ataque?',['Blackburn Rovers','Newcastle United','Nottingham Forest','Leeds United'],'Fue su único título de la era Premier.'),
F('L','Difícil','¿Cuántos goles encajó el Chelsea de Mourinho en la Premier 2004-05, récord?',['15','18','21','24'],'Acabó con 95 puntos y solo perdió un partido.'),
F('L','Difícil','¿Qué club hizo solo 11 puntos en la Premier 2007-08, el peor registro?',['Derby County','Sunderland','Ipswich Town','Burnley'],'Descendió con una sola victoria.'),
F('L','Difícil','¿Qué club fue el primero en ganar cuatro Premier seguidas (2021 a 2024)?',['Manchester City','Manchester United','Liverpool','Chelsea'],'Pep Guardiola lo logró en 2023-24.'),
F('L','Difícil','¿Cuántos puntos hizo el Liverpool en la Premier 2018-19 sin ganar el título?',['97','90','94','101'],'El Manchester City sumó 98.'),
F('L','Difícil','¿Qué capitán del Liverpool resbaló ante el Chelsea en 2014 y le costó el título?',['Steven Gerrard','Jamie Carragher','Jordan Henderson','Daniel Agger'],'Demba Ba marcó tras el resbalón.'),
F('L','Difícil','¿Qué delantero marcó tras el resbalón de Gerrard en el Liverpool-Chelsea de 2014?',['Demba Ba','Fernando Torres','Eden Hazard','Samuel Eto\'o'],'El Chelsea ganó 2-0.'),
F('L','Difícil','¿Quién tiene el récord de goles en la historia de la Premier League con 260?',['Alan Shearer','Harry Kane','Wayne Rooney','Andy Cole'],'Cifra hasta 2025; Kane se quedó en 213 al irse al Bayern.'),
F('L','Difícil','¿Qué jugador ha ganado más ligas inglesas, con 13?',['Ryan Giggs','Paul Scholes','Gary Neville','Roy Keane'],'Todas con el Manchester United.'),
F('L','Difícil','¿Qué delantero marcó 31 goles en la Premier 2013-14 con el Liverpool?',['Luis Suárez','Daniel Sturridge','Raheem Sterling','Steven Gerrard'],'Fue Bota de Oro europea compartida con Cristiano.'),
F('L','Difícil','¿Qué rival sufrió un 9-0 en Old Trafford en 1995 con cinco goles de Andy Cole?',['Ipswich Town','Southampton','Norwich City','Sheffield Wednesday'],'Es el mayor margen de la Premier, igualado después.'),
F('L','Difícil','¿Qué holandés del Real Madrid ganó el Pichichi de la Liga 2006-07?',['Ruud van Nistelrooy','Raúl','Robinho','Julio Baptista'],'Marcó 25 goles en Liga.'),
F('L','Difícil','¿Cuántos goles marcó Messi en la Liga 2011-12?',['50','46','55','42'],'Marcó 73 goles en todas las competiciones ese año.'),
F('L','Difícil','¿Cuántos puntos hizo el Real Madrid de Mourinho en la Liga 2011-12, récord?',['100','96','99','102'],'Marcó 121 goles.'),
F('L','Difícil','¿Cuántos goles marcó el Real Madrid de Mourinho en la Liga 2011-12?',['121','110','115','128'],'Es el récord de la Liga.'),
F('L','Difícil','¿Qué equipo ganó la Liga 2004-05 y 2005-06 con Frank Rijkaard?',['Barcelona','Real Madrid','Valencia','Sevilla'],'Con Ronaldinho como estrella.'),
F('L','Difícil','¿A qué defensa del Barça superó Bale en una carrera antes de marcar en la final de Copa del Rey 2014?',['Marc Bartra','Gerard Piqué','Carles Puyol','Javier Mascherano'],'Bale marcó en el minuto 85.'),
F('L','Difícil','¿En qué estadio se jugó la final de Copa del Rey 2011 que ganó el Real Madrid con un gol de Cristiano de cabeza?',['Mestalla','Camp Nou','Vicente Calderón','Santiago Bernabéu'],'Fue en la prórroga, ante el Barça de Guardiola.'),
F('L','Difícil','¿Qué club ganó la Liga 1999-2000 por primera vez?',['Deportivo de La Coruña','Celta de Vigo','Valencia','Real Zaragoza'],'Con Djalminha, Roy Makaay y Mauro Silva.'),
F('L','Difícil','¿Qué grande del fútbol argentino descendió por primera vez en 2011?',['River Plate','Boca Juniors','Racing','Independiente'],'Perdió el play-off ante el Belgrano.'),
F('L','Difícil','¿Qué club ha ganado más veces la Europa League/Copa de la UEFA, con siete títulos?',['Sevilla','Liverpool','Juventus','Atlético de Madrid'],'Ganó la de 2023 en Budapest contra la Roma.'),
F('L','Difícil','¿Qué portero marroquí del Sevilla fue héroe de la final de la Europa League 2023?',['Yassine Bounou','Marko Dmitrović','Ørjan Nyland','Nacho Fernández'],'Detuvo penaltis en la tanda ante la Roma.'),
F('L','Difícil','¿Qué club ganó la Serie A nueve veces seguidas hasta 2020?',['Juventus','Milan','Inter','Napoli'],'Empezó en la temporada 2011-12.'),
F('L','Difícil','¿Qué club cortó la racha de nueve scudetti de la Juventus en 2020-21?',['Inter','Milan','Napoli','Atalanta'],'Con Antonio Conte de entrenador.'),
F('L','Difícil','¿Cuántos scudetti ganó el Napoli con Maradona?',['2','1','3','4'],'En 1986-87 y 1989-90.'),
F('L','Difícil','¿Qué georgiano apodado «Kvaradona» fue clave del Napoli campeón 2022-23?',['Khvicha Kvaratskhelia','Giorgi Chakvetadze','Levan Mchedlidze','Guram Kashia'],'Llegó desde el Dinamo de Batumi.'),
F('L','Difícil','¿Qué club «modesto» ganó el Scudetto de 1984-85?',['Hellas Verona','Torino','Udinese','Cagliari'],'Fue su único título.'),
F('L','Difícil','¿Qué club ganó el Scudetto de 1990-91 con Vialli y Mancini en ataque?',['Sampdoria','Genoa','Fiorentina','Parma'],'Fue su único título.'),
F('L','Difícil','¿Qué delantero sardo llevó al Cagliari al Scudetto de 1969-70?',['Gigi Riva','Paolo Pulici','Roberto Boninsegna','Sandro Mazzola'],'Es el máximo goleador de la historia de la selección italiana, con 35 goles.'),
F('L','Difícil','¿Qué club italiano fue descendido a la Serie B por el escándalo del Calciopoli en 2006?',['Juventus','Milan','Lazio','Fiorentina'],'Buffon, Nedvěd, Del Piero y Trezeguet se quedaron.'),
F('L','Difícil','¿Qué campeón del mundo francés dirigió a la Juventus en la Serie B 2006-07?',['Didier Deschamps','Zinedine Zidane','Laurent Blanc','Claude Makélélé'],'Dimitió al año siguiente.'),
F('L','Difícil','¿Qué técnica usó Totti en el penalti de la semifinal de la Eurocopa 2000 ante Países Bajos?',['Cucchiaio (vaselina)','Cañonazo al ángulo','Tiro raso','Disparo con la izquierda'],'Van der Sar se quedó parado.'),
F('L','Difícil','¿A quién marcó Bergkamp su gol de control orientado en el Mundial 1998?',['Argentina','Brasil','Italia','Alemania'],'Se lo dio un pase largo de Frank de Boer, en los cuartos.'),
F('L','Difícil','¿Qué club ganó la Bundesliga 2008-09 por primera vez, con Magath en el banquillo?',['Wolfsburgo','Stuttgart','Hamburgo','Werder Bremen'],'Con los goles de Grafite y Džeko.'),
F('L','Difícil','¿Qué entrenador ganó la Bundesliga de 1998 con el recién ascendido Kaiserslautern?',['Otto Rehhagel','Ottmar Hitzfeld','Jupp Heynckes','Berti Vogts'],'Es el único recién ascendido campeón alemán.'),
F('L','Difícil','¿Quién es el máximo goleador histórico de la Bundesliga con 365 goles?',['Gerd Müller','Klaus Fischer','Jupp Heynckes','Robert Lewandowski'],'Marcó 365 en 427 partidos con el Bayern.'),
F('L','Difícil','¿Cómo se llama la grada sur del Signal Iduna Park, el estadio del Borussia Dortmund?',['La Pared Amarilla (Gelbe Wand)','El Gallinero','El Fondo Sur','La Curva Norte'],'Cabe más de 25.000 aficionados de pie.'),
F('L','Difícil','¿Qué club francés ganó siete ligas seguidas entre 2002 y 2008?',['Olympique de Lyon','PSG','Marsella','Mónaco'],'Con Juninho Pernambucano como especialista en faltas.'),
F('L','Difícil','¿Qué club rompió el dominio del PSG ganando la Ligue 1 2016-17 con Mbappé?',['Mónaco','Lille','Marsella','Niza'],'Con Mbappé, Bernardo Silva y Falcao.'),
F('L','Difícil','¿Qué equipo ganó la Ligue 1 2020-21 con Galtier?',['Lille','Mónaco','Lyon','Rennes'],'Rompió el dominio del PSG.'),
F('L','Difícil','¿Qué club modesto ganó la Ligue 1 2011-12 con Giroud como máximo goleador?',['Montpellier','Lille','Lens','Saint-Étienne'],'Fue su único título.'),
F('L','Difícil','¿Qué equipo francés perdió la final de 1976 tras estrellar dos balones en los postes cuadrados?',['Saint-Étienne','Marsella','Reims','Niza'],'Perdió 1-0 ante el Bayern en Glasgow.'),
);

// ---------- U · Competiciones europeas ----------
add(
F('U','Difícil','¿A qué equipo derrotó el Real Madrid en la primera final de la Copa de Europa, en 1956?',['Stade de Reims','Fiorentina','Milan','Eintracht Fráncfort'],'Ganó 4-3 en el Parque de los Príncipes, con Di Stéfano y Rial.'),
F('U','Difícil','¿Qué húngaro marcó tres goles en la final de 1962 que perdió el Real Madrid ante el Benfica?',['Ferenc Puskás','Alfredo Di Stéfano','Paco Gento','Eusébio'],'El Benfica ganó 5-3 y Eusébio marcó dos.'),
F('U','Difícil','¿Qué club británico fue el primero en ganar la Copa de Europa, en 1967?',['Celtic','Manchester United','Liverpool','Rangers'],'Con los «Lisbon Lions», todos nacidos cerca de Glasgow.'),
F('U','Difícil','¿Qué club ganó la Copa de Europa tres veces seguidas entre 1971 y 1973?',['Ajax','Bayern Múnich','Feyenoord','Real Madrid'],'Con Cruyff y Rinus Michels de entrenador, y luego Kovács.'),
F('U','Difícil','¿Qué club ganó tres Copas de Europa seguidas de 1974 a 1976?',['Bayern Múnich','Ajax','Liverpool','Borussia Mönchengladbach'],'Con Beckenbauer, Müller y Maier.'),
F('U','Difícil','¿Qué portero del Liverpool es famoso por sus «piernas de espagueti» en la tanda de la final de 1984 contra la Roma?',['Bruce Grobbelaar','Ray Clemence','Peter Bonetti','David James'],'El Liverpool ganó en Roma en la tanda de penaltis.'),
F('U','Difícil','¿Qué portero entró en el minuto 9 de la final de 1982 por la lesión de Jimmy Rimmer?',['Nigel Spink','Gary Bailey','Jim Montgomery','Peter Shilton'],'Peter Withe marcó el gol de la victoria ante el Bayern.'),
F('U','Difícil','¿Qué portero rumano del Steaua paró cuatro penaltis en la final de 1986 contra el Barça?',['Helmuth Duckadam','Silviu Lung','Dumitru Stângaciu','Gheorghe Hagi'],'Fue en Sevilla; el Barça no marcó ninguno.'),
F('U','Difícil','¿Qué club yugoslavo ganó la Copa de Europa de 1991 en los penaltis ante el Marsella?',['Estrella Roja','Partizan','Dinamo de Zagreb','Hajduk Split'],'Fue en Bari.'),
F('U','Difícil','¿Qué club inglés ganó la Copa de Europa de 1968 en Wembley?',['Manchester United','Liverpool','Tottenham','Arsenal'],'Con Charlton y Best, diez años después del accidente de Múnich.'),
F('U','Difícil','¿Qué club francés fue el primero en ganar la Champions, en 1993?',['Olympique de Marsella','PSG','Mónaco','Lyon'],'El gol lo marcó Boli de cabeza.'),
F('U','Difícil','¿Qué club alemán ganó la Champions de 1997 en Múnich contra la Juventus?',['Borussia Dortmund','Bayern Múnich','Schalke 04','Hamburgo'],'Con Ricken, Riedle y Sammer.'),
F('U','Difícil','¿Qué club inglés ganó la Champions de 2005 en Estambul?',['Liverpool','Arsenal','Chelsea','Manchester United'],'Rafa Benítez era el entrenador.'),
F('U','Difícil','¿Qué club eliminó al Milan en cuartos de la Champions 2004 con un 4-0 en Riazor?',['Deportivo de La Coruña','Real Madrid','Barcelona','Valencia'],'Pasó el Dépor, que luego cayó ante el Oporto en semifinales.'),
F('U','Difícil','¿Qué club español ganó la Copa de la UEFA de 2004?',['Valencia','Villarreal','Sevilla','Espanyol'],'Ganó 2-0 al Marsella en la final.'),
F('U','Difícil','¿Qué club turco ganó la Copa de la UEFA en 2000?',['Galatasaray','Fenerbahçe','Beşiktaş','Trabzonspor'],'Ganó al Arsenal en la tanda de penaltis en Copenhague.'),
F('U','Difícil','¿Qué portero del Villarreal marcó un penalti en la tanda de la final de la Europa League 2021?',['Gerónimo Rulli','Sergio Asenjo','Pepe Reina','Andrés Fernández'],'Además, paró el penalti de De Gea para ganar 11-10.'),
F('U','Difícil','¿Qué portero del Manchester United falló el último penalti de la final de la Europa League 2021?',['David de Gea','Dean Henderson','Lee Grant','Sergio Romero'],'Rulli se lo paró; el Villarreal ganó 11-10.'),
F('U','Difícil','¿Qué club ganó la primera Conference League en 2022?',['Roma','Feyenoord','Leicester City','Slavia Praga'],'Con José Mourinho en el banquillo.'),
F('U','Difícil','¿Qué entrenador ganó la Conference League de 2023 con el West Ham?',['David Moyes','Slaven Bilić','Manuel Pellegrini','Sam Allardyce'],'Con un gol de Bowen en el minuto 90 contra la Fiorentina.'),
F('U','Difícil','¿Qué delantero marcó tres goles en la final de la Europa League 2024 con el Atalanta?',['Ademola Lookman','Gianluca Scamacca','Charles De Ketelaere','Mario Pašalić'],'Ganó 3-0 al Leverkusen en Dublín.'),
F('U','Difícil','¿Qué defensa del Real Madrid marcó el primer gol de la final de la Champions 2024 en Wembley?',['Dani Carvajal','Antonio Rüdiger','Éder Militão','Nacho'],'Vinícius marcó el segundo ante el Dortmund.'),
F('U','Difícil','¿Cuántas Champions había ganado el Real Madrid hasta 2024?',['15','14','13','16'],'La de Wembley fue la decimoquinta.'),
F('U','Difícil','¿Cuántas Copas de Europa ha ganado el Milan?',['7','5','6','8'],'Las más recientes son las de 2003 y 2007.'),
F('U','Difícil','¿A qué rival derrotó el Milan por 4-0 en la final de 1989 en el Camp Nou?',['Steaua de Bucarest','Benfica','Estrella Roja','Oporto'],'Gullit y Van Basten marcaron dos cada uno.'),
F('U','Difícil','¿Qué jugador marcó con 18 años el gol del Ajax en la final de la Champions de 1995?',['Patrick Kluivert','Clarence Seedorf','Edgar Davids','Marc Overmars'],'Fue contra el Milan, en Viena.'),
F('U','Difícil','¿Quién marcó el único gol de la final de la Copa de Europa de 1983 entre el Hamburgo y la Juventus?',['Felix Magath','Horst Hrubesch','Manfred Kaltz','Uwe Seeler'],'Fue el 1-0 de Atenas.'),
F('U','Difícil','¿Qué club escocés ganó la Recopa de 1983 al Real Madrid en Gotemburgo?',['Aberdeen','Dundee United','Rangers','Hearts'],'Con Alex Ferguson de entrenador.'),
F('U','Difícil','¿Qué club inglés ganó la Recopa de 1998 con un gol de Zola?',['Chelsea','Arsenal','Everton','Tottenham'],'Ganó 1-0 al Stuttgart.'),
);

// ---------- O · Otras ligas y torneos ----------
add(
F('O','Difícil','¿En qué estadio se jugó la vuelta de la final de la Libertadores 2018 entre River y Boca?',['Santiago Bernabéu','Camp Nou','Wanda Metropolitano','Allianz Arena'],'Se jugó en Madrid por los incidentes de la Bombonera.'),
F('O','Difícil','¿Quién marcó los dos goles en el descuento de la final de la Libertadores 2019 para el Flamengo?',['Gabriel Barbosa «Gabigol»','Bruno Henrique','Arrascaeta','Everton Ribeiro'],'Se jugó en Lima, contra el River.'),
F('O','Difícil','¿Qué club ganó la Libertadores 2020 con un gol de Breno Lopes en el minuto 99?',['Palmeiras','Santos','Flamengo','Boca Juniors'],'Fue en el Maracaná, contra el Santos.'),
F('O','Difícil','¿Qué club ha ganado más Libertadores, con siete?',['Independiente','Boca Juniors','Peñarol','River Plate'],'El «Rey de Copas» argentino.'),
F('O','Difícil','¿Qué estadio de Buenos Aires es la casa de Boca Juniors?',['La Bombonera','El Monumental','El Cilindro','El Gigante de Arroyito'],'Está en el barrio de La Boca.'),
F('O','Difícil','¿En qué estadio brasileño se jugó el 7-1 de Alemania en el Mundial 2014?',['Mineirão','Maracaná','Arena Corinthians','Arena Fonte Nova'],'Fue en Belo Horizonte.'),
F('O','Difícil','¿Qué club de MLS fichó a Beckham en 2007?',['LA Galaxy','New York Red Bulls','Inter Miami','Seattle Sounders'],'Dio nombre a la «Regla Beckham».'),
F('O','Difícil','¿Qué torneo ganó Messi con el Inter Miami en 2023, su primer título con el club?',['Leagues Cup','MLS Cup','Supporters Shield','Copa Concacaf'],'Marcó en casi todos los partidos.'),
F('O','Difícil','¿A qué club saudí fichó Cristiano Ronaldo en 2022-23?',['Al Nassr','Al Hilal','Al Ittihad','Al Ahli'],'Dejó el Manchester United tras una entrevista polémica.'),
F('O','Difícil','¿A qué club saudí llegó Neymar en 2023?',['Al Hilal','Al Nassr','Al Ittihad','Al Ahli'],'Procedía del PSG.'),
F('O','Difícil','¿Qué club japonés llegó a la final del Mundial de Clubes de 2016 y perdió 4-2 ante el Real Madrid?',['Kashima Antlers','Urawa Red Diamonds','Gamba Osaka','Kawasaki Frontale'],'Cristiano marcó tres goles.'),
F('O','Difícil','¿Qué selección ha ganado más Copas de África, con siete títulos?',['Egipto','Camerún','Ghana','Nigeria'],'Ganó tres seguidas en 2006, 2008 y 2010.'),
F('O','Difícil','¿Qué selección ganó la Copa de África 2021 (jugada en 2022) por primera vez?',['Senegal','Egipto','Argelia','Marruecos'],'Ganó a Egipto en los penaltis.'),
F('O','Difícil','¿Qué delantero, recuperado de un cáncer, marcó el gol de la final de la Copa de África 2023 para Costa de Marfil?',['Sébastien Haller','Wilfried Zaha','Nicolas Pépé','Franck Kessié'],'Costa de Marfil ganó 2-1 a Nigeria en Abiyán.'),
F('O','Difícil','¿Qué selección ganó la Copa de Asia 2023 (jugada en 2024)?',['Catar','Jordania','Japón','Irán'],'Ganó 3-1 a Jordania, con tres penaltis de Afif.'),
F('O','Difícil','¿Qué selección ganó las Copas América de 2015 y 2016, ambas en los penaltis ante Argentina?',['Chile','Uruguay','Colombia','Brasil'],'Con Claudio Bravo de portero.'),
F('O','Difícil','¿Quién marcó el único gol de la final de la Copa América 2021 en el Maracaná?',['Ángel Di María','Lionel Messi','Lautaro Martínez','Rodrigo De Paul'],'Argentina ganó 1-0 a Brasil.'),
F('O','Difícil','¿Qué selección ganó la Eurocopa de 1964, jugada y ganada en casa por 2-1 a la URSS?',['España','Dinamarca','Hungría','Italia'],'En el Santiago Bernabéu, con gol de Marcelino.'),
F('O','Difícil','¿Qué selección ganó la primera Eurocopa, en 1960?',['Unión Soviética','Yugoslavia','España','Francia'],'Ganó 2-1 a Yugoslavia en París.'),
F('O','Difícil','¿Qué selección ganó el primer Mundial, en 1930?',['Uruguay','Argentina','Brasil','Italia'],'Ganó 4-2 a Argentina en Montevideo.'),
F('O','Difícil','¿Qué selección de unos 330.000 habitantes eliminó a Inglaterra en la Euro 2016?',['Islandia','Gales','Irlanda del Norte','Albania'],'Ganó 2-1 en octavos; Hodgson dimitió.'),
F('O','Difícil','¿Qué selección de la Concacaf llegó a cuartos del Mundial 2014?',['Costa Rica','México','Estados Unidos','Honduras'],'Con Keylor Navas en la portería.'),
F('O','Difícil','¿Qué selección africana llegó por primera vez a cuartos de un Mundial en 1990?',['Camerún','Nigeria','Marruecos','Senegal'],'Con Roger Milla marcando y bailando.'),
F('O','Difícil','¿Qué veterano de Camerún bailaba junto al banderín de córner en Italia 90?',['Roger Milla','Samuel Eto\'o','Thomas N\'Kono','Rigobert Song'],'Tenía 38 años.'),
F('O','Difícil','¿Qué selección ganó a Francia en el partido inaugural del Mundial 2002?',['Senegal','Uruguay','Dinamarca','Camerún'],'Papa Bouba Diop marcó el gol.'),
F('O','Difícil','¿Qué selección eliminó a Alemania en la fase de grupos del Mundial 2018?',['Corea del Sur','México','Suecia','Japón'],'Ganó 2-0 con goles en el descuento.'),
F('O','Difícil','¿A quién marcó Suárez un mordisco en el Mundial 2014?',['Giorgio Chiellini','Andrea Pirlo','Mario Balotelli','Daniele De Rossi'],'Fue en el Uruguay-Italia; le cayeron cuatro meses de sanción.'),
F('O','Difícil','¿Qué portero ruso paró dos penaltis a España en los octavos del Mundial 2018?',['Igor Akinfeev','Guilherme Marinato','Vladimir Gabulov','Anton Shunin'],'Koke y Aspas fallaron.'),
F('O','Difícil','¿Qué jugador italiano marcó el penalti decisivo de la semifinal de la Euro 2020 contra España?',['Jorginho','Federico Chiesa','Leonardo Bonucci','Manuel Locatelli'],'Italia ganó en los penaltis y Morata había marcado el gol de España.'),
F('O','Difícil','¿Qué jugador falló el último penalti de Francia ante Suiza en los octavos de la Euro 2020?',['Kylian Mbappé','Paul Pogba','Olivier Giroud','Presnel Kimpembe'],'Sommer lo paró y Suiza ganó 5-4 tras empatar 3-3.'),
F('O','Difícil','¿Qué joven jugador marcó un golazo de rosca a Francia en la semifinal de la Euro 2024, con 16 años?',['Lamine Yamal','Nico Williams','Pedri','Gavi'],'Cumplió 17 años el día antes de la final.'),
F('O','Difícil','¿Quién marcó el gol de la victoria de España ante Inglaterra en la final de la Euro 2024?',['Mikel Oyarzabal','Nico Williams','Álvaro Morata','Dani Olmo'],'Marcó en el minuto 86 con un pase de Cucurella.'),
F('O','Difícil','¿Qué jugador ganó el Balón de Oro 2024?',['Rodri Hernández','Vinícius Júnior','Jude Bellingham','Kylian Mbappé'],'Ganó la Euro 2024 y fue elegido mejor jugador del torneo.'),
F('O','Difícil','¿Quién marcó el gol de España en la final del Mundial femenino de 2023?',['Olga Carmona','Aitana Bonmatí','Jenni Hermoso','Salma Paralluelo'],'España ganó 1-0 a Inglaterra en Sídney.'),
F('O','Difícil','¿Qué jugadora ganó el Balón de Oro femenino en 2023 y 2024?',['Aitana Bonmatí','Alexia Putellas','Caroline Graham Hansen','Mapi León'],'Alexia lo había ganado en 2021 y 2022.'),
F('O','Difícil','¿Qué entrenador ganó la Libertadores con el Palmeiras en 2020 y 2021 en Brasil?',['Abel Ferreira','Luiz Felipe Scolari','Vanderlei Luxemburgo','Tite'],'Es portugués.'),
);

// Verificadas contra una fuente (Wikipedia, copia leída el 23-dic-2026). El resto sigue pv:true.
// 1: 2005_UEFA_Champions_League_final · 6,7,8: 2014_UEFA_Champions_League_final
// 38: 1954_FIFA_World_Cup_final · 64: 2022_FIFA_World_Cup_Group_C
// Además, contrastadas con jfjelstul/worldcup y martj42/international_results (datasets en GitHub).
export const FB_VERIFICADAS = ['g4-fb001','g4-fb006','g4-fb007','g4-fb008','g4-fb021','g4-fb024','g4-fb033','g4-fb036','g4-fb038','g4-fb046','g4-fb052','g4-fb055','g4-fb057','g4-fb064','g4-fb067','g4-fb094','g4-fb095','g4-fb104','g4-fb106','g4-fb109','g4-fb110','g4-fb127','g4-fb176','g4-fb178','g4-fb181','g4-fb183','g4-fb227','g4-fb228','g4-fb230','g4-fb252','g4-fb259','g4-fb343','g4-fb356','g4-fb357','g4-fb363','g4-fb365'];
for (const q of G4FB) if (FB_VERIFICADAS.includes(q.id)) q.pv = false;
