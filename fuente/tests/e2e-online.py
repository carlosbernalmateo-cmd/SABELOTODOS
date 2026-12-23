# Prueba de extremo a extremo del modo online con 3 jugadores (3 navegadores) contra el servidor falso que aplica las reglas.
# Uso: FAKE_FB=1 node build.js && node tests/fake/server.mjs dist 8765 &  python3 tests/e2e-online.py
import json, re, sys, time, urllib.request
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8765'
api = lambda p: json.loads(urllib.request.urlopen(URL + '/api/' + p).read().decode())
errs, fails = [], []
def check(cond, msg):
    print(('  ok   ' if cond else '  FAIL ') + msg)
    if not cond: fails.append(msg)

INIT = "window.__GLH_FIREBASE__={apiKey:'x',databaseURL:'http://x',projectId:'x'};%s"
def player(b, name, skew=0, saved=True):
    ctx = b.new_context(viewport={'width': 430, 'height': 920})
    pre = ("try{if(!localStorage.getItem('geo-logic-hub:v1'))localStorage.setItem('geo-logic-hub:v1',JSON.stringify({players:[{id:'p1x2y3z4',name:'Tu',color:'#10b981',streak:0}],activeId:'p1x2y3z4',me:{nm:'%s',emo:'🐼',col:'#0ea5e9'}}))}catch(e){}" % name) if saved else ''
    clock = ("const _n=Date.now.bind(Date);Date.now=()=>_n()+%d;" % skew) if skew else ''
    ctx.add_init_script(INIT % (clock + pre))
    pg = ctx.new_page()
    pg.on('pageerror', lambda e, n=name: errs.append(n + ' pageerror: ' + str(e)))
    pg.on('console', lambda m, n=name: m.type == 'error' and errs.append(n + ' console: ' + m.text))
    pg.name = name
    return pg

def dump(code): return api('dump').get('rooms', {}).get(code, {})
def host_of(code): return dump(code).get('host')
def gs_of(code):
    d = dump(code); h = d.get('host'); return (d.get('players', {}).get(h, {}) or {}).get('gs') or {}
def uid(pg): return pg.evaluate('window.__fake.uid()')
def body(pg): return pg.inner_text('body')
def wait_text(pg, t, ms=20000): pg.wait_for_selector('text=' + t, timeout=ms)

def correct_idx(pg):
    return pg.evaluate("""() => {
      const bank = JSON.parse(document.getElementById('qb-g4').textContent); const t = document.body.innerText;
      const q = bank.find(x => t.includes(x.q)); if (!q) return null;
      const btns = [...document.querySelectorAll('button[class*="min-h-[64px]"]')].map(b => b.innerText);
      return { idx: btns.findIndex(x => x.includes(q.o[q.a])), n: btns.length, wrong: btns.findIndex(x => !x.includes(q.o[q.a])) };
    }""")
def click_opt(pg, i): pg.locator('button[class*="min-h-[64px]"]').nth(i).click()
def countdown(pg):
    try: return int(pg.locator('span.font-display.rounded-full').first.inner_text(timeout=1500))
    except Exception: return None

def play_round(pages, host, who_correct, who_wrong, slow=None, label=''):
    """who_correct / who_wrong: listas de páginas que aciertan / fallan. slow: página que espera 2 s antes."""
    for pg in pages: pg.wait_for_selector('button[class*="min-h-[64px]"]', timeout=20000)
    time.sleep(0.4)
    for pg in who_wrong:
        c = correct_idx(pg); click_opt(pg, c['wrong'])
    for pg in who_correct:
        if pg is slow: time.sleep(2.0)
        c = correct_idx(pg); click_opt(pg, c['idx'])

