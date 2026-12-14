"""Exercise the portfolio locally or against the published Pages site."""
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

live = len(sys.argv) > 1
if live:
    url=sys.argv[1]
else:
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    from threading import Thread
    server=ThreadingHTTPServer(('127.0.0.1',0), SimpleHTTPRequestHandler)
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as api:
    browser = api.chromium.launch()
    if live:
        probe = browser.new_page()
        for attempt in range(21):
            response = probe.goto(url+'?release=kai-web-2&probe='+str(attempt))
            if (response.ok and probe.locator('link[rel="canonical"]').get_attribute('href') == url
                and probe.locator('html').get_attribute('data-release')=='seo-1'
                and probe.locator('a[href*="privacy/"]').count()==1
                and probe.locator('a.demo[href*="shiftpay/"]').count()==1
                and probe.locator('a.demo[href*="sheetdiff/"]').count() == 1):
                break
            time.sleep(6)
        else:
            raise AssertionError('Updated homepage is not available yet')
        probe.close()
    for width in [360,768,1440]:
        context = browser.new_context(viewport={'width':width,'height':850})
        page = context.new_page()
        page.set_default_timeout(12000)
        errors = []
        page.on('pageerror',lambda exc:(errors.append(str(exc)),print(str(exc)[:180])))
        page.on('console', lambda msg: print(msg.text[:180]) if msg.type=='error' else None)
        page.goto(url)
        page.wait_for_selector('body.ready')
        assert page.locator('article').count()==3
        assert page.locator('html').get_attribute('lang')=='en'
        assert page.locator('#email').get_attribute('href').startswith('mailto:')
        assert page.locator('#contact a[href*="linkedin.com"]').count()==1
        page.click('#theme')
        page.click('#lang')
        page.reload()
        page.wait_for_selector('body.light')
        assert page.locator('html').get_attribute('lang')=='vi'
        page.click('#theme')
        page.click('.hero a[href="#projects"]')
        page.click('[data-answer="B"]')
        assert 'số dòng' in page.inner_text('#feedback')
        page.click('[data-answer="A"]')
        assert 'Đúng' in page.inner_text('#feedback')
        page.click('#copy')
        page.wait_for_selector('#notice:not(:empty)')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        for path,selector in [('ticketlens','.metrics'),('datacheck','#feature'),('lab','#case')]:
            page.locator('article a[href*="'+path+'/"]').click()
            page.wait_for_selector(selector)
            assert page.locator('html').get_attribute('lang')=='vi'
            if path=='lab':
                assert page.locator('#case option').count()==100
            if path=='ticketlens':
                assert '5.000' in page.inner_text('.metrics')
            page.goto(url)
            page.wait_for_selector('body.ready')
        page.click('#lang')
        assert page.locator('html').get_attribute('lang')=='en'
        if live:
            page.click('a.demo[href*="sheetdiff/"]')
            page.wait_for_selector("#stats b")
            assert page.locator("#stats b").all_text_contents()==["1","1","2","1"]
        else:
            page.click("#lang")
            page.click('a.demo[href*="sheetdiff/"]')
            page.wait_for_selector('#stats b')
            assert page.locator('#stats b').all_text_contents()==['1','1','2','1']
            assert page.locator('tbody tr').count()==5
            assert page.locator('html').get_attribute('lang')=='vi'
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.select_option('#filter','3')
            with page.expect_download() as event:
                page.click('#csv')
            assert len(event.value.path().read_text('utf-8-sig').splitlines())==4
            page.select_option('#numericField','Stock')
            page.fill('#epsilon','2')
            assert page.locator('tbody tr').count()==2
            page.fill('#query','Price')
            assert page.locator('tbody tr').count()==1
            page.fill('#query','')
            page.select_option('#second','Item')
            assert page.locator('tbody tr').count()==2
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if width==1440:
                from zipfile import ZipFile
                from io import BytesIO
                stream=BytesIO()
                with ZipFile(stream,'w') as z:
                    z.writestr('xl/workbook.xml','<workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet r:id="r1"/></sheets></workbook>')
                    z.writestr('xl/_rels/workbook.xml.rels','<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>')
                    z.writestr('xl/worksheets/sheet1.xml','<worksheet><sheetData><row><c r="A1" t="inlineStr"><is><t>ID</t></is></c><c r="B1" t="inlineStr"><is><t>Qty</t></is></c></row><row><c r="A2"><v>1</v></c><c r="B2"><v>6</v></c></row></sheetData></worksheet>')
                inp=page.locator('input[type=file]')
                inp.first.set_input_files(dict(name='old.xlsx',mimeType='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer=stream.getvalue()))
                def compare_csv(rows):
                    inp.last.set_input_files(dict(name='new.csv',mimeType='text/csv',buffer=('Qty,ID\n'+rows).encode()))
                compare_csv('8,1\n9,1')
                page.wait_for_selector('#error:not(:empty)')
                assert 'trùng' in page.inner_text('#error')
                compare_csv('8,')
                expect(page.locator('#error')).to_contain_text('Thiếu')
                compare_csv('8,1')
                page.wait_for_selector('#result')
                assert page.locator('tbody td').all_text_contents()[-2:]==['6','8']
                page.goto(url+'datacheck/index.html')
                with page.expect_download() as event:
                    page.click('#issues')
                report=event.value.path().read_text('utf-8-sig')
                assert all(k in report for k in ('duplicate','missing','outlier'))
                page.click('[data-tab="3"]')
                page.select_option('#ruleKind','unique')
                page.click('#addRule button')
                assert page.locator('#content tbody tr').count()==2
                page.goto(url+'ticketlens/index.html')
                assert 0<page.locator('#deadlines tbody tr').count()<=10
                page.click('#openRisk')
                assert page.locator('#queue tbody tr').count()==10
                page.select_option('#pool','same')
                assert page.locator('#queue .estimate').count()==10
                page.goto(url+'lab/index.html')
                page.click('#blind')
                assert page.locator('#peek').count()==0
                page.click('details:has(#reviewLang) summary')
                page.fill('[data-check="A"][data-field="source"]','Case text')
                page.evaluate("""document.querySelectorAll('[data-side]').forEach(b=>{if(b.textContent==='5')b.click()})""")
                page.fill('#reason','Both responses agree.')
                page.fill('#rewrite','Example correction')
                page.click('#submit')
                with page.expect_download() as event:
                    page.click('#textReport')
                report=event.value.path().read_text('utf8')
                assert '100/100' in report and 'Both responses agree.' in report and 'Example correction' in report
        page.goto(url)
        page.wait_for_selector('body.ready')
        page.click('a.demo[href*="shiftpay/"]')
        page.wait_for_selector('#calendar button')
        page.click('#demo')
        assert page.inner_text('#hours')=='16h00'
        assert page.inner_text('#ot')=='2h00'
        assert '100000' in ''.join(c for c in page.inner_text('#gap') if c.isdigit())
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.click('#settings')
        page.fill('#factor','1.5')
        page.click('#prefs .primary')
        assert '425000'==''.join(c for c in page.inner_text('#total') if c.isdigit())
        page.click('#lang')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.click('#yearLabel')
        assert page.locator('.monthCard').count()==1
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if width==1440:
            from zipfile import ZipFile
            with page.expect_download() as yearly:
                page.click('#yearExport')
            with ZipFile(yearly.value.path()) as archive:
                assert b'<v>125000</v>' in archive.read('xl/worksheets/sheet2.xml')
            with page.expect_download() as event:
                page.click('#xlsx')
            with ZipFile(event.value.path()) as archive:
                assert archive.testzip() is None
                assert b'<v>425000</v>' in archive.read('xl/worksheets/sheet1.xml')
                assert b'21:00' in archive.read('xl/worksheets/sheet2.xml')
            assert page.pdf(format='A4').startswith(b'%PDF')
            page.click('#demo')
            assert page.locator('tbody tr').count()==0
            page.click('#first')
            page.fill('#start','22:00')
            page.fill('#end','06:00')
            page.fill('#pause','30')
            page.click('#entry .primary')
            page.reload()
            page.wait_for_selector('tbody tr')
            assert page.inner_text('#hours')=='7h30'
            page.click('tbody button:first-child')
            page.fill('#pause','0')
            page.click('#entry .primary')
            assert page.inner_text('#hours')=='8h00'
            page.once('dialog',lambda dialog:dialog.accept())
            page.click('tbody .danger')
            assert page.locator('tbody tr').count()==0
        # Chromium contexts are disposable. Exercise restores only on synthetic records.
        if width==1440:
            from urllib.parse import urljoin
            from secrets import token_urlsafe
            from tempfile import TemporaryDirectory
            secret=token_urlsafe(20)
            privacy=urljoin(url,'privacy/index.html')
            page.goto(urljoin(url,'shiftpay/index.html'))
            page.click('#first')
            page.click('#entry .primary')
            page.goto(urljoin(url,'lab/index.html'))
            page.click('#next')
            page.fill('#reason','Test draft for backup')
            old=page.evaluate("localStorage.getItem('shiftpay-v1')")
            saved=page.evaluate("localStorage.getItem('eval-lab:2.0')")
            page.goto(privacy)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            with TemporaryDirectory() as folder:
                def backup(name):
                    page.select_option('#app',name)
                    page.fill('#pass',secret)
                    with page.expect_download() as event:
                        page.click('#backup')
                    result=Path(folder)/(name+'.kvb')
                    event.value.save_as(result)
                    assert result.read_bytes().startswith(b'KVB1')
                    assert b'Test draft for backup' not in result.read_bytes()
                    return result
                def restore(path,pw,accept=None):
                    if accept is not None:
                        page.once('dialog',lambda d:d.accept() if accept else d.dismiss())
                    page.fill('#pass',pw)
                    page.set_input_files('#file',path)
                    expect(page.locator('#pass')).to_have_value('')
                shifts=backup('shift')
                reviews=backup('lab')
                restore(shifts,secret)
                assert 'Chưa thay' in page.inner_text('#status')
                restore(reviews,secret+'x')
                assert 'Chưa thay' in page.inner_text('#status')
                assert page.evaluate("localStorage.getItem('eval-lab:2.0')")==saved
                for name,key,path,raw in [('lab','eval-lab:2.0',reviews,saved),('shift','shiftpay-v1',shifts,old)]:
                    page.select_option('#app',name)
                    page.once('dialog',lambda d:d.accept())
                    page.click('#erase')
                    assert page.evaluate('(k)=>localStorage.getItem(k)',key) is None
                    restore(path,secret,False)
                    assert page.evaluate('(k)=>localStorage.getItem(k)',key) is None
                    restore(path,secret,True)
                    assert page.evaluate('(k)=>localStorage.getItem(k)',key)==raw
                page.goto(urljoin(url,'shiftpay/index.html'))
                stale=page.context.new_page()
                stale.goto(page.url)
                page.click('#settings')
                page.fill('#rate','32000')
                page.click('#prefs .primary')
                stale.click('#settings')
                stale.fill('#rate','31000')
                stale.click('#prefs .primary')
                assert stale.is_visible('#warn')
                assert '32000' in page.evaluate("localStorage.getItem('shiftpay-v1')")
                stale.close()
        page.goto(url)
        page.click('a[href*="privacy/"]')
        page.wait_for_selector('#info:not(:empty)')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors,errors
        print('Passed',width,url)
        context.close()
    if live:
        for path in ('robots.txt','favicon.svg','sitemap.xml'):
            assert browser.new_page().request.get(url+path).ok,path
        page=browser.new_page()
        for address in ('http://kaivo.info.vn/', 'https://www.kaivo.info.vn/', 'https://deenv0.github.io/'):
            try:
                check=page.request.get(address,timeout=12000)
                print('Routing',address,check.status,check.url)
            except Exception as exc:
                print('Routing check failed',address,str(exc).splitlines()[0])
        assert page.goto(url+'missing-kai-portfolio-route').status==404
        assert page.locator('a[href="/"]').count()
    from exam.check import test_exam
    test_exam(browser,url,live)
    from data.review.check import check_review
    check_review(browser,url)
    from data.v2.browser_checks import test_release
    test_release(browser,url,live)
    from data.browser import test_data
    test_data(browser,url,live)
    from seo_check import browser_check
    browser_check(browser,url,live)
    from performance import measure
    measure(browser,url,live)
    browser.close()
