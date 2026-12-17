from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from learning_ui import check_learning,check_saved
from repair_ui import check_repair,check_bank_save,check_ca4
from check_conversion_ui import check_converted
import subprocess, sys, json
subprocess.run([sys.executable,'exam-server/evaluate.py'], check=True)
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
                for sel in ('[data-index="0"] [data-answer="B"]','#submit','#yes'):p.click(sel)
            p.wait_for_selector({'demo':'#nav','home':'#mode0','score':'#score'}[step])
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,step)
            p.screenshot(path=f'preview/{step}{width}.png',full_page=True)
        for slug in ("privacy","terms"):
            p.goto(f"http://127.0.0.1:{srv.server_port}/exam/{slug}/")
            assert p.locator("h1").inner_text() and p.locator("main a").count()
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    check_learning(browser,f'http://127.0.0.1:{srv.server_port}/exam/')
    check_repair(browser,f'http://127.0.0.1:{srv.server_port}/exam/')
    check_ca4(browser,f'http://127.0.0.1:{srv.server_port}/exam/')
    check_converted(browser,f'http://127.0.0.1:{srv.server_port}/exam/')
    # Simulate the custom domain and OAuth return without contacting Google.
    import mimetypes
    from urllib.parse import urlsplit, parse_qs
    from datetime import datetime, timezone
    account=None
    records=[]
    def serve(route):
        path=route.request.url.split('exam.kaivo.info.vn/')[-1].split('?')[0]
        if path=='api/session':
            route.fulfill(json={'ready':True,'user':account})
        elif path=='api/records':
            if route.request.method=='POST':
                row=json.loads(route.request.post_data)
                if not account or row['owner']!=account['id']:
                    route.fulfill(status=403,json={'ok':False})
                    return
                row['updated_at']=datetime.now(timezone.utc).isoformat()
                records[:]=[r for r in records if (r['owner'],r['id'])!=(row['owner'],row['id'])]
                records.append(row)
                route.fulfill(json={'ok':True})
            else:
                visible=[r for r in records if account and r['owner']==account['id']]
                rid=parse_qs(urlsplit(route.request.url).query).get('id',[None])[0]
                if rid:
                    match=next((r for r in visible if r['id']==rid),None)
                    route.fulfill(status=200 if match else 404,json=match or {'ok':False})
                else:
                    route.fulfill(json=visible)
        elif path=='api/login':
            route.fulfill(content_type='text/html',body='<script>location.replace("/?login=cancel")</script>')
        else:
            target=Path('exam')/(path+'index.html' if not path or path.endswith('/') else path)
            route.fulfill(path=target,content_type=mimetypes.guess_type(str(target))[0] or 'application/octet-stream')
    p=browser.new_page()
    p.route('https://exam.kaivo.info.vn/**',serve)
    p.set_default_timeout(6000)
    p.goto(f'http://127.0.0.1:{srv.server_port}/vi/')
    p.locator('a[href="https://exam.kaivo.info.vn/"]').first.click()
    p.click('#signin')
    p.get_by_text('Đã hủy đăng nhập.',exact=True).wait_for()
    assert p.url=='https://exam.kaivo.info.vn/' and len(p.context.pages)==1
    p.click('#demo')
    p.wait_for_selector('#nav')
    p.click('#signin')
    p.wait_for_selector('dialog[open]')
    assert len(p.context.pages)==1 and p.locator('#nav').count()
    p.close()
    account={'email':'test@example.test','id':'user1'}
    p=browser.new_page()
    p.set_default_timeout(6000)
    p.route('https://exam.kaivo.info.vn/**',serve)
    check_saved(p)
    check_bank_save(p,records)
    browser.close()

