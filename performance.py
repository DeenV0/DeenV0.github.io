"""Mobile regression measurements. Tests use a loopback server or the live portfolio."""
from playwright.sync_api import expect
from statistics import median
from urllib.parse import urljoin

def measure(browser, url, live):
    samples=[]
    for i in range(1 if live else 3):
        p=browser.new_page(viewport={'width':360,'height':800},is_mobile=True,has_touch=True)
        session=p.context.new_cdp_session(p)
        if not live:
            session.send('Network.enable')
            session.send('Network.emulateNetworkConditions',dict(offline=False,latency=80,downloadThroughput=200000,uploadThroughput=100000))
            session.send('Emulation.setCPUThrottlingRate',dict(rate=4))
        p.add_init_script("""window.shifts=0;window.lcp=0;
        new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.shifts+=e.value}).observe({type:'layout-shift',buffered:true})
        new PerformanceObserver(l=>{window.lcp=l.getEntries().at(-1).startTime}).observe({type:'largest-contentful-paint',buffered:true})""")
        p.goto(url+'?lang=vi')
        p.wait_for_selector('body.ready')
        p.evaluate('document.fonts.ready.then(()=>true)')
        p.wait_for_timeout(450)
        metrics=p.evaluate("""()=>{
          const nav=performance.getEntriesByType('navigation')[0],assets=performance.getEntriesByType('resource')
          return {bytes:nav.decodedBodySize+assets.reduce((s,a)=>s+a.decodedBodySize,0),
           fonts:assets.filter(a=>/\\.(ttf|woff2)$/.test(a.name)).reduce((s,a)=>s+a.decodedBodySize,0),
           fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0,lcp:window.lcp,shift:window.shifts}
        }""")
        samples.append(metrics)
        assert metrics['bytes']<65000 and metrics['fonts']==0,metrics
        p.close()
    print('PERF', 'live' if live else 'local', {k:round(median(s[k] for s in samples),4) for k in samples[0]})
    for width in [320,390,768]:
        p=browser.new_page(viewport={'width':width,'height':800},has_touch=True)
        for path in ['','lab/','datacheck/','ticketlens/','shiftpay/','sheetdiff/','privacy/']:
            p.goto(urljoin(url,path+'?lang=vi'))
            p.evaluate('document.fonts.ready.then(()=>true)')
            result=p.evaluate("""()=>[document.documentElement.scrollWidth-innerWidth,
              [...document.querySelectorAll('button,a[href],input,select,textarea')].filter(e=>e.offsetWidth&&e.offsetHeight&&Math.min(e.offsetHeight,e.offsetWidth)<24).length,
              [...document.querySelectorAll('button,input,select,textarea')].filter(e=>e.offsetWidth&&!e.textContent.trim()&&!e.labels?.length&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.title).map(e=>e.id||e.tagName).slice(0,4)]""")
            assert not any(result), (width,path,result)
            if path=='lab/' and width<=390:
                assert p.locator('[data-side]').count()==70
                assert p.locator('[data-side]').evaluate_all('nodes=>nodes.every(n=>n.offsetWidth>=40 && n.offsetHeight>=40)')
        p.close()
    # Check the automatic sky and controls on a short laptop and a phone.
    if not live:
        for width,height in [(1520,639),(390,844)]:
            p=browser.new_page(viewport={'width':width,'height':height})
            p.goto(url+'vi/')
            p.wait_for_selector('#motion:visible')
            p.click('#motion')
            # The 300px canvas default means the worker never delivered a frame.
            expect(p.locator('#dust')).not_to_have_js_property('width',300)
            if p.evaluate("typeof OffscreenCanvas!='undefined' && !!new OffscreenCanvas(1,1).getContext('webgl')"):
                expect(p.locator('#space')).not_to_have_js_property('width',300)
            assert not p.locator('.scenes').count()
            assert p.locator('#local').inner_text().strip()
            assert p.locator('.certs a').count()==5
            if width==1520:
                for local,sky in [('06:04','dawn'),('12:00','day'),('17:36','dusk'),('23:00','night')]:
                    p.clock.set_fixed_time('2026-12-21T'+local+':00+07:00')
                    p.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
                    expect(p.locator('body')).to_have_attribute('data-sky',sky)
                    expect(p.locator('#local')).to_have_text(local)
            assert p.evaluate("""()=> {
              const box=s=>document.querySelector(s).getBoundingClientRect()
              return !scrollY && !document.querySelector('.hero').scrollTop &&
                box('header').bottom<=box('h1').top && box('#motion').bottom<=innerHeight
            }""")
            p.locator('#quickCV').press('Enter')
            sheet=p.locator('.resume[open]')
            expect(sheet).to_contain_text('Software Engineering · KMS')
            expect(sheet).to_contain_text('IT Helpdesk · PLS')
            expect(sheet.locator('.cvAward')).to_have_count(5)
            p.keyboard.press('Escape')
            expect(p.locator('#quickCV')).to_be_focused()
            p.emulate_media(reduced_motion='reduce')
            p.wait_for_selector('#motion',state='hidden')
            assert p.is_hidden('#replay')
            p.locator('#grid').scroll_into_view_if_needed()
            expect(p.locator('.screen img')).to_have_count(3)
            for card in p.locator('.story').all():
                card.locator('.screen').press('Enter')
                preview=p.locator('.previewTool[open]')
                expect(preview).to_be_visible()
                assert preview.locator('a').evaluate('a=>a.href')==card.locator('.demo').evaluate('a=>a.href')
                preview.locator('img').evaluate('img=>img.decode()')
                p.keyboard.press('Escape')
                expect(card.locator('.screen')).to_be_focused()
            p.locator('#about').scroll_into_view_if_needed()
            p.click('.cvOpen')
            expect(p.locator('.resume[open] .cvAward')).to_have_count(5)
            p.keyboard.press('Escape')
            p.locator('.certs a').first.press('Enter')
            expect(p.locator('.credential[open] img')).to_be_visible()
            p.keyboard.press('Escape')
            p.click('#more')
            expect(p.locator('#courses details')).to_have_count(5)
            expect(p.locator('#courses a')).to_have_count(39)
            urls=p.locator('#credentials a').evaluate_all('a=>a.map(el=>el.href)')
            assert len(set(urls))==44
            assert all(u.startswith('https://www.coursera.org/account/accomplishments/') for u in urls)
            p.fill('#courses input','IBM')
            expect(p.locator('#courses a:visible')).to_have_count(2)
            p.fill('#courses input','no-such-course')
            expect(p.locator('#courses a:visible')).to_have_count(0)
            p.click('#more')
            expect(p.locator('#courses')).to_be_hidden()
            p.close()
    # Check the default English font delivery and basic keyboard path.
    p=browser.new_page(viewport={'width':390,'height':840})
    p.set_default_timeout(10000)
    p.goto(url+'?lang=en')
    p.wait_for_selector('body.ready')
    p.evaluate('document.fonts.ready.then(()=>true)')
    assert p.evaluate("""()=>[400,700].every(weight=>[...document.fonts].some(f=>f.family==='DM'&&(f.weight==='normal'?400:+f.weight)===weight&&f.status==='loaded'))""")
    p.keyboard.press('Tab')
    assert p.locator('.skip').evaluate('el=>el===document.activeElement')
    p.keyboard.press('Enter')
    p.wait_for_url('**#projects')
    p.goto(urljoin(url,'ticketlens/?lang=en'))
    p.fill('#search','TL-0042')
    expect(p.locator('.metric strong').first).to_have_text('1')
    p.fill('#search','')
    expect(p.locator('.metric strong').first).to_have_text('5,000')
    p.goto(urljoin(url,'datacheck/?lang=en'))
    p.click('[data-tab="1"]')
    p.select_option('#filter','duplicate')
    expect(p.locator('#rows tbody tr')).to_have_count(2)
    p.click('[data-tab="2"]')
    p.select_option('#mode','median')
    p.click('#apply')
    expect(p.locator('#rows tbody tr')).to_have_count(14)
    p.goto(urljoin(url,'sheetdiff/?lang=en'))
    p.select_option('#filter','3')
    expect(p.locator('tbody tr')).to_have_count(3)
    p.select_option('#filter','1')
    expect(p.locator('tbody tr')).to_have_count(1)
    p.close()
