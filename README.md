# Sabelotodos

Minijuegos de geografía, cultura y lógica (Trivia, Ojímetro, ¿Dónde ocurre?, Dos verdades y una mentira, Sudoku, 2048, Buscaminas, Solitario y más).

- **Jugar:** abre la web publicada con GitHub Pages (Settings → Pages → rama `main`, carpeta raíz).
- **Sin conexión:** al abrirla una vez con internet, el navegador guarda la web. En el móvil se puede añadir a la pantalla de inicio.
- **Progreso:** se guarda en el navegador de cada dispositivo (no hay cuentas).
- **Código fuente:** carpeta `fuente/`. `npm install`, luego `node build.js` genera el HTML y `./run-tests.sh` ejecuta los tests de lógica.

## Modo online (Firebase Realtime Database + autenticación anónima)

Salas con código de 4 letras y enlace directo (`…/#sala=ABCD`), sala de espera, preguntas, rondas y cuenta atrás sincronizadas, respuestas privadas simultáneas, clasificación en tiempo real, reconexión y relevo de anfitrión. Funciona en GitHub Pages (solo necesita HTTPS y Firebase).

Hasta que rellenes la configuración, el botón online dice «no configurado» y el resto de la web funciona igual.

### Puesta en marcha (una sola vez, ~10 min)

1. [Consola de Firebase](https://console.firebase.google.com) → **Añadir proyecto** (el plan gratuito Spark basta).
2. **Authentication → Sign-in method → Anónimo → Habilitar.**
3. **Authentication → Configuración → Dominios autorizados:** comprueba que está `carlosbernalmateo-cmd.github.io` (y `localhost` para pruebas).
4. **Realtime Database → Crear base de datos** (elige la región; modo bloqueado).
5. **Realtime Database → Reglas:** pega el contenido de `database.rules.json` y **Publicar**.
6. **Configuración del proyecto → Tus apps → Web (`</>`)** → copia `apiKey`, `authDomain`, `databaseURL`, `projectId`, `appId` en `fuente/src/firebase-config.js`.
7. `cd fuente && npm install && node build.js`, y copia `dist/geo-logic-hub.html` como `index.html` en la raíz del repo (con las líneas de manifest/service worker que ya lleva el actual). Sube los cambios a `main`.
8. Opcional: en Google Cloud → Credenciales, restringe la API key a `https://carlosbernalmateo-cmd.github.io/*`.

La `apiKey` de Firebase no es un secreto: la seguridad la ponen las **reglas**.

### Qué impiden las reglas

- Cada jugador solo escribe su propio nodo; solo el anfitrión escribe el estado de la partida.
- La respuesta real de cada jugador va en `sec/`, legible solo por su dueño y el anfitrión; en público solo consta «ya respondió».
- La hora de cada respuesta es la del servidor (`.sv timestamp`), una respuesta por ronda y solo con la ronda abierta.
- Las puntuaciones no pueden superar 200 puntos por ronda jugada.
- Un código de sala no se puede reutilizar; las salas caducan a las 24 h.
- Si el anfitrión se desconecta, otro jugador puede tomar el relevo; el anfitrión que vuelve no recupera el puesto.

### Limitaciones (honestas)

- Las preguntas están en el código de la web, así que alguien con conocimientos técnicos podría buscar la respuesta correcta. Una puntuación 100 % a prueba de trampas exigiría un servidor propio (Cloud Functions, plan Blaze).
- El máximo de 12 jugadores se comprueba solo en el cliente.
- Las salas antiguas no se borran solas de la base de datos (se ignoran al pasar 24 h).
- Las reglas y el juego se han probado con un simulador local (intérprete de reglas `targaryen` + navegador automatizado con 3 jugadores), no con un proyecto real de Firebase ni con móviles reales. Compruébalo con 2 dispositivos antes de fiarte.
- Revisa los límites del plan gratuito de Firebase en su documentación oficial.

Las preguntas están escritas de memoria y solo se ha verificado una muestra con fuentes. Pueden contener errores.

## Antes de publicar

1. `cd fuente && npm ci && node build.js` (se detiene si hay nombres sin definir o errores en las preguntas).
2. `npm run publicar`: escribe `index.html`, la carpeta `datos/` (preguntas y banderas, para que la portada abra antes) y sube el número de caché de `sw.js`. No copies la compilación a mano. Sube `datos/` junto con `index.html` (`git add ../index.html ../sw.js ../datos`). Para volver a tenerlo todo en un solo archivo: `npm run publicar -- --un-solo-archivo`.
3. `NODE_PATH=$(npm root -g) npm run smoke` juega todos los juegos y modos (solo, «Con amigos», torneo) hasta el resultado y falla si hay pantalla en blanco o errores de consola. Necesita Playwright; tarda un par de minutos. También crea una sala online y empieza cada juego (contra un Firebase falso); las rondas online completas están en `tests/e2e-*.py`.
