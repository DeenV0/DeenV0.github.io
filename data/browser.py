"""End-to-end tests use a disposable browser profile and synthetic data only."""
from pathlib import Path
from subprocess import run
from sys import executable
from playwright.sync_api import expect

def test_data(browser,base,live):
    for cmd in ([executable,'data/build.py','--check'],[executable,'data/verify.py'],['node','data/check.cjs']):
        run(cmd,check=True)
    p=browser.new_page(viewport={'width':360,'height':840})
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.set_default_timeout(15000)
    root=Path('data')
    def upload(selector,file):
        p.set_input_files(selector,str(root/file))
    assert p.goto(base+'data/').ok
    assert p.locator('article').count()==5
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    with p.expect_download() as event:
        p.click('.zip')
    assert event.value.path().read_bytes()==(root/'kai-test-data.zip').read_bytes()
    p.evaluate("""()=>{localStorage.setItem('eval-lab:2.0','existing');localStorage.setItem('shiftpay-v1','existing')}""")
    p.click('#evallab a[href*="dataset"]')
    upload('#compare','evallab/reviewer-b.jsonl')
    expect(p.locator('#agreement')).to_contain_text('0.778')
    upload('#compare','reject/repeated-review.jsonl')
    expect(p.locator('#agreement')).to_contain_text('10 MB')
    p.goto(base+'shiftpay/?dataset=v1')
    expect(p.locator('#yearInfo')).to_contain_text('3 / 4')
    assert '215000' in ''.join(c for c in p.inner_text('#yearTotals') if c.isdigit())
    assert p.evaluate("""()=>['eval-lab:2.0','shiftpay-v1'].every(k=>localStorage.getItem(k)==='existing')""")
    if not live:
        p.goto(base+'datacheck/')
        upload('#upload','datacheck/audit.csv')
        expect(p.locator('.drop')).to_contain_text('audit.csv')
        p.click('[data-tab="3"]')
        upload('#loadRules','datacheck/rules.json')
        expect(p.locator('#content tbody tr')).to_have_count(8)
        p.goto(base+'sheetdiff/')
        pick=p.locator('input[type=file]')
        pick.first.set_input_files(str(root/'sheetdiff/before.csv'))
        pick.last.set_input_files(str(root/'sheetdiff/after.csv'))
        expect(p.locator('#error')).to_contain_text('Duplicate')
        p.select_option('#second','site')
        expect(p.locator('#stats b')).to_have_text(['1','1','4','1'])
        p.select_option('#numericField','price')
        p.fill('#epsilon','0.05')
        expect(p.locator('#stats b')).to_have_text(['1','1','2','3'])
        p.select_option('#filter','3')
        expect(p.locator('tbody tr')).to_have_count(3)
        pick.last.set_input_files(str(root/'reject/duplicate-key.csv'))
        expect(p.locator('#error')).to_contain_text('Duplicate')
        p.goto(base+'ticketlens/')
        upload('#file','ticketlens/snapshot.csv')
        expect(p.locator('#source')).to_have_text('snapshot.csv')
        expect(p.locator('.metrics')).to_contain_text('80%')
    assert not errors,errors
    p.close()
    print('Test datasets passed',base)
