#!/usr/bin/env python3
"""Build static article pages, v4 editorial homepage, sitemap.xml, news-sitemap.xml, and feed.xml from data/posts.json."""
import datetime
import html
import json
import os
import re
import subprocess
import xml.etree.ElementTree as ET
from email.utils import format_datetime
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_URL = "https://indidesk.in"
POSTS_PATH = os.path.join(ROOT, "data", "posts.json")

# Generated public payloads. Keep data/posts.json as the authoritative source.
POST_SUMMARY_FIELDS = ("slug", "title", "excerpt", "labels", "category", "date",
                       "updated", "readTime", "thumb", "thumbAlt")
POST_TICKER_FIELDS = ("slug", "title")

def public_post_fields(post: dict, fields: tuple) -> dict:
    return {key: post[key] for key in fields if key in post}

def public_post_summary(post: dict) -> dict:
    return public_post_fields(post, POST_SUMMARY_FIELDS)

def public_post_ticker(post: dict) -> dict:
    return public_post_fields(post, POST_TICKER_FIELDS)

def public_post_detail(post: dict) -> dict:
    return {**public_post_summary(post), "body": post["body"]}

def write_public_json(relative_path: str, data) -> None:
    path = os.path.join(ROOT, relative_path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    content = json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n"
    if os.path.isfile(path):
        with open(path, encoding="utf-8") as f:
            if f.read() == content:
                return
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)

def build_public_post_data(posts: list[dict]) -> None:
    write_public_json("article/posts-index.json", [public_post_summary(p) for p in posts])
    write_public_json("article/ticker-index.json", [public_post_ticker(p) for p in posts])
    for post in posts:
        slug = post["slug"]
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
            raise ValueError(f"Invalid article slug: {slug!r}")
        write_public_json(f"article/{slug}/post-data.json", public_post_detail(post))

ONESIGNAL_SNIPPET = '''  <script src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js" defer></script>
  <script>
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    OneSignalDeferred.push(async function(OneSignal) {
      await OneSignal.init({
        appId: "134d5349-ad63-491a-be81-0c759d5b0007",
        safari_web_id: "web.onesignal.auto.19aac151-6a52-4f31-b603-0bf7908b06b4",
        promptOptions: {
          slidedown: {
            prompts: [
              {
                type: "push",
                autoPrompt: false,
                text: {
                  actionMessage: "Get instant breaking news, job alerts, govt schemes & tax updates from IndiDesk.in.",
                  acceptButton: "Allow",
                  cancelButton: "Later"
                },
                delay: {
                  pageViews: 1,
                  timeDelay: 3
                }
              }
            ]
          }
        },
        notifyButton: {
          enable: true,
        },
      });
    });
  </script>'''

SIDEBAR_HTML = '''        <aside class="sidebar">
          <div class="ad-slot-reserve" data-ad-slot="sidebar" aria-hidden="true"></div>
          <div class="side-card">
            <div class="col-head teal"><h3 data-i18n="side_calc_title">Popular Calculators</h3></div>
            <div class="calc-list">
              <a class="calc-item" href="/emi-calculator/"><span data-i18n="calc_emi">EMI Loan Calculator</span><span>→</span></a>
              <a class="calc-item" href="/sip-calculator/"><span data-i18n="calc_sip">SIP Return Calculator</span><span>→</span></a>
              <a class="calc-item" href="/income-tax-calculator/"><span data-i18n="calc_tax">Income Tax FY 26-27</span><span>→</span></a>
              <a class="calc-item" href="/gst-calculator/"><span data-i18n="calc_gst">GST Calculator</span><span>→</span></a>
              <a class="calc-item" href="/ppf-calculator/"><span data-i18n="calc_ppf">PPF Calculator</span><span>→</span></a>
              <a class="calc-item" href="/compound-interest-calculator/"><span data-i18n="calc_ci_short">Compound Interest</span><span>→</span></a>
              <a class="calc-item" href="/inflation-calculator/"><span data-i18n="calc_inf">Inflation Calculator</span><span>→</span></a>
              <a class="calc-item" href="/in-hand-salary-calculator/"><span data-i18n="calc_sal">In-Hand Salary Calculator</span><span>→</span></a>
            </div>
          </div>
          <div class="side-card">
            <div class="col-head amber"><h3 data-i18n="side_jobs_title">Jobs &amp; Schemes Desk</h3></div>
            <div class="calc-list">
              <a class="calc-item" href="/jobs/"><span data-i18n="side_job_portals">Official Recruitment Portals</span><span>→</span></a>
              <a class="calc-item" href="/jobs/#odisha"><span data-i18n="side_job_odisha">Odisha Govt Job Portals</span><span>→</span></a>
              <a class="calc-item" href="/article/pm-kisan-samman-nidhi-eligibility-status-guide/"><span data-i18n="side_job_pmk">PM-KISAN Status &amp; e-KYC</span><span>→</span></a>
              <a class="calc-item" href="/age-calculator/"><span data-i18n="side_job_age">Exam Age Eligibility</span><span>→</span></a>
            </div>
          </div>
          <div class="side-card">
            <div class="col-head crimson"><h3 data-i18n="side_about_title">About IndiDesk</h3></div>
            <p class="side-note" data-i18n="side_about_text">IndiDesk.in delivers fast, verified, fearless news alongside practical finance guides, job alerts, govt scheme explainers, and free calculators in English and Hindi.</p>
          </div>
        </aside>'''

CALC_SLUGS = [
    "ppf-calculator",
    "sip-calculator",
    "emi-calculator",
    "home-loan-emi-calculator",
    "income-tax-calculator",
    "gst-calculator",
    "fd-calculator",
    "rd-calculator",
    "ssy-calculator",
    "scss-calculator",
    "nsc-calculator",
    "hra-calculator",
    "gratuity-calculator",
    "in-hand-salary-calculator",
    "age-calculator",
    "compound-interest-calculator",
    "inflation-calculator",
    "inr-to-words",
    "words-to-inr",
    "currency-converter",
]
# Standalone general calculators are generated separately; leave the news builder's article logic unchanged.
with open(os.path.join(ROOT, "calculators", "standalone-slugs.json"), encoding="utf-8") as calc_registry:
    CALC_SLUGS.extend("calculators/" + slug for slug in json.load(calc_registry))

TRUST_SLUGS = [
    ("jobs", "0.9"),
    ("about", "0.6"),
    ("author", "0.6"),
    ("editor", "0.6"),
    ("ownership", "0.6"),
    ("contact", "0.6"),
    ("editorial-policy", "0.6"),
    ("fact-checking-policy", "0.6"),
    ("corrections-policy", "0.5"),
    ("advertise", "0.5"),
    ("privacy-policy", "0.5"),
    ("disclaimer", "0.5"),
    ("terms", "0.5"),
]

TOP_10_CALCS = [
    ("EMI Calculator", "Loan monthly EMI", "/emi-calculator/", "hc_emi"),
    ("SIP Calculator", "Mutual fund wealth", "/sip-calculator/", "hc_sip"),
    ("FD Calculator", "Bank fixed deposit", "/fd-calculator/", "hc_fd"),
    ("RD Calculator", "Recurring deposit", "/rd-calculator/", "hc_rd"),
    ("PPF Calculator", "Savings maturity estimate", "/ppf-calculator/", "hc_ppf"),
    ("Income Tax 26-27", "New vs Old Regime", "/income-tax-calculator/", "hc_tax"),
    ("Salary Calculator", "CTC to in-hand pay", "/in-hand-salary-calculator/", "hc_sal"),
    ("GST Calculator", "Add or remove GST", "/gst-calculator/", "hc_gst"),
    ("Compound Interest", "Yearly / quarterly", "/compound-interest-calculator/", "hc_ci"),
    ("Inflation Tool", "Future cost impact", "/inflation-calculator/", "hc_inf"),
]



# Keep the same labels as the legacy category filter. The routes are always
# generated; empty desks remain noindex and are omitted from the XML sitemap.
CATEGORY_PAGES = {
    "Finance": ("finance", "Finance News & Guides", "Browse IndiDesk finance news, tax updates, savings and personal finance guides."),
    "News": ("news", "Latest News", "Browse the latest news reports and current affairs updates from IndiDesk."),
    "Politics": ("politics", "Politics & Elections", "Browse politics, election news and political explainers from IndiDesk."),
    "Tech": ("technology", "Technology News & Guides", "Browse technology news, digital safety guides and public digital platform explainers."),
    "Govt Schemes": ("government-schemes", "Government Schemes", "Browse government scheme updates, eligibility information and citizen guides from IndiDesk."),
    "India": ("india", "India & National News", "Browse national news, public policy updates and India-focused reporting from IndiDesk."),
    "Sports": ("sports", "Sports News", "Browse sports news, match reports and updates from IndiDesk."),
    "Entertainment": ("entertainment", "Entertainment News", "Browse entertainment, cinema and film news from IndiDesk."),
    "Astro": ("astro", "Astrology & Horoscope (Rashifal)", "Explore bilingual zodiac sign profiles, daily and weekly rashifal themes, and astrology guides from IndiDesk."),
    "Health": ("health", "Health & Wellness Tools", "Free browser-based BMI, BMR/Calorie, Ideal Body Weight, Water Intake, and Heart Rate calculators with wellness guides on IndiDesk."),
}


def is_calculator_guide(post: dict) -> bool:
    return any(str(label).casefold() == "calculators" for label in post.get("labels", []))


def category_posts(posts: list[dict], label: str) -> list[dict]:
    """Keep calculator guides out of current-affairs desks."""
    return [p for p in posts
            if (label in p.get("labels", []) or p["category"] == label)
            and not (label in ("India", "News", "Politics") and is_calculator_guide(p))]


def editorial_selection(posts: list[dict]) -> tuple[dict | None, list[dict], list[dict]]:
    news = [p for p in posts if not is_calculator_guide(p)]
    if not news:
        return None, [], posts[:6]
    lead = next((p for p in news if p["date"] == news[0]["date"]
                 and p["category"] in ("News", "India", "Politics")), news[0])
    remaining = [p for p in news if p["slug"] != lead["slug"]]
    national = [p for p in remaining if p["date"] == news[0]["date"]
                and p["category"] in ("News", "India", "Politics")][:2]
    headline_ids = {p["slug"] for p in national}
    headlines = (national + [p for p in remaining if p["slug"] not in headline_ids])[:5]
    used = {lead["slug"], *(p["slug"] for p in headlines)}
    return lead, headlines, [p for p in posts if p["slug"] not in used][:6]



