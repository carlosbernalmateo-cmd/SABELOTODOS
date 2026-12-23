# Torneo de extremo a extremo: online con 3 jugadores (se cae un jugador y luego el anfitrión) y «con amigos» en un móvil.
# Uso: FAKE_FB=1 node build.js && node tests/fake/server.mjs dist 8765 &  python3 tests/e2e-torneo.py
import json, os, re, sys, time, urllib.request
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8765'
SHOTS = os.environ.get('SHOTS')
api = lambda p: json.loads(urllib.request.urlopen(URL + '/api/' + p).read().decode())
errs, fails = [], []
def check(cond, msg):
    print(('  ok   ' if cond else '  FAIL ') + msg)
    if not cond: fails.append(msg)
def state(name): return json.dumps({'players': [{'id': 'p1x2y3z4', 'name': 'Tu', 'color': '#10b981', 'streak': 0}], 'activeId': 'p1x2y3z4', 'me': {'nm': name, 'emo': '🐼', 'col': '#0ea5e9'}})
def player(b, name, vp=(390, 844)):
    ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]})
    ctx.add_init_script("window.__GLH_FIREBASE__={apiKey:'x',databaseURL:'http://x',projectId:'x'};try{if(!localStorage.getItem('geo-logic-hub:v1'))localStorage.setItem('geo-logic-hub:v1',%s)}catch(e){}" % json.dumps(state(name)))
    pg = ctx.new_page(); pg.set_default_timeout(20000)
    pg.on('pageerror', lambda e: errs.append(name + ' pageerror: ' + str(e)))
    pg.on('console', lambda m: m.type == 'error' and '403' not in m.text and errs.append(name + ' console: ' + m.text))
    return pg
def dump(code): return api('dump').get('rooms', {}).get(code, {})
def gs_of(code):
    d = dump(code); h = d.get('host'); return (d.get('players', {}).get(h, {}) or {}).get('gs') or {}
def uid(pg): return pg.evaluate('window.__fake.uid()')
def body(pg): return pg.inner_text('body')
def shot(pg, n):
    if SHOTS: pg.screenshot(path=f'{SHOTS}/{n}.png', full_page=True)
def wait(f, secs=25):
    end = time.time() + secs
    while time.time() < end:
        if f(): return True
        time.sleep(0.2)
    return False
def answer(pg):
    inp = pg.get_by_label('Tu estimación')
    if inp.count():
        if inp.is_enabled(): inp.fill('100'); pg.get_by_role('button', name='Bloquear respuesta').click()
    else:
        o = pg.locator('button.quiz-opt:not([disabled])')
        if o.count(): o.first.click()
