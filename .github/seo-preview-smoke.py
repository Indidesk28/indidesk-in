"""Read-only browser smoke test. Serves the checkout on loopback, never production."""
import functools
import http.server
import json
import math
import os
import pathlib
import threading
from playwright.sync_api import sync_playwright, expect

root = pathlib.Path(__file__).resolve().parent.parent
posts = json.loads((root / "data/posts.json").read_text())
routes = {"Finance":"finance", "News":"news", "Politics":"politics", "Tech":"technology",
          "Govt Schemes":"government-schemes", "India":"india", "Sports":"sports", "Entertainment":"entertainment", "Astro":"astro", "Health":"health"}
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
failures = []
visual_dir = pathlib.Path(os.environ['RUNNER_TEMP']) / 'seo-visual-review'
visual_dir.mkdir(exist_ok=True)

def snap(page, name):
    # Wait for fonts and all currently visible, locally served images after a language re-render.
    page.evaluate("document.fonts.ready")
    page.wait_for_function("""() => Array.from(document.images).filter(img => {
        const r=img.getBoundingClientRect(); return r.width>0 && r.height>0 && r.bottom>0 &&
        r.top<innerHeight && r.right>0 && r.left<innerWidth;
    }).every(img => img.complete && img.naturalWidth > 0)""", timeout=10000)
    page.screenshot(path=str(visual_dir / (name + '.jpg')), type='jpeg', quality=86, animations='disabled')

def check(label, test):
    try:
        test()
        print("PASS:", label, flush=True)
    except Exception as exc:
        failures.append(label)
        print("FAIL:", label, str(exc), flush=True)

def open_page(page, path):
    response = page.goto(base + path, wait_until="load")
    assert response and response.ok, path

def fits(page):
    dims = page.evaluate("({width: innerWidth, scroll: document.documentElement.scrollWidth})")
    assert dims["scroll"] <= dims["width"] + 1, dims

def switch(page, lang, mobile):
    if mobile:
        page.locator("#id-menu-open").click()
        expect(page.locator("#mobile-drawer")).to_have_attribute("aria-hidden", "false")
        page.locator(f"#mobile-drawer [data-lang-btn={lang}]").click()
        page.locator("#id-menu-close").click()
        expect(page.locator("#mobile-drawer")).to_have_attribute("aria-hidden", "true")
    else:
        page.locator(f".lang-switcher [data-lang-btn={lang}]").click()
    expect(page.locator("html")).to_have_attribute("lang", lang)

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width, height in [(1440, 900), (390, 844), (320, 700)]:
            mobile = width < 768
            ctx = browser.new_context(viewport={"width":width, "height":height}, is_mobile=mobile,
                                      has_touch=mobile, device_scale_factor=1)
            ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
            page = ctx.new_page()
            page.set_default_timeout(5000)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            def category(label, slug):
                open_page(page, "/" + slug + "/")
                switch(page, "en", mobile)
                expected = [p for p in posts if label in p["labels"] or label == p["category"]]
                cards = page.locator("#id-cat-results .post-card-title a")
                expect(cards).to_have_count(len(expected))
                assert page.locator("link[rel=canonical]").get_attribute("href") == "https://indidesk.in/" + slug + "/"
                if expected:
                    expect(cards.first).to_have_text(expected[0]["title"]["en"])
                fits(page)
                snap(page, f"{width}-category-{slug}-en")
                switch(page, "hi", mobile)
                if expected:
                    expect(cards.first).to_have_text(expected[0]["title"]["hi"])
                fits(page)
                snap(page, f"{width}-category-{slug}-hi")
                switch(page, "en", mobile)
                if expected:
                    expect(cards.first).to_have_text(expected[0]["title"]["en"])
                    article_url = cards.first.get_attribute("href")
                    cards.first.click()
                    assert page.url == base + article_url
                    expect(page.locator("#id-art-title")).to_have_text(expected[0]["title"]["en"])
            for label, slug in routes.items():
                check(f"{width}px category {label}, EN-HI-EN and article navigation", lambda l=label,s=slug: category(l,s))
            def homepage_latest():
                open_page(page, "/")
                switch(page,"en",mobile)
                expect(page.locator("#id-lead-container .lead-media-title")).to_have_text(posts[0]["title"]["en"])
                fits(page)
                snap(page, f"{width}-homepage-en")
                if mobile:
                    page.locator("#id-menu-open").click()
                    expect(page.locator("#mobile-drawer")).to_have_attribute("aria-hidden", "false")
                    page.locator(".drawer-body").evaluate("(el) => el.scrollTop = 0")
                    snap(page, f"{width}-mobile-menu")
                    page.locator("#id-menu-close").click()
                page.locator("#id-lead-container a.lead-media-card").click()
                expect(page.locator("#id-art-title")).to_have_text(posts[0]["title"]["en"])
                snap(page, f"{width}-latest-article-en")
                switch(page, "hi", mobile)
                expect(page.locator("#id-art-title")).to_have_text(posts[0]["title"]["hi"])
                fits(page)
                snap(page, f"{width}-latest-article-hi")
                switch(page, "en", mobile)
                expect(page.locator("#id-art-title")).to_have_text(posts[0]["title"]["en"])
                print("Latest article:", posts[0]["slug"], flush=True)
            check(f"{width}px homepage and latest scheduled article in both languages", homepage_latest)
            def legacy_search():
                open_page(page, "/category/?label=Sports")
                switch(page,"en",mobile)
                expect(page.locator("#id-cat-results .post-card-title a")).to_have_count(
                    sum("Sports" in p["labels"] or p["category"] == "Sports" for p in posts))
                open_page(page, "/category/?q=emi")
                expect(page.locator("#id-cat-heading")).to_have_text("Search: emi")
                link = page.locator('#id-cat-results .post-card-title a[href="/emi-calculator/"]')
                expect(link).to_be_visible()
                link.click()
                page.locator("#f1").fill("1000000")
                page.locator("#f2").fill("8.75")
                page.locator("#f3").fill("10")
                r = 0.0875 / 12
                expected = round(1000000 * r * (1+r)**120 / ((1+r)**120-1))
                actual = int("".join(c for c in page.locator("#sc-val").inner_text() if c.isdigit()))
                assert actual == expected, (actual, expected)
                fits(page)
                snap(page, f"{width}-emi-calculator")
            check(f"{width}px legacy search and EMI calculation", legacy_search)
            for file in sorted(root.glob("*calculator/index.html")):
                def calculator(f=file):
                    open_page(page, "/" + f.parent.name + "/")
                    expect(page.locator("#seo-calc-mount")).to_be_visible()
                    expect(page.locator("#sc-val")).not_to_be_empty()
                check(f"{width}px {file.parent.name} loads and calculates", calculator)
            if errors:
                failures.append(f"{width}px JavaScript errors: {errors}")
                print("FAIL JavaScript errors:", errors, flush=True)
            ctx.close()
        ctx = browser.new_context(java_script_enabled=False)
        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
        page = ctx.new_page()
        for label, slug in routes.items():
            def no_js(l=label,s=slug):
                open_page(page, "/" + s + "/")
                expect(page.locator("#id-cat-results .post-card-title a")).to_have_count(
                    sum(l in p["labels"] or p["category"] == l for p in posts))
            check(f"JavaScript disabled: {label} static cards", no_js)
        browser.close()
finally:
    server.shutdown()
assert not failures, "Failed checks: " + "; ".join(failures)