def category_href(label: str) -> str:
    if label in CATEGORY_PAGES:
        return f"/{CATEGORY_PAGES[label][0]}/"
    if label == "Jobs":
        return "/jobs/"
    return f"/category/?label={quote(label)}"


def build_category_pages(posts: list[dict]) -> None:
    # Reuse the existing category template: CSS, sidebar, language switch and
    # OneSignal are shared with the search page, not duplicated in a new design.
    with open(os.path.join(ROOT, "category", "index.html"), encoding="utf-8") as f:
        template = f.read()
    for label, (slug, title, description) in CATEGORY_PAGES.items():
        matching = category_posts(posts, label)
        canonical = f"{SITE_URL}/{slug}/"
        title_text = f"{title} – IndiDesk.in"
        breadcrumb = {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL + "/"},
                {"@type": "ListItem", "position": 2, "name": label, "item": canonical},
            ],
        }
        collection = {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": title_text,
            "description": description,
            "url": canonical,
            "inLanguage": "en-IN",
        }
        metadata = (
            f'<meta property="og:type" content="website"/>\n  '
            f'<meta property="og:title" content="{html.escape(title_text)}"/>\n  '
            f'<meta property="og:description" content="{html.escape(description)}"/>\n  '
            f'<meta property="og:url" content="{canonical}"/>\n  '
            f'<meta property="og:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>\n  '
            f'<meta name="twitter:card" content="summary_large_image"/>\n  '
            f'<script type="application/ld+json">{json.dumps(collection, ensure_ascii=False)}</script>\n  '
            f'<script type="application/ld+json">{json.dumps(breadcrumb, ensure_ascii=False)}</script>'
        )
        if not matching:
            metadata += '\n  <meta name="robots" content="noindex,follow"/>'
        else:
            metadata += '\n  <meta name="robots" content="index,follow,max-image-preview:large"/>'
        cards = "".join(make_post_card(p) for p in matching)
        if not cards:
            cards = '<div class="empty-state" style="grid-column:1/-1;"><p>No articles published in this section yet.</p><a href="/">Back to Home</a></div>'
        page = template.replace(
            "<title>Browse Sections &amp; Search – IndiDesk.in</title>",
            f"<title>{html.escape(title_text)}</title>",
        ).replace(
            '<meta name="description" content="Browse India news, business &amp; finance guides, tech updates, job vacancies, and govt schemes on IndiDesk.in."/>',
            f'<meta name="description" content="{html.escape(description)}"/>',
        ).replace(
            '<meta name="robots" content="noindex,follow"/>', metadata,
        ).replace(
            f'<link rel="canonical" href="{SITE_URL}/category/"/>',
            f'<link rel="canonical" href="{canonical}"/>',
        ).replace(
            '<h1 id="id-cat-heading">Latest Updates</h1>',
            f'<h1 id="id-cat-heading">{html.escape(label)}</h1>',
        ).replace(
            '<div class="posts-grid" id="id-cat-results"></div>',
            f'<div class="posts-grid" id="id-cat-results" data-category="{html.escape(label)}">{cards}</div>',
        ).replace(
            '<div class="col-head" style="margin-bottom:16px;">',
            f'<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/" data-i18n="nav_home">Home</a><span>›</span><span id="id-cat-breadcrumb">{html.escape(label)}</span></nav>\n          <div class="col-head" style="margin-bottom:16px;">',
        )
        for dest_label, (dest_slug, _, _) in CATEGORY_PAGES.items():
            page = page.replace(f'href="/category/?label={quote(dest_label)}"', f'href="/{dest_slug}/"')
        out_dir = os.path.join(ROOT, slug)
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(page)


def build_astro_page(posts: list[dict]) -> None:
    """Build the dedicated bilingual /astro/ hub with 12 zodiac signs and Astro articles."""
    with open(os.path.join(ROOT, "category", "index.html"), encoding="utf-8") as f:
        template = f.read()
    matching = category_posts(posts, "Astro")
    canonical = f"{SITE_URL}/astro/"
    _, title_label, description = CATEGORY_PAGES["Astro"]
    title_text = f"{title_label} – IndiDesk.in"
    breadcrumb = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL + "/"},
            {"@type": "ListItem", "position": 2, "name": "Astro", "item": canonical},
        ],
    }
    collection = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": title_text,
        "description": description,
        "url": canonical,
        "inLanguage": "en-IN",
    }
    metadata = (
        f'<meta property="og:type" content="website"/>\n  '
        f'<meta property="og:title" content="{html.escape(title_text)}"/>\n  '
        f'<meta property="og:description" content="{html.escape(description)}"/>\n  '
        f'<meta property="og:url" content="{canonical}"/>\n  '
        f'<meta property="og:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>\n  '
        f'<meta name="twitter:card" content="summary_large_image"/>\n  '
        f'<meta name="robots" content="index,follow,max-image-preview:large"/>\n  '
        f'<script type="application/ld+json">{json.dumps(collection, ensure_ascii=False)}</script>\n  '
        f'<script type="application/ld+json">{json.dumps(breadcrumb, ensure_ascii=False)}</script>'
    )
    signs_ssr = [
        ("aries", "♈", "Aries", "21 Mar – 19 Apr", "Fire"),
        ("taurus", "♉", "Taurus", "20 Apr – 20 May", "Earth"),
        ("gemini", "♊", "Gemini", "21 May – 20 Jun", "Air"),
        ("cancer", "♋", "Cancer", "21 Jun – 22 Jul", "Water"),
        ("leo", "♌", "Leo", "23 Jul – 22 Aug", "Fire"),
        ("virgo", "♍", "Virgo", "23 Aug – 22 Sep", "Earth"),
        ("libra", "♎", "Libra", "23 Sep – 22 Oct", "Air"),
        ("scorpio", "♏", "Scorpio", "23 Oct – 21 Nov", "Water"),
        ("sagittarius", "♐", "Sagittarius", "22 Nov – 21 Dec", "Fire"),
        ("capricorn", "♑", "Capricorn", "22 Dec – 19 Jan", "Earth"),
        ("aquarius", "♒", "Aquarius", "20 Jan – 18 Feb", "Air"),
        ("pisces", "♓", "Pisces", "19 Feb – 20 Mar", "Water"),
    ]
    grid_html = "".join(
        f'<button type="button" class="astro-sign-card{" active" if i == 0 else ""}" data-astro-sign="{sid}">'
        f'<span class="astro-symbol" aria-hidden="true">{sym}</span>'
        f'<span class="astro-sign-name">{name}</span>'
        f'<span class="astro-sign-dates">{dates}</span>'
        f'<span class="astro-sign-elem">{elem}</span>'
        f'</button>'
        for i, (sid, sym, name, dates, elem) in enumerate(signs_ssr)
    )
    cards = "".join(make_post_card(p) for p in matching)
    if not cards:
        cards = (
            '<div class="empty-state" style="grid-column:1/-1;">'
            '<p id="astro-empty-msg">No Astro articles published yet. Explore the 12 zodiac signs above or check back soon.</p>'
            '<a href="/">Back to Home</a></div>'
        )
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import build_astro_suite
    tools_section = (
        '<div class="col-head" style="margin-bottom:12px;">'
        '<h2 style="margin:0;font-size:19px;">Free Vedic Astro Tools</h2>'
        '<span class="col-more">100% browser-based · Private</span>'
        '</div>'
        + build_astro_suite.tools_grid_html()
        + '<div class="col-head" style="margin:18px 0 12px;">'
        '<h2 style="margin:0;font-size:19px;">12 Zodiac Signs (Rashifal)</h2>'
        '<span class="col-more">Daily · Weekly · Monthly</span>'
        '</div>'
    )
    astro_main = (
        '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/" data-i18n="nav_home">Home</a><span>›</span><span>Astro</span></nav>'
        '<section class="astro-hero">'
        '<h1 id="astro-heading">Astrology &amp; Horoscope (Rashifal)</h1>'
        '<p id="astro-sub">Free Janam Kundli, 36-Guna Kundli Matching, Baby Name Letters, Daily Panchang, and bilingual 12-zodiac themes.</p>'
        '</section>'
        + tools_section +
        '<div class="astro-tabs" role="group" aria-label="Rashifal period">'
        '<button type="button" class="astro-tab-btn active" data-astro-period="daily" aria-pressed="true">Daily</button>'
        '<button type="button" class="astro-tab-btn" data-astro-period="weekly" aria-pressed="false">Weekly</button>'
        '<button type="button" class="astro-tab-btn" data-astro-period="monthly" aria-pressed="false">Monthly</button>'
        '</div>'
        f'<div class="astro-grid" id="astro-grid">{grid_html}</div>'
        '<section class="astro-detail" id="astro-detail" aria-live="polite">'
        '<div class="astro-detail-head"><span class="astro-detail-symbol" aria-hidden="true">♈</span>'
        '<div><h2>Aries — Daily</h2><p class="astro-detail-dates">21 Mar – 19 Apr</p></div></div>'
        '<p class="astro-detail-text">Focus energy on one clear priority rather than rushing multiple tasks. Calm communication helps keep workplace discussions constructive.</p>'
        '<div class="astro-meta-grid">'
        '<div><span>Element</span><strong>Fire</strong></div>'
        '<div><span>Ruling Planet</span><strong>Mars (Mangal)</strong></div>'
        '<div><span>Theme Colour</span><strong>Coral Red</strong></div>'
        '<div><span>Lucky Number</span><strong>9</strong></div>'
        '</div></section>'
        '<div class="col-head" style="margin-bottom:14px;">'
        '<h2 id="astro-articles-heading" style="margin:0;font-size:19px;">Astro &amp; Rashifal Guides</h2>'
        '<span class="col-more" data-i18n="updated_daily">Updated regularly</span>'
        '</div>'
        f'<div class="posts-grid" id="id-cat-results" data-category="Astro">{cards}</div>'
        '<aside class="astro-disclaimer">'
        '<strong id="astro-disc-title">Informational &amp; Cultural Note</strong>'
        '<span id="astro-disc-body">Astrology and rashifal themes on IndiDesk.in are provided purely for traditional, cultural, and general entertainment reading. They are not scientific predictions and should not be treated as financial, medical, legal, or career advice.</span>'
        '</aside>'
    )
    page = template.replace(
        "<title>Browse Sections &amp; Search – IndiDesk.in</title>",
        f"<title>{html.escape(title_text)}</title>",
    ).replace(
        '<meta name="description" content="Browse India news, business &amp; finance guides, tech updates, job vacancies, and govt schemes on IndiDesk.in."/>',
        f'<meta name="description" content="{html.escape(description)}"/>',
    ).replace(
        '<meta name="robots" content="noindex,follow"/>', metadata,
    ).replace(
        f'<link rel="canonical" href="{SITE_URL}/category/"/>',
        f'<link rel="canonical" href="{canonical}"/>',
    ).replace(
        '<div class="col-head" style="margin-bottom:16px;">\n            <h1 id="id-cat-heading">Latest Updates</h1>\n            <span class="col-more" data-i18n="updated_daily">Updated regularly</span>\n          </div>\n          <div class="posts-grid" id="id-cat-results"></div>',
        astro_main,
    ).replace(
        "</body>",
        '  <script src="/assets/astro.js" defer></script>\n</body>',
    )
    assert 'id="astro-grid"' in page and 'id="astro-heading"' in page, "Failed to inject Astro hub into category template"
    out_dir = os.path.join(ROOT, "astro")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)


