"""Local Chromium test for actual CSV conversion, reading contexts and score."""
import csv
import sys
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright

src = Path(sys.argv[1]).resolve()
with src.open(encoding="utf-8-sig") as f:
    rows = list(csv.DictReader(f))
assert len(rows) == 50
server = ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/exam/"
with sync_playwright() as pw:
    args = {"executable_path": sys.argv[2]} if len(sys.argv) > 2 else {}
    browser = pw.chromium.launch(**args)
    for width in (1280, 390):
        page = browser.new_page(viewport={"width":width,"height":840})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        page.locator("#mode0").click()
        page.locator("#file").set_input_files(src)
        assert "50 câu" in page.locator("#preview").inner_text()
        page.locator("#minutes").fill("60")
        page.locator("#go").click()
        assert page.locator("#nav button").count() == 50
        assert page.locator(".exam-question").count() == (10 if width==1280 else 1)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        # Desktop: all 50, including correct, wrong, and unanswered.
        for i in range(45 if width == 1280 else 1):
            if width == 1280 and i and i % 10 == 0:
                page.locator("#pageForward").click()
            k = rows[i]["Khóa"]
            if i >= 40:
                k = next(a for a in "ABCD" if a != k)
            page.locator(f'[data-index="{i}"] [data-answer="{k}"]').click()
        if width == 1280:
            assert page.locator("#pageInfo").inner_text() == "Trang 5 / 5"
            assert page.locator('[data-index="40"] .context').inner_text() == rows[40]["Ngữ liệu"]
            assert page.locator('[data-index="45"] .context').inner_text() == rows[45]["Ngữ liệu"]
            want = "8 / 10"
        else:
            page.locator('#nav [data-n="35"]').click()
            assert page.locator('[data-index="35"] .context').inner_text() == rows[35]["Ngữ liệu"]
            want = "0.2 / 10"
        page.locator("#submit").click()
        page.locator("#yes").click()
        assert page.locator("#score").inner_text() == want
        expected = "40 đúng · 5 sai · 5 bỏ trống" if width == 1280 else "1 đúng · 0 sai · 49 bỏ trống"
        assert expected in page.locator("#summary").inner_text()
        assert not errors, errors
        print(f"PASS {width}px: {page.locator('#summary').inner_text()} => {want}")
        page.close()
    browser.close()
server.shutdown()
