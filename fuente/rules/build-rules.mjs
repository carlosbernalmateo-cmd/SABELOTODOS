// Genera database.rules.json (las reglas de Firebase Realtime Database).
// Se escribe en JS para no repetir a mano las expresiones largas; el JSON generado es lo que se pega en la consola.
import fs from 'node:fs';
const ME = "auth.uid";
const P = "'rooms/' + $code";
const HOST = `root.child(${P} + '/host').val()`;
const GS = (k) => `root.child(${P} + '/players/' + ${HOST} + '/gs/${k}').val()`;
const FRESH = `root.child(${P} + '/meta/createdAt').val() > now - 86400000`;           // las salas caducan a las 24 h
const INT = (v, lo, hi) => `${v}.isNumber() && ${v}.val() >= ${lo} && ${v}.val() <= ${hi} && ${v}.val() % 1 === 0`;
const STR = (max, min = 0) => ({ '.validate': `newData.isString() && newData.val().length >= ${min} && newData.val().length <= ${max}` });
const ISO = { '.validate': "newData.isString() && newData.val().matches(/^[A-Z]{2}$/)" };
const NUM = { '.validate': 'newData.isNumber()' };
const BOOL = { '.validate': 'newData.isBoolean()' };
const ONEOF = (arr) => ({ '.validate': arr.map(x => `newData.val() === ${typeof x === 'string' ? `'${x}'` : x}`).join(' || ') });
const NO = { '.validate': false };

// la respuesta debe ser de la ronda en curso y llegar dentro de su ventana de tiempo (hora de servidor)
const ROUND = `newData.child('e').val() === ${GS('e')} && newData.child('r').val() === ${GS('r')} && ${GS('ph')} === 'q'`;
const WINDOW = `newData.child('ts').val() >= ${GS('rs')} - 1500 && (${GS('tl')} === 0 || newData.child('ts').val() <= ${GS('rs')} + ${GS('tl')} * 1000 + 3000)`;
const ONCE = "(!data.exists() || data.child('e').val() !== newData.child('e').val() || data.child('r').val() !== newData.child('r').val())";

// ranking y Elo: una escritura = una partida nueva, con la hora del servidor y al menos 30 s desde la anterior
const UNA_PARTIDA = "newData.child('t').val() === now && (!data.exists() || (newData.child('n').val() === data.child('n').val() + 1 && (!data.child('t').exists() || now - data.child('t').val() >= 30000)))";

