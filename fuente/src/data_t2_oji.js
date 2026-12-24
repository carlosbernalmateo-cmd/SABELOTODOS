// Ojímetro con temas nuevos (24-dic-2026). Cat|pregunta|unidad|valor. De memoria (pv).
export const OJIT2 = `
Deporte|¿Cuántos centímetros de diámetro tiene el aro de baloncesto?|cm|45
Deporte|¿Cuántos gramos pesa como máximo una pelota de tenis reglamentaria?|g|59.4
Deporte|¿Cuántos gramos pesa una pelota de ping-pong?|g|2.7
Deporte|¿Cuántos gramos pesa el disco de lanzamiento masculino?|g|2000
Deporte|¿Cuántos kilos pesa la bola de lanzamiento de peso masculina?|kg|7.26
Deporte|¿Cuántos centímetros mide el diámetro de una diana de dardos, la zona de puntuación?|cm|34
Deporte|¿Cuántos metros mide de largo una pista de bolos, hasta el primer bolo?|m|18.3
Deporte|¿Cuántos metros separan las vallas en los 110 metros vallas?|m|9.14
Vida cotidiana|¿Cuántos milímetros de grosor tiene una tarjeta bancaria estándar?|mm|0.76
Vida cotidiana|¿Cuántos centímetros de ancho tiene un folio DIN A3?|cm|29.7
Cultura|¿Cuántos minutos dura aproximadamente la película «Titanic»?|minutos|195
Cultura|¿Cuántos episodios tiene la serie «Friends»?|episodios|236
Cultura|¿Cuántas cuerdas tiene una bandurria?|cuerdas|12
Cuerpo humano|¿Cuántas veces parpadea una persona por minuto, de media?|veces|15
Cuerpo humano|¿Cuántos litros de saliva produce una persona al día, aproximadamente?|litros|1
Cuerpo humano|¿Cuántos litros de aire caben en los pulmones de un hombre adulto?|litros|6
Animales|¿Cuántas veces por segundo puede batir las alas un colibrí pequeño?|aleteos|70
Animales|¿Cuántas toneladas pesa al nacer una cría de ballena azul?|toneladas|2.5
Naturaleza|¿Cuántos kilómetros mide aproximadamente la Gran Barrera de Coral?|km|2300
Naturaleza|¿Cuántos años puede llegar a tener el pino longevo más viejo conocido, en cifras redondas?|años|4800
Construcciones|¿Cuántos metros mide la cúpula del Panteón de Roma de diámetro interior?|m|43
Cultura|¿Cuántas obras de teatro se suelen atribuir a Shakespeare?|obras|37
Historia|¿Cuántos años duró el Imperio Romano de Oriente, del 395 a 1453?|años|1058
`.trim().split('\n').map(l => l.split('|'));