def ready(pg, gs):
    g = gs.get('g'); prompt = (gs.get('q') or {}).get('p', '')
    return wait(lambda: prompt in body(pg) and (pg.get_by_label('Tu estimación').count() if g == 'g3' else pg.locator('button.quiz-opt:not([disabled])').count()))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    A = player(b, 'Ana'); B = player(b, 'Beto'); C = player(b, 'Cris')
    print('1) sala en modo torneo: Trivia → Ojímetro → Banderas, 15 preguntas')
    A.goto(URL + '/'); A.get_by_role('button', name=re.compile('^(Jugar online|Online)$')).first.click(); A.get_by_role('button', name='Crear sala').click()
    A.wait_for_selector('text=Código de la sala')
    code = re.search(r'\n([A-Z]{4})\n', body(A)).group(1)
    for pg in (B, C): pg.goto(URL + '/#sala=' + code)
    A.wait_for_selector('text=Jugadores (3)')
    A.get_by_role('button', name='🏆 Torneo').click()
    A.wait_for_selector('text=elige al menos 2 juegos')
    A.get_by_role('button', name='Ojímetro').click(); A.get_by_role('button', name='Banderas').click()
    A.get_by_role('button', name='15', exact=True).click()
    A.get_by_text('Tiempo por pregunta', exact=False).locator('xpath=..').get_by_role('button', name='30 s', exact=True).click()
    check(wait(lambda: 'Trivia → Ojímetro → Banderas' in body(B)), 'un invitado ve los juegos del torneo en la sala de espera')
    shot(A, '1-lobby')
    A.get_by_role('button', name='Siguiente').click(); shot(A, '2-lobby-opciones'); A.get_by_role('button', name='Empezar').click()
    check(wait(lambda: gs_of(code).get('ph') == 'q'), 'empieza el torneo')
    ids = {pg: uid(pg) for pg in (A, B, C)}
    host, alive, games, host_left = A, [A, B, C], [], False
    for r in range(15):
        if r == 3:   # se va un jugador a mitad del primer juego
            C.get_by_role('button', name='Salir de la sala').click(); C.get_by_role('button', name='Salir', exact=True).click(); alive = [A, B]; time.sleep(0.5)
        if r == 7 and not os.environ.get('SOLO'):   # vuelve con el mismo código en el segundo juego
            C.goto('about:blank'); C.goto(URL + '/#sala=' + code); alive = [A, B, C]; time.sleep(1.5)
        check(wait(lambda: gs_of(code).get('ph') == 'q' and gs_of(code).get('r') == r, 40), f'ronda {r + 1} en marcha')
        gs = gs_of(code); games.append(gs['g'])
        print('     r', r, gs['g'], 'e', gs['e'], 'jugadores', sum(1 for p in dump(code).get('players', {}).values() if p.get('online')), flush=True)
        if r == 8:   # se cae el anfitrión a mitad del segundo juego
            A.context.close(); alive = [x for x in alive if x is not A]
            check(wait(lambda: dump(code).get('host') in (ids[B], ids[C]), 30), 'otro jugador toma el relevo de anfitrión')
            host = B if dump(code)['host'] == ids[B] else C; host_left = True
            ok8 = wait(lambda: gs_of(code).get('ph') == 'q' and gs_of(code).get('r') == 8, 30)
            if not ok8: print('   gs tras relevo:', {k: gs_of(code).get(k) for k in ('r', 'ph', 'g', 'e', 'n')}, '| B:', body(B)[:200].replace('\n', ' '))
            check(ok8, 'el nuevo anfitrión retoma en la misma ronda')
            gs = gs_of(code); check(gs['g'] == 'g3', 'y sigue en el mismo juego del torneo (Ojímetro)')
        for pg in alive:
            ready(pg, gs); answer(pg)
        check(wait(lambda: gs_of(code).get('ph') == 'rev', 45), f'ronda {r + 1} revelada')
        btn = host.get_by_role('button', name=re.compile('^(Siguiente|Ver el podio)'))
        btn.wait_for()
        if r == 4:
            check(wait(lambda: 'terminado el juego 1 de 3' in body(B).lower() and 'ahora toca: ojímetro' in body(B).lower(), 5), 'clasificación entre juegos tras el primero')
            shot(B, '3-entre-juegos')
        btn.click()
    check(games == ['g4'] * 5 + ['g3'] * 5 + ['g8'] * 5, f'orden y reparto de juegos: {games}')
    for pg in alive: pg.wait_for_selector('text=Fin del torneo', timeout=30000)
    sc = gs_of(code)['sc']; print('   final', sc)
    check(len(sc) == 3, 'los tres siguen en la clasificación final, también el que se cayó')
    check(all(0 <= v <= 3000 for v in sc.values()), 'puntos dentro del máximo')
    check('Tu Elo' not in body(B), 'el torneo no mueve el Elo de un juego')
    shot(B, '4-podio-online')
    host.get_by_role('button', name='Jugar otra vez').click()
    check(wait(lambda: gs_of(code).get('ph') == 'q' and gs_of(code).get('g') == 'g4' and gs_of(code).get('r') == 0), 'revancha del torneo: vuelve a empezar por el primer juego')

    print('2) torneo con amigos en el mismo móvil')
    D = player(b, 'Dani')
    D.goto(URL + '/'); D.get_by_role('button', name='Torneo con amigos').click()
    for n in ('Lola', 'Pepe'):
        D.get_by_placeholder('Nombre del jugador').fill(n); D.get_by_role('button', name='Añadir').click()
    D.locator('button', has_text='Tú').first.click()   # quien usa el móvil sale marcado por defecto; aquí no juega
    shot(D, '5-torneo-preparar')
    D.get_by_role('button', name='Crear torneo').click()
    check(wait(lambda: 'juego 1 de 2' in body(D).lower(), 5), 'torneo creado')
    for k, game in enumerate(('Trivia', 'Ojímetro')):
        D.get_by_role('button', name='Jugar ' + game).click()
        D.wait_for_selector('text=Torneo · juegan Lola, Pepe')
        for _ in range(2):
            if D.get_by_role('button', name='¡A jugar!').count(): break
            D.get_by_role('button', name='Siguiente').click()
        D.get_by_role('button', name='¡A jugar!').click()
        for step in range(900):
            t = body(D)
            if 'clasificación' in t.lower() and 'juego 2 de 2' in t.lower() or 'fin del torneo' in t.lower(): break
            ready_btn = D.get_by_role('button', name='¡Estoy listo!')
            nxt = D.get_by_role('button', name=re.compile('^(Siguiente|Turno de|Ver resultados)'))
            if ready_btn.count(): ready_btn.click()
            elif nxt.count() and nxt.first.is_enabled(): nxt.first.click()
            elif D.locator('button.quiz-opt:not([disabled])').count(): D.locator('button.quiz-opt:not([disabled])').first.click()
            elif D.locator('input[inputmode="decimal"]:not([disabled])').count():
                i = D.locator('input[inputmode="decimal"]:not([disabled])').first; i.fill('100'); i.press('Enter')
            time.sleep(0.15)
        if k == 0:
            check('juego 2 de 2' in body(D).lower(), 'tras el primer juego se ve la clasificación'); shot(D, '6-torneo-clasificacion')
            D.reload(); D.get_by_role('button', name='Torneo con amigos').click()
            check('juego 2 de 2' in body(D).lower(), 'al recargar la página el torneo sigue a medias')
    check(wait(lambda: 'fin del torneo' in body(D).lower()), 'podio final del torneo con amigos'); shot(D, '7-torneo-podio')
    st = json.loads(D.evaluate("localStorage.getItem('geo-logic-hub:v1')"))
    hist = [h['g'] for h in st.get('history', [])]
    check(hist[:3] == ['torneo', 'g3', 'g4'], f'el historial apunta los dos juegos y el torneo: {hist[:3]}')
    b.close()
print('ERRORES DE CONSOLA:', errs)
print('FALLOS:', fails)
sys.exit(1 if fails or errs else 0)
