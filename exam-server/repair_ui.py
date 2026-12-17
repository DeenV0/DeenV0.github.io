"""Exercise the production UI and its actual exported workbooks with synthetic data."""
from playwright.sync_api import expect
from zipfile import ZipFile
from xml.etree import ElementTree as xml

def check_repair(browser,url):
    for width in (320,390,1280):
        p=browser.new_page(viewport={'width':width,'height':844})
        p.set_default_timeout(6000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        def fits():
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth && Array.from(document.querySelectorAll("dialog[open]")).every(d=>d.scrollWidth<=d.clientWidth+1)'),width
        p.goto(url+'demo/?lang=en')
        p.click('#mapKey')
        expect(p.locator('#keyCase')).to_contain_text('2/5')
        expect(p.locator('#keyCase')).to_contain_text('B to C')
        p.click('#mapKey')
        expect(p.locator('#keyCase')).to_contain_text('1/5')
        p.click('a[href="../?example=bank"]')
        p.select_option('#paper','02')
        p.fill('#minutes','23')
        p.click('#editKeys')
        p.click('[data-choice="B"]')
        expect(p.locator('#keyDelta .changed')).to_contain_text('C · 6')
        fits()
        p.screenshot(path=f'preview/fix{width}.png')
        expect(p.locator('#applyKey')).to_be_in_viewport()
        p.uncheck('#linkKeys')
        expect(p.locator('#applyKey')).to_be_disabled()
        p.check('#linkKeys')
        p.click('#applyKey')
        expect(p.locator('.key-question')).to_contain_text('25%')
        p.click('[data-choice="C"]')
        p.click('#applyKey')
        expect(p.locator('.repair-done')).to_be_visible()
        p.click('dialog [data-undo]')
        expect(p.locator('.key-question')).to_contain_text('25%')
        p.click('dialog [data-redo]')
        expect(p.locator('.repair-done')).to_be_visible()
        fits()
        p.click('#repairDone')
        expect(p.locator('#paper')).to_have_value('02')
        expect(p.locator('#minutes')).to_have_value('23')
        expect(p.locator('#audit')).to_contain_text('0 nhóm khác đáp án · 2 nhóm trùng · 0 câu thiếu khóa')
        p.select_option('#mode','mix')
        p.check('#clean')
        expect(p.locator('#cleanNote')).to_contain_text('3/5')
        expect(p.locator('#size')).to_have_value('3')
        p.click('#repair > .repair-actions [data-undo]')
        expect(p.locator('#cleanNote')).to_contain_text('2/5')
        p.click('#repair > .repair-actions [data-redo]')
        expect(p.locator('#cleanNote')).to_contain_text('3/5')
        with p.expect_download() as d:p.click('#repair > .repair-actions [data-excel]')
        data=d.value.path().read_bytes()
        with ZipFile(d.value.path()) as z:
            assert z.testzip() is None
            assert len(xml.fromstring(z.read('xl/worksheets/sheet2.xml')).findall('.//{*}row'))==3
        p.click('#go')
        expect(p.locator('#count')).to_contain_text('/ 3')
        p.click('#submit')
        p.click('#yes')
        p.click('#reset')
        p.click('#mode0')
        p.set_input_files('#file',dict(name='fixed.xlsx',mimeType='application/octet-stream',buffer=data))
        expect(p.locator('#audit')).to_contain_text('0 nhóm khác đáp án · 2 nhóm trùng · 0 câu thiếu khóa')
        p.select_option('#paper','02')
        p.click('#go')
        p.click('[data-index="0"] [data-answer="C"]')
        p.click('#nav [data-n="1"]')
        p.click('[data-index="1"] [data-answer="B"]')
        p.click('#submit')
        p.click('#yes')
        expect(p.locator('#score')).to_have_text('10 / 10')
        assert not p.evaluate('localStorage.length || sessionStorage.length')
        assert not errors,errors
        p.close()
    p=browser.new_page()
    p.set_default_timeout(6000)
    p.goto(url+'?example=shuffle')
    expect(p.locator('.shuffle-intro')).to_be_visible()
    p.click('#editKeys')
    p.click('[data-choice="B"]')
    expect(p.locator('#keyDelta .changed')).to_have_count(18)
    p.click('#applyKey')
    expect(p.locator('.repair-done')).to_be_visible()
    with p.expect_download() as batch:p.click('dialog [data-excel]')
    with ZipFile(batch.value.path()) as z:
        assert len(xml.fromstring(z.read('xl/worksheets/sheet2.xml')).findall('.//{*}row'))==19
    p.click('dialog [data-undo]')
    expect(p.locator('#keyDelta .key-delta')).to_have_count(24)
    p.click('#repairDone')
    p.goto(url+'?example=bank')
    p.fill('#answerkey','1B 2A 3C')
    p.click('#fillBank')
    p.click('#applyKey')
    expect(p.locator('#missing')).to_be_hidden()
    p.click('#editKeys')
    p.select_option('#keyFilter','all')
    p.fill('#keySearch','01-2')
    expect(p.locator('.key-question')).to_contain_text('nhỏ nhất')
    p.click('#repairDone')
    p.click('#back')
    p.click('#yes')
    p.click('#mode0')
    sample='Đề,Câu,Câu hỏi,Khóa,Ngữ liệu\n003,005,=1+2,,"<em>&, text"\n'
    p.set_input_files('#file',dict(name='quiz.csv',mimeType='text/csv',buffer=sample.encode()))
    p.click('#editKeys')
    p.fill('#keyShort','3')
    p.click('#applyKey')
    with p.expect_download() as dl:p.click('dialog [data-excel]')
    with ZipFile(dl.value.path()) as z:
        sheet=xml.fromstring(z.read('xl/worksheets/sheet1.xml'))
        assert not sheet.findall('.//{*}f')
        values=[t.text for t in sheet.findall('.//{*}t')]
        assert all(v in values for v in ['003','005','=1+2','<em>&, text','3'])
    p.close()
    print('Linked correction, short answer, bulk fill, filtered mix, undo, Excel export, re-import and scoring passed')


def check_bank_save(p,records):
    p.goto("https://exam.kaivo.info.vn/")
    p.click("#mode0")
    p.set_input_files("#file","exam/demo/audit.csv")
    p.click("#saveBank button")
    expect(p.locator("#sync")).to_have_text("Đã đồng bộ")
    p.click("#editKeys")
    p.click('[data-choice="B"]')
    p.click("#applyKey")
    p.click("#repairDone")
    p.click("#saveBank button")
    expect(p.locator("#sync")).to_have_text("Đã đồng bộ")
    before,after=records[-2:]
    assert before["id"]!=after["id"] and after["name"].startswith("Bản sửa")
    assert before["data"]["items"][3]["key"]=="B" and after["data"]["items"][3]["key"]=="C"
    assert "history" not in after["data"]
    print("Explicit account save keeps original and revised banks separate")


def check_ca4(browser,url):
    """A generated CA4-style workbook, no real exam or student data."""
    p=browser.new_page()
    p.set_default_timeout(7000)
    p.goto(url)
    result=p.evaluate("""async () => {
      const {checkedWorkbook}=await import('./export-bank.mjs')
      const items=Array.from({length:60},(_,i)=>({
        id:'CA4-01-'+(i+1),paper:'01',no:String(i+1),title:'Q '+i,topic:'Mẫu',
        level:i<12?'Biết':i<30?'Hiểu':'Vận dụng',ctx:i<3?'I':i<6?'II':'',
        opts:i<54?['0','1']:[],key:i<54?'B':String(i),why:''
      }))
      const rubric=Array.from({length:5},(_,i)=>['Mục '+i,'6','Tiêu chí'])
      const writing={'01':{prompt:'Đoạn văn\\n\\nBài viết',guide:'Gợi ý',rubric}}
      const file=await checkedWorkbook({items,ca:true,writing},[])
      return file.size
    }""")
    assert result>0
    p.close()
    print('Synthetic CA4 worksheet, quick keys, essay and rubric passed a full round trip')