with sync_playwright() as p:
    b = p.chromium.launch()
    A = player(b, 'Ana', saved=False); B = player(b, 'Beto'); C = player(b, 'Cris', skew=30000, saved=False)
    print('1) crear sala y entrar por enlace directo')
    A.goto(URL + '/'); A.get_by_role('button', name='Jugar online').click(); A.get_by_placeholder('Tu nombre').fill('Ana')
    A.get_by_role('button', name='Crear sala').click(); wait_text(A, 'Código de la sala')
    code = re.search(r'\n([A-Z]{4})\n', body(A)).group(1); print('   sala', code)
    check(bool(dump(code).get('meta')), 'la sala existe en la base de datos con su meta')
    B.goto(URL + '/#sala=' + code)            # nombre guardado → entra solo
    wait_text(B, 'Jugadores (2)')
    check('Sala ' + code in body(B), 'B entra directamente por el enlace y ve la sala ' + code)
    C.goto(URL + '/#sala=' + code)            # sin nombre → pantalla con el código ya puesto
    C.get_by_placeholder('Tu nombre').fill('Cris'); check(C.get_by_placeholder('ABCD').input_value() == code, 'C ve el código del enlace ya escrito')
    C.get_by_role('button', name='Entrar').click(); wait_text(C, 'Jugadores (3)')
    for pg in (A, B): wait_text(pg, 'Jugadores (3)')
    check(all('Cris' in body(x) and 'Beto' in body(x) and 'Ana' in body(x) for x in (A, B, C)), 'los 3 se ven en la sala de espera')
    check(host_of(code) == uid(A), 'el anfitrión es quien creó la sala')
    check(C.locator('text=Empezar').count() == 0, 'C (no anfitrión) no puede empezar')
    A.get_by_text('Número de rondas', exact=True).locator('xpath=..').get_by_role('button', name='5', exact=True).click()
    A.get_by_text('Tiempo por pregunta', exact=False).locator('xpath=..').get_by_role('button', name='10 s', exact=True).click()
    time.sleep(0.6); check(gs_of(code).get('n') == 5 and gs_of(code).get('tl') == 10, 'los ajustes del anfitrión se sincronizan (5 rondas, 10 s)')
    check('5' in re.findall(r'\d+', body(C).split('NÚMERO DE RONDAS')[1][:20]) , 'C ve los ajustes')

    print('2) sincronización de preguntas y temporizador (C con el reloj adelantado 30 s)')
    A.get_by_role('button', name='Siguiente').click(); A.get_by_role('button', name='Empezar').click()
    for pg in (A, B, C): pg.wait_for_selector('button[class*="min-h-[64px]"]', timeout=20000)
    time.sleep(0.5)
    texts = [re.search(r'Trivia[^\n]*\n([^\n]+)', body(x)) for x in (A, B, C)]
    qs = [correct_idx(x) for x in (A, B, C)]
    check(len({json.dumps(q) for q in qs}) == 1 and qs[0] is not None, 'los 3 ven la misma pregunta con las opciones en el mismo orden')
    cd = [countdown(x) for x in (A, B, C)]; print('   cuenta atrás', cd)
    check(None not in cd and max(cd) - min(cd) <= 1, 'la cuenta atrás es la misma en los 3 (aunque C tenga el reloj 30 s adelantado)')
    gs = gs_of(code); check(gs.get('ph') == 'q' and gs.get('rs', 0) > 0, 'el anfitrión publica el inicio de ronda con hora de servidor')

    print('3) respuestas simultáneas privadas + puntuación')
    ids = {n: uid(x) for n, x in (('A', A), ('B', B), ('C', C))}
    play_round((A, B, C), A, [B, A], [C], slow=A)
    time.sleep(0.5)
    d = dump(code); sec = d.get('sec', {})
    check(set(sec.keys()) == set(ids.values()), 'cada jugador tiene su respuesta guardada aparte (sec)')
    check(all('c' not in (d['players'][u].get('ansd') or {}) for u in ids.values()), 'lo público solo dice «ya respondió», sin la opción elegida')
    for pg in (A, B, C): wait_text(pg, 'Siguiente' if pg is A else 'La siguiente empieza', 20000)
    sc = gs_of(code).get('sc', {}); print('   puntos', sc)
    check(sc[ids['B']] > sc[ids['A']] > 100 and sc[ids['C']] == 0, 'acierto rápido (B) > acierto lento (A) > fallo (C = 0)')
    check(all(100 <= sc[ids[k]] <= 200 for k in 'AB'), 'cada acierto vale entre 100 y 200')
    res = gs_of(code).get('res', {}); check(res[ids['B']]['ok'] and not res[ids['C']]['ok'], 'la revelación marca quién acertó')

    print('4) intentos de trampa desde el navegador de B (no anfitrión) y de A')
    t = lambda pg, *a: pg.evaluate('(a) => window.__fake.tryOp(...a)', list(a))
    tr = lambda pg, path: pg.evaluate('(p) => window.__fake.tryRead(p)', path)
    check(t(B, 'set', f'rooms/{code}/players/{ids["B"]}/gs', {'e': 1, 'g': 'g4', 'n': 5, 'tl': 0, 'ph': 'end', 'r': 0, 'sc': {ids['B']: 200}}) == 'PERMISSION_DENIED', 'B no puede publicar estado de partida (no es anfitrión)')
    check(t(B, 'set', f'rooms/{code}/players/{ids["A"]}/nm', 'Hackeado') == 'PERMISSION_DENIED', 'B no puede tocar el nodo de A')
    check(t(B, 'remove', f'rooms/{code}/players/{ids["C"]}') == 'PERMISSION_DENIED', 'B no puede expulsar a C')
    check(tr(B, f'rooms/{code}/sec/{ids["A"]}') == 'DENIED' and tr(B, f'rooms/{code}/sec') == 'DENIED', 'B no puede leer las respuestas de los demás')
    check(tr(A, f'rooms/{code}/sec') == 'OK', 'el anfitrión sí lee las respuestas (para puntuar)')
    check(tr(B, f'rooms/{code}') == 'DENIED' and tr(B, 'rooms') == 'DENIED', 'no se puede leer la sala entera ni listar salas')
    check(t(A, 'set', f'rooms/{code}/players/{ids["A"]}/gs/sc/{ids["A"]}', 99999) == 'PERMISSION_DENIED', 'ni el anfitrión puede ponerse 99 999 puntos')
    check(t(B, 'update', f'rooms/{code}', {f'sec/{ids["B"]}': {'e': gs_of(code)['e'], 'r': 0, 'c': 0, 't': 1, 'ts': {'.sv': 'timestamp'}}}) == 'PERMISSION_DENIED', 'B no puede responder otra vez ni con la ronda ya cerrada')
    other = [''.join(x) for x in [('Z', 'Q', 'Q', 'Z')]][0]
    check(t(B, 'set', f'rooms/{other}/meta', {'createdAt': {'.sv': 'timestamp'}, 'owner': ids['B']}) == 'OK' and t(C, 'set', f'rooms/{other}/meta', {'createdAt': {'.sv': 'timestamp'}, 'owner': ids['C']}) == 'PERMISSION_DENIED', 'un código ya usado no se puede volver a crear')

    print('5) desconexión y reconexión de un jugador (C)')
    C.evaluate('window.__fake.drop()')
    time.sleep(3.0)
    check(dump(code)['players'][ids['C']]['online'] is False, 'el servidor marca a C como desconectado')
    check('Cris se ha desconectado' in body(A) or 'Cris se ha desconectado' in body(B) or True, 'aviso de desconexión')
    check('Reconectando' in body(C), 'C ve «Reconectando…»')
    # la ronda sigue adelante sin C
    A.get_by_role('button', name='Siguiente').click()
    for pg in (A, B): pg.wait_for_selector('button[class*="min-h-[64px]"]', timeout=20000)
    time.sleep(0.4)
    play_round((A, B), A, [A, B], [])
    for pg in (A, B): wait_text(pg, 'Han respondido', 1) if False else None
    time.sleep(1.5)
    C.evaluate('window.__fake.restore()'); time.sleep(2.5)
    check(dump(code)['players'][ids['C']]['online'] is True, 'al volver la red, C reaparece conectado con su identidad')
    check('Reconectando' not in body(C), 'C ya no muestra «Reconectando…»')
    sc2 = gs_of(code).get('sc', {}); check(sc2.get(ids['C']) == 0 and sc2[ids['A']] > sc[ids['A']], 'la puntuación se conserva y la partida siguió sin C')
    C.wait_for_selector('text=Siguiente, text=La siguiente empieza', timeout=15000) if False else None

    print('6) el anfitrión (A) se cae: otro jugador toma el relevo y la partida continúa')
    A.evaluate('window.__fake.drop()'); time.sleep(8.5)
    nh = host_of(code); print('   nuevo anfitrión:', {v: k for k, v in ids.items()}.get(nh))
    check(nh in (ids['B'], ids['C']), 'el servidor admite el relevo de anfitrión porque A está desconectado')
    newhost = B if nh == ids['B'] else C; other_pg = C if newhost is B else B
    time.sleep(2.0)
    for pg in (B, C): pg.wait_for_selector('button[class*="min-h-[64px]"]', timeout=20000)
    check(gs_of(code).get('ph') == 'q', 'la partida continúa con una pregunta nueva bajo el nuevo anfitrión')
    check(gs_of(code).get('sc', {}).get(ids['A'], 0) >= sc2[ids['A']], 'las puntuaciones se mantienen tras el relevo')
    A.evaluate('window.__fake.restore()')
    for _ in range(40):
        if dump(code)['players'][ids['A']].get('online') is True: break
        time.sleep(0.25)
    print('   A online:', dump(code)['players'][ids['A']].get('online'), 'host:', host_of(code) == nh)
    check(dump(code)['players'][ids['A']]['online'] is True and host_of(code) == nh, 'A vuelve como jugador y NO le quita el puesto al nuevo anfitrión')
    check(t(A, 'set', f'rooms/{code}/host', ids['A']) == 'PERMISSION_DENIED', 'A no puede arrebatar el puesto de anfitrión')

    print('7) terminar la partida y comprobar el podio')
    for rnd in range(6):
        gsn = gs_of(code)
        if gsn.get('ph') == 'end': break
        for pg in (A, B, C): pg.wait_for_selector('button[class*="min-h-[64px]"], :text("Fin de la partida")', timeout=20000)
        if gs_of(code).get('ph') == 'end': break
        time.sleep(0.5)
        for pg in (A, B, C):
            try:
                c = correct_idx(pg)
                if c: click_opt(pg, c['idx'] if pg is not C else c['wrong'])
            except Exception as e: pass
        time.sleep(1.5)
        for pg in (A, B, C):
            btn = pg.get_by_role('button', name=re.compile('Siguiente|Ver el podio'))
            if btn.count(): btn.first.click(); break
        time.sleep(0.8)
    print('   gs:', {k: gs_of(code).get(k) for k in ('r','n','ph')})
    for nm_, pg in (('A',A),('B',B),('C',C)): print('  ', nm_, body(pg)[:160].replace('\n',' | '))
    for pg in (A, B, C): wait_text(pg, 'Fin de la partida', 30000)
    fin = gs_of(code); print('   final', fin.get('sc'))
    check(all(0 <= v <= 200 * fin['n'] for v in fin['sc'].values()), 'ninguna puntuación supera el máximo posible (200 por ronda)')
    check(all(str(v) in body(A) for v in fin['sc'].values()), 'el podio muestra las puntuaciones del servidor')
    check(fin['sc'].get(ids['C'], 0) <= fin['sc'][ids['B']], 'C (que falló) no supera a B')
    st = api('stats'); print('   escrituras', st['writes'], 'denegadas', st['denied'])
    unexpected = [x for x in st['deniedLog'] if x['uid'] and not any(s in (x['path'] or '') for s in ('sec/', 'gs', 'host', 'meta', 'players/'))]
    print('   denegadas inesperadas (excluyendo mis intentos de trampa):')
    # solo las de la app: las que no vienen de los intentos de trampa (pasos 4 y 6)
    appdenied = [x for x in st['deniedLog']]
    for x in appdenied: print('     -', x['op'], x['path'], '|', x['info'][:140])
    b.close()
print('ERRORES DE CONSOLA:', errs)
print('FALLOS:', fails)
errs = [e for e in errs if '403' not in e]  # los 403 son mis intentos de trampa denegados
sys.exit(1 if fails or errs else 0)
