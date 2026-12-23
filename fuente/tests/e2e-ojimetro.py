# Ojímetro online: 2 jugadores, respuestas numéricas privadas, puntuación por cercanía. Mismo servidor falso que e2e-online.py
import json, re, sys, time, urllib.request
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8765'
api = lambda p: json.loads(urllib.request.urlopen(URL + '/api/' + p).read().decode())
fails, errs = [], []
def check(c, m):
    print(('  ok   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
INIT = "window.__GLH_FIREBASE__={apiKey:'x',databaseURL:'http://x',projectId:'x'};%s"
def player(b, name):
    ctx = b.new_context(viewport={'width': 430, 'height': 920})
    pre = "try{if(!localStorage.getItem('geo-logic-hub:v1'))localStorage.setItem('geo-logic-hub:v1',JSON.stringify({players:[{id:'p1x2y3z4',name:'Tu',color:'#10b981',streak:0}],activeId:'p1x2y3z4',me:{nm:'%s',emo:'🐼',col:'#0ea5e9'}}))}catch(e){}" % name
    ctx.add_init_script(INIT % pre); pg = ctx.new_page()
    pg.on('pageerror', lambda e, n=name: errs.append(n + ' pageerror: ' + str(e)))
    return pg
def dump(code): return api('dump').get('rooms', {}).get(code, {})
def gs_of(code):
    d = dump(code); return (d.get('players', {}).get(d.get('host'), {}) or {}).get('gs') or {}
with sync_playwright() as p:
    b = p.chromium.launch(); A = player(b, 'Ana'); B = player(b, 'Beto')
    A.goto(URL + '/'); A.get_by_role('button', name='Jugar online').click(); A.get_by_role('button', name='Crear sala').click()
    A.wait_for_selector('text=Código de la sala'); code = re.search(r'\n([A-Z]{4})\n', A.inner_text('body')).group(1)
    B.goto(URL + '/#sala=' + code); B.wait_for_selector('text=Jugadores (2)')
    A.get_by_role('button', name='Ojímetro').click()
    A.get_by_text('Número de rondas', exact=True).locator('xpath=..').get_by_role('button', name='5', exact=True).click()
    A.get_by_text('Tiempo por pregunta', exact=False).locator('xpath=..').get_by_role('button', name='30 s', exact=True).click()
    time.sleep(0.6); check(gs_of(code).get('g') == 'g3', 'el anfitrión elige Ojímetro y se sincroniza')
    A.get_by_role('button', name='Siguiente').click(); A.get_by_role('button', name='Empezar').click()
    for pg in (A, B): pg.wait_for_selector('input[aria-label^="Tu estimación"]', timeout=15000)
    q = gs_of(code).get('q') or {}
    check('v' not in q and 'a' not in q, 'durante la pregunta el valor real NO está en la base de datos')
    check(A.inner_text('body').count(q.get('p', '??')) >= 1 and B.inner_text('body').count(q.get('p', '??')) >= 1, 'los dos ven la misma pregunta')
    bank = json.loads(A.evaluate("document.getElementById('qb-g3')?.textContent || 'null'") or 'null')
    real = next((x['a'] for x in (bank or []) if x['q'] == q.get('p')), None)
    check(real is not None, 'el valor real se localiza en el banco (solo para la prueba)')
    check(A.locator('[role=slider]').count() == 1, 'se responde con la regla deslizante')
    def pon(pg, v): pg.fill('input[aria-label^="Tu estimación"]', str(int(v))); pg.get_by_role('button', name='Bloquear respuesta').click()
    pon(A, real); pon(B, real * 10)
    time.sleep(1.2)
    sec = dump(code).get('sec', {}); check(len(sec) == 2 and all('v' in x for x in sec.values()), 'cada respuesta numérica queda en su nodo privado (sec)')
    check(all('v' not in (x.get('ansd') or {}) for x in dump(code).get('players', {}).values()), 'en la parte pública solo consta «ya respondió», sin el número')
    for pg in (A, B): pg.wait_for_selector('text=Valor real', timeout=20000)
    res = gs_of(code).get('res', {}); sc = gs_of(code).get('sc', {})
    pts = sorted(v['p'] for v in res.values()); print('   puntos', pts)
    check(len(pts) == 2 and pts[1] >= 190 and pts[0] <= 5, 'acertar de pleno da ~200 y fallar por ×10 da ~0')
    check(all(0 <= v <= 200 for v in sc.values()), 'las puntuaciones respetan el máximo de 200 por ronda')
    print(B.inner_text('body')[:600].replace('\n',' | '))
    check('×' in B.inner_text('body') and 'valor real' in B.inner_text('body').lower(), 'todos ven el valor real y cuántas veces se equivocó cada uno')
    b.close()
print('ERRORES:', errs); print('FALLOS:', fails); sys.exit(1 if fails or errs else 0)
