"""Exercise the portfolio locally or against the published Pages site."""
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

live = len(sys.argv) > 1
url = sys.argv[1] if live else Path('index.html').resolve().as_uri()
with sync_playwright() as api:
    browser = api.chromium.launch()
    if live:
        probe = browser.new_page()
        for attempt in range(21):
            response = probe.goto(url+'?release=kai-web-2&probe='+str(attempt))
            if response.ok and probe.locator('link[rel="canonical"]').get_attribute('href') == url:
                break
            time.sleep(6)
        else:
            raise AssertionError('Updated homepage is not available yet')
        probe.close()
    for width in [360,768,1440]:
        page = browser.new_page(viewport={'width':width,'height':850})
        page.set_default_timeout(12000)
        errors = []
        page.on('pageerror',lambda exc:errors.append(str(exc)))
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
            page.locator('article a[href*="'+path+'/index.html"]').click()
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
        assert not errors,errors
        print('Passed',width,url)
        page.close()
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
    browser.close()
