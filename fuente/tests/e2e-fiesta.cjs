// Los juegos de grupo online de punta a punta, con 4 móviles contra el Firebase falso (que aplica las reglas).
// Uso: FAKE_FB=1 node build.js && node tests/fake/server.mjs dist 8765 &  NODE_PATH=$(npm root -g) node tests/e2e-fiesta.cjs
// Con reglas antiguas: RULES=ruta node tests/fake/server.mjs … y VIEJAS=1 en este script.
const { chromium } = require('playwright');
const URL_ = 'http://127.0.0.1:8765', FOTOS = process.env.FOTOS;
const errores = [], fallos = [];
const check = (c, m) => { console.log((c ? '  ok   ' : '  FALLA ') + m); if (!c) fallos.push(m); };
const api = async p => (await fetch(URL_ + '/api/' + p)).json();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const texto = pg => pg.innerText('body');
const ve = (pg, t, ms = 15000) => pg.getByText(t, { exact: false }).first().waitFor({ timeout: ms });
const boton = (pg, name) => pg.getByRole('button', { name }).first();

(async () => {
  const b = await chromium.launch();
  const movil = async (nm) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: false });
    await ctx.addInitScript(`window.__GLH_FIREBASE__={apiKey:'x',databaseURL:'http://x',projectId:'x'};try{if(!localStorage.getItem('geo-logic-hub:v1'))localStorage.setItem('geo-logic-hub:v1',JSON.stringify({players:[{id:'p1x2y3z4',name:'Tu',color:'#10b981',streak:0}],activeId:'p1x2y3z4',me:{nm:'${nm}',emo:'🐼',col:'#0ea5e9'}}))}catch(e){}`);
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errores.push(nm + ': ' + e.message));
    pg.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errores.push(nm + ' consola: ' + m.text()));
    pg.nm = nm; return pg;
  };
  const M = []; for (const n of ['Ana', 'Beto', 'Cris', 'Dani']) M.push(await movil(n));
  const [A, B, C, D] = M;
  await A.goto(URL_ + '/'); await boton(A, 'Jugar online').click(); await boton(A, 'Crear sala').click(); await ve(A, 'Código de la sala');
  const code = (await texto(A)).match(/\n([A-Z]{4})\n/)[1];
  for (const p of [B, C, D]) { await p.goto(URL_ + '/#sala=' + code); }
  for (const p of M) await ve(p, 'Jugadores (4)', 25000);
  const uid = {}; for (const p of M) uid[p.nm] = await p.evaluate(() => window.__fake.uid());
  const sala = async () => (await api('dump')).rooms[code];
  const pub = async () => { const s = await sala(); return JSON.parse(s.players[s.host].gs.pj || '{}'); };
  const fase = async (f, ms = 15000) => { const t = Date.now(); let p; while (Date.now() - t < ms) { p = await pub(); if (p.f === f) return p; await sleep(150); } throw new Error('no llega la fase ' + f + ' (está en ' + p?.f + ')'); };
  const foto = async (pg, n) => { if (FOTOS) await pg.screenshot({ path: `${FOTOS}/${n}.png` }); };
  const ancho = async (pg, donde) => check(await pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'sin desbordar a lo ancho: ' + donde);
  const porUid = u => M.find(p => uid[p.nm] === u);

  if (process.env.VIEJAS) {
    check(await A.getByRole('button', { name: /El impostor/ }).isDisabled(), 'con reglas antiguas, los juegos de grupo salen «Aún sin activar»');
    check((await texto(A)).includes('Aún sin activar'), 'se ve el aviso');
    await boton(A, 'Empezar').click().catch(async () => { await boton(A, 'Siguiente').click(); await boton(A, 'Empezar').click(); });
    for (const p of M) await p.locator('button.quiz-opt').first().waitFor();
    check(true, 'la Trivia online sigue funcionando con las reglas antiguas');
    await b.close(); console.log(errores.filter(e => !/permission/i.test(e))); process.exit(fallos.length ? 1 : 0);
  }

  console.log('1) El impostor');
  await boton(A, /El impostor/).click(); await ancho(A, 'sala con El impostor'); await foto(A, 'sala-impostor');
  await boton(A, 'Empezar').click();
  for (const p of M) await boton(p, 'Ver mi palabra').click();
  await sleep(800);
  const vistas = []; for (const p of M) vistas.push(await texto(p));
  check(vistas.filter(t => t.includes('Eres el impostor')).length === 1, 'hay exactamente un impostor');
  const imp = M[vistas.findIndex(t => t.includes('Eres el impostor'))];
  const privs = (await sala()).priv;
  const palabra = JSON.parse(privs[uid[M.find(p => p !== imp).nm]]).w;
  check(vistas.filter(t => t.includes(palabra)).length === 3, 'los otros tres ven la palabra «' + palabra + '»');
  await B.getByLabel('Tu pista').fill('pista-beto'); await B.getByLabel('Tu pista').press('Enter');
  for (const p of M) await ve(p, 'pista-beto');
  check(true, 'la pista la ven todos'); await foto(B, 'impostor-pistas'); await ancho(B, 'pistas');
  await boton(A, 'Ir a votar').click(); await fase('voto');
  const otro = M.find(p => p !== imp);
  for (const p of M) await p.locator('[data-voto]').filter({ hasText: (p === imp ? otro : imp).nm }).click();
  await fase('adivina'); await ve(imp, 'Última oportunidad');
  await imp.getByLabel('La palabra').fill(palabra.toLowerCase()); await imp.getByLabel('La palabra').press('Enter');
  for (const p of M) await ve(p, 'Gana el impostor');
  check(true, 'pillado pero adivina: gana el impostor'); await foto(C, 'impostor-fin');
  await boton(A, 'Otra ronda').click(); await fase('pistas'); await ve(D, 'Ver mi palabra');
  check(true, 'otra ronda');
  await A.reload(); await boton(A, 'Jugar online').click(); await boton(A, /Volver a la sala/).click(); await ve(A, 'Ver mi palabra', 25000);
  await sleep(5000);
  const h = (await sala()).host, jefe = porUid(h);
  check((await pub()).f === 'pistas' && (await pub()).ronda >= 2, 'el anfitrión recarga y la partida sigue (manda ' + jefe.nm + ')');
  await boton(jefe, 'Ir a votar').click(); await fase('voto'); await boton(jefe, 'Volver a la sala').click();
  if (jefe !== A) {   // que Ana recupere el mando para el resto de la prueba
    await jefe.reload(); await boton(jefe, 'Jugar online').click(); await sleep(5000); await boton(jefe, /Volver a la sala/).click();
  }
  for (const p of M) await ve(p, 'Jugadores (4)');

  console.log('2) Stop');
  await boton(A, /^Stop/).click(); await boton(A, '1').click();
  await boton(A, 'Empezar').click();
  const s = await fase('escribir');
  for (const p of M) await p.locator('[data-letra]').waitFor();
  for (const [i, p] of [B, C].entries()) { const ins = p.locator('form input'); for (let k = 0; k < 6; k++) await ins.nth(k).fill(s.letra + 'palabra' + (k === 0 ? '' : i)); }
  await foto(B, 'stop-escribir'); await ancho(B, 'stop');
  await D.locator('form input').nth(0).fill(s.letra + 'palabra');
  await sleep(600);
  await boton(B, '¡STOP!').click();
  const r = await fase('revisar');
  check(r.resp[uid.Cris].animal === s.letra + 'palabra1' && r.resp[uid.Dani].nombre === s.letra + 'palabra', 'llegan las respuestas de todos');
  check(r.stopDe === uid.Beto, 'consta quién hizo STOP');
  for (const p of M) await ve(p, 'Sin respuesta');
  await foto(A, 'stop-revisar'); await ancho(A, 'revisar');
  await boton(A, 'Ver resultado').click(); for (const p of M) await ve(p, '¡Gana Beto!');
  check(true, 'gana quien más puntos tiene');
  await boton(A, 'Cambiar de juego').click(); for (const p of M) await ve(p, 'Jugadores (4)');

  console.log('3) Dibuja y adivina');
  await boton(A, /Dibuja y adivina/).click(); await boton(A, '1').click(); await boton(A, 'Empezar').click();
  let d = await fase('elige'); const pintor = porUid(d.dib), mirones = M.filter(p => p !== pintor);
  await pintor.locator('[data-palabra]').first().click(); d = await fase('dibuja');
  const caja = await pintor.locator('canvas').boundingBox();
  await pintor.mouse.move(caja.x + 40, caja.y + 40); await pintor.mouse.down();
  for (let i = 1; i <= 20; i++) await pintor.mouse.move(caja.x + 40 + i * 10, caja.y + 40 + i * 8);
  await pintor.mouse.up(); await sleep(900);
  const negros = pg => pg.evaluate(() => { const c = document.querySelector('canvas'), px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] < 60 && px[i + 1] < 60) n++; return n; });
  check(await negros(mirones[0]) > 200, 'el dibujo se ve en otro móvil');
  await foto(pintor, 'dibuja-pintor'); await foto(mirones[0], 'dibuja-mira'); await ancho(pintor, 'pintor'); await ancho(mirones[0], 'mirón');
  await boton(pintor, 'Borrar todo').click(); await sleep(900); check(await negros(mirones[0]) === 0, 'borrar todo también se ve');
  const w = JSON.parse((await sala()).priv[d.dib]).w;
  check(!(await texto(mirones[0])).includes(w), 'quien adivina no ve la palabra');
  await mirones[1].getByLabel('¿Qué es?').fill('ni idea'); await mirones[1].getByLabel('¿Qué es?').press('Enter'); await ve(mirones[2], 'ni idea');
  await mirones[0].getByLabel('¿Qué es?').fill(w); await mirones[0].getByLabel('¿Qué es?').press('Enter');
  d = await fase('visto'); check(d.quien === uid[mirones[0].nm] && d.sc[d.dib] > 0, 'acierto puntuado');
  for (const p of M) await ve(p, 'Lo ha acertado');
  await boton(A, 'Siguiente').click(); d = await fase('elige'); check(d.turno === 1, 'pasa el turno');
  await boton(A, 'Volver a la sala').click(); for (const p of M) await ve(p, 'Jugadores (4)');

  console.log('4) Palabra prohibida');
  await boton(A, /Palabra prohibida/).click(); await boton(A, '30 s').click(); await boton(A, '1').click(); await ancho(A, 'sala con equipos'); await foto(A, 'sala-tabu');
  await boton(A, 'Empezar').click();
  let t = await fase('pasa'); const da = porUid(t.da), mate = porUid(t.eq[0].find(u => u !== t.da)), rival = porUid(t.eq[1][0]);
  await boton(da, 'Empezar turno').click(); t = await fase('juego');
  await da.locator('[data-carta]').waitFor(); await rival.locator('[data-carta]').waitFor(); await ve(mate, '¡Adivina!');
  check(await mate.locator('[data-carta]').count() === 0, 'el compañero no ve la carta');
  await foto(da, 'tabu-pistas'); await ancho(da, 'carta');
  const c1 = await da.locator('[data-carta]').innerText();
  await boton(da, '¡Acierto!').click(); await sleep(900);
  check(await da.locator('[data-carta]').innerText() !== c1, 'sale otra carta');
  await boton(rival, 'Prohibida').click(); await sleep(900);
  await boton(da, '¡Acierto!').click();
  t = await fase('resumen', 40000); check(t.jugadas.map(j => j.r).join() === 'bien,falta,bien', 'resumen: acierto, falta, acierto');
  await boton(da, 'Continuar').click(); t = await fase('pasa'); check(t.puntos[0] === 1, 'puntos del equipo');
  check(t.eq[1].includes(t.da), 'turno del otro equipo');

  console.log('5) escrituras rechazadas y errores');
  const st_ = await api('stats');
  const malas = st_.deniedLog.filter(x => !/\/(cap|players\/[^/]+)$/.test(x.path) && !/ranking|elo/.test(x.path));
  check(malas.length === 0, 'ninguna escritura rechazada por las reglas ' + JSON.stringify(malas.slice(0, 4)));
  check(errores.length === 0, 'sin errores en consola ' + JSON.stringify(errores.slice(0, 4)));
  await b.close();
  console.log(fallos.length ? `\n${fallos.length} FALLOS` : '\nTODO OK'); process.exit(fallos.length ? 1 : 0);
})().catch(e => { console.error(e); console.log(errores); process.exit(1); });
