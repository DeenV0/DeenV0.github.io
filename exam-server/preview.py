from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
srv=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=srv.serve_forever,daemon=True).start()
Path('preview').mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width in (320,390,1280):
        p=browser.new_page(viewport={'width':width,'height':840})
        p.goto(f'http://127.0.0.1:{srv.server_port}/exam/')
        for step in ['home','demo','score']:
            if step=='demo':p.click('#demo')
            if step=='score':
                for sel in ('[data-answer="B"]','#submit','#yes'):p.click(sel)
            p.wait_for_selector({'demo':'#nav','home':'#mode0','score':'#score'}[step])
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,step)
            p.screenshot(path=f'preview/{step}{width}.png',full_page=True)
        for slug in ("privacy","terms"):
            p.goto(f"http://127.0.0.1:{srv.server_port}/exam/{slug}/")
            assert p.locator("h1").inner_text() and p.locator("main a").count()
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    browser.close()
