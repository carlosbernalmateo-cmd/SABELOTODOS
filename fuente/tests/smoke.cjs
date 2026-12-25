// Recorrido completo antes de publicar: abre cada juego y modo, juega hasta el final y falla
// si hay pantalla en blanco, errores de consola o una partida que no termina.
// Uso: node tests/smoke.cjs [archivo.html] [--solo=texto]   (por defecto ../index.html)
const path = require('path'), { pathToFileURL } = require('url');
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Falta Playwright: npm i -g playwright (o NODE_PATH a donde esté).'); process.exit(2); }

const args = process.argv.slice(2);
const only = (args.find(a => a.startsWith('--solo=')) || '').slice(7).toLowerCase();
const file = path.resolve(args.find(a => !a.startsWith('--')) || path.join(__dirname, '../../index.html'));
// con las preguntas en archivos aparte hace falta un servidor (con file:// el navegador no deja leerlos)
const fs = require('fs'), http = require('http');
const APARTE = /window\.__DATOS=\{/.test(fs.readFileSync(file, 'utf8'));
let URL = pathToFileURL(file).href;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
async function servir() {
  const dir = path.dirname(file);
  const srv = http.createServer((req, res) => {
    let ruta = path.join(dir, decodeURIComponent(req.url.split(/[?#]/)[0]));
    if (/[\\/]$/.test(ruta)) ruta = path.join(ruta, 'index.html');
    fs.readFile(ruta.startsWith(dir) ? ruta : '', (err, data) => { res.writeHead(err ? 404 : 200, { 'content-type': TIPOS[path.extname(ruta)] || 'application/octet-stream' }); res.end(err ? 'no está' : data); });
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  URL = `http://127.0.0.1:${srv.address().port}/${path.basename(file)}`;
  return srv;
}
// Web guardada: tiene que abrir y jugar sin conexión, y si falta un archivo de datos, avisar en vez de romperse
async function comprobarDatos(browser) {
  const sin = await browser.newContext({ serviceWorkers: 'block' }), a = await sin.newPage(), errA = [];
  a.on('pageerror', e => errA.push(e.message));
  await a.route(/\/datos\//, r => r.fulfill({ status: 404, body: 'no está' }));
  await a.goto(URL); await a.locator('[aria-label="Jugar a Trivia"]').first().click();
  await a.getByText('No se han podido cargar las preguntas').waitFor({ timeout: 10000 });
  await a.unroute(/\/datos\//); await a.getByRole('button', { name: 'Reintentar' }).click();
  await a.getByRole('button', { name: /^(Siguiente|¡A jugar!)$/ }).first().waitFor({ timeout: 10000 });
  await sin.close();
  if (errA.length) throw new Error('falta un archivo: ' + errA[0]);
  const con = await browser.newContext(), b = await con.newPage(), errB = [];
  b.on('pageerror', e => errB.push(e.message));
  await b.goto(URL);
  const guardada = await b.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(r => setTimeout(r, 20000, false))]));
  if (!guardada) throw new Error('la web no llega a guardarse (¿falta un archivo de la lista de sw.js?)');
  await b.waitForTimeout(1000);
  await con.setOffline(true); await b.reload();
  await b.locator('[aria-label="Jugar a Trivia"]').first().click();
  await b.getByRole('button', { name: /^(Siguiente|¡A jugar!)$/ }).first().waitFor({ timeout: 10000 });
  await con.close();
  // el SDK de Firebase aparte: al crear una sala tiene que bajarse y llegar a pedir la sesión
  const fb = await browser.newContext({ serviceWorkers: 'block' }), c = await fb.newPage(), errC = [];
  c.on('pageerror', e => errC.push(e.message));
  let pide = false;
  await fb.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => { if (/identitytoolkit/.test(r.request().url())) pide = true; return r.abort(); });
  await fb.addInitScript(s => { localStorage.setItem('geo-logic-hub:v1', s); window.__GLH_FIREBASE__ = { apiKey: 'x', databaseURL: 'https://prueba-que-no-existe.firebaseio.com', projectId: 'x' }; }, JSON.stringify({ ...STATE, me: { nm: 'Ana', emo: '🐼', col: '#0ea5e9' } }));
  await c.goto(URL); await c.getByRole('button', { name: /online/i }).first().click();
  await c.getByRole('button', { name: 'Crear sala' }).first().click();
  for (let i = 0; i < 50 && !pide; i++) await c.waitForTimeout(200);
  await fb.close();
  if (errC.length) throw new Error('modo online: ' + errC[0]);
  if (!pide) throw new Error('el modo online no llega a conectar (SDK de Firebase aparte)');
  if (errB.length) throw new Error('sin conexión: ' + errB[0]);
}
const PLAYERS = [{ id: 'p1', name: 'Ana', color: '#10b981', streak: 0 }, { id: 'p2', name: 'Beto', color: '#f43f5e', streak: 0 }];
const STATE = { players: PLAYERS, activeId: 'p1', soloId: 'p1', roundLen: 5, skin: 1, sound: false };

const QUIZ = /trivia|ojímetro|dónde ocurre|dos verdades|mapamundi|banderas|formas|capitales|mayor o menor|quién soy/i;
const WORDS = ['perro', 'gatos', 'mundo', 'playa', 'nieve', 'fuego', 'libro', 'campo', 'silla', 'verde', 'nubes', 'barco'];
// Texto que solo aparece cuando la partida ha terminado
const END = {
  quiz: /¡Partida terminada!|¡Gana |¡Empate|Revancha|Otra partida/,
  torneo: /Fin del torneo/i,
};
// Juegos sueltos en los que el robot sabe llegar al final; en el resto solo juega un rato
const SOLO_END = {
  'ahorcado': /¡Salvado!|¡Ahorcado!|Siguiente palabra/,
  'wordle': /Acertada|Esta vez no|Siguiente palabra/,
  'nonogramas': /Solución|¡Resuelto!|Otra partida/,
  'orden cronológico': /Otra partida|Ver resultado$|Jugar otra/,
  'fronteras': /Otra partida/,
  'memoria de parejas': /¡Todas las parejas!/,
  'buscaminas': /Otra partida|Has pisado|¡Boom|Reintentar/i,
  'sudoku': /Tres errores|¡Resuelto!/,
  'conexiones': /¡Resuelto!|Sin intentos/,
  'cálculo rápido': /Otra vez/,
  'el rosco': /Rosco terminado/,
};

const rnd = (() => { let s = 7; return n => { s = (s * 48271) % 2147483647; return s % n; }; })();

async function open(browser, { clock, url = URL, state = STATE } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());          // nada de internet: ni Firebase ni IA
  await ctx.addInitScript(s => { try { if (!localStorage.getItem('geo-logic-hub:v1')) localStorage.setItem('geo-logic-hub:v1', s); } catch {} }, JSON.stringify(state));
  await ctx.addInitScript(() => { window.__GLH_FIREBASE__ = { apiKey: 'x', databaseURL: 'http://x', projectId: 'x' }; });
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push('error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource|WebSocket|firebase/i.test(m.text())) errors.push('consola: ' + m.text()); });
  if (clock) await page.clock.install();
  await page.goto(url);
  await page.waitForSelector('[aria-label^="Jugar a "]', { state: 'attached', timeout: 20000 });
  return { ctx, page, errors };
}

const text = page => page.evaluate(() => (document.getElementById('root')?.innerText || '').trim());
async function alive(page, where) {
  const t = await text(page);
  if (t.length < 20) throw new Error('pantalla en blanco ' + where);
  return t;
}
const btn = (page, name) => page.getByRole('button', { name }).filter({ visible: true });
async function tap(loc) { try { if (await loc.count() && await loc.first().isEnabled()) { await loc.first().click({ timeout: 1500 }); return true; } } catch {} return false; }

async function openGame(page, title) {
  await page.locator(`[aria-label="Jugar a ${title}"]`).first().click();
  await page.waitForTimeout(300);
}
async function launch(page) {
  await tap(btn(page, /^Siguiente$/));
  await page.waitForTimeout(150);
  await btn(page, '¡A jugar!').first().click();
}

// Responde lo que haya en pantalla hasta llegar al final
async function playQuiz(page, errors, end, { steps = 400, clock } = {}) {
  for (let i = 0; i < steps; i++) {
    if (errors.length) return;
    const t = await alive(page, 'durante la partida');
    if (end.test(t)) return;
    let did = await tap(btn(page, /^(Siguiente|Ver resultados?|Turno de|¡Estoy listo)/))
      || await tap(page.locator('button.quiz-opt:enabled'))
      || await tap(btn(page, /Bloquear respuesta|Confirmar|Comprobar/));
    if (!did && await page.locator('svg[role="img"].cursor-crosshair').count()) {   // Mapamundi
      const box = await page.locator('svg[role="img"].cursor-crosshair').first().boundingBox();
      if (box) { await page.mouse.click(box.x + box.width * (0.3 + rnd(40) / 100), box.y + box.height * (0.3 + rnd(40) / 100)); did = true; }
    }
    if (!did) did = await tap(page.locator('[data-playing] .grid button:enabled'));   // Mayor o menor
    if (clock) await page.clock.runFor(1500); else await page.waitForTimeout(did ? 120 : 300);
  }
  throw new Error('la partida no termina; en pantalla: ' + (await text(page)).slice(0, 160).replace(/\n/g, ' · '));
}

async function playSolo(page, errors, key) {
  if (key === 'sudoku') await page.getByText('Iniciación').first().click();
  else if (key === 'murdoku') await page.getByText('Caso nuevo').first().click();
  else await tap(btn(page, /^(¡A jugar!?|Jugar)$/));
  await page.waitForTimeout(400);
  const end = SOLO_END[key];
  let word = 0;
  for (let i = 0; i < (end ? 500 : 40); i++) {
    if (errors.length) return true;
    if (end && end.test(await alive(page, 'durante la partida'))) return true;
    if (!end && i % 8 === 0) await alive(page, 'durante la partida');
    if (key === 'wordle') { await page.keyboard.type(WORDS[word++ % WORDS.length]); await page.keyboard.press('Enter'); await page.waitForTimeout(1600); for (let k = 0; k < 5; k++) await page.keyboard.press('Backspace'); continue; }
    if (key === 'ahorcado') { await page.keyboard.press('abcdefghijklmnopqrstuvwxyz'[i % 26]); await page.waitForTimeout(60); continue; }
    if (key === 'el rosco') {   // contesta mal unas letras, pasa otra y termina
      if (i < 4) { await page.getByRole('textbox', { name: 'Tu respuesta' }).fill('zzz'); await page.keyboard.press('Enter'); }
      else if (i === 4) await tap(btn(page, 'Pasapalabra'));
      else await tap(btn(page, 'Terminar partida'));
      await page.waitForTimeout(80); continue;
    }
    if (key === '2048') { await page.keyboard.press(['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'][rnd(4)]); await page.waitForTimeout(40); continue; }
    if (key === 'nonogramas' && await tap(btn(page, 'Rendirme'))) continue;
    if (key === 'orden cronológico' && await tap(btn(page, /^(Comprobar|Siguiente ronda|Ver resultado)/))) { await page.waitForTimeout(150); continue; }
    if (key === 'cálculo rápido') { await page.clock.runFor(20000); continue; }
    if (key === 'sudoku') {   // una casilla vacía y un número cualquiera: a los 3 errores se acaba
      await tap(page.locator('button[aria-label$="vacía"]').nth(rnd(20))); await page.keyboard.press(String(1 + rnd(9))); await page.waitForTimeout(40); continue;
    }
    const all = page.locator('main button:enabled');
    const n = await all.count();
    if (!n) { await page.waitForTimeout(150); continue; }
    const b = all.nth(rnd(n));
    const label = await b.evaluate(e => (e.innerText || '') + ' ' + (e.getAttribute('aria-label') || '')).catch(() => 'Salir');
    if (!/Inicio|Salir|Volver|Atrás|Compartir|Retar|Cambiar|Menú|Reiniciar|Nuev[ao]|Descargar/i.test(label)) await b.click({ timeout: 600 }).catch(() => {});
    await page.waitForTimeout(40);
  }
  return !end;
}

const scenarios = titles => {
  const list = [];
  for (const title of titles) {
    const key = title.toLowerCase();
    if (QUIZ.test(title)) {
      list.push([`${title} · solo`, async (p, e) => { await openGame(p, title); await launch(p); await playQuiz(p, e, END.quiz); }]);
      list.push([`${title} · con amigos`, async (p, e) => {
        await openGame(p, title); await p.getByText('Con amigos', { exact: true }).first().click();
        await btn(p, /Beto/).first().click(); await launch(p); await playQuiz(p, e, END.quiz);
      }]);
    } else if (title === 'Dibuja y adivina') list.push([`${title} · con amigos`, async (p, e) => {
      await openGame(p, title);
      for (const n of [/Ana/, /Beto/]) if (!await btn(p, '¡A jugar!').count()) await btn(p, n).first().click();
      await btn(p, '¡A jugar!').first().click();
      for (let i = 0; i < 4; i++) {   // 2 jugadores × 2 vueltas
        await btn(p, /ver palabras/).first().click(); await p.locator('[data-palabra]').first().click();
        const c = await p.locator('canvas').boundingBox();
        await p.mouse.move(c.x + 40, c.y + 40); await p.mouse.down(); await p.mouse.move(c.x + 120, c.y + 90, { steps: 5 }); await p.mouse.up();
        await btn(p, '¡Acertada!').first().click(); await p.locator('[data-acierta]').first().click();
        await btn(p, /^(Siguiente|Ver resultado)$/).first().click();
        if (e.length) return;
      }
      if (!END.quiz.test(await alive(p, 'al terminar'))) throw new Error('la partida no termina');
    }]);
    else list.push([`${title} · solo`, async (p, e, note) => { await openGame(p, title); if (!await playSolo(p, e, key)) note('jugado un rato, sin llegar al final'); }, { clock: key === 'cálculo rápido' }]);
  }
  for (const [mode, label, title] of [['daily', 'Reto del día', 'Trivia'], ['muerte', 'Muerte súbita', 'Trivia'], ['crono', 'Contrarreloj', 'Trivia'], ['daily', 'Reto del día', 'Ojímetro']]) {
    list.push([`${title} · ${label}`, async (p, e) => {
      await openGame(p, title); await p.locator('button[aria-pressed]').filter({ hasText: label }).first().click(); await launch(p);
      await playQuiz(p, e, END.quiz, { clock: mode === 'crono' });
    }, { clock: mode === 'crono' }]);
  }
  list.push(['Torneo con amigos', async (p, e) => {
    await p.evaluate(() => window.dispatchEvent(new CustomEvent('sbl:torneo')));
    await btn(p, /Beto/).first().click();
    await btn(p, 'Crear torneo').first().click();
    for (let leg = 0; leg < 6; leg++) {
      await p.waitForTimeout(300);
      if (END.torneo.test(await alive(p, 'en el torneo'))) return;
      await btn(p, /^Jugar (?!online)/).first().click(); await p.waitForTimeout(300);
      await launch(p);
      await playQuiz(p, e, /Juego \d de \d|Fin del torneo/i);
      if (e.length) return;
    }
    throw new Error('el torneo no termina');
  }]);
  // Lo que ya hay guardado y lo que se acaba de jugar tiene que seguir ahí tras recargar
  list.push(['Recargar: estadísticas, historial y rachas siguen ahí', async (p, e) => {
    const leer = () => p.evaluate(() => JSON.parse(localStorage.getItem('geo-logic-hub:v1')));
    await openGame(p, 'Trivia'); await p.locator('button[aria-pressed]').filter({ hasText: 'Reto del día' }).first().click(); await launch(p);
    await playQuiz(p, e, END.quiz);
    await p.waitForTimeout(400);
    const antes = await leer();
    if (!antes.stats?.g4?.q || !antes.stats.g4.g) throw new Error('la partida no suma estadísticas');
    if (antes.solo?.[0]?.g !== 'g4') throw new Error('la partida en solitario no se apunta en el historial');
    if (!antes.streak?.n) throw new Error('la partida no cuenta para la racha');
    for (let i = 0; i < 2; i++) { await p.goto(URL); await p.waitForSelector('[aria-label^="Jugar a "]', { state: 'attached' }); await p.waitForTimeout(600); }
    const despues = await leer();
    for (const k of ['stats', 'solo', 'history', 'streak', 'ach', 'dailyDone'])
      if (JSON.stringify(despues[k]) !== JSON.stringify(antes[k])) throw new Error('al recargar cambia o se pierde: ' + k);
    await p.evaluate(() => window.dispatchEvent(new CustomEvent('sbl:profile', { detail: { tab: 'hist' } }))); await p.waitForTimeout(500);
    const t = await text(p) + await p.evaluate(() => document.body.innerText);
    if (!/En solitario/.test(t) || !/Mismo móvil/.test(t)) throw new Error('el historial no enseña las dos clases de partida');
  }, { state: { ...STATE, history: [{ t: 1, g: 'g4', m: 'local', p: [{ n: 'Ana', s: 3, me: true }, { n: 'Beto', s: 1 }] }] } }]);
  // Juegos que el robot no sabe terminar: se deja la partida a un paso del final, se da ese paso y tiene que quedar apuntada
  const PARTIDA = 'sbl:partida:', MAIN = 'geo-logic-hub:v1';
  const leer = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
  const poner = (p, k, v) => p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [k, v]);
  const jugar = p => btn(p, /^Jugar$/).first().click();
  const seguir = async (p, title) => { await p.goto(URL); await openGame(p, title); await btn(p, 'Continuar').first().click(); };
  const casi = {
    '2048': ['g13', async p => {
      await poner(p, PARTIDA + 'g13', { tiles: [{ id: 1, r: 0, c: 0, v: 1024 }, { id: 2, r: 0, c: 1, v: 1024 }], score: 0, won: false, keep: false });
      await p.goto(URL); await openGame(p, '2048'); await p.locator('button[aria-label="Izquierda"]').click();
    }],
    'Memoria de parejas': ['g14', async p => {
      await openGame(p, 'Memoria de parejas'); await jugar(p);
      const carta = i => p.locator('[aria-label="Cartas"] button').nth(i);
      await carta(0).click(); await carta(1).click(); await p.waitForTimeout(1200);
      const f = await leer(p, PARTIDA + 'g14'), ultima = f.cards[0].pair;
      const par = f.cards.map((c, i) => [c.pair, i]).filter(x => x[0] === ultima).map(x => x[1]);
      await poner(p, PARTIDA + 'g14', { ...f, done: f.cards.map((c, i) => i).filter(i => !par.includes(i)) });
      await seguir(p, 'Memoria de parejas'); for (const i of par) await carta(i).click();
    }],
    'Nonogramas': ['g17', async p => {
      await openGame(p, 'Nonogramas'); await jugar(p);
      const celda = rc => p.locator(`[data-rc="${rc}"]`);
      await celda('0,0').press('Enter');
      const f = await leer(p, PARTIDA + 'g17'), r = f.pz.sol.findIndex(x => x.includes(1)), c = f.pz.sol[r].indexOf(1);
      const grid = f.pz.sol.map(x => x.map(v => (v === 1 ? 1 : 0))); grid[r][c] = 0;
      await poner(p, PARTIDA + 'g17', { ...f, grid });
      await seguir(p, 'Nonogramas'); await celda(`${r},${c}`).press('Enter');
    }],
    'Sopa de letras': ['g19', async p => {
      await openGame(p, 'Sopa de letras'); await jugar(p); await p.waitForTimeout(400);
      const f = await leer(p, PARTIDA + 'g19'), falta = f.pz.words[0];
      await poner(p, PARTIDA + 'g19', { ...f, found: f.pz.words.slice(1).map(w => ({ w: w.w, cells: w.cells, col: 0 })) });
      await seguir(p, 'Sopa de letras');
      for (const x of [falta.cells[0], falta.cells[falta.cells.length - 1]]) await p.locator(`[data-rc="${x[0]},${x[1]}"]`).press('Enter');
    }],
    'Conexiones': ['g29', async p => {
      await openGame(p, 'Conexiones');
      for (let g = 0; g < 4; g++) {   // la palabra n es del grupo n / 4
        for (let i = 0; i < 4; i++) await p.locator(`[data-w="${g * 4 + i}"]`).click();
        await btn(p, 'Comprobar').first().click();
      }
    }],
    'Crucigrama mini': ['g30', async p => {
      await openGame(p, 'Crucigrama mini');
      const destapar = btn(p, 'Destapar letra');
      for (let i = 0; i < 25; i++) {
        const c = p.locator(`[data-c="${i}"]`);
        if (!await c.count() || !await destapar.count()) continue;
        await c.click(); await destapar.first().click();
      }
    }],
    'Solitario': ['g21', async p => {
      await openGame(p, 'Solitario'); await jugar(p); await p.waitForTimeout(400);
      const f = await leer(p, PARTIDA + 'g21');
      const palo = (s, n) => Array.from({ length: n }, (_, i) => ({ id: s * 13 + i, s, r: i + 1, up: true }));
      await poner(p, PARTIDA + 'g21', { ...f, hist: [], g: { stock: [], waste: [], found: [palo(0, 13), palo(1, 13), palo(2, 13), palo(3, 12)], tab: [[{ id: 51, s: 3, r: 13, up: true }], [], [], [], [], [], []], moves: 100 } });
      await seguir(p, 'Solitario');
      const rey = p.locator('button[aria-pressed][aria-label="rey de tréboles"]');
      await rey.click(); await rey.click();
    }],
    'Orden cronológico': ['g16', async p => {
      await poner(p, PARTIDA + 'g16', { lvl: 1, rd: 5, items: [1, 2, 3, 4, 5].map(i => ({ t: 'Suceso ' + i, y: 1000 + i })), score: 100, hits: 5, phase: 'check' });
      await seguir(p, 'Orden cronológico'); await btn(p, 'Ver resultado').first().click();
    }],
    'Sudoku': ['g6', async p => {
      await openGame(p, 'Sudoku'); await p.locator('button.group').first().click();
      await p.waitForFunction(k => JSON.parse(localStorage.getItem(k)).sudoku, MAIN);
      const m = await leer(p, MAIN), g = m.sudoku, sel = g.puzzle.findIndex(v => !v);
      const values = g.solution.slice(); values[sel] = 0;
      await poner(p, MAIN, { ...m, sudoku: { ...g, values, sel } });
      await p.goto(URL); await openGame(p, 'Sudoku'); await p.waitForTimeout(400); await p.keyboard.press(String(g.solution[sel]));
    }],
  };
  for (const [title, [gid, acabar]] of Object.entries(casi)) list.push([`${title} · al terminar queda en el historial`, async p => {
    const apuntadas = async () => ((await leer(p, MAIN)).solo || []).filter(x => x.g === gid).length;
    await acabar(p);
    await p.waitForTimeout(1500);
    if (await apuntadas() !== 1) throw new Error('no se apunta la partida terminada');
    await p.goto(URL); await openGame(p, title); await p.waitForTimeout(700);
    if (await apuntadas() !== 1) throw new Error('al volver a entrar se apunta otra vez');
  }]);
  list.push(['El impostor · partida entera', async p => {
    await openGame(p, 'El impostor');
    await p.getByPlaceholder('Nombre del jugador').fill('Carla'); await p.getByPlaceholder('Nombre del jugador').press('Enter');
    await btn(p, /Beto/).first().click();   // Ana ya viene marcada
    await btn(p, /^Jugar$/).first().click();
    for (let i = 0; i < 3; i++) { await btn(p, /Ver mi palabra/).first().click(); await btn(p, 'Ocultar').first().click(); }
    await p.goto(URL); await openGame(p, 'El impostor'); await btn(p, 'Continuar').first().click();
    await btn(p, 'Ir a votar').first().click();
    const f = await leer(p, 'sbl:partida:g24'), imp = (await leer(p, MAIN)).players.find(x => x.id === f.g.r.imp).name;
    await btn(p, new RegExp(imp + '$')).first().click(); await btn(p, /enseñar la palabra/).first().click(); await btn(p, 'No, falló').first().click();
    await btn(p, 'Terminar partida').first().click();
    await btn(p, 'Jugar otra vez').first().waitFor({ timeout: 3000 });
    if (await leer(p, 'sbl:partida:g24')) throw new Error('la partida terminada no se borra');
  }]);
  list.push(['Pantallas: perfil, historial, ranking, ajustes, online, aprender', async p => {
    for (const tab of ['perfil', 'hist', 'rank']) { await p.evaluate(t => window.dispatchEvent(new CustomEvent('sbl:profile', { detail: { tab: t } })), tab); await p.waitForTimeout(400); await alive(p, 'en perfil'); }
    await p.goto(URL); await p.locator('button[aria-label="Ajustes"]').click(); await p.waitForTimeout(400); await alive(p, 'en ajustes');
    await p.goto(URL); await btn(p, /online/i).first().click(); await p.waitForTimeout(600); await alive(p, 'en online');
    await p.goto(URL); await btn(p, /Aprender/).first().click(); await p.waitForTimeout(600); await alive(p, 'en aprender');
  }]);
  return list;
};

// Salas online contra el Firebase falso (compila aparte con FAKE_FB=1): crear sala, entrar y empezar cada juego
async function fakeServer() {
  const { execSync, spawn } = require('child_process'), root = path.join(__dirname, '..');
  execSync('node build.js', { cwd: root, env: { ...process.env, FAKE_FB: '1' }, stdio: 'pipe' });
  const port = 8791 + (process.pid % 100);
  const srv = spawn('node', ['tests/fake/server.mjs', 'dist', String(port)], { cwd: root, stdio: 'ignore' });
  const url = `http://127.0.0.1:${port}/test-fake.html`;
  for (let i = 0; i < 50; i++) { try { if ((await fetch(url)).ok) return { url, srv }; } catch {} await new Promise(r => setTimeout(r, 200)); }
  srv.kill(); throw new Error('el servidor falso no arranca');
}
const ONLINE = ['Trivia', '¿Quién soy?', 'Ojímetro', 'Banderas', 'Formas de países', 'Dos verdades y una mentira', '¿Dónde ocurre esto?'];
async function onlineRoom(browser, url, title, errors) {
  const who = nm => ({ ...STATE, me: { nm, emo: '🐼', col: '#0ea5e9' } });
  const a = await open(browser, { url, state: who('Ana') }), b = await open(browser, { url, state: who('Beto') });
  try {
    await btn(a.page, /online/i).first().click();
    await btn(a.page, 'Crear sala').first().click();
    await a.page.waitForSelector('text=Código de la sala', { timeout: 15000 });
    const code = ((await text(a.page)).match(/\n([A-Z]{4})\n/) || [])[1];
    if (!code) throw new Error('no se ve el código de la sala');
    await b.page.goto(url + '#sala=' + code); await b.page.reload();
    await a.page.waitForSelector('text=Jugadores (2)', { timeout: 15000 });
    await a.page.locator('button').filter({ hasText: title }).first().click();
    await tap(btn(a.page, /^Siguiente/)); await a.page.waitForTimeout(400);
    await btn(a.page, /^Empezar/).first().click();
    for (const p of [a.page, b.page]) await p.locator('button.quiz-opt, input[inputmode="decimal"]').or(p.getByText('Bloquear respuesta')).first().waitFor({ timeout: 25000 });
  } catch (e) {
    // si vuelve a fallar, que quede escrito qué veía cada uno
    for (const [quien, p] of [['anfitrión', a.page], ['invitado', b.page]]) console.log('   ', quien, 'veía:', (await p.locator('#root').innerText().catch(() => '')).replace(/\n+/g, ' · ').slice(0, 300));
    throw e;
  } finally { errors.push(...a.errors, ...b.errors); await a.ctx.close(); await b.ctx.close(); }
}

(async () => {
  const t0 = Date.now();
  const browser = await chromium.launch();
  const web = APARTE ? await servir() : null;
  const first = await open(browser);
  const titles = await first.page.$$eval('[aria-label^="Jugar a "]', els => [...new Set(els.map(e => e.getAttribute('aria-label').slice(8)))]);
  await first.ctx.close();
  if (titles.length < 20) { console.error('Solo veo', titles.length, 'juegos en la portada'); process.exit(1); }
  const online = ONLINE.map(t => [`Online · ${t}`]).filter(([n]) => n.toLowerCase().includes(only));
  const queue = scenarios(titles).filter(([n]) => n.toLowerCase().includes(only)), failed = [];
  let total = queue.length + online.length;
  const worker = async () => {
    for (let s; (s = queue.shift());) {
      const [name, run, opts] = s; let ctx, errors = [], note = '';
      try {
        const o = await open(browser, opts); ctx = o.ctx; errors = o.errors;
        await Promise.race([run(o.page, errors, m => { note = m; }), new Promise((_, rej) => setTimeout(() => rej(new Error('tarda más de 3 minutos')), 180000).unref())]);
        if (!errors.length) await alive(o.page, 'al terminar');
      } catch (e) { errors.push(e.message.split('\n')[0]); }
      await ctx?.close().catch(() => {});
      if (errors.length) failed.push(name);
      console.log(errors.length ? 'FALLA' : 'ok   ', name, note ? `(${note})` : '', errors.slice(0, 3).join(' | '));
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  if (online.length) {
    let fake;
    try {
      fake = await fakeServer();
      for (const [name] of online) {
        const errors = [];
        try { await onlineRoom(browser, fake.url, name.slice(9), errors); } catch (e) { errors.push(e.message.split('\n')[0]); }
        // el servidor falso deniega a propósito algunas escrituras según las reglas (403)
        if (errors.length) failed.push(name);
        console.log(errors.length ? 'FALLA' : 'ok   ', name, errors.slice(0, 3).join(' | '));
      }
    } catch (e) { failed.push('salas online'); console.log('FALLA salas online', e.message.split('\n')[0]); }
    fake?.srv.kill();
  }
  if (APARTE && !only) {
    try { await comprobarDatos(browser); console.log('ok    Web guardada: sin conexión y con un archivo que falta'); }
    catch (e) { failed.push('web guardada'); console.log('FALLA Web guardada', e.message.split('\n')[0]); }
    total++;
  }
  web?.close();
  await browser.close();
  console.log(`\n${total - failed.length} de ${total} recorridos bien en ${Math.round((Date.now() - t0) / 1000)} s` + (failed.length ? `. Fallan: ${failed.join(', ')}` : ''));
  process.exit(failed.length || !total ? 1 : 0);
})();
