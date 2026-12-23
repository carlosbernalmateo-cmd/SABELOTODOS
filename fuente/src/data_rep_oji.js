// Reposición difícil de Ojímetro (23-dic-2026). Cat|pregunta|unidad|valor|nota. De memoria, sin contrastar.
export const OJIREP = `
Construcciones|¿Cuántos escalones se suben hasta la cúpula de San Pedro del Vaticano desde la base?|escalones|551
Construcciones|¿Cuántas columnas tiene la sala hipóstila del templo de Karnak?|columnas|134
Construcciones|¿Cuántas estatuas coronan la columnata de la plaza de San Pedro?|estatuas|140
Construcciones|¿Cuántos kilómetros mide el Canal du Midi francés?|km|240
Construcciones|¿Cuántos kilómetros mide el canal de Kiel?|km|98
Historia|¿Cuántos días duró el bloqueo de Berlín?|días|322
Historia|¿Cuántos metros mide el tapiz de Bayeux?|m|70
Historia|¿Cuántos artículos tiene la Constitución española de 1812?|artículos|384
Cultura|¿Cuántos sonetos publicó Shakespeare en la edición de 1609?|sonetos|154
Cultura|¿Cuántos grabados forman la serie «Los caprichos» de Goya?|grabados|80
Cultura|¿Cuántas sonatas para piano numeradas compuso Beethoven?|sonatas|32
Ciencia|¿Cuántos objetos recoge el catálogo de Messier?|objetos|110
Ciencia|¿Cuántos kilómetros por segundo hace falta alcanzar para escapar de la Luna?|km/s|2.4
Ciencia|¿Cuántos grados bajo cero hierve el nitrógeno líquido?|°C bajo cero|196
Ciencia|¿Cuántos pares de nervios espinales tiene el ser humano?|pares|31
Geografía|¿Cuántos departamentos tiene Colombia?|departamentos|32
Geografía|¿Cuántos estados miembros tiene la Unión Africana?|estados|55
Historia|¿En qué año se publicó la primera edición del Diccionario de autoridades de la RAE, su primer tomo?|año|1726
Historia|¿Cuántos días duró el reinado de Luis I de España en 1724?|días|229
Cultura|¿Cuántas «Novelas ejemplares» publicó Cervantes en 1613?|novelas|12
Cultura|¿Cuántos cuentos se narran en el «Decamerón»?|cuentos|100
Cultura|¿Cuántos preludios y fugas suman los dos libros de «El clave bien temperado» de Bach, contando cada pareja como uno?|parejas|48
Cuerpo humano|¿Cuántos huesos tiene una sola mano, incluida la muñeca?|huesos|27
Cuerpo humano|¿Cuántos huesos tiene un solo pie?|huesos|26
Animales|¿Cuántos corazones tiene un mixino, contando los accesorios?|corazones|4
Lengua|¿Cuántas letras tiene el alfabeto armenio actual?|letras|39
Lengua|¿Cuántas letras tiene el alfabeto cirílico ruso?|letras|33
Instituciones|¿Cuántos escaños tiene la Cámara de los Comunes británica desde 2024?|escaños|650
Instituciones|¿Cuántos jueces componen la Corte Internacional de Justicia?|jueces|15
`.trim().split('\n').map(l => l.split('|'));
