"""Run with the site's disposable Chromium test context."""
from pathlib import Path
from subprocess import run
from sys import executable
from zipfile import ZipFile
from tempfile import TemporaryDirectory
from playwright.sync_api import expect
import json

def test_release(browser,base,live):
    directory=Path('data/v2')
    archive=directory/'kai-data-v2.zip'
    run([executable,str(directory/'release.py'),'--check','--site'],check=True)
    page=browser.new_page(viewport={'width':360,'height':800})
    page.set_default_timeout(18000)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    assert page.goto(base+'data/v2/').ok
    for width in (320,768,1440,360):
        page.set_viewport_size({'width':width,'height':800})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    with page.expect_download() as result:
        page.click('a.btn[download]')
    assert result.value.path().read_bytes()==archive.read_bytes()
    page.evaluate("localStorage.setItem('eval-lab:2.0','unchanged')")
    page.click('a.btn[href*="dataset=challenge"]')
    page.wait_for_selector('#tally')
    assert page.locator('#jump option').count()==24
    assert page.locator('#reveal').is_disabled()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.fill('#rationale','Lý do <b> & dữ liệu')
    for i in range(24):
        if i: page.click('#nextCase')
        page.click(f'[data-vote="{i%4}"]')
    with page.expect_download() as result:
        page.click('#downloadVotes')
    body=result.value.path().read_bytes()
    rows=[json.loads(x) for x in body.splitlines()]
    assert len(rows)==24 and len({r['id'] for r in rows})==24
    assert rows[0]['rationale']=='Lý do <b> & dữ liệu'
    assert all(r['preference']==(list(r['display_order'])+['tie','neither'])[i%4] for i,r in enumerate(rows))
    assert all('key' not in r for r in rows)
    with TemporaryDirectory() as d, ZipFile(archive) as z:
        for path in ('score.py','keys/challenge-vi.jsonl'):
            z.extract(path,d)
        votes=Path(d)/'vi-challenge.jsonl'
        votes.write_bytes(body)
        score=run([executable,'score.py','vi','challenge',votes.name],
                  cwd=d,check=True,capture_output=True)
        metrics=json.loads(score.stdout)
        truth=[json.loads(line) for line in z.read('keys/challenge-vi.jsonl').splitlines()]
        assert [x['id'] for x in truth]==[x['id'] for x in rows]
        hits=sum(x['preference']==y['preference'] for x,y in zip(truth,rows))
        assert metrics['n']==24 and metrics['accuracy']==hits/24
    page.set_input_files('#peer',dict(name='peer.jsonl',mimeType='application/json',buffer=body))
    expect(page.locator('#peerResult')).to_contain_text('24/24')
    page.click('#reveal')
    expect(page.locator('#why')).not_to_be_empty()
    expect(page.locator('.dual .card b')).to_have_text(
        [f'{k} = {v}' for k,v in zip('XY',rows[0]['display_order'])])
    expect(page.locator('#why').locator('..').locator('p.tag')).to_contain_text(f'{hits}/24')
    assert page.evaluate("localStorage.getItem('eval-lab:2.0')==='unchanged'")
    if not live:
        with ZipFile(archive) as z:
            def file(name):
                return dict(name=name,mimeType='application/json' if name.endswith('.json') else 'text/csv',buffer=z.read('apps/'+name))
            for name,count in [('through-april.csv','17,105'),('from-may.csv','7,760')]:
                page.goto(base+'ticketlens/')
                page.set_input_files('#file',file(name))
                expect(page.locator('#source')).to_have_text(name)
                expect(page.locator('.metric strong').first).to_have_text(count)
                page.goto(base+'datacheck/')
                page.set_input_files('#upload',file(name))
                expect(page.locator('.drop')).to_contain_text(name)
                page.click('[data-tab="3"]')
                page.set_input_files('#loadRules',file('rules.json'))
                expect(page.locator('[data-rm]')).to_have_count(5)
                expect(page.locator('#violations')).to_be_disabled()
            page.goto(base+'sheetdiff/')
            inputs=page.locator('input[type=file]')
            inputs.first.set_input_files(file('2016-03.csv'))
            inputs.last.set_input_files(file('2016-04.csv'))
            expect(page.locator('#stats b')).to_have_text(['0','0','42','15'])
    assert not errors,errors
    page.close()
    print('Data Hub 2 passed',base)