const rules = { rules: {
  '.read': false, '.write': false,
  rooms: { $code: {
    '.validate': "$code.matches(/^[A-Z]{4}$/)",
    // una sala de más de 24 h se puede borrar entera para liberar su código
    '.write': `auth != null && !newData.exists() && data.child('meta/createdAt').exists() && data.child('meta/createdAt').val() < now - 86400000`,
    // 1) código único: meta solo se puede crear una vez (si el código ya existe, la escritura se rechaza)
    meta: {
      '.read': 'auth != null',
      '.write': 'auth != null && !data.exists() && newData.exists()',
      '.validate': `newData.hasChildren(['createdAt', 'owner']) && newData.child('createdAt').val() === now && newData.child('owner').val() === ${ME}`,
      createdAt: NUM, owner: STR(36, 6), $o: NO,
    },
    // 2) anfitrión: lo reclama quien esté en la sala y no haya otro, o si el actual está desconectado
    host: {
      '.read': 'auth != null',
      '.write': `auth != null && root.child(${P} + '/meta').exists() && ((newData.exists() && newData.val() === ${ME} && root.child(${P} + '/players/' + ${ME}).exists() && (!data.exists() || data.val() === ${ME} || root.child(${P} + '/players/' + data.val() + '/online').val() !== true)) || (!newData.exists() && data.val() === ${ME}))`,
      '.validate': 'newData.isString()',
    },
    players: {
      '.read': 'auth != null',
      $pid: {
        '.write': `auth != null && $pid === ${ME} && ${FRESH}`,   // cada uno solo escribe en su propio nodo
        '.validate': "newData.hasChildren(['pid', 'nm', 'emo', 'col', 'online'])",
        pid: { '.validate': 'newData.val() === $pid' },
        nm: { '.validate': "newData.isString() && newData.val().length <= 16 && !newData.val().matches(/[<>]/)" },
        emo: STR(8, 1),
        col: { '.validate': "newData.isString() && newData.val().matches(/^#[0-9a-fA-F]{6}$/)" },
        v: NUM, online: BOOL, seen: NUM, host: BOOL, hs: NUM,
        // cap: la web lo escribe para saber si estas reglas están publicadas · vis: resumen de lo ya visto, para no repetir a nadie
        cap: { '.validate': 'newData.val() === 2 || newData.val() === 3 || newData.val() === 4' },   // 3: «¿Quién soy?» (g23) · 4: juegos de grupo
        vis: { '.validate': "newData.isString() && newData.val().length <= 30000 && newData.val().matches(/^[0-9a-z]*$/)" },
        rx: { '.validate': "newData.hasChildren(['e', 'n'])", e: STR(8, 1), n: NUM, $o: NO },
        // 3) «ya ha respondido»: público, sin la opción elegida
        ansd: { '.validate': `newData.hasChildren(['e', 'r']) && ${ROUND}`, e: NUM, r: { '.validate': INT('newData', 0, 29) }, $o: NO },
        // 4) estado de la partida: solo el anfitrión, con formato y límites de puntos
        gs: {
          '.validate': `newData.hasChildren(['e', 'g', 'n', 'tl', 'ph', 'r']) && ${HOST} === $pid`,
          e: NUM, rs: { '.validate': 'newData.isNumber() && newData.val() <= now + 10000' },
          pj: STR(40000),   // estado público de los juegos de grupo (lo escribe solo el anfitrión)
          g: ONEOF(['g4', 'g3', 'g8', 'g1', 'g2', 'g22', 'g23', ...Array.from({ length: 17 }, (_, i) => 'g' + (24 + i))]), n: ONEOF([5, 10, 15, 20, 30]), tl: ONEOF([0, 10, 15, 20, 30]), ph: ONEOF(['lobby', 'q', 'rev', 'end']),
          r: { '.validate': INT('newData', 0, 29) },
          q: {
            '.validate': "newData.hasChildren(['p'])",
            id: STR(40), g: ONEOF(['g4', 'g3', 'g8', 'g1', 'g2', 'g22', 'g23']), p: STR(420), f: ISO, big: BOOL, cat: STR(30), ai: BOOL, sil: BOOL, a: { '.validate': INT('newData', 0, 3) }, x: STR(520), num: BOOL, u: STR(12), v: { '.validate': 'newData.isNumber() && newData.val() > 0 && newData.val() <= 1e15' },
            o: { '.validate': 'newData.hasChildren()', $i: { '.validate': "$i.matches(/^[0-3]$/) && newData.hasChild('t')", t: STR(220), f: ISO, $o: NO } },
            $o: NO,
          },
          // puntos: nunca más de 200 por ronda jugada (100 base + hasta 100 de rapidez)
          sc: { $k: { '.validate': "$k.matches(/^[A-Za-z0-9]{6,36}$/) && newData.isNumber() && newData.val() >= 0 && newData.val() % 1 === 0 && newData.val() <= 200 * (newData.parent().parent().child('r').val() + 1)" } },
          nm: { $k: { '.validate': "$k.matches(/^[A-Za-z0-9]{6,36}$/) && newData.isString() && newData.val().length <= 16" } },
          res: { $k: { '.validate': "$k.matches(/^[A-Za-z0-9]{6,36}$/) && newData.hasChildren(['c', 'ok', 'p'])", c: { '.validate': INT('newData', -1, 3) }, ok: BOOL, p: { '.validate': INT('newData', 0, 200) }, v: { '.validate': 'newData.isNumber() && newData.val() >= 0 && newData.val() <= 1e15' }, $o: NO } },
          $o: NO,
        },
        $other: NO,
      },
    },
    // 5) respuestas reales: solo las lee su dueño y el anfitrión; una por ronda; con la hora del servidor
    sec: {
      '.read': `auth != null && ${HOST} === ${ME}`,
      $pid: {
        '.read': `auth != null && $pid === ${ME}`,
        '.write': `auth != null && $pid === ${ME} && ${FRESH}`,
        '.validate': `newData.hasChildren(['e', 'r', 'c', 't', 'ts']) && ${ROUND} && ${WINDOW} && ${ONCE}`,
        e: NUM, r: { '.validate': INT('newData', 0, 29) }, c: { '.validate': INT('newData', 0, 3) }, t: { '.validate': 'newData.isNumber() && newData.val() >= 0 && newData.val() <= 60000' },
        ts: { '.validate': 'newData.isNumber() && newData.val() === now' }, v: { '.validate': 'newData.isNumber() && newData.val() > 0 && newData.val() <= 1e15' }, $o: NO,
      },
    },
    // 10) juegos de grupo (El impostor, Stop…). Son textos genéricos para que un juego nuevo no obligue a cambiar las reglas.
    //     priv: lo que el anfitrión le cuenta a UNA persona (su palabra) · inb: lo que cada uno le manda al anfitrión · tinta: dibujo en directo
    priv: {
      $pid: {
        '.read': `auth != null && ($pid === ${ME} || ${HOST} === ${ME})`,
        '.write': `auth != null && ${HOST} === ${ME} && ${FRESH}`,
        '.validate': "$pid.matches(/^[A-Za-z0-9]{6,36}$/) && newData.isString() && newData.val().length <= 4000",
      },
    },
    inb: {
      '.read': `auth != null && ${HOST} === ${ME}`,
      $pid: {
        '.read': `auth != null && $pid === ${ME}`,
        '.write': `auth != null && $pid === ${ME} && ${FRESH}`,
        '.validate': `root.child(${P} + '/players/' + $pid).exists() && newData.isString() && newData.val().length <= 4000`,
      },
    },
    tinta: {
      '.read': 'auth != null',
      $pid: {
        '.write': `auth != null && $pid === ${ME} && ${FRESH} && root.child(${P} + '/meta').exists()`,
        $i: { '.validate': "$i.matches(/^[0-9]{1,4}$/) && newData.isString() && newData.val().length <= 6000" },
      },
    },
    $other: NO,
  } },
  // 9) perfil compartido entre dispositivos: el código (16 caracteres al azar) hace de llave; no se pueden listar
  perfiles: { $code: {
    '.read': 'auth != null',
    '.write': 'auth != null && newData.exists()',
    '.validate': "$code.matches(/^[A-HJKMNP-Z2-9]{16}$/) && newData.hasChildren(['d', 'n', 't']) && newData.child('n').val() === (data.exists() ? data.child('n').val() + 1 : 1)",
    d: { '.validate': 'newData.isString() && newData.val().length <= 600000' },
    n: NUM, t: { '.validate': 'newData.val() === now' }, $o: NO,
  } },
  // 6) reportes de preguntas erróneas: cualquiera con sesión escribe el suyo (uno por pregunta); solo se leen desde la consola de Firebase
  reports: { $gid: {
    '.validate': "$gid.matches(/^g[0-9]{1,2}$/)",
    $qid: {
      '.validate': "$qid.matches(/^[A-Za-z0-9_-]{1,60}$/)",
      $uid: {
        '.write': `auth != null && $uid === ${ME}`,
        '.validate': "newData.hasChildren(['w', 't'])",
        w: ONEOF(['wrong', 'unclear', 'outdated', 'other']),
        t: { '.validate': 'newData.isNumber() && newData.val() === now' },
        q: STR(200), $o: NO,
      },
    },
  } },
  // 8) ranking global por juego: cada uno publica su fila (apodo, Elo, puntos de la semana y del mes); todos con sesión pueden leerlo
  ranking: { $gid: { '.read': 'auth != null', '.validate': "$gid.matches(/^g[0-9]{1,2}$/)", $uid: {
    '.write': `auth != null && $uid === ${ME}`,
    '.validate': `newData.hasChildren(['nm', 'r', 'n', 'wk', 'wp', 'mo', 'mp', 't']) && ${UNA_PARTIDA}`,
    t: NUM,
    nm: { '.validate': "newData.isString() && newData.val().length >= 1 && newData.val().length <= 16 && !newData.val().matches(/[<>]/)" },
    r: { '.validate': "newData.isNumber() && newData.val() % 1 === 0 && newData.val() >= 100 && newData.val() <= 4000 && ((!data.exists() && newData.val() >= 936 && newData.val() <= 1064) || (data.exists() && newData.val() - data.val() <= 64 && data.val() - newData.val() <= 64))" },
    n: { '.validate': "newData.isNumber() && newData.val() % 1 === 0 && newData.val() >= 0 && newData.val() <= 1000000 && (!data.exists() || newData.val() <= data.val() + 1)" },
    wk: { '.validate': "newData.isString() && newData.val().matches(/^[0-9]{4}-W(0[1-9]|[1-4][0-9]|5[0-3])$/)" },
    mo: { '.validate': "newData.isString() && newData.val().matches(/^[0-9]{4}-(0[1-9]|1[0-2])$/)" },
    // los puntos del periodo solo pueden cambiar 64 de golpe (o empezar de cero si cambia la semana / el mes)
    wp: { '.validate': "newData.isNumber() && newData.val() % 1 === 0 && ((data.exists() && data.parent().child('wk').val() === newData.parent().child('wk').val() && newData.val() - data.val() <= 64 && data.val() - newData.val() <= 64) || ((!data.exists() || data.parent().child('wk').val() !== newData.parent().child('wk').val()) && newData.val() >= -64 && newData.val() <= 64))" },
    mp: { '.validate': "newData.isNumber() && newData.val() % 1 === 0 && ((data.exists() && data.parent().child('mo').val() === newData.parent().child('mo').val() && newData.val() - data.val() <= 64 && data.val() - newData.val() <= 64) || ((!data.exists() || data.parent().child('mo').val() !== newData.parent().child('mo').val()) && newData.val() >= -64 && newData.val() <= 64))" },
    $o: NO,
  } } },
  // 7) puntuación Elo por juego: se lee con sesión; cada uno escribe la suya y no puede moverla más de 64 puntos de golpe
  elo: { $uid: { '.read': 'auth != null', $gid: {
    '.validate': `$gid.matches(/^g[0-9]{1,2}$/) && newData.hasChildren(['r', 'n', 't']) && ${UNA_PARTIDA}`,
    t: NUM,
    '.write': `auth != null && $uid === ${ME}`,
    r: { '.validate': "newData.isNumber() && newData.val() % 1 === 0 && newData.val() >= 100 && newData.val() <= 4000 && ((!data.exists() && newData.val() >= 936 && newData.val() <= 1064) || (data.exists() && newData.val() - data.val() <= 64 && data.val() - newData.val() <= 64))" },
    n: { '.validate': "newData.isNumber() && newData.val() % 1 === 0 && newData.val() >= 0 && newData.val() <= 1000000 && (!data.exists() || newData.val() <= data.val() + 1)" },
    $o: NO,
  } } },
} };
fs.writeFileSync(new URL('../database.rules.json', import.meta.url), JSON.stringify(rules, null, 2) + '\n');
console.log('database.rules.json generado');