def build_health_page(posts: list[dict]) -> None:
    """Build the dedicated bilingual /health/ hub with 5 interactive health calculators."""
    with open(os.path.join(ROOT, "category", "index.html"), encoding="utf-8") as f:
        template = f.read()
    matching = category_posts(posts, "Health")
    canonical = f"{SITE_URL}/health/"
    _, title_label, description = CATEGORY_PAGES["Health"]
    title_text = f"{title_label} – IndiDesk.in"
    breadcrumb = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL + "/"},
            {"@type": "ListItem", "position": 2, "name": "Health", "item": canonical},
        ],
    }
    collection = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": title_text,
        "description": description,
        "url": canonical,
        "inLanguage": "en-IN",
    }
    metadata = (
        f'<meta property="og:type" content="website"/>\n  '
        f'<meta property="og:title" content="{html.escape(title_text)}"/>\n  '
        f'<meta property="og:description" content="{html.escape(description)}"/>\n  '
        f'<meta property="og:url" content="{canonical}"/>\n  '
        f'<meta property="og:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>\n  '
        f'<meta name="twitter:card" content="summary_large_image"/>\n  '
        f'<meta name="robots" content="index,follow,max-image-preview:large"/>\n  '
        f'<script type="application/ld+json">{json.dumps(collection, ensure_ascii=False)}</script>\n  '
        f'<script type="application/ld+json">{json.dumps(breadcrumb, ensure_ascii=False)}</script>'
    )
    cards = "".join(make_post_card(p) for p in matching)
    if not cards:
        cards = (
            '<div class="empty-state" style="grid-column:1/-1;">'
            '<p id="health-empty-msg">No Health articles published yet. Use the interactive health tools above or check back soon.</p>'
            '<a href="/">Back to Home</a></div>'
        )
    health_main = (
        '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/" data-i18n="nav_home">Home</a><span>›</span><span>Health</span></nav>'
        '<section class="health-hero">'
        '<h1 id="health-heading">Health &amp; Wellness Tools</h1>'
        '<p id="health-sub">Free browser-based BMI, Calorie/BMR, Ideal Weight, Water Intake, and Heart Rate calculators with verified standard formulas.</p>'
        '</section>'
        '<div class="health-jump-row">'
        '<a href="#bmi" class="health-chip">BMI Calculator</a>'
        '<a href="#calorie" class="health-chip">Calorie &amp; BMR</a>'
        '<a href="#ibw" class="health-chip">Ideal Body Weight</a>'
        '<a href="#water" class="health-chip">Water Intake</a>'
        '<a href="#heart-rate" class="health-chip">Target Heart Rate</a>'
        '</div>'
        '<section class="health-card" id="bmi"><h2>BMI Calculator (WHO &amp; Asian-Indian Cutoffs)</h2>'
        '<form id="bmi-form" class="astro-form" style="border:none;padding:0;margin-bottom:12px;">'
        '<div class="astro-form-grid">'
        '<label>Weight (kg)<input id="bmi-weight" type="number" step="0.1" min="15" max="300" value="70" required></label>'
        '<label>Height (cm)<input id="bmi-height" type="number" step="0.5" min="80" max="250" value="170" required></label>'
        '<div style="display:flex;align-items:flex-end;"><button type="submit" class="astro-btn health-btn">Calculate BMI</button></div>'
        '</div></form><div id="bmi-out"></div></section>'
        '<section class="health-card" id="calorie"><h2>Daily Calorie &amp; BMR Calculator (Mifflin-St Jeor)</h2>'
        '<form id="cal-form" class="astro-form" style="border:none;padding:0;margin-bottom:12px;">'
        '<div class="astro-form-grid">'
        '<label>Sex<select id="cal-sex"><option value="male">Male</option><option value="female">Female</option></select></label>'
        '<label>Age (years)<input id="cal-age" type="number" min="10" max="110" value="30" required></label>'
        '<label>Weight (kg)<input id="cal-weight" type="number" step="0.1" min="20" max="300" value="70" required></label>'
        '<label>Height (cm)<input id="cal-height" type="number" step="0.5" min="90" max="250" value="170" required></label>'
        '<label>Activity Level<select id="cal-act">'
        '<option value="1.2">Sedentary (desk job)</option>'
        '<option value="1.375">Light (1–3 days/wk)</option>'
        '<option value="1.55" selected>Moderate (3–5 days/wk)</option>'
        '<option value="1.725">Active (6–7 days/wk)</option>'
        '<option value="1.9">Very Active / Athlete</option>'
        '</select></label>'
        '<div style="display:flex;align-items:flex-end;"><button type="submit" class="astro-btn health-btn">Calculate Calories</button></div>'
        '</div></form><div id="cal-out"></div></section>'
        '<section class="health-card" id="ibw"><h2>Ideal Body Weight Estimator (Devine Formula)</h2>'
        '<form id="ibw-form" class="astro-form" style="border:none;padding:0;margin-bottom:12px;">'
        '<div class="astro-form-grid">'
        '<label>Sex<select id="ibw-sex"><option value="male">Male</option><option value="female">Female</option></select></label>'
        '<label>Height (cm)<input id="ibw-height" type="number" step="0.5" min="120" max="240" value="170" required></label>'
        '<div style="display:flex;align-items:flex-end;"><button type="submit" class="astro-btn health-btn">Estimate Weight</button></div>'
        '</div></form><div id="ibw-out"></div></section>'
        '<section class="health-card" id="water"><h2>Daily Water Intake Estimator</h2>'
        '<form id="wat-form" class="astro-form" style="border:none;padding:0;margin-bottom:12px;">'
        '<div class="astro-form-grid">'
        '<label>Weight (kg)<input id="wat-weight" type="number" step="0.5" min="15" max="250" value="70" required></label>'
        '<label>Exercise (mins/day)<input id="wat-ex" type="number" min="0" max="300" value="30" required></label>'
        '<label>Climate<select id="wat-climate"><option value="0">Mild / Cool</option><option value="400" selected>Warm / Indian Summer (+400 ml)</option></select></label>'
        '</div><button type="submit" class="astro-btn health-btn">Calculate Water Intake</button></form><div id="wat-out"></div></section>'
        '<section class="health-card" id="heart-rate"><h2>Target Heart Rate Zones</h2>'
        '<form id="hr-form" class="astro-form" style="border:none;padding:0;margin-bottom:12px;">'
        '<div class="astro-form-grid">'
        '<label>Age (years)<input id="hr-age" type="number" min="10" max="100" value="30" required></label>'
        '<div style="display:flex;align-items:flex-end;"><button type="submit" class="astro-btn health-btn">Show HR Zones</button></div>'
        '</div></form><div id="hr-out"></div></section>'
        '<div class="col-head" style="margin:22px 0 14px;">'
        '<h2 id="health-articles-heading" style="margin:0;font-size:19px;">Health &amp; Wellness Guides</h2>'
        '<span class="col-more" data-i18n="updated_daily">Updated regularly</span>'
        '</div>'
        f'<div class="posts-grid" id="id-cat-results" data-category="Health">{cards}</div>'
        '<aside class="astro-disclaimer">'
        '<strong id="health-disc-title">Medical &amp; Wellness Disclaimer</strong>'
        '<span id="health-disc-body">These calculators provide general educational estimates only and do not constitute medical advice, diagnosis, or treatment. Always consult a qualified physician for personalised health, nutrition, or exercise guidance.</span>'
        '</aside>'
    )
    page = template.replace(
        "<title>Browse Sections &amp; Search – IndiDesk.in</title>",
        f"<title>{html.escape(title_text)}</title>",
    ).replace(
        '<meta name="description" content="Browse India news, business &amp; finance guides, tech updates, job vacancies, and govt schemes on IndiDesk.in."/>',
        f'<meta name="description" content="{html.escape(description)}"/>',
    ).replace(
        '<meta name="robots" content="noindex,follow"/>', metadata,
    ).replace(
        f'<link rel="canonical" href="{SITE_URL}/category/"/>',
        f'<link rel="canonical" href="{canonical}"/>',
    ).replace(
        '<div class="col-head" style="margin-bottom:16px;">\n            <h1 id="id-cat-heading">Latest Updates</h1>\n            <span class="col-more" data-i18n="updated_daily">Updated regularly</span>\n          </div>\n          <div class="posts-grid" id="id-cat-results"></div>',
        health_main,
    ).replace(
        "</body>",
        '  <script src="/assets/health.js" defer></script>\n</body>',
    )
    assert 'id="bmi-form"' in page, "Failed to inject Health hub"
    out_dir = os.path.join(ROOT, "health")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)


