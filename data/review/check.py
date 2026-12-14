"""Synthetic fixtures only. Never publish these votes as ratings."""
import json
from zipfile import ZipFile
from playwright.sync_api import expect

def check_review(browser,base):
    with ZipFile('data/v2/kai-data-v2.zip') as archive:
        questions=[json.loads(s) for s in archive.read('vi/challenge.jsonl').splitlines()]
    page=browser.new_page(viewport={'width':360,'height':820})
    page.set_default_timeout(9000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    url=base+'data/review/'
    files=[]
    for role in (1,2):
        assert page.goto(url+'?role='+str(role)).ok
        assert page.evaluate('questions')==questions
        assert page.locator('#export').is_disabled()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.evaluate("""role=>{
          for(let i=0;i<24;i++){
            const key=role===2&&i===0?'B':['A','B','tie','neither'][i%4]
            document.querySelector('[data-key="'+key+'"]').click()
            const note=document.querySelector('textarea')
            note.value='<i>fixture</i>'
            note.dispatchEvent(new Event('input'))
            if(i<23)document.querySelector('#next').click()
          }
        }""",role)
        with page.expect_download() as dl:page.click('#export')
        files.append(json.loads(dl.value.path().read_bytes()))
    assert page.goto(url).ok
    def upload(selector,obj):
        page.set_input_files(selector,dict(name='test.json',mimeType='application/json',buffer=json.dumps(obj).encode()))
    upload('#one',files[0])
    upload('#two',dict(files[1],id=files[0]['id']))
    page.check('#independent')
    page.click('#compareBtn')
    expect(page.locator('#notice')).not_to_be_empty()
    upload('#two',files[1])
    page.click('#compareBtn')
    expect(page.locator('#agreement')).to_contain_text('23/24')
    expect(page.locator('#kappa')).to_have_text('0.944')
    assert page.locator('#private').is_disabled()
    assert not page.locator('article i').count()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    with page.expect_download() as dl:page.click('#public')
    summary=dl.value.path().read_bytes()
    assert b'fixture' not in summary and json.loads(summary)['matches']==23
    page.select_option('article select','B')
    page.fill('textarea','Synthetic decision')
    with page.expect_download() as dl:page.click('#private')
    assert json.loads(dl.value.path().read_bytes())['decisions'][0]['choice']=='B'
    for r in files:
        for row in r['rows']:row['choice']='A'
    upload('#one',files[0])
    upload('#two',files[1])
    page.click('#compareBtn')
    expect(page.locator('#kappa')).to_contain_text('không xác định')
    assert not errors,errors
    page.close()
    print('Human validation UI passed',base)
