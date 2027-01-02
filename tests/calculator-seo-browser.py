"""Verify guides and safe sharing in a real browser without contacting production."""
import functools
import os
import http.server
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{server.server_port}"
paths = ["/calculators/days-between/", "/calculators/percentage/", "/calculators/nps/", "/emi-calculator/", "/inr-to-words/", "/words-to-inr/"]
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
        for width in [320, 390, 1440]:
            context = browser.new_context(viewport={"width": width, "height": 900})
            context.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE + "/") else r.abort())
            context.add_init_script("""
                Object.defineProperty(navigator,'share',{value:async x=>{window.sharedPayload=x;},configurable:true});
            """)
            page = context.new_page()
            for path in paths:
                errors=[]
                def log_error(e):
                    errors.append(str(e))
                page.on("pageerror", log_error)
                assert page.goto(BASE+path).ok
                guide=page.locator("[data-calculator-guide]")
                expect(guide.locator("section[lang='en-IN']")).to_be_visible()
                expect(guide.locator("section[lang='hi-IN']")).to_be_visible()
                expect(page.locator("[data-share-link]")).to_be_visible()
                page.locator("[data-share-link]").click()
                assert page.evaluate("window.sharedPayload.url")=="https://indidesk.in"+path
                assert page.evaluate("Object.keys(window.sharedPayload)") == ["url"]
                size=page.evaluate("({width: innerWidth, scroll: document.documentElement.scrollWidth})")
                assert size["scroll"] <= size["width"]+2, (path,width,size)
                assert not errors, (path,errors)
                page.remove_listener("pageerror", log_error)
            context.close()
        browser.close()
        print("PASS: static EN/HI guides, private-safe native sharing, no horizontal overflow at 320px, 390px and 1440px across six calculator types")
finally:
    server.shutdown()