def cat_class(cat: str) -> str:
    return {
        "Finance": "c-fin",
        "Tech": "c-tech",
        "Technology": "c-tech",
        "Jobs": "c-job",
        "Govt Schemes": "c-sch",
        "Astro": "c-astro",
        "Health": "c-health",
    }.get(cat, "")


def fmt_date_en(d_str: str) -> str:
    dt = datetime.date.fromisoformat(d_str)
    return f"{dt.day} {dt.strftime('%b %Y')}"


def get_thumb(p: dict) -> tuple[str, str]:
    thumb = p.get("thumb") or "/assets/indidesk-og.jpg"
    alt = p.get("thumbAlt") or f"{p['title']['en']} — IndiDesk.in"
    return thumb, alt


def abs_url(path: str) -> str:
    if path.startswith("http"):
        return path
    return f"{SITE_URL}{path if path.startswith('/') else '/' + path}"


def strip_tags(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s)).strip()


def slugify_heading(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "section"


# Only style clearly identified reference lists; ordinary article sections and
# official application links keep their original content and destinations.
REFERENCE_HEADINGS = {
    "sources", "sources and further reading", "verified sources and official links",
    "sources & official references", "official and verified sources",
    "official & verified sources", "verified sources & references",
    "official sources & references", "sources & match records",
    "sources & reporting notes", "official parliamentary documents & sources",
    "sources and references", "references", "reporting sources",
    "स्रोत", "सत्यापित स्रोत", "सत्यापित स्रोत और आधिकारिक लिंक",
    "स्रोत और आधिकारिक लिंक", "आधिकारिक एवं सत्यापित स्रोत",
    "स्रोत एवं संदर्भ", "आधिकारिक स्रोत", "संदर्भ",
}


def compact_reference_lists(body_html: str) -> str:
    def repl(match: re.Match) -> str:
        level, attrs, inner, gap, list_tag = match.groups()
        plain = html.unescape(strip_tags(inner)).strip().lower()
        if plain not in REFERENCE_HEADINGS or re.search(r"\bclass\s*=", attrs):
            return match.group(0)
        return f'<h{level}{attrs} class="reference-heading">{inner}</h{level}>{gap}<{list_tag}>'
    return re.sub(r"<h([23])([^>]*)>((?:(?!</h[23]>).)*?)</h\1>(\s*)<(ul|ol)>", repl, body_html, flags=re.S | re.I)


def add_toc_to_body(body_html: str) -> tuple[str, str]:
    headings: list[tuple[str, str]] = []
    seen: dict[str, int] = {}

    def repl(m: re.Match) -> str:
        inner = m.group(1)
        plain = html.unescape(strip_tags(inner))
        base = slugify_heading(plain)
        cnt = seen.get(base, 0) + 1
        seen[base] = cnt
        hid = base if cnt == 1 else f"{base}-{cnt}"
        headings.append((hid, plain))
        return f'<h2 id="{hid}">{inner}</h2>'

    updated = re.sub(r"<h2>(.*?)</h2>", repl, body_html, flags=re.S)
    if len(headings) < 2:
        return updated, ""
    items = "".join(f'<li><a href="#{hid}">{html.escape(txt)}</a></li>' for hid, txt in headings)
    toc_html = (
        '<details class="toc-box" open>'
        '<summary><span data-i18n="toc_title">In This Article</span><span>▾</span></summary>'
        f"<ol>{items}</ol>"
        "</details>"
    )
    return updated, toc_html


def make_post_card(p: dict, eager: bool = False) -> str:
    cls = cat_class(p["category"])
    url = f"/article/{p['slug']}/"
    thumb, alt = get_thumb(p)
    load_attr = 'decoding="async"' if eager else 'loading="lazy" decoding="async"'
    labels_html = "".join(
        f'<a class="label-tag {cat_class(lbl)}" href="{category_href(lbl)}">{html.escape(lbl)}</a>'
        for lbl in p["labels"][:2]
    )
    return (
        f'<article class="post-card">'
        f'<a class="post-card-thumb" href="{url}">'
        f'<img src="{html.escape(thumb)}" alt="{html.escape(alt)}" width="640" height="360" {load_attr}/>'
        f'</a>'
        f'<div class="post-card-bar {cls}"></div>'
        f'<div class="post-card-body">'
        f'<div class="post-labels">{labels_html}</div>'
        f'<h3 class="post-card-title"><a href="{url}">{html.escape(p["title"]["en"])}</a></h3>'
        f'<p class="post-card-snippet">{html.escape(p["excerpt"]["en"])}</p>'
        f'<div class="post-card-footer"><time datetime="{p["date"]}">{fmt_date_en(p["date"])}</time>'
        f'<a class="read-more" href="{url}">Read More →</a></div>'
        f'</div></article>'
    )


GENERAL_TOPIC_LABELS = frozenset({
    "news", "india", "politics", "finance", "business", "tech", "technology",
    "jobs", "govt schemes", "sports", "entertainment", "health", "astro", "world",
    "calculators", "education", "2027"
})


def pick_related(post: dict, posts: list[dict], limit: int = 3) -> list[dict]:
    specific = {str(v).casefold() for v in post.get("labels", [])} - GENERAL_TOPIC_LABELS
    guide = is_calculator_guide(post)
    scored = []
    for idx, item in enumerate(posts):
        if item["slug"] == post["slug"] or (guide and not is_calculator_guide(item)):
            continue
        same_guide = is_calculator_guide(item) == guide
        overlap = len(specific.intersection(str(v).casefold() for v in item.get("labels", [])))
        score = overlap * 10 + (25 if same_guide and guide else 0)
        if same_guide and item["category"] == post["category"] and post["category"] not in ("News", "India"):
            score += 2
        if not same_guide and not overlap:
            score = 0
        if score:
            scored.append((score, -idx, item))
    scored.sort(key=lambda t: (t[0], t[1]), reverse=True)
    return [t[2] for t in scored[:limit]]


def normalized_prose(value: str) -> str:
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", value)).casefold().split())


def faq_already_in_body(body: str, question: str, answer: str) -> bool:
    content = normalized_prose(body)
    q, a = normalized_prose(question), normalized_prose(answer)
    return bool(q and a and q in content and a in content)


def build_article_pages(posts: list[dict]) -> None:
    for i, p in enumerate(posts):
        slug = p["slug"]
        title_en = p["title"]["en"]
        seo_title = (p.get("seoTitle") or title_en).strip()
        excerpt_en = p["excerpt"]["en"]
        meta_desc = (p.get("metaDescription") or excerpt_en).strip()
        raw_body_en = p["body"]["en"]
        body_en, toc_html = add_toc_to_body(raw_body_en)
        body_en = compact_reference_lists(body_en)
        date_iso = p["date"]
        updated_iso = p.get("updated", date_iso)
        read_time = p["readTime"]
        category = p["category"]
        canonical = f"{SITE_URL}/article/{slug}/"
        thumb, thumb_alt = get_thumb(p)
        og_img = abs_url(thumb)
        word_count = len(strip_tags(raw_body_en).split())
        is_news = p.get("isNews")
        if is_news is None:
            is_news = category in ("News", "India", "Politics", "Sports")
        schema_type = "NewsArticle" if is_news else "Article"

        kw_list = []
        if p.get("primaryKeyword"):
            kw_list.append(str(p["primaryKeyword"]).strip())
        for kw in (p.get("keywords") or []):
            k = str(kw).strip()
            if k and k not in kw_list:
                kw_list.append(k)

        pub_time = p.get("publishedAt") or f"{date_iso}T00:00:00+05:30"
        mod_time = p.get("modifiedAt") or f"{updated_iso}T00:00:00+05:30"
        article_ld = {
            "@context": "https://schema.org",
            "@type": schema_type,
            "@id": f"{canonical}#article",
            "headline": title_en,
            "description": meta_desc,
            "image": [{
                "@type": "ImageObject",
                "url": og_img,
                "width": 1200,
                "height": 675,
            }],
            "datePublished": pub_time,
            "dateModified": mod_time,
            "wordCount": word_count,
            "inLanguage": "en-IN",
            "isAccessibleForFree": True,
            "articleSection": category,
            "mainEntityOfPage": {"@type": "WebPage", "@id": canonical},
            "author": {
                "@type": "Organization",
                "@id": f"{SITE_URL}/author/#team",
                "name": "Team IndiDesk",
                "url": f"{SITE_URL}/author/",
            },
            "editor": {
                "@type": "Person",
                "@id": f"{SITE_URL}/editor/#person",
                "name": "Mr. Nayak",
                "jobTitle": "Founder and Editor-in-Chief",
                "url": f"{SITE_URL}/editor/",
            },
            "publisher": {
                "@type": "Organization",
                "@id": f"{SITE_URL}/#organization",
                "name": "IndiDesk.in",
                "url": f"{SITE_URL}/",
                "logo": {
                    "@type": "ImageObject",
                    "url": f"{SITE_URL}/assets/indidesk-og.jpg",
                    "width": 1344,
                    "height": 756,
                },
            },
        }
        if kw_list:
            article_ld["keywords"] = ", ".join(kw_list)

        thumb_credit = (p.get("thumbCredit") or "").strip()
        thumb_license = (p.get("thumbLicense") or "").strip()
        thumb_license_url = (p.get("thumbLicenseUrl") or "").strip()
        thumb_source_url = (p.get("thumbSourceUrl") or "").strip()
        credit_html = ""
        if thumb_credit:
            credit_parts = [html.escape(thumb_credit)]
            if thumb_source_url:
                credit_parts = [f'<a href="{html.escape(thumb_source_url)}" target="_blank" rel="noopener noreferrer">{html.escape(thumb_credit)}</a>']
            if thumb_license:
                if thumb_license_url:
                    credit_parts.append(f' · <a href="{html.escape(thumb_license_url)}" target="_blank" rel="noopener noreferrer">{html.escape(thumb_license)}</a>')
                else:
                    credit_parts.append(f" · {html.escape(thumb_license)}")
            credit_html = f'<figcaption class="thumb-credit">{"".join(credit_parts)}</figcaption>'

        if p.get("thumbIsAiGenerated") is True:
            ai_label = ('<span data-lang-block="en">AI-generated illustration</span>'
                        '<span data-lang-block="hi">AI-निर्मित चित्र</span>')
            if credit_html:
                credit_html = credit_html.replace("</figcaption>", f" · {ai_label}</figcaption>")
            else:
                credit_html = f'<figcaption class="thumb-credit">{ai_label}</figcaption>'

        corr_note = (p.get("correctionNote") or "").strip()
        corr_html = (
            f'<div class="correction-note" role="note"><strong>Correction Note:</strong> {html.escape(corr_note)}</div>'
            if corr_note else ""
        )

        breadcrumb_ld = {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_URL}/"},
                {"@type": "ListItem", "position": 2, "name": category, "item": f"{SITE_URL}{category_href(category)}"},
                {"@type": "ListItem", "position": 3, "name": title_en, "item": canonical},
            ],
        }

        faqs = p.get("faqs") or []
        faq_html = ""
        faq_ld_tag = ""
        if faqs:
            faq_items = []
            faq_entities = []
            for item in faqs:
                q_txt = str(item.get("q", "")).strip()
                a_txt = str(item.get("a", "")).strip()
                if not q_txt or not a_txt:
                    continue
                if not faq_already_in_body(raw_body_en, q_txt, a_txt):
                    faq_items.append(
                        f'<details class="seo-faq"><summary>{html.escape(q_txt)}</summary>'
                        f'<p>{html.escape(a_txt)}</p></details>'
                    )
                faq_entities.append({
                    "@type": "Question",
                    "name": q_txt,
                    "acceptedAnswer": {"@type": "Answer", "text": a_txt},
                })
            if faq_entities:
                if faq_items:
                    faq_html = '<h2>Frequently Asked Questions</h2>' + "".join(faq_items)
                faq_ld = {
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": faq_entities,
                }
                faq_ld_tag = f'\n  <script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>'

        meta_kw_tag = f'\n  <meta name="keywords" content="{html.escape(", ".join(kw_list))}"/>' if kw_list else ""
        if faq_html:
            body_en = body_en + faq_html

        labels_html = "".join(
            f'<a class="label-tag {cat_class(lbl)}" href="{category_href(lbl)}">{html.escape(lbl)}</a>'
            for lbl in p["labels"]
        )
        related = pick_related(p, posts, 3)
        related_html = "".join(
            f'<a class="related-item" data-slug="{x["slug"]}" href="/article/{x["slug"]}/">{html.escape(x["title"]["en"])}</a>'
            for x in related
        )

        newer_post = posts[i - 1] if i > 0 else None
        older_post = posts[i + 1] if i + 1 < len(posts) else None
        prev_card = (
            f'<a class="pn-link" data-pn-slug="{older_post["slug"]}" href="/article/{older_post["slug"]}/">'
            f'<span class="pn-lbl" data-i18n="prev_story">← Previous Story</span>'
            f'<span class="pn-title">{html.escape(older_post["title"]["en"])}</span></a>'
            if older_post
            else '<a class="pn-link" href="/article/"><span class="pn-lbl" data-i18n="browse_archive">Browse Archive</span><span class="pn-title" data-i18n="view_all_articles">View All Articles →</span></a>'
        )
        next_card = (
            f'<a class="pn-link next" data-pn-slug="{newer_post["slug"]}" href="/article/{newer_post["slug"]}/">'
            f'<span class="pn-lbl" data-i18n="next_story">Next Story →</span>'
            f'<span class="pn-title">{html.escape(newer_post["title"]["en"])}</span></a>'
            if newer_post
            else '<a class="pn-link next" href="/calculators/"><span class="pn-lbl" data-i18n="tools_hub">Tools Hub</span><span class="pn-title" data-i18n="open_109_calcs">Open Free Calculators →</span></a>'
        )

        share_url = quote(canonical, safe="")
        share_title = quote(title_en, safe="")

        page_html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>{html.escape(seo_title)} – IndiDesk.in</title>
  <meta name="description" content="{html.escape(meta_desc)}"/>{meta_kw_tag}
  <meta name="robots" content="index,follow,max-image-preview:large"/>
  <meta property="og:type" content="article"/>
  <meta property="og:site_name" content="IndiDesk.in"/>
  <meta property="og:title" content="{html.escape(seo_title)}"/>
  <meta property="og:description" content="{html.escape(meta_desc)}"/>
  <meta property="og:image" content="{html.escape(og_img)}"/>
  <meta property="og:url" content="{canonical}"/>
  <meta property="article:published_time" content="{pub_time}"/>
  <meta property="article:modified_time" content="{mod_time}"/>
  <meta property="article:section" content="{html.escape(category)}"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="{html.escape(seo_title)}"/>
  <meta name="twitter:description" content="{html.escape(meta_desc)}"/>
  <meta name="twitter:image" content="{html.escape(og_img)}"/>
  <meta name="theme-color" content="#101D35"/>
  <link rel="icon" href="/favicon.ico" sizes="any"/>
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"/>
  <link rel="canonical" href="{canonical}"/>
  <link rel="alternate" type="application/rss+xml" title="IndiDesk.in RSS Feed" href="{SITE_URL}/feed.xml"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Merriweather:wght@700;900&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="/assets/styles.css"/>
  <script type="application/ld+json">{json.dumps(article_ld, ensure_ascii=False)}</script>
  <script type="application/ld+json">{json.dumps(breadcrumb_ld, ensure_ascii=False)}</script>{faq_ld_tag}
{ONESIGNAL_SNIPPET}
</head>
<body>
  <div id="site-header-mount"></div>
  <main class="page-shell">
    <div class="container">
      <div class="ad-slot-reserve" data-ad-slot="below-nav" aria-hidden="true"></div>
      <div class="content-grid">
        <article class="article-shell" id="id-article-view" data-article-slug="{slug}">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="/" data-i18n="nav_home">Home</a>
            <span>›</span>
            <a id="id-art-bc-cat" href="{category_href(category)}">{html.escape(category)}</a>
            <span>›</span>
            <span id="id-art-bc-title">{html.escape(title_en)}</span>
          </nav>
          <div class="post-labels" id="id-art-labels">{labels_html}</div>
          <h1 class="article-title" id="id-art-title">{html.escape(title_en)}</h1>
          <p class="article-standfirst" id="id-art-standfirst">{html.escape(excerpt_en)}</p>
          <div class="article-meta">
            <span><a href="/author/" data-i18n="by_team">By Team IndiDesk</a></span>
            <span>·</span>
            <span><span data-i18n="pub_lbl">Published:</span> <time id="id-art-date" datetime="{date_iso}">{fmt_date_en(date_iso)}</time></span>
            <span>·</span>
            <span><span data-i18n="upd_lbl">Updated:</span> <time id="id-art-updated" datetime="{updated_iso}">{fmt_date_en(updated_iso)}</time></span>
            <span>·</span>
            <span id="id-art-read">{html.escape(read_time)}</span>
          </div>
          <figure class="article-hero-fig">
            <img src="{html.escape(thumb)}" alt="{html.escape(thumb_alt)}" width="1200" height="675" decoding="async" fetchpriority="high"/>
            {credit_html}
          </figure>
          {corr_html}
          {toc_html}
          <div class="ad-slot-reserve" data-ad-slot="in-article" aria-hidden="true"></div>
          <div class="article-body" id="id-art-body">{body_en}</div>
          <div class="verify-box" data-i18n="verify_note">Always verify final job, exam, tax, and scheme details on official .gov.in portals before applying or making financial decisions.</div>
          <div class="author-card" id="id-author-card">
            <a href="/author/"><strong data-i18n="author_desk_title">Team IndiDesk</strong></a> — <span data-i18n="author_desk_text">Independent, self-funded bilingual reporting &amp; citizen guides overseen by Founder and Editor-in-Chief Mr. Nayak. Review our</span> <a href="/fact-checking-policy/" data-i18n="fact_pol">Fact-Checking Policy</a>, <a href="/editorial-policy/" data-i18n="editorial_pol">Editorial Policy</a>, <span data-i18n="author_flag_text">or flag a correction via</span> <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>.
            <div class="author-card-links">
              <a href="/editor/" data-i18n="editor_profile">Editor-in-Chief</a>
              <a href="/ownership/" data-i18n="ownership_disc">Ownership &amp; Funding</a>
              <a href="/corrections-policy/" data-i18n="corrections_pol">Corrections Policy</a>
            </div>
          </div>
          <div class="ad-slot-reserve" data-ad-slot="article-end" aria-hidden="true"></div>
          <div class="share-bar">
            <span class="share-label" data-i18n="share_lbl">Share:</span>
            <a class="share-btn wa" data-share="whatsapp" href="https://wa.me/?text={share_title}%20{share_url}" rel="noopener noreferrer" target="_blank">WhatsApp</a>
            <a class="share-btn" data-share="telegram" href="https://t.me/share/url?url={share_url}&amp;text={share_title}" rel="noopener noreferrer" target="_blank">Telegram</a>
            <a class="share-btn" data-share="twitter" href="https://twitter.com/intent/tweet?url={share_url}&amp;text={share_title}" rel="noopener noreferrer" target="_blank">X / Twitter</a>
            <button class="share-btn" data-i18n="copy_link" id="id-copy-link" type="button">Copy Link</button>
          </div>
          <nav class="prev-next-grid" aria-label="Adjacent articles">{prev_card}{next_card}</nav>
          <div class="related-box">
            <div class="col-head crimson"><h3 data-i18n="related_title">Related Updates</h3></div>
            <div class="related-grid" id="id-related-grid">{related_html}</div>
          </div>
        </article>
{SIDEBAR_HTML}
      </div>
    </div>
  </main>
  <div id="site-footer-mount"></div>
  <script src="/assets/site.js"></script>
