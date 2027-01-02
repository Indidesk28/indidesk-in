"""Browser integration tests with deterministic reference-rate fixtures (no real FX requests)."""
from pathlib import Path
import functools, http.server, json, threading
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*_): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as pw:
        import os
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
        for width in (390,1280):
            page=browser.new_page(viewport={'width':width,'height':840})
            calls=[]; failed=set()
            rates={('USD','INR'):85,('INR','USD'):1/85,('AED','INR'):23}
            def intercept(route):
                url=route.request.url
                if url.startswith(base):
                    return route.continue_()
                if url.startswith('https://api.frankfurter.dev/v2/rate/'):
                    pair=tuple(url.split('/')[-2:]); calls.append(pair)
                    assert len(pair)==2 and all(len(x)==3 for x in pair)
                    if pair in failed or pair not in rates:
                        return route.fulfill(status=503,content_type='application/json',body='{}',headers={'Access-Control-Allow-Origin':'*'})
                    return route.fulfill(status=200,content_type='application/json',body=json.dumps({'base':pair[0],'quote':pair[1],'rate':rates[pair],'date':'2027-01-01'}),headers={'Access-Control-Allow-Origin':'*'})
                return route.abort()
            page.route('**/*',intercept)
            page.goto(base+'/currency-converter/')
            expect(page.locator('#fx-result')).to_contain_text('8,500')
            expect(page.locator('#fx-date')).to_contain_text('2027-01-01')
            count=len(calls)
            page.locator('#fx-amount').fill('2')
            expect(page.locator('#fx-result')).to_contain_text('170')
            assert len(calls)==count
            page.locator('#fx-amount').fill('-1')
            expect(page.locator('#fx-result')).to_have_text('—')
            expect(page.locator('#fx-status')).to_contain_text('valid amount')
            page.locator('#fx-amount').fill('100')
            failed.add(('USD','INR'))
            page.locator('#fx-refresh').click()
            expect(page.locator('#fx-status')).to_contain_text('last retrieved')
            expect(page.locator('#fx-result')).to_contain_text('8,500')
            page.locator('#fx-swap').click()
            expect(page.locator('#fx-rate')).to_contain_text('1 INR')
            page.locator('#fx-to').select_option('INR')
            expect(page.locator('#fx-status')).to_contain_text('same currency')
            page.locator('[data-fx-pair="AED-INR"]').click()
            expect(page.locator('#fx-result')).to_contain_text('2,300')
            page.locator('#fx-from').select_option('EUR')
            expect(page.locator('#fx-status')).to_contain_text('unavailable')
            expect(page.locator('#fx-result')).to_have_text('—')
            page.locator('#fx-tool [data-lang-btn="hi"]').click()
            expect(page.locator('h1')).to_have_text('मुद्रा कन्वर्टर')
            page.locator('[data-fx-pair="AED-INR"]').click()
            expect(page.locator('#fx-date')).to_contain_text('2027-01-01')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
            page.goto(base+'/hi/calculators/')
            expect(page.locator('#ich-quick-fx')).to_have_text('मुद्रा कन्वर्टर')
            expect(page.locator('#currency-converter')).to_have_attribute('href','/hi/currency-converter/')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
            print('PASS',width,'default, amount, invalid, cache fallback, swap, identity, popular pairs, unavailable, Hindi, hub integration')
            page.close()
        browser.close()
finally:
    server.shutdown()
