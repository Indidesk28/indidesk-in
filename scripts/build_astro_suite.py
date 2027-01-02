#!/usr/bin/env python3
"""Build all 7 interactive evergreen Vedic Astrology tool pages under /astro/<tool>/."""
import html
import json
import os

SITE_URL = "https://indidesk.in"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

ASTRO_TOOLS = [
    {
        "slug": "astro/kundli",
        "tool": "kundli",
        "short": "Janam Kundli",
        "short_hi": "जन्म कुंडली",
        "title": "Free Janam Kundli Maker (North & South Indian Chart)",
        "seo_title": "Janam Kundli Maker – Birth Chart & Planets | IndiDesk.in",
        "desc": "Generate a free Vedic Janam Kundli from date, time, and place of birth with Lahiri Ayanamsa, Lagna, Rashi, Nakshatra, 9 planets, and North/South Indian SVG charts.",
        "tag": "Birth Chart",
        "icon": "☉",
        "guide": "/article/27-nakshatras-meaning-lords-name-letters-guide/",
        "guide_label": "27 Nakshatras & Name Letters Guide",
        "faqs": [
            ("How is this Janam Kundli calculated?", "It uses your birth date, time, and city coordinates in the browser with standard solar/lunar/planetary longitude formulas and Lahiri (Chitra Paksha) Ayanamsa."),
            ("Is this North Indian or South Indian Kundli format?", "Both formats are built in. Use the chart toggle to switch instantly between North Indian diamond style and South Indian fixed-sign box style."),
            ("Is my birth data uploaded to any server?", "No. All calculations run locally in your browser so your date, time, and place of birth stay private.")
        ],
    },
    {
        "slug": "astro/kundli-matching",
        "tool": "matching",
        "short": "Kundli Matching",
        "short_hi": "कुंडली मिलान",
        "title": "Free Kundli Matching (Ashta-Koota 36-Guna Milan)",
        "seo_title": "Kundli Matching – 36 Guna Milan Calculator | IndiDesk.in",
        "desc": "Check marriage compatibility with Vedic Ashta-Koota (36-Guna) Kundli matching by birth details or Moon sign and Nakshatra, including Nadi, Bhakoot, and Mangal Dosha notes.",
        "tag": "36 Gunas",
        "icon": "♡",
        "guide": "/article/ashta-koota-36-guna-kundli-matching-guide/",
        "guide_label": "Ashta-Koota 36 Guna Matching Guide",
        "faqs": [
            ("How many Gunas are considered a good match?", "In traditional Ashta-Koota matching, 18 to 23.5 out of 36 is considered acceptable, 24 to 27.5 very good, and 28 to 36 excellent—though families review full charts too."),
            ("Can I match without knowing exact birth time?", "Yes. Switch to the 'By Rashi & Nakshatra' tab to calculate all 8 Kootas directly from known Moon signs and birth stars."),
            ("Does this check Nadi, Bhakoot, and Mangal Dosha?", "Yes. It flags same-Nadi (0/8), Bhakoot spacing (0/7), and—when using birth details—shows basic Mangal Dosha status for both charts.")
        ],
    },
    {
        "slug": "astro/rashi-nakshatra",
        "tool": "rashi",
        "short": "Rashi & Name Letters",
        "short_hi": "राशि व नामाक्षर",
        "title": "Rashi, Nakshatra & Baby Name Akshara Finder",
        "seo_title": "Rashi, Nakshatra & Baby Name Letters (Akshara) | IndiDesk.in",
        "desc": "Find Moon Sign (Rashi), birth Nakshatra, Pada, and traditional baby naming syllables (Akshara) from birth details, plus a searchable table of all 27 Nakshatras.",
        "tag": "Baby Names",
        "icon": "☾",
        "guide": "/article/27-nakshatras-meaning-lords-name-letters-guide/",
        "guide_label": "Read Full 27 Nakshatras Guide",
        "faqs": [
            ("How is a baby's naming letter (Akshara) decided?", "In Vedic naming tradition, each of the 27 Nakshatras is divided into 4 Padas (108 total), and each Pada maps to a traditional starting syllable."),
            ("Why can my Moon sign differ from my Sun sign?", "Western horoscopes usually cite the tropical Sun sign, whereas Vedic Jyotish focuses on the sidereal Moon sign (Rashi) at birth.")
        ],
    },
    {
        "slug": "astro/numerology",
        "tool": "numerology",
        "short": "Numerology",
        "short_hi": "अंक ज्योतिष",
        "title": "Numerology Calculator (Mulank, Bhagyank & Name No.)",
        "seo_title": "Numerology Calculator – Mulank & Bhagyank | IndiDesk.in",
        "desc": "Calculate your Mulank (Birth Number), Bhagyank (Destiny Number), and Chaldean Name Number with bilingual English and Hindi meanings instantly.",
        "tag": "1–9 Traits",
        "icon": "#",
        "guide": "/astro/",
        "guide_label": "Explore All 12 Rashis",
        "faqs": [
            ("What is the difference between Mulank and Bhagyank?", "Mulank is reduced from the day of the month you were born (1–31), while Bhagyank sums all digits of your full birth date (DD+MM+YYYY)."),
            ("Which name system does this calculator use?", "It uses the traditional Chaldean letter-to-number mapping (1–8) to compute both the compound number and single-digit Name Number.")
        ],
    },
    {
        "slug": "astro/mangal-dosha",
        "tool": "mangal",
        "short": "Mangal Dosha",
        "short_hi": "मंगल दोष",
        "title": "Mangal Dosha (Manglik) Checker",
        "seo_title": "Mangal Dosha Checker – Lagna & Moon Chart | IndiDesk.in",
        "desc": "Check traditional Mangal Dosha (Manglik) placement of Mars from both Lagna and Moon charts using birth date, time, and city coordinates.",
        "tag": "Dosha Check",
        "icon": "♂",
        "guide": "/article/ashta-koota-36-guna-kundli-matching-guide/",
        "guide_label": "Read Kundli Matching Guide",
        "faqs": [
            ("Which houses are checked for Mangal Dosha?", "Traditional calculators check whether Mars occupies houses 1, 2, 4, 7, 8, or 12 from the Lagna (Ascendant) or Moon sign (some traditions focus on 1, 4, 7, 8, and 12)."),
            ("Does partial Mangal Dosha mean marriage cannot happen?", "No. Many traditions recognise cancellations and look at full birth-chart balance rather than relying on a single automated flag.")
        ],
    },
    {
        "slug": "astro/sade-sati",
        "tool": "sade-sati",
        "short": "Sade Sati",
        "short_hi": "शनि साढ़ेसाती",
        "title": "Sade Sati & Shani Gochar Checker",
        "seo_title": "Sade Sati Checker – Live Shani Transit | IndiDesk.in",
        "desc": "Check whether your Moon sign (Rashi) is currently experiencing Shani Sade Sati (Rising, Peak, Setting) or Dhaiya based on live sidereal Saturn transit.",
        "tag": "Live Transit",
        "icon": "♄",
        "guide": "/astro/",
        "guide_label": "Back to Rashifal Hub",
        "faqs": [
            ("What are the three phases of Sade Sati?", "When sidereal Saturn transits the 12th house from your Moon sign it is Rising, the 1st (same sign) is Peak, and the 2nd house is Setting."),
            ("What is Shani Dhaiya?", "Dhaiya (small panoti) refers to Saturn transiting the 4th or 8th house from your natal Moon sign for roughly 2.5 years.")
        ],
    },
    {
        "slug": "astro/panchang",
        "tool": "panchang",
        "short": "Daily Panchang",
        "short_hi": "दैनिक पंचांग",
        "title": "Daily Panchang, Tithi, Nakshatra & Rahu Kaal",
        "seo_title": "Daily Panchang – Tithi, Nakshatra & Rahu Kaal | IndiDesk.in",
        "desc": "Check sunrise/sunset, Tithi, Paksha, Nakshatra, Yoga, Karana, Rahu Kaal, Yamaganda, Gulika Kaal, and Abhijit Muhurat for 85+ Indian cities.",
        "tag": "Rahu Kaal",
        "icon": "☀",
        "guide": "/article/indian-festivals-vrat-ekadashi-calendar-2027/",
        "guide_label": "2027 Indian Festivals Calendar",
        "faqs": [
            ("Which five elements make up a Panchang?", "Panchang covers Vara (weekday), Tithi (lunar day), Nakshatra (lunar mansion), Yoga (sun-moon sum), and Karana (half-tithi)."),
            ("Why do Rahu Kaal timings vary by city?", "Rahu Kaal divides the local daylight span between sunrise and sunset into 8 equal segments, so longitude and latitude shift exact clock times.")
        ],
    },
]