</body>
</html>
'''
        out_dir = os.path.join(ROOT, "article", slug)
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(page_html)


def build_legacy_article_index(posts: list[dict]) -> None:
    slug_list = json.dumps([p["slug"] for p in posts])
    cards_html = "".join(make_post_card(p) for p in posts)
    page_html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>All Articles – IndiDesk.in</title>
  <meta name="description" content="Browse all verified India news, finance explainers, job verification guides, and government scheme articles on IndiDesk.in."/>
  <meta name="robots" content="index,follow,max-image-preview:large"/>
  <meta property="og:type" content="website"/>
  <meta property="og:title" content="All Articles – IndiDesk.in"/>
  <meta property="og:description" content="Browse the news and guides archive."/>
  <meta property="og:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>
  <meta property="og:url" content="{SITE_URL}/article/"/>
  <meta name="theme-color" content="#101D35"/>
  <link rel="icon" href="/favicon.ico" sizes="any"/>
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"/>
  <link rel="canonical" href="{SITE_URL}/article/"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Merriweather:wght@700;900&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="/assets/styles.css"/>
  <script type="application/ld+json">{json.dumps({"@context": "https://schema.org", "@type": "CollectionPage", "name": "All Articles – IndiDesk.in", "url": f"{SITE_URL}/article/", "inLanguage": ["en-IN", "hi-IN"], "isPartOf": {"@id": f"{SITE_URL}/#website"}}, ensure_ascii=False)}</script>
  <script>
    (function () {{
      var valid = {slug_list};
      var params = new URLSearchParams(window.location.search);
      var slug = params.get('slug');
      if (slug && valid.indexOf(slug) >= 0) {{
        window.location.replace('/article/' + slug + '/');
      }}
    }})();
  </script>
{ONESIGNAL_SNIPPET}
</head>
<body>
  <div id="site-header-mount"></div>
  <main class="page-shell">
    <div class="container">
      <div class="content-grid">
        <div>
          <div class="col-head crimson" style="margin-bottom:16px;">
            <h1 data-i18n="latest_updates">Latest Articles</h1>
            <span class="col-more" data-i18n="updated_daily">Updated regularly</span>
          </div>
          <div class="posts-grid" id="id-all-articles">{cards_html}</div>
        </div>
{SIDEBAR_HTML}
      </div>
    </div>
  </main>
  <div id="site-footer-mount"></div>
  <script src="/assets/site.js"></script>
</body>
</html>
'''
    with open(os.path.join(ROOT, "article", "index.html"), "w", encoding="utf-8") as f:
        f.write(page_html)


