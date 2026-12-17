"""Browser integration test for a standardized 50-question conversion."""
import csv
import sys
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from convert_exam import COLUMNS, convert


def converted_fixture(path):
    lines = ["Part I. Grammar"]
    for i in range(1, 51):
        if i in (36,41,46):
            lines.extend([f"Part {i}. Reading", f"Read Passage {i} and answer Questions {i}–{i+4}.",
                          f"Unique context for questions {i} through {i+4}."])
        lines.extend([f"{i}. Synthetic question {i}?", "A. one", "B. two", "C. three", "D. four"])
    lines.extend(["ANSWER KEY", " ".join(f"{i}.{'ABCD'[(i-1)%4]}" for i in range(1,51))])
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        w=csv.writer(f)
        w.writerow(COLUMNS)
        w.writerows(convert(lines,50))


def check_converted(browser, url, src=None):
    if src is None:
        with TemporaryDirectory() as tmp:
            path=Path(tmp)/"QA-conversion-50.csv"
            converted_fixture(path)
            return check_converted(browser,url,path)
    with Path(src).open(encoding="utf-8-sig") as f:
        rows=list(csv.DictReader(f))
    assert len(rows)==50
    for width in (1280,390):
        p=browser.new_page(viewport={"width":width,"height":840})
        p.set_default_timeout(6000)
        errors=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.goto(url)
        p.locator("#mode0").click()
        p.locator("#file").set_input_files(src)
        assert "50 câu" in p.locator("#preview").inner_text()
        p.locator("#minutes").fill("60")
        p.locator("#go").click()
        assert p.locator("#nav button").count()==50
        assert p.locator(".exam-question").count()==(10 if width==1280 else 1)
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        for i in range(45 if width==1280 else 1):
            if width==1280 and i and i%10==0:
                p.locator("#pageForward").click()
            k=rows[i]["Khóa"]
            if i>=40:
                k=next(a for a in "ABCD" if a!=k)
            p.locator(f'[data-index="{i}"] [data-answer="{k}"]').click()
        if width==1280:
            assert p.locator("#pageInfo").inner_text()=="Trang 5 / 5"
            assert p.locator('[data-index="40"] .context').inner_text()==rows[40]["Ngữ liệu"]
            assert p.locator('[data-index="45"] .context').inner_text()==rows[45]["Ngữ liệu"]
            want="8 / 10"
        else:
            p.locator('#nav [data-n="35"]').click()
            assert p.locator('[data-index="35"] .context').inner_text()==rows[35]["Ngữ liệu"]
            want="0.2 / 10"
        p.locator("#submit").click()
        p.locator("#yes").click()
        assert p.locator("#score").inner_text()==want
        expected="40 đúng · 5 sai · 5 bỏ trống" if width==1280 else "1 đúng · 0 sai · 49 bỏ trống"
        assert expected in p.locator("#summary").inner_text()
        assert not errors,errors
        print(f"PASS converted exam {width}px: {p.locator('#summary').inner_text()} => {want}")
        p.close()


if __name__=="__main__":
    srv=ThreadingHTTPServer(("127.0.0.1",0),SimpleHTTPRequestHandler)
    Thread(target=srv.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        args={"executable_path":sys.argv[2]} if len(sys.argv)>2 else {}
        browser=pw.chromium.launch(**args)
        check_converted(browser,f"http://127.0.0.1:{srv.server_port}/exam/",Path(sys.argv[1]).resolve() if len(sys.argv)>1 else None)
        browser.close()
    srv.shutdown()
