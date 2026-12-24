# Online por parejas y sin opciones (3 jugadores) contra el servidor falso que aplica las reglas.
# Uso: FAKE_FB=1 node build.js && node tests/fake/server.mjs dist 8765 &  python3 tests/e2e-parejas.py
import json, re, sys, time, urllib.request
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8765'
api = lambda p: json.loads(urllib.request.urlopen(URL + '/api/' + p).read().decode())
errs, fails = [], []
def check(c, msg):
    print(('  ok   ' if c else '  FAIL ') + msg)
    if not c: fails.append(msg)
def player(b, name):
    ctx = b.new_context(viewport={'width': 375, 'height': 760})
    ctx.add_init_script("window.__GLH_FIREBASE__={apiKey:'x',databaseURL:'http://x',projectId:'x'};try{if(!localStorage.getItem('geo-logic-hub:v1'))localStorage.setItem('geo-logic-hub:v1',JSON.stringify({players:[{id:'p1x2y3z4',name:'Tu',color:'#10b981',streak:0}],activeId:'p1x2y3z4',me:{nm:'%s',emo:'🐼',col:'#0ea5e9'}}))}catch(e){}" % name)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ' ' + str(e)))
    return pg
def room(code): return api('dump').get('rooms', {}).get(code, {})
def gs_of(code):
    d = room(code); return (d.get('players', {}).get(d.get('host'), {}) or {}).get('gs') or {}
def until(f, t=30):
    end = time.time() + t
    while time.time() < end:
        v = f()
        if v: return v
        time.sleep(0.25)
    raise Exception('no llega')

with sync_playwright() as p:
    b = p.chromium.launch(); pages = [player(b, n) for n in ('Ana', 'Beto', 'Carla')]
    for pg in pages:
        pg.goto(URL + '/test-fake.html'); pg.get_by_role('button', name='Jugar online').click()
    host = pages[0]; host.get_by_role('button', name=re.compile('Crear sala')).click()
    host.wait_for_selector('text=Código de la sala')
    code = until(lambda: (m := re.search(r'Sala ([A-Z]{4})', host.inner_text('body'))) and m.group(1))
    for pg in pages[1:]:
        pg.get_by_placeholder('ABCD').fill(code)
        pg.get_by_role('button', name='Entrar').click()
    host.wait_for_selector('text=Jugadores (3)')
    ids = {pg.evaluate('window.__fake.uid()'): pg for pg in pages}
    for abierta in (False, True):
        host.get_by_role('button', name='Siguiente', exact=True).wait_for()
        if not abierta: host.get_by_role('button', name='Por parejas').click()
        else: host.get_by_role('button', name='Sin opciones').click()
        host.get_by_role('button', name='5', exact=True).click()
        if not abierta:
            time.sleep(0.5); host.screenshot(path='/tmp/on-lobby.png', full_page=True)
        host.get_by_role('button', name='Siguiente', exact=True).click()
        host.get_by_role('button', name='Empezar').click()
        vistas = []
        for r in range(5):
            gs = until(lambda: (g := gs_of(code)) and g.get('ph') == 'q' and g.get('r') == r and g)
            for pg in pages: pg.wait_for_selector('text=/¡Os toca!|Responden /')
            dentro = [u for u, pg in ids.items() if '¡Os toca!' in pg.inner_text('body')]
            vistas.append(tuple(sorted(dentro)))
            check(len(dentro) == 2, f'ronda {r + 1}: juegan dos ({"sin opciones" if abierta else "con opciones"})')
            fuera = next(pg for u, pg in ids.items() if u not in dentro)
            if not abierta:
                check(fuera.locator('button.quiz-opt:enabled').count() == 0, 'quien no está no puede contestar')
                if r == 0: ids[dentro[0]].screenshot(path='/tmp/on-preg.png')
                ids[dentro[0]].locator('button.quiz-opt').first.click()
            else:
                check(host.locator('button.quiz-opt').count() == 0, 'no se ven las opciones')
                if r == 0: host.screenshot(path='/tmp/on-oral.png', full_page=True)
                host.get_by_role('button', name='Ver respuesta').click()
            gs = until(lambda: (g := gs_of(code)) and g.get('ph') == 'rev' and g.get('r') == r and g)
            if abierta:
                antes = dict(gs['sc'])
                host.get_by_role('button', name=re.compile('toca si han acertado')).click()
                gs = until(lambda: (g := gs_of(code)) and g['sc'] != antes and g)
                if r == 0: host.screenshot(path='/tmp/on-marca.png', full_page=True)
                check(all(gs['sc'][u] == antes[u] + 100 for u in dentro), 'marcar suma 100 a los dos')
                time.sleep(5.5); check(gs_of(code).get('ph') == 'rev', 'no avanza solo')
            else:
                check(gs['res'].keys() == set(dentro) and len({gs['res'][u]['p'] for u in dentro}) == 1, 'mismos puntos a la pareja')
            host.get_by_role('button', name=re.compile('^(Siguiente|Ver el podio)')).click()
        check(len(set(vistas)) == 3, 'salen las tres parejas posibles')
        until(lambda: gs_of(code).get('ph') == 'end')
        if not abierta:
            host.get_by_role('button', name=re.compile('sala|Cambiar', re.I)).last.click()
    b.close()
check(not errs, 'sin errores: ' + '; '.join(errs[:3]))
print('FALLOS', len(fails)); sys.exit(1 if fails else 0)
