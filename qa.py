import subprocess, threading, json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from playwright.sync_api import sync_playwright
mode = {'ok': True}; got = []
class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        got.append(json.loads(self.rfile.read(int(self.headers['Content-Length']))))
        self.send_response(200 if mode['ok'] else 500); self.send_header('Content-Type', 'application/json'); self.end_headers()
        self.wfile.write(json.dumps({'success': mode['ok']}).encode())
def build(env=''): subprocess.run(f'{env} node build.mjs', shell=True, check=True, stdout=subprocess.DEVNULL)
srv = ThreadingHTTPServer(('127.0.0.1', 4191), partial(H, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = 'http://127.0.0.1:4191'; AX = open('node_modules/axe-core/axe.min.js').read()
IDS = ['index', 'fitting-room', 'collection', 'fabrics', 'measure', 'process', 'atelier', 'order', 'privacy']
def fill(pg):
    nxt = pg.locator('[data-next]:visible')
    pg.fill('[name=look]', ''); nxt.click(); assert pg.locator('.err:visible').count() >= 2
    pg.fill('[name=look]', 'Agbada in wine'); pg.locator('label:has-text("I will bring it")').click(); nxt.click()
    pg.select_option('[name=occasion]', 'Wedding'); pg.fill('[name=date]', '2020-01-01'); nxt.click(); assert 'today or a later' in pg.locator('.err:visible').first.inner_text()
    pg.fill('[name=date]', '2026-12-12'); print('soon:', pg.inner_text('[data-o=soon]')); pg.fill('[name=date]', '2027-03-12'); nxt.click()
    pg.fill('[name=name]', 'Test Client'); pg.fill('[name=email]', 't@example.com'); pg.check('[name=consent]'); nxt.click(); pg.wait_for_timeout(200); nxt.click(); pg.wait_for_timeout(900)
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    def page(w=1440, h=900, **k):
        c = b.new_context(viewport={'width': w, 'height': h}, **k); pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'status of 500' not in m.text and errs.append(m.text)); return pg
    build('TEST_ENDPOINT=http://127.0.0.1:4191/submit')
    for ok in (False, True):
        mode['ok'] = ok; pg = page(); pg.goto(B + '/dist/order.html'); fill(pg); print('endpoint', ok, '->', pg.inner_text('.notice strong')); pg.context.close()
    print('payload', sorted(got[-1])); build()
    pg = page(); pg.goto(B + '/dist/order.html'); fill(pg); print('unconnected ->', pg.inner_text('.notice strong')); pg.reload(); print('draft kept', pg.input_value('[name=look]'))
    # fitting room -> save -> order
    pg.goto(B + '/dist/fitting-room.html'); pg.click('[data-c=style] [data-v=gown]'); pg.click('[data-c=fabric] [data-v=lace]'); pg.click('[data-c=colour] [data-v="1"]'); pg.click('[data-c=thread] [data-v="1"]'); print('room', pg.inner_text('[data-o=title]'))
    pg.click('[data-save]'); pg.click('[data-save]'); print('saved', pg.locator('[data-o=saved] li').count()); pg.wait_for_timeout(900); pg.screenshot(path='q-room.png')
    pg.click('[data-order]'); pg.wait_for_url('**/order.html'); print('carried', pg.input_value('[name=look]'))
    # collection -> try
    pg.goto(B + '/dist/collection.html'); pg.click('[data-f=Men]'); print('men', pg.locator('.look:visible').count()); pg.locator('.look:visible [data-look]').first.click(); pg.wait_for_url('**/fitting-room.html'); print('tried', pg.inner_text('[data-o=title]'))
    # measure
    pg.goto(B + '/dist/measure.html'); pg.select_option('[data-i=style]', 'gown'); pg.fill('#m-waist', '76'); pg.fill('#m-hip', '999'); pg.press('#m-hip', 'Tab'); print('warn', pg.inner_text('#h-hip')); pg.fill('#m-hip', '100'); pg.click('[data-u=in]'); print('inches', pg.input_value('#m-waist'), pg.inner_text('[data-o=count]')); pg.click('[data-u=cm]'); print('back', pg.input_value('#m-waist')); pg.focus('#m-hip'); pg.screenshot(path='q-measure.png')
    pg.goto(B + '/dist/order.html'); print('sizes', pg.input_value('[name=sizes]'))
    pg.goto(B + '/dist/fabrics.html'); print('plan', pg.inner_text('[data-o=total]')); pg.click('[data-group]'); pg.wait_for_url('**/order.html'); print('group', pg.input_value('[name=group]'))
    pg.goto(B + '/dist/index.html'); pg.click('[data-pick^="gown"]'); pg.wait_for_timeout(900); print('hero', pg.inner_text('[data-o=caption]'))
    pg.context.close()
    issues = []
    for w in (1440, 390, 320):
        pg = page(w, 900 if w > 500 else 780, reduced_motion='reduce')
        for i in IDS:
            pg.goto(f'{B}/dist/{i}.html'); pg.wait_for_timeout(250)
            o = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
            if o > 0: issues.append((w, i, 'overflow', o))
            broken = pg.evaluate("[...document.querySelectorAll('a[href$=\".html\"]')].map(a=>a.getAttribute('href'))")
            assert all(x.replace('.html', '') in IDS for x in broken), broken
            if w > 320:
                pg.add_script_tag(content=AX)
                for v in pg.evaluate("axe.run().then(r=>r.violations.map(v=>[v.id, v.nodes.length, v.nodes[0].target.join(' ')]))"): issues.append((w, i, *v))
                pg.screenshot(path=f'q-{w}-{i}.png', full_page=True)
        pg.context.close()
    print('issues', issues)
    pg = page(); pg.goto(B + '/preview/index.html'); pg.click('nav [data-nav=fitting-room]'); pg.click('[data-order]'); pg.wait_for_timeout(300); fill(pg); print('preview ->', pg.inner_text('.notice strong'))
    pg.goto(B + '/preview/index.html#collection'); pg.wait_for_timeout(300); pg.screenshot(path='q-preview.png')
    pg = page(390, 780); pg.goto(B + '/dist/index.html'); pg.wait_for_timeout(900); pg.screenshot(path='q-mhome.png'); pg.click('.menu'); pg.click('nav [data-nav=measure]'); pg.wait_for_url('**/measure.html'); pg.focus('#m-sleeve'); pg.wait_for_timeout(300); pg.screenshot(path='q-mmeasure.png'); print('mobile ok')
    print('errors', errs)
srv.shutdown()
