"""Isolated actual-browser tests; no production network requests."""
import functools
import http.server
import json
import os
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
OUTPUT = Path(os.environ.get("RUNNER_TEMP", "/tmp")) / "calculator-visual-review"
OUTPUT.mkdir(exist_ok=True)
slugs = json.loads((ROOT / "calculators/standalone-slugs.json").read_text())
def visit(page, path):
    response = page.goto(BASE + path, wait_until="load")
    assert response and response.ok, path

def fit(page):
    d = page.evaluate("({viewport: innerWidth, document: document.documentElement.scrollWidth})")
    assert d["document"] <= d["viewport"] + 2, (page.url, d)

def screenshot(page, width, name):
    page.evaluate("document.fonts.ready")
    page.screenshot(path=str(OUTPUT / f"{width}-{name}.png"), animations="disabled")

def language(page, lang, width):
    if width < 768:
        page.locator("#id-menu-open").click()
        page.locator(f"#mobile-drawer [data-lang-btn={lang}]").click()
        if page.locator("#mobile-drawer").get_attribute("aria-hidden")=="false": page.locator("#id-menu-close").click()
    else:
        page.locator(f".lang-switcher [data-lang-btn={lang}]").click()

def verify(page, label):
    fit(page)
    print("PASS", label, flush=True)

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
        for width, height in [(1440, 900), (390, 844), (320, 700)]:
            ctx = browser.new_context(viewport={"width": width, "height": height}, is_mobile=width<768, has_touch=width<768, device_scale_factor=1)
            ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE + "/") else r.abort())
            page = ctx.new_page()
            page.set_default_timeout(10000)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            visit(page, "/calculators/")
            expect(page.locator("#ich-directory .ich-tool-btn")).to_have_count(258)
            fit(page)
            screenshot(page, width, "directory")
            page.locator("#ich-search").fill("rectangle area")
            expect(page.locator("#ich-directory .ich-tool-btn")).to_have_count(1)
            page.locator("#ich-directory .ich-tool-btn").click()
            expect(page.locator("#general-result")).to_have_text("40 m²")
            page.locator("#general-l").fill("12")
            expect(page.locator("#general-result")).to_have_text("60 m²")
            page.locator("#general-hi").click()
            expect(page.locator("#general-result-label")).to_have_text("परिणाम")
            expect(page.locator("#general-result")).to_have_text("60 m²")
            page.locator("#general-reset").click()
            expect(page.locator("#general-result")).to_have_text("40 m²")
            screenshot(page, width, "rectangle-hi")
            verify(page, f"{width}px directory search, navigation, calculation, Hindi and reset")
            visit(page, "/calculators/days-between/")
            page.locator("#general-en").click()
            page.locator("#general-a").fill("2024-01-01")
            page.locator("#general-b").fill("2025-01-01")
            expect(page.locator("#general-result")).to_have_text("366 days")
            expect(page.locator("#general-stats")).to_contain_text("52 weeks, 2 days")
            expect(page.locator("#general-stats")).to_contain_text("12 months, 0 days")
            expect(page.locator("#general-stats")).to_contain_text("1 year, 0 months, 0 days")
            screenshot(page, width, "days-en")
            page.locator("#general-hi").click()
            expect(page.locator("#general-result")).to_have_text("366 दिन")
            expect(page.locator("#general-stats")).to_contain_text("52 सप्ताह, 2 दिन")
            expect(page.locator("#general-stats")).to_contain_text("12 महीने, 0 दिन")
            expect(page.locator("#general-stats")).to_contain_text("1 वर्ष, 0 महीने, 0 दिन")
            screenshot(page, width, "days-hi")
            page.locator("#general-a").fill("")
            expect(page.locator("#general-result")).to_have_text("—")
            expect(page.locator("#general-stats")).to_be_hidden()
            page.locator("#general-reset").click()
            expect(page.locator("#general-result")).to_have_text("3 दिन")
            verify(page, f"{width}px date duration, English/Hindi and reset")
            visit(page, "/calculators/#days-between")
            language(page, "en", width)
            page.locator("#ich-f-a").fill("2024-01-31")
            page.locator("#ich-f-b").fill("2024-02-29")
            expect(page.locator("#ich-res-val")).to_have_text("29 days")
            expect(page.locator("#ich-stats")).to_contain_text("4 weeks, 1 day")
            expect(page.locator("#ich-stats")).to_contain_text("1 month, 0 days")
            verify(page, f"{width}px date duration directory leap-month result")
            visit(page, "/inr-to-words/")
            page.locator("#currency-en").click()
            page.locator("#currency-input").fill("1,25,050.75")
            expect(page.locator("#currency-result")).to_have_text("Rupees One Lakh Twenty Five Thousand Fifty And Seventy Five Paise Only")
            page.locator("#currency-hi").click()
            expect(page.locator("#currency-result")).to_contain_text("एक लाख")
            screenshot(page, width, "currency-hi")
            page.locator("#currency-input").fill("1.234")
            expect(page.locator("#currency-copy")).to_be_disabled()
            verify(page, f"{width}px INR English/Hindi and invalid paise")
            visit(page, "/words-to-inr/")
            page.locator("#currency-input").fill("एक लाख पच्चीस हज़ार रुपये और पचास पैसे")
            expect(page.locator("#currency-result")).to_have_text("₹1,25,000.50")
            verify(page, f"{width}px reverse Hindi currency")
            visit(page, "/calculators/#emi")
            expect(page.locator("#ich-res-val")).not_to_have_text("—")
            language(page, "en", width)
            expect(page.locator("#ich-ws-title")).to_have_text("EMI Calculator")
            verify(page, f"{width}px preserved EMI hash")
            page.goto(BASE + "/calculators/#inflation")
            page.wait_for_url(BASE + "/inflation-calculator/", wait_until="load")
            assert page.url == BASE + "/inflation-calculator/"
            verify(page, f"{width}px preserved inflation redirect")
            visit(page, "/calculators/simple-interest/")
            page.locator("#general-en").click()
            expect(page.locator("#general-result")).to_have_text("₹11,250")
            page.locator("#general-p").fill("10000")
            page.locator("#general-r").fill("5")
            page.locator("#general-t").fill("2")
            expect(page.locator("#general-result")).to_have_text("₹1,000")
            page.locator("#general-hi").click()
            expect(page.locator("#general-result-label")).to_have_text("साधारण ब्याज")
            expect(page.locator("#general-stats")).to_contain_text("₹11,000")
            page.locator("#general-p").fill("")
            expect(page.locator("#general-result")).to_have_text("—")
            page.locator("#general-reset").click()
            expect(page.locator("#general-result")).to_have_text("₹11,250")
            screenshot(page, width, "legacy-hi")
            verify(page, f"{width}px legacy standalone, Hindi, input validation and reset")
            visit(page, "/emi-calculator/")
            language(page, "en", width)
            page.locator("#f1").fill("120000")
            page.locator("#f2").fill("0")
            page.locator("#f3").fill("1")
            expect(page.locator("#sc-val")).to_have_text("₹10,000")
            language(page, "hi", width)
            expect(page.locator("#sc-lbl")).to_have_text("मासिक EMI")
            verify(page, f"{width}px old canonical EMI page and Hindi")
            assert not errors, errors
            if width == 1440:
                visit(page, "/calculators/length-converter/")
                page.locator("#general-x").fill("1")
                page.locator("#general-from").select_option("in")
                page.locator("#general-to").select_option("cm")
                expect(page.locator("#general-result")).to_have_text("2.54 cm")
                verify(page, "real browser unit select controls")
                for slug in slugs:
                    visit(page, "/calculators/" + slug + "/")
                    expect(page.locator("#general-result")).not_to_have_text("—")
                    assert page.locator("link[rel=canonical]").get_attribute("href") == "https://indidesk.in/calculators/" + slug + "/"
                print(f"PASS all {len(slugs)} new standalone pages render in Chromium")
                for slug in ["ppf","sip","emi","home-loan-emi","income-tax","gst","fd","rd","ssy","scss","nsc","hra","gratuity","in-hand-salary","age","compound-interest","inflation"]:
                    visit(page, f"/{slug}-calculator/")
                    expect(page.locator("#sc-val")).not_to_have_text("—")
                    expect(page.locator("#sc-val")).not_to_be_empty()
                    assert page.locator("link[rel=canonical]").get_attribute("href") == f"https://indidesk.in/{slug}-calculator/"
                    fit(page)
                print("PASS all 17 existing root calculator pages render and preserve canonicals")
                assert not errors, errors
            ctx.close()
        browser.close()
finally:
    server.shutdown()
