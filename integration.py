"""Check portfolio routing and deployed EvalLab in headless Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

url = sys.argv[1] if len(sys.argv)>1 else Path('index.html').resolve().as_uri()
with sync_playwright() as api:
    browser=api.chromium.launch()
    for width in (360,1280):
        page=browser.new_page(viewport={'width':width,'height':850})
        page.set_default_timeout(6000)
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.goto(url)
        page.click('#lang')
        page.click('a[href*="ticketlens/index.html"]')
        page.wait_for_selector('.metrics')
        assert '5.000' in page.inner_text('.metrics')
        assert page.locator('html').get_attribute('lang')=='vi'
        page.goto(url)
        page.click('#lang')
        page.click('a[href*="datacheck/index.html"]')
        page.wait_for_selector('#feature')
        assert page.locator('html').get_attribute('lang')=='vi'
        page.goto(url)
        page.click('#lang')
        page.click('a[href*="lab/index.html"]')
        if page.url.startswith('file:') and '/lab/?' in page.url:
            page.goto(page.url.replace('/lab/?','/lab/index.html?'))
        page.wait_for_selector('#case')
        assert page.locator('#case option').count()==100
        assert page.locator('html').get_attribute('lang')=='vi'
        assert not errors,errors
        page.close()
    browser.close()