ASTRO_TOOL_SLUGS = [t["slug"] for t in ASTRO_TOOLS]


def tools_grid_html() -> str:
    cards = []
    for t in ASTRO_TOOLS:
        cards.append(
            f'<a class="astro-tool-link" href="/{t["slug"]}/">'
            f'<span class="astro-tool-icon" aria-hidden="true">{html.escape(t["icon"])}</span>'
            f'<span class="astro-tool-copy">'
            f'<strong>{html.escape(t["short"])}</strong>'
            f'<small>{html.escape(t["short_hi"])} · {html.escape(t["tag"])}</small>'
            f'</span>'
            f'<span class="astro-tool-arrow" aria-hidden="true">→</span>'
            f'</a>'
        )
    return '<div class="astro-tools-grid">' + "".join(cards) + '</div>'


def build_all_astro_tools() -> None:
    template_path = os.path.join(ROOT, "category", "index.html")
    with open(template_path, encoding="utf-8") as f:
        template = f.read()

    for t in ASTRO_TOOLS:
        canonical = f"{SITE_URL}/{t['slug']}/"
        breadcrumb = {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL + "/"},
                {"@type": "ListItem", "position": 2, "name": "Astro", "item": SITE_URL + "/astro/"},
                {"@type": "ListItem", "position": 3, "name": t["short"], "item": canonical},
            ],
        }
        webapp = {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": t["title"],
            "url": canonical,
            "applicationCategory": "LifestyleApplication",
            "operatingSystem": "All",
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "INR"},
            "description": t["desc"],
            "inLanguage": ["en-IN", "hi-IN"],
        }
        faq_schema = {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
                for q, a in t["faqs"]
            ],
        }
        metadata = (
            f'<meta property="og:type" content="website"/>\n  '
            f'<meta property="og:title" content="{html.escape(t["seo_title"])}"/>\n  '
            f'<meta property="og:description" content="{html.escape(t["desc"])}"/>\n  '
            f'<meta property="og:url" content="{canonical}"/>\n  '
            f'<meta property="og:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>\n  '
            f'<meta name="twitter:card" content="summary_large_image"/>\n  '
            f'<meta name="robots" content="index,follow,max-image-preview:large"/>\n  '
            f'<script type="application/ld+json">{json.dumps(webapp, ensure_ascii=False)}</script>\n  '
            f'<script type="application/ld+json">{json.dumps(breadcrumb, ensure_ascii=False)}</script>\n  '
            f'<script type="application/ld+json">{json.dumps(faq_schema, ensure_ascii=False)}</script>'
        )
        faq_html = "".join(
            f'<details class="astro-faq"><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>'
            for q, a in t["faqs"]
        )
        sibling_links = "".join(
            f'<a href="/{o["slug"]}/" class="astro-chip">{html.escape(o["short"])}</a>'
            for o in ASTRO_TOOLS if o["slug"] != t["slug"]
        )
        main_html = (
            f'<nav class="breadcrumb" aria-label="Breadcrumb">'
            f'<a href="/" data-i18n="nav_home">Home</a><span>›</span>'
            f'<a href="/astro/" data-i18n="nav_astro">Astro</a><span>›</span>'
            f'<span>{html.escape(t["short"])}</span></nav>'
            f'<section class="astro-hero">'
            f'<h1>{html.escape(t["title"])}</h1>'
            f'<p>{html.escape(t["desc"])}</p>'
            f'</section>'
            f'<div id="astro-tool-root" data-astro-tool="{html.escape(t["tool"])}"></div>'
            f'<section class="astro-related-box">'
            f'<h2>Frequently Asked Questions</h2>'
            f'{faq_html}'
            f'<p class="astro-guide-link">Related guide: <a href="{html.escape(t["guide"])}">{html.escape(t["guide_label"])} →</a></p>'
            f'<h3>More Free Astro Tools</h3>'
            f'<div class="astro-chips">{sibling_links}<a href="/astro/" class="astro-chip">12 Zodiac Rashifal</a></div>'
            f'</section>'
            f'<aside class="astro-disclaimer">'
            f'<strong>Informational &amp; Cultural Note</strong>'
            f'<span>Calculations run privately in your browser using astronomical approximations and Lahiri Ayanamsa for traditional, cultural, and informational reading only. Do not treat results as scientific certainty or financial, medical, legal, or relationship advice.</span>'
            f'</aside>'
        )
        page = template.replace(
            "<title>Browse Sections &amp; Search – IndiDesk.in</title>",
            f"<title>{html.escape(t['seo_title'])}</title>",
        ).replace(
            '<meta name="description" content="Browse India news, business &amp; finance guides, tech updates, job vacancies, and govt schemes on IndiDesk.in."/>',
            f'<meta name="description" content="{html.escape(t["desc"])}"/>',
        ).replace(
            '<meta name="robots" content="noindex,follow"/>', metadata,
        ).replace(
            f'<link rel="canonical" href="{SITE_URL}/category/"/>',
            f'<link rel="canonical" href="{canonical}"/>',
        ).replace(
            '<div class="col-head" style="margin-bottom:16px;">\n            <h1 id="id-cat-heading">Latest Updates</h1>\n            <span class="col-more" data-i18n="updated_daily">Updated regularly</span>\n          </div>\n          <div class="posts-grid" id="id-cat-results"></div>',
            main_html,
        ).replace(
            "</body>",
            '  <script src="/assets/astro-engine.js" defer></script>\n  <script src="/assets/astro-tools.js" defer></script>\n</body>',
        )
        assert 'id="astro-tool-root"' in page, f"Failed to inject tool {t['slug']}"
        out_dir = os.path.join(ROOT, *t["slug"].split("/"))
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(page)


if __name__ == "__main__":
    build_all_astro_tools()
    print(f"Built {len(ASTRO_TOOLS)} interactive Astro tool pages.")
