"""Mobile regression measurements. Tests use a loopback server or the live portfolio."""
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
            if any(result):print('MOBILE',width,path,result)
        p.close()