def build_ed_cat_card(title: str, title_key: str, color_cls: str, view_all_href: str, list_id: str, items: list[dict], empty_msg: str) -> str:
    if items:
        feat = items[0]
        feat_html = (
            f'<a class="ed-feat-link" href="/article/{feat["slug"]}/">'
            f'<h4 class="ed-feat-title">{html.escape(feat["title"]["en"])}</h4>'
            f'<p class="ed-feat-excerpt">{html.escape(feat["excerpt"]["en"])}</p>'
            f'<span class="ed-feat-meta">{fmt_date_en(feat["date"])} · {html.escape(feat["readTime"])}</span>'
            f'</a>'
        )
        rest_html = "".join(
            f'<li><a href="/article/{p["slug"]}/">{html.escape(p["title"]["en"])}</a></li>'
            for p in items[1:4]
        )
        ul_cls = {"blue": "headline-list blue", "amber": "headline-list amber", "teal": "headline-list teal"}.get(color_cls, "headline-list")
        list_html = f'<ul class="{ul_cls}">{rest_html}</ul>' if rest_html else ""
        body_inner = feat_html + list_html
    else:
        body_inner = f'<p class="ed-mini-empty">{empty_msg}</p>'
    return (
        f'<div class="ed-cat-card">'
        f'<div class="ed-cat-head {color_cls}"><h3 data-i18n="{title_key}">{html.escape(title)}</h3><a href="{view_all_href}" data-i18n="view_all">View All →</a></div>'
        f'<div class="ed-cat-body" id="{list_id}">{body_inner}</div>'
        f'</div>'
    )


