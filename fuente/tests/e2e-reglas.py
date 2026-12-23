# 20/30 preguntas y «no repetir a nadie», con reglas nuevas y antiguas.
# Uso: FAKE_FB=1 node build.js, servidor falso en el 8765 (antiguas: RULES=/ruta/reglas-antiguas.json) y python3 tests/e2e-reglas.py [antiguas]
import json, re, sys, time, urllib.request
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8765'
OLD = 'antiguas' in sys.argv
api = lambda p: json.loads(urllib.request.urlopen(URL + '/api/' + p).read().decode())
fails, errs = [], []
def check(c, m):
    print(('  ok   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
def player(b, name, seen=None):
    ctx = b.new_context(viewport={'width': 430, 'height': 920})
    st = {'players': [{'id': 'p1x2y3z4', 'name': 'Tu', 'color': '#10b981', 'streak': 0}], 'activeId': 'p1x2y3z4', 'me': {'nm': name, 'emo': '🐼', 'col': '#0ea5e9'}}
    if seen: st['seen'] = {'g4': seen}
    ctx.add_init_script("window.__GLH_FIREBASE__={apiKey:'x',databaseURL:'http://x',projectId:'x'};try{if(!localStorage.getItem('geo-logic-hub:v1'))localStorage.setItem('geo-logic-hub:v1',%s)}catch(e){}" % json.dumps(json.dumps(st)))
    pg = ctx.new_page(); pg.on('pageerror', lambda e, n=name: errs.append(n + ' pageerror: ' + str(e)))
    return pg
def dump(code): return api('dump').get('rooms', {}).get(code, {})
def gs_of(code):
    d = dump(code); return (d.get('players', {}).get(d.get('host'), {}) or {}).get('gs') or {}
with sync_playwright() as p:
    b = p.chromium.launch(); A = player(b, 'Ana')
    A.goto(URL + '/'); bank = json.loads(A.evaluate("document.getElementById('qb-g4').textContent"))
    mixto = [r for r in bank if r['cat'] != 'Fútbol']
    nuevas = {r['id'] for r in mixto[::7]}                       # Beto lo ha visto todo menos estas
    B = player(b, 'Beto', [r['id'] for r in mixto if r['id'] not in nuevas])
    A.get_by_role('button', name='Jugar online').click(); A.get_by_role('button', name='Crear sala').click()
    A.wait_for_selector('text=Código de la sala'); code = re.search(r'\n([A-Z]{4})\n', A.inner_text('body')).group(1)
    B.goto(URL + '/#sala=' + code); B.wait_for_selector('text=Jugadores (2)'); time.sleep(1.5)
    rondas = A.get_by_text('Número de rondas', exact=True).locator('xpath=..')
    n = 10 if OLD else 30
    check(rondas.get_by_role('button', name='30', exact=True).count() == (0 if OLD else 1), 'con reglas antiguas no se ofrecen 30' if OLD else 'se ofrecen 30 preguntas')
    rondas.get_by_role('button', name=str(n), exact=True).click(); time.sleep(.6)
    check(gs_of(code).get('n') == n, f'la sala queda en {n} preguntas')
    vis = [x.get('vis') for x in dump(code)['players'].values() if x.get('vis')]
    check(len(vis) == (0 if OLD else 1), 'sin reglas nuevas no se comparte nada' if OLD else 'el invitado comparte lo que ha visto')
    A.get_by_role('button', name='Siguiente').click(); A.get_by_role('button', name='Empezar').click()
    for pg in (A, B): pg.wait_for_selector('button.quiz-opt', timeout=20000)
    q = gs_of(code).get('q') or {}
    if not OLD: check(q.get('id') in nuevas, 'sale una que Beto no había visto')
    check(gs_of(code).get('ph') == 'q', 'la partida arranca')
    for r in range(n):
        for pg in (A, B):
            pg.wait_for_selector('button.quiz-opt:not([disabled])', timeout=20000); pg.locator('button.quiz-opt').first.click()
        A.get_by_role('button', name=re.compile('^(Siguiente|Ver el podio)')).click(timeout=20000)
    A.wait_for_selector('text=Fin de la partida', timeout=20000)
    check(gs_of(code).get('ph') == 'end' and gs_of(code).get('r') == n - 1, f'se juegan las {n} preguntas y sale el podio')
    b.close()
print('ERRORES:', errs); print('FALLOS:', fails); sys.exit(1 if fails or errs else 0)