def build_homepage(posts: list[dict]) -> None:
    lead, headline_posts, latest_cards_posts = editorial_selection(posts)
    first = lead or posts[0]
    f_thumb, f_alt = get_thumb(first)
    lead_html = (
        f'<a class="lead-media-card" href="/article/{first["slug"]}/">'
        f'<div class="lead-media-wrap">'
        f'<img src="{html.escape(f_thumb)}" alt="{html.escape(f_alt)}" width="640" height="360" decoding="async" fetchpriority="high"/>'
        f'</div>'
        f'<div class="lead-media-body">'
        f'<div class="lead-media-kicker"><span class="lead-badge" style="margin:0;">{html.escape(first["category"])}</span>'
        f'<span style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);">Featured Story</span></div>'
        f'<h1 class="lead-media-title">{html.escape(first["title"]["en"])}</h1>'
        f'<p class="lead-media-excerpt">{html.escape(first["excerpt"]["en"])}</p>'
        f'<div class="lead-media-meta"><span>{fmt_date_en(first["date"])} · {html.escape(first["readTime"])}</span>'
        f'<span class="lead-media-cta">Read Full Story →</span></div>'
        f'</div></a>'
    )

    hl_html = "".join(
        f'<li><span class="hl-num">{i:02d}</span>'
        f'<div class="hl-content">'
        f'<div class="hl-meta"><span class="hl-cat {cat_class(p["category"])}">{html.escape(p["category"])}</span>'
        f'<span>{fmt_date_en(p["date"])}</span><span>· {html.escape(p["readTime"])}</span></div>'
        f'<a class="hl-title" href="/article/{p["slug"]}/">{html.escape(p["title"]["en"])}</a>'
        f'</div></li>'
        for i, p in enumerate(headline_posts, start=1)
    )

    # Keep 6 crisp cards showing diverse guides/news cleanly (3x2 grid with zero top overlap)
    latest_html = "".join(make_post_card(p) for p in latest_cards_posts)

    calc_tiles_html = "".join(
        f'<a class="calc-hub-tile" href="{href}">'
        f'<span class="calc-hub-name" data-i18n="{key}_n">{html.escape(name)}</span>'
        f'<span class="calc-hub-sub" data-i18n="{key}_s">{html.escape(sub)}</span>'
        f'<span class="calc-hub-arrow" data-i18n="calc_cta">Calculate →</span></a>'
        for name, sub, href, key in TOP_10_CALCS
    )

    def by_label(label: str) -> list[dict]:
        return category_posts(posts, label)

    cat_grid_html = "".join([
        build_ed_cat_card("India & National News", "desk_india", "crimson", "/india/", "ed-cat-india", by_label("India"), "Verified India reports appear here."),
        build_ed_cat_card("Politics & Elections", "desk_politics", "politics", "/politics/", "ed-cat-politics", by_label("Politics"), "Verified election updates appear here."),
        build_ed_cat_card("Business & Finance", "desk_finance", "blue", "/finance/", "ed-cat-finance", by_label("Finance"), "RBI rules, tax slabs & SIP guides appear here."),
        build_ed_cat_card("Technology", "desk_tech", "indigo", "/technology/", "ed-cat-tech", by_label("Tech"), "Digital safety & public tech guides appear here."),
    ])

    website_ld = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": f"{SITE_URL}/#website",
        "name": "IndiDesk.in",
        "alternateName": "IndiDesk",
        "url": f"{SITE_URL}/",
        "inLanguage": ["en-IN", "hi-IN"],
        "publisher": {"@id": f"{SITE_URL}/#organization"},
        "potentialAction": {
            "@type": "SearchAction",
            "target": f"{SITE_URL}/category/?q={{search_term_string}}",
            "query-input": "required name=search_term_string",
        },
    }
    org_ld = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": f"{SITE_URL}/#organization",
        "name": "IndiDesk.in",
        "alternateName": "IndiDesk",
        "url": f"{SITE_URL}/",
        "logo": {
            "@type": "ImageObject",
            "url": f"{SITE_URL}/assets/indidesk-og.jpg",
            "width": 1344,
            "height": 756,
        },
        "email": "indidesk28@gmail.com",
        "knowsLanguage": ["en", "hi"],
        "areaServed": {"@type": "Country", "name": "India"},
        "founder": {"@id": f"{SITE_URL}/editor/#person"},
        "editor": {"@id": f"{SITE_URL}/editor/#person"},
        "publishingPrinciples": f"{SITE_URL}/editorial-policy/",
        "correctionsPolicy": f"{SITE_URL}/corrections-policy/",
        "ownershipFundingInfo": f"{SITE_URL}/ownership/",
        "description": "Independent, self-funded Indian news, finance & information platform in English and Hindi.",
    }
    editor_ld = {
        "@context": "https://schema.org",
        "@type": "Person",
        "@id": f"{SITE_URL}/editor/#person",
        "name": "Mr. Nayak",
        "jobTitle": "Founder and Editor-in-Chief",
        "url": f"{SITE_URL}/editor/",
        "worksFor": {"@id": f"{SITE_URL}/#organization"},
    }

    index_html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>IndiDesk.in – Indian News, Finance, Calculators, Jobs &amp; Govt Schemes</title>
  <meta name="description" content="IndiDesk.in offers verified Indian news, finance guides, {len(CALC_SLUGS)} free calculators, official govt job portals, and scheme updates in English and Hindi."/>
  <meta name="robots" content="index,follow,max-image-preview:large"/>
  <meta property="og:type" content="website"/>
  <meta property="og:site_name" content="IndiDesk.in"/>
  <meta property="og:title" content="IndiDesk.in – Fast. Verified. Fearless News."/>
  <meta property="og:description" content="Indian News, Finance &amp; Information Portal — verified reporting, free calculators, govt jobs &amp; schemes."/>
  <meta property="og:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>
  <meta property="og:url" content="{SITE_URL}/"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="IndiDesk.in – Fast. Verified. Fearless News."/>
  <meta name="twitter:description" content="Indian News, Finance &amp; Information Portal — verified reporting, free calculators, govt jobs &amp; schemes."/>
  <meta name="twitter:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>
  <meta name="theme-color" content="#101D35"/>
  <link rel="icon" href="/favicon.ico" sizes="any"/>
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"/>
  <link rel="canonical" href="{SITE_URL}/"/>
  <link rel="alternate" type="application/rss+xml" title="IndiDesk.in RSS Feed" href="{SITE_URL}/feed.xml"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Merriweather:wght@700;900&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="/assets/styles.css"/>
  <script type="application/ld+json">{json.dumps(website_ld, ensure_ascii=False)}</script>
  <script type="application/ld+json">{json.dumps(org_ld, ensure_ascii=False)}</script>
  <script type="application/ld+json">{json.dumps(editor_ld, ensure_ascii=False)}</script>
{ONESIGNAL_SNIPPET}
</head>
<body>
  <div id="site-header-mount"></div>

  <main>
    <!-- 3 & 4. Featured News Section + Top Headlines -->
    <section class="broadsheet-section">
      <div class="container">
        <div class="hero-grid">
          <div id="id-lead-container">{lead_html}</div>
          <div>
            <div class="col-head crimson">
              <h2 data-i18n="top_headlines">Top Headlines</h2>
              <a class="col-more" data-i18n="more_link" href="/news/">More →</a>
            </div>
            <ol class="numbered-headlines" id="id-top-headlines">{hl_html}</ol>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. Latest News Feed (unique cards, 1-col mobile / 3-col desktop) -->
    <section class="portal-section">
      <div class="container">
        <div class="col-head" style="margin-bottom:14px;">
          <h2 data-i18n="latest_news_guides">Latest News &amp; Guides</h2>
          <a class="col-more" data-i18n="all_articles_cta" href="/article/">All Articles →</a>
        </div>
        <div class="posts-grid cols-3" id="id-latest-grid">{latest_html}</div>
      </div>
    </section>

    <!-- 6. Financial Calculators (2-col mobile / 5-col desktop) -->
    <section class="portal-section alt" id="calculators">
      <div class="container">
        <div class="col-head teal">
          <h2 data-i18n="home_calc_title">Financial Calculators</h2>
          <a class="col-more" data-i18n="all_109_cta" href="/calculators/">All Calculator Tools →</a>
        </div>
        <div class="calc-hub-grid">{calc_tiles_html}</div>
      </div>
    </section>

    <!-- 7. Government Jobs -->
    <section class="portal-section" id="govt-jobs">
      <div class="container">
        <div class="col-head amber">
          <h2 data-i18n="nav_jobs_full">Government Jobs</h2>
          <a class="col-more" data-i18n="open_jobs_hub" href="/jobs/">Open Jobs Hub →</a>
        </div>
        <div class="posts-grid cols-3" id="id-home-jobs-grid" style="margin-bottom:16px;">{"".join(make_post_card(p) for p in category_posts(posts, "Jobs")[:3])}</div>
        <div class="jobs-scheme-grid">
          <a class="js-link-card" href="/jobs/#ssc"><span data-i18n="gj_ssc">SSC Recruitment (ssc.gov.in)</span><span>→</span></a>
          <a class="js-link-card" href="/jobs/#upsc"><span data-i18n="gj_upsc">UPSC Civil Services &amp; NDA</span><span>→</span></a>
          <a class="js-link-card" href="/jobs/#railway"><span data-i18n="gj_rrb">Railway Jobs (RRB Apply)</span><span>→</span></a>
          <a class="js-link-card" href="/jobs/#banking"><span data-i18n="gj_bank">Banking (IBPS &amp; SBI Careers)</span><span>→</span></a>
          <a class="js-link-card" href="/jobs/#odisha"><span data-i18n="gj_odisha">Odisha Govt Jobs (OPSC/OSSC/OSSSC)</span><span>→</span></a>
          <a class="js-link-card" href="/article/how-to-verify-govt-job-notifications-safely/"><span data-i18n="gj_verify">How to Verify Job Notices Safely</span><span>→</span></a>
        </div>
      </div>
    </section>

    <!-- 8. Government Schemes -->
    <section class="portal-section alt" id="govt-schemes">
      <div class="container">
        <div class="col-head teal">
          <h2 data-i18n="nav_sch_full">Government Schemes</h2>
          <a class="col-more" data-i18n="view_all" href="/government-schemes/">View All →</a>
        </div>
        <div class="jobs-scheme-grid">
          <a class="js-link-card teal" href="/article/pm-kisan-samman-nidhi-eligibility-status-guide/"><span data-i18n="gs_pmk">PM-KISAN Eligibility &amp; e-KYC</span><span>→</span></a>
          <a class="js-link-card teal" href="https://dea.gov.in/budget-division/revision-interest-rates-small-savings-schemes-q4-2026-27"><span data-i18n="gs_ssr">Small Savings Rates (Jan–Mar 2027) ↗</span><span>→</span></a>
          <a class="js-link-card teal" href="/article/india-public-digital-platforms-citizens/"><span data-i18n="gs_myscheme">myScheme, UMANG &amp; DigiLocker</span><span>→</span></a>
          <a class="js-link-card teal" href="/ssy-calculator/"><span data-i18n="gs_ssy">Sukanya Samriddhi (8.2%)</span><span>→</span></a>
          <a class="js-link-card teal" href="/scss-calculator/"><span data-i18n="gs_scss">SCSS Senior Citizens (8.2%)</span><span>→</span></a>
          <a class="js-link-card teal" href="/nsc-calculator/"><span data-i18n="gs_nsc">NSC 5-Year Scheme (7.7%)</span><span>→</span></a>
        </div>
      </div>
    </section>

    <!-- 9, 10, 11, 12. India, Politics, Business & Finance, Technology -->
    <section class="portal-section">
      <div class="container">
        <div class="col-head crimson">
          <h2 data-i18n="news_desks_title">News Desks</h2>
          <a class="col-more" data-i18n="full_archive_cta" href="/article/">Full Archive →</a>
        </div>
        <div class="ed-cat-grid">{cat_grid_html}</div>
      </div>
    </section>

    <!-- 13. Education, Results & Admit Cards -->
    <section class="portal-section alt" id="education">
      <div class="container">
        <div class="col-head indigo">
          <h2 data-i18n="edu_section_title">Education, Results &amp; Admit Cards</h2>
          <a class="col-more" data-i18n="official_links_cta" href="/jobs/#admit-cards">Official Links →</a>
        </div>
        <div class="edu-grid">
          <div class="edu-card">
            <h3 data-i18n="edu_admit_t">Admit Cards &amp; Hall Tickets</h3>
            <p data-i18n="edu_admit_p">Download e-call letters only from official recruiting board websites (SSC, UPSC, RRB, OSSC, OSSSC) to stay safe from fake links.</p>
            <a href="/jobs/#admit-cards" data-i18n="edu_admit_cta">Check Official Admit Card Guide →</a>
          </div>
          <div class="edu-card">
            <h3 data-i18n="edu_res_t">Exam Results &amp; Answer Keys</h3>
            <p data-i18n="edu_res_p">Verify merit lists, official cut-offs, and objection windows directly via the issuing commission's login portal.</p>
            <a href="/jobs/#results" data-i18n="edu_res_cta">View Results Checklist →</a>
          </div>
          <div class="edu-card">
            <h3 data-i18n="edu_sch_t">Scholarships (NSP OTR)</h3>
            <p data-i18n="edu_sch_p">Central &amp; State student scholarship applications require One-Time Registration (OTR) on the official National Scholarship Portal.</p>
            <a href="https://scholarships.gov.in/" target="_blank" rel="noopener noreferrer" data-i18n="edu_sch_cta">Open scholarships.gov.in ↗</a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <div id="site-footer-mount"></div>
  <script src="/assets/site.js"></script>
</body>
</html>
'''
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(index_html)


def _load_existing_sitemap_lastmods() -> dict[str, str]:
    sm_path = os.path.join(ROOT, "sitemap.xml")
    if not os.path.isfile(sm_path):
        return {}
    try:
        tree = ET.parse(sm_path)
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        out: dict[str, str] = {}
        for u in tree.getroot().findall("sm:url", ns):
            loc = u.findtext("sm:loc", default="", namespaces=ns).strip()
            lm = u.findtext("sm:lastmod", default="", namespaces=ns).strip()
            if loc and lm:
                out[loc] = lm
        return out
    except Exception:
        return {}


def _load_git_file_dates() -> tuple[bool, dict[str, str], set[str]]:
    """Return (has_full_history, {rel_posix_path: YYYY-MM-DD}, dirty_rel_paths)."""
    if not os.path.exists(os.path.join(ROOT, ".git")):
        return False, {}, set()
    try:
        shallow = subprocess.run(
            ["git", "-C", ROOT, "rev-parse", "--is-shallow-repository"],
            capture_output=True, text=True, timeout=5,
        )
        if shallow.returncode != 0:
            return False, {}, set()
        dirty: set[str] = set()
        st = subprocess.run(
            ["git", "-C", ROOT, "status", "--porcelain"],
            capture_output=True, text=True, timeout=10,
        )
        if st.returncode == 0:
            for line in st.stdout.splitlines():
                if len(line) > 3:
                    p = line[3:].strip().strip('"')
                    if " -> " in p:
                        p = p.split(" -> ", 1)[1].strip('"')
                    dirty.add(p.replace("\\", "/"))
        if shallow.stdout.strip() == "true":
            return False, {}, dirty
        log = subprocess.run(
            ["git", "-C", ROOT, "log", "--format=COMMIT:%cs", "--name-only"],
            capture_output=True, text=True, timeout=30,
        )
        if log.returncode != 0:
            return False, {}, dirty
        dates: dict[str, str] = {}
        cur_date = ""
        for raw in log.stdout.splitlines():
            line = raw.strip()
            if not line:
                continue
            if line.startswith("COMMIT:"):
                cur_date = line[7:].strip()
            elif cur_date and line not in dates:
                dates[line.replace("\\", "/")] = cur_date
        return True, dates, dirty
    except Exception:
        return False, {}, set()


def file_lastmod(
    rel_path: str,
    fallback: str,
    git_dates: dict[str, str] | None = None,
    dirty_paths: set[str] | None = None,
    existing_lastmods: dict[str, str] | None = None,
    url: str | None = None,
) -> str:
    norm = rel_path.replace("\\", "/").lstrip("/")
    full = os.path.join(ROOT, norm)
    if dirty_paths is not None and norm in dirty_paths and os.path.exists(full):
        try:
            return datetime.date.fromtimestamp(os.path.getmtime(full)).isoformat()
        except Exception:
            pass
    if git_dates and norm in git_dates:
        return git_dates[norm]
    if existing_lastmods and url and url in existing_lastmods:
        return existing_lastmods[url]
    if os.path.exists(full):
        try:
            return datetime.date.fromtimestamp(os.path.getmtime(full)).isoformat()
        except Exception:
            pass
    return fallback


def build_sitemap(posts: list[dict], variants=()) -> None:
    latest_date = max(p["date"] for p in posts) if posts else "2026-12-27"
    _, git_dates, dirty_paths = _load_git_file_dates()
    existing_lastmods = _load_existing_sitemap_lastmods()
    calc_hub_url = f"{SITE_URL}/calculators/"
    calc_hub_lm = file_lastmod("calculators/index.html", latest_date, git_dates, dirty_paths, existing_lastmods, calc_hub_url)
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
        f'  <url><loc>{SITE_URL}/</loc><lastmod>{latest_date}</lastmod><priority>1.0</priority></url>',
        f'  <url><loc>{calc_hub_url}</loc><lastmod>{calc_hub_lm}</lastmod><priority>0.95</priority></url>',
        f'  <url><loc>{SITE_URL}/article/</loc><lastmod>{latest_date}</lastmod></url>',
    ]
    for c in CALC_SLUGS:
        url = f"{SITE_URL}/{c}/"
        lm = file_lastmod(os.path.join(c, "index.html"), latest_date, git_dates, dirty_paths, existing_lastmods, url)
        lines.append(f'  <url><loc>{url}</loc><lastmod>{lm}</lastmod><priority>0.9</priority></url>')
    for p in posts:
        prio = "0.9" if p["category"] in ("News", "Finance", "Politics", "Sports") and p["date"] >= "2026-12-25" else "0.8"
        thumb, thumb_alt = get_thumb(p)
        lines.extend([
            "  <url>",
            f"    <loc>{SITE_URL}/article/{p['slug']}/</loc>",
            f"    <lastmod>{p.get('updated', p['date'])}</lastmod>",
            f"    <priority>{prio}</priority>",
            "    <image:image>",
            f"      <image:loc>{html.escape(abs_url(thumb))}</image:loc>",
            f"      <image:title>{html.escape(p['title']['en'])}</image:title>",
            "    </image:image>",
            "  </url>",
        ])
    for label, (slug, _, _) in CATEGORY_PAGES.items():
        matching = category_posts(posts, label)
        if matching or slug in ("astro", "health"):
            # Membership and article updates determine the section's lastmod.
            lm = max(p.get("updated", p["date"]) for p in matching) if matching else latest_date
            lines.append(f'  <url><loc>{SITE_URL}/{slug}/</loc><lastmod>{lm}</lastmod><priority>0.8</priority></url>')
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import build_astro_suite
    for tool_slug in build_astro_suite.ASTRO_TOOL_SLUGS:
        lines.append(f'  <url><loc>{SITE_URL}/{tool_slug}/</loc><lastmod>{latest_date}</lastmod><priority>0.8</priority></url>')
    for t, prio in TRUST_SLUGS:
        url = f"{SITE_URL}/{t}/"
        lm = file_lastmod(os.path.join(t, "index.html"), latest_date, git_dates, dirty_paths, existing_lastmods, url)
        lines.append(f'  <url><loc>{url}</loc><lastmod>{lm}</lastmod><priority>{prio}</priority></url>')
    en_xml = ET.fromstring("\n".join(lines + ["</urlset>"]))
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    dates = {u.findtext("sm:loc", namespaces=ns): u.findtext("sm:lastmod", namespaces=ns) for u in en_xml.findall("sm:url", ns)}
    for slug in sorted(variants):
        en = SITE_URL + "/" + (slug + "/" if slug else "")
        if en not in dates:
            continue
        hi = SITE_URL + "/hi/" + (slug + "/" if slug else "")
        lines.append(f'  <url><loc>{hi}</loc><lastmod>{dates[en] or latest_date}</lastmod></url>')
    lines.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def build_news_sitemap(posts: list[dict], variants=()) -> None:
    """Google News sitemap listing eligible recent news articles (last 48 hours)."""
    cutoff_utc = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=48)
    news_cats = ("News", "India", "Politics", "Finance", "Sports")
    news_posts = []
    for p in posts:
        if is_calculator_guide(p):
            continue
        if not (p.get("isNews") is True or (p.get("isNews") is not False and p["category"] in news_cats)):
            continue
        pub_raw = p.get("publishedAt") or (p["date"] + "T00:00:00+05:30")
        try:
            pub_dt = datetime.datetime.fromisoformat(pub_raw.replace("Z", "+00:00")).astimezone(datetime.timezone.utc)
        except ValueError:
            continue
        if pub_dt >= cutoff_utc:
            news_posts.append(p)
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">',
    ]
    for p in news_posts:
        lines.extend([
            "  <url>",
            f"    <loc>{SITE_URL}/article/{p['slug']}/</loc>",
            "    <news:news>",
            "      <news:publication>",
            "        <news:name>IndiDesk.in</news:name>",
            "        <news:language>en</news:language>",
            "      </news:publication>",
            f"      <news:publication_date>{p.get('publishedAt') or (p['date'] + 'T00:00:00+05:30')}</news:publication_date>",
            f"      <news:title>{html.escape(p['title']['en'])}</news:title>",
            "    </news:news>",
            "  </url>",
        ])
    for p in news_posts:
        if "article/" + p["slug"] not in variants:
            continue
        lines.extend(["  <url>", f"    <loc>{SITE_URL}/hi/article/{p['slug']}/</loc>", "    <news:news>",
                      "      <news:publication>", "        <news:name>IndiDesk.in</news:name>", "        <news:language>hi</news:language>",
                      "      </news:publication>", f"      <news:publication_date>{p.get('publishedAt') or (p['date'] + 'T00:00:00+05:30')}</news:publication_date>",
                      f"      <news:title>{html.escape(p['title']['hi'])}</news:title>", "    </news:news>", "  </url>"])
    lines.append("</urlset>")
    with open(os.path.join(ROOT, "news-sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def build_feed(posts: list[dict]) -> None:
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        "  <channel>",
        "    <title>IndiDesk.in – Fast. Verified. Fearless News.</title>",
        f"    <link>{SITE_URL}/</link>",
        f'    <atom:link href="{SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>',
        "    <description>Indian News, Finance &amp; Information Portal — verified reporting, free calculators, govt jobs &amp; schemes.</description>",
        "    <language>en-in</language>",
    ]
    for p in posts:
        dt = datetime.datetime.fromisoformat(p.get("publishedAt") or f"{p['date']}T00:00:00+00:00").astimezone(datetime.timezone.utc)
        url = f"{SITE_URL}/article/{p['slug']}/"
        lines.extend([
            "    <item>",
            f"      <title>{html.escape(p['title']['en'])}</title>",
            f"      <link>{url}</link>",
            f'      <guid isPermaLink="true">{url}</guid>',
            f"      <pubDate>{format_datetime(dt, usegmt=True)}</pubDate>",
            f"      <description>{html.escape(p['excerpt']['en'])}</description>",
            "    </item>",
        ])
    lines.extend(["  </channel>", "</rss>"])
    with open(os.path.join(ROOT, "feed.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def build_jobs_page(posts: list[dict]) -> None:
    """Inject the latest Jobs articles into jobs/index.html while preserving all static portal links."""
    jobs_path = os.path.join(ROOT, "jobs", "index.html")
    if not os.path.exists(jobs_path):
        return
    with open(jobs_path, "r", encoding="utf-8") as f:
        content = f.read()
    start_marker = "<!-- AUTO_JOBS_LIST_START -->"
    end_marker = "<!-- AUTO_JOBS_LIST_END -->"
    if start_marker not in content or end_marker not in content:
        return
    jobs_posts = category_posts(posts, "Jobs")
    cards_html = "".join(make_post_card(p) for p in jobs_posts)
    before, rest = content.split(start_marker, 1)
    _, after = rest.split(end_marker, 1)
    updated = f"{before}{start_marker}{cards_html}{end_marker}{after}"
    with open(jobs_path, "w", encoding="utf-8") as f:
        f.write(updated)


def build_redirects(posts: list[dict], variants=()) -> None:
    """Emit exact-match 301 redirects from slashless URLs to canonical trailing-slash URLs.

    Cloudflare Workers Static Assets auto-trailing-slash defaults to 307 (temporary).
    Static exact-match rules in _redirects run before asset matching and return 301.
    """
    paths: list[str] = ["calculators", "article", "category"]
    paths.extend(CALC_SLUGS)
    paths.extend(f"article/{p['slug']}" for p in posts)
    paths.extend(slug for _, (slug, _, _) in CATEGORY_PAGES.items())
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import build_astro_suite
    paths.extend(build_astro_suite.ASTRO_TOOL_SLUGS)
    paths.extend(t for t, _ in TRUST_SLUGS)
    paths.extend("hi/" + slug if slug else "hi" for slug in sorted(variants))
    seen: set[str] = set()
    lines = [
        "# Generated by scripts/build_site.py — do not edit manually.",
        "# Permanent 301 trailing-slash redirects (overrides Workers Static Assets 307 default).",
    ]
    for raw in paths:
        clean = raw.strip("/")
        if not clean or clean in seen:
            continue
        seen.add(clean)
        lines.append(f"/{clean} /{clean}/ 301")
    with open(os.path.join(ROOT, "_redirects"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    with open(POSTS_PATH, "r", encoding="utf-8") as f:
        posts = json.load(f)
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import build_trust_pages
    import build_astro_suite
    build_trust_pages.build_all()
    build_public_post_data(posts)
    build_article_pages(posts)
    build_legacy_article_index(posts)
    build_homepage(posts)
    build_jobs_page(posts)
    build_category_pages(posts)
    build_astro_page(posts)
    build_astro_suite.build_all_astro_tools()
    build_health_page(posts)
    import build_localized
    # The source module object works when directly executed and imported.
    import sys
    variants = build_localized.build(ROOT, posts, CALC_SLUGS, sys.modules[__name__])
    build_sitemap(posts, variants)
    build_news_sitemap(posts, variants)
    build_feed(posts)
    build_redirects(posts, variants)
    print(f"Built {len(posts)} static articles (with 16:9 WebP hero, attribution & E-E-A-T graph), 11 bilingual trust pages, v4 homepage, Jobs hub auto-list, category SEO pages, Astro suite (7 tools), sitemap.xml, news-sitemap.xml, feed.xml, and _redirects.")


if __name__ == "__main__":
    main()
