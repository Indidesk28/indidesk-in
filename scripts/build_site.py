#!/usr/bin/env python3
"""Build static article pages, homepage pre-rendered blocks, sitemap.xml, and feed.xml from data/posts.json."""
import datetime
import html
import json
import os
import re
from email.utils import format_datetime
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_URL = "https://indidesk.in"
POSTS_PATH = os.path.join(ROOT, "data", "posts.json")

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
                autoPrompt: true,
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
          <div class="side-card">
            <div class="col-head teal"><h3 data-i18n="side_calc_title">Popular Calculators</h3></div>
            <div class="calc-list">
              <a class="calc-item" href="/emi-calculator/"><span data-i18n="calc_emi">EMI Loan Calculator</span><span>→</span></a>
              <a class="calc-item" href="/sip-calculator/"><span data-i18n="calc_sip">SIP Return Calculator</span><span>→</span></a>
              <a class="calc-item" href="/income-tax-calculator/"><span data-i18n="calc_tax">Income Tax FY 26-27</span><span>→</span></a>
              <a class="calc-item" href="/gst-calculator/"><span data-i18n="calc_gst">GST Calculator</span><span>→</span></a>
              <a class="calc-item" href="/ppf-calculator/"><span data-i18n="calc_ppf">PPF Calculator</span><span>→</span></a>
              <a class="calc-item" href="/in-hand-salary-calculator/"><span data-i18n="calc_sal">In-Hand Salary Calculator</span><span>→</span></a>
            </div>
          </div>
          <div class="side-card">
            <div class="col-head crimson"><h3 data-i18n="side_about_title">About IndiDesk</h3></div>
            <p class="side-note" data-i18n="side_about_text">IndiDesk.in delivers fast, verified, fearless news alongside practical finance guides, job alerts, govt scheme explainers, and 109 free calculators in English and Hindi.</p>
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
]

TRUST_SLUGS = [
    ("about", "0.6"),
    ("contact", "0.6"),
    ("editorial-policy", "0.6"),
    ("privacy-policy", "0.5"),
    ("disclaimer", "0.5"),
    ("terms", "0.5"),
]


def cat_class(cat: str) -> str:
    return {
        "Finance": "c-fin",
        "Tech": "c-tech",
        "Jobs": "c-job",
        "Govt Schemes": "c-sch",
    }.get(cat, "")


def fmt_date_en(d_str: str) -> str:
    dt = datetime.date.fromisoformat(d_str)
    return f"{dt.day} {dt.strftime('%b %Y')}"


def extract_first_image(body_html: str) -> str:
    m = re.search(r'<img[^>]+src="([^"]+)"', body_html)
    if not m:
        return f"{SITE_URL}/assets/indidesk-og.jpg"
    src = m.group(1)
    if src.startswith("http"):
        return src
    return f"{SITE_URL}{src if src.startswith('/') else '/' + src}"


def strip_tags(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s)).strip()


def make_post_card(p: dict) -> str:
    cls = cat_class(p["category"])
    url = f"/article/{p['slug']}/"
    labels_html = "".join(
        f'<a class="label-tag {cat_class(lbl)}" href="/category/?label={quote(lbl)}">{html.escape(lbl)}</a>'
        for lbl in p["labels"]
    )
    return (
        f'<article class="post-card">'
        f'<div class="post-card-bar {cls}"></div>'
        f'<div class="post-card-body">'
        f'<div class="post-labels">{labels_html}</div>'
        f'<h3 class="post-card-title"><a href="{url}">{html.escape(p["title"]["en"])}</a></h3>'
        f'<p class="post-card-snippet">{html.escape(p["excerpt"]["en"])}</p>'
        f'<div class="post-card-footer"><time datetime="{p["date"]}">{fmt_date_en(p["date"])}</time>'
        f'<a class="read-more" href="{url}">Read →</a></div>'
        f'</div></article>'
    )


def build_article_pages(posts: list[dict]) -> None:
    for p in posts:
        slug = p["slug"]
        title_en = p["title"]["en"]
        excerpt_en = p["excerpt"]["en"]
        body_en = p["body"]["en"]
        date_iso = p["date"]
        read_time = p["readTime"]
        category = p["category"]
        canonical = f"{SITE_URL}/article/{slug}/"
        og_img = extract_first_image(body_en)
        word_count = len(strip_tags(body_en).split())
        schema_type = "NewsArticle" if category in ("News", "India") else "Article"

        article_ld = {
            "@context": "https://schema.org",
            "@type": schema_type,
            "headline": title_en,
            "description": excerpt_en,
            "image": [og_img],
            "datePublished": f"{date_iso}T00:00:00+05:30",
            "dateModified": f"{date_iso}T00:00:00+05:30",
            "wordCount": word_count,
            "inLanguage": "en-IN",
            "articleSection": category,
            "mainEntityOfPage": {"@type": "WebPage", "@id": canonical},
            "author": {
                "@type": "Organization",
                "name": "IndiDesk Editorial",
                "url": f"{SITE_URL}/about/",
            },
            "publisher": {
                "@type": "Organization",
                "name": "IndiDesk.in",
                "url": f"{SITE_URL}/",
                "logo": {
                    "@type": "ImageObject",
                    "url": f"{SITE_URL}/assets/indidesk-og.jpg",
                },
            },
        }
        breadcrumb_ld = {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_URL}/"},
                {
                    "@type": "ListItem",
                    "position": 2,
                    "name": category,
                    "item": f"{SITE_URL}/category/?label={quote(category)}",
                },
                {"@type": "ListItem", "position": 3, "name": title_en, "item": canonical},
            ],
        }

        labels_html = "".join(
            f'<a class="label-tag {cat_class(lbl)}" href="/category/?label={quote(lbl)}">{html.escape(lbl)}</a>'
            for lbl in p["labels"]
        )
        related = [x for x in posts if x["slug"] != slug][:3]
        related_html = "".join(
            f'<a class="related-item" href="/article/{x["slug"]}/">{html.escape(x["title"]["en"])}</a>'
            for x in related
        )
        share_url = quote(canonical, safe="")
        share_title = quote(title_en, safe="")

        page_html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>{html.escape(title_en)} – IndiDesk.in</title>
  <meta name="description" content="{html.escape(excerpt_en)}"/>
  <meta property="og:type" content="article"/>
  <meta property="og:site_name" content="IndiDesk.in"/>
  <meta property="og:title" content="{html.escape(title_en)}"/>
  <meta property="og:description" content="{html.escape(excerpt_en)}"/>
  <meta property="og:image" content="{html.escape(og_img)}"/>
  <meta property="og:url" content="{canonical}"/>
  <meta property="article:published_time" content="{date_iso}T00:00:00+05:30"/>
  <meta property="article:section" content="{html.escape(category)}"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="{html.escape(title_en)}"/>
  <meta name="twitter:description" content="{html.escape(excerpt_en)}"/>
  <meta name="twitter:image" content="{html.escape(og_img)}"/>
  <meta name="theme-color" content="#0F172A"/>
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"/>
  <link rel="canonical" href="{canonical}"/>
  <link rel="alternate" type="application/rss+xml" title="IndiDesk.in RSS Feed" href="{SITE_URL}/feed.xml"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Merriweather:wght@700;900&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="/assets/styles.css"/>
  <script type="application/ld+json">{json.dumps(article_ld, ensure_ascii=False)}</script>
  <script type="application/ld+json">{json.dumps(breadcrumb_ld, ensure_ascii=False)}</script>
{ONESIGNAL_SNIPPET}
</head>
<body>
  <div id="site-header-mount"></div>
  <main class="page-shell">
    <div class="container">
      <div class="content-grid">
        <article class="article-shell" id="id-article-view" data-article-slug="{slug}">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="/" data-i18n="nav_home">Home</a>
            <span>›</span>
            <a id="id-art-bc-cat" href="/category/?label={quote(category)}">{html.escape(category)}</a>
            <span>›</span>
            <span id="id-art-bc-title">{html.escape(title_en)}</span>
          </nav>
          <div class="post-labels" id="id-art-labels">{labels_html}</div>
          <h1 class="article-title" id="id-art-title">{html.escape(title_en)}</h1>
          <div class="article-meta">
            <span data-i18n="by_team">By IndiDesk Editorial</span>
            <span>·</span>
            <time id="id-art-date" datetime="{date_iso}">{fmt_date_en(date_iso)}</time>
            <span>·</span>
            <span id="id-art-read">{html.escape(read_time)}</span>
          </div>
          <div class="article-body" id="id-art-body">{body_en}</div>
          <div class="verify-box" data-i18n="verify_note">Always verify final job, exam, tax, and scheme details on official .gov.in portals before applying or making financial decisions.</div>
          <div class="share-bar">
            <span class="share-label" data-i18n="share_lbl">Share:</span>
            <a class="share-btn wa" data-share="whatsapp" href="https://wa.me/?text={share_title}%20{share_url}" rel="noopener noreferrer" target="_blank">WhatsApp</a>
            <a class="share-btn" data-share="telegram" href="https://t.me/share/url?url={share_url}&amp;text={share_title}" rel="noopener noreferrer" target="_blank">Telegram</a>
            <a class="share-btn" data-share="twitter" href="https://twitter.com/intent/tweet?url={share_url}&amp;text={share_title}" rel="noopener noreferrer" target="_blank">X / Twitter</a>
            <button class="share-btn" data-i18n="copy_link" id="id-copy-link" type="button">Copy Link</button>
          </div>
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
  <meta name="robots" content="noindex,follow"/>
  <meta name="theme-color" content="#0F172A"/>
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"/>
  <link rel="canonical" href="{SITE_URL}/"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Merriweather:wght@700;900&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="/assets/styles.css"/>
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


def build_homepage(posts: list[dict]) -> None:
    first = posts[0]
    lead_html = (
        f'<a class="lead-card" href="/article/{first["slug"]}/">'
        f'<span class="lead-badge">{html.escape(first["category"])}</span>'
        f'<h2 class="lead-title">{html.escape(first["title"]["en"])}</h2>'
        f'<p class="lead-excerpt">{html.escape(first["excerpt"]["en"])}</p>'
        f'<span class="lead-meta">{fmt_date_en(first["date"])} · {html.escape(first["readTime"])}</span>'
        f'</a>'
    )
    hl_html = "".join(
        f'<li><a href="/article/{p["slug"]}/">{html.escape(p["title"]["en"])}</a></li>'
        for p in posts[1:7]
    )

    def band_items(label: str) -> str:
        items = [p for p in posts if label in p["labels"]][:4]
        return "".join(
            f'<li><a href="/article/{p["slug"]}/">{html.escape(p["title"]["en"])}</a></li>'
            for p in items
        )

    latest_html = "".join(make_post_card(p) for p in posts[:6])

    index_html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>IndiDesk.in – Fast. Verified. Fearless News. | Calculators, Jobs &amp; Govt Schemes</title>
  <meta name="description" content="IndiDesk.in delivers fast, verified, fearless India news, business &amp; finance guides, tech updates, 109 free financial calculators, job alerts, and govt schemes in English and Hindi."/>
  <meta property="og:type" content="website"/>
  <meta property="og:site_name" content="IndiDesk.in"/>
  <meta property="og:title" content="IndiDesk.in – Fast. Verified. Fearless News."/>
  <meta property="og:description" content="India news, finance guides, 109 financial calculators, job vacancies &amp; govt schemes in English and Hindi."/>
  <meta property="og:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>
  <meta property="og:url" content="{SITE_URL}/"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="IndiDesk.in – Fast. Verified. Fearless News."/>
  <meta name="twitter:description" content="India news, finance guides, 109 financial calculators, job vacancies &amp; govt schemes in English and Hindi."/>
  <meta name="twitter:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>
  <meta name="theme-color" content="#0F172A"/>
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"/>
  <link rel="canonical" href="{SITE_URL}/"/>
  <link rel="alternate" type="application/rss+xml" title="IndiDesk.in RSS Feed" href="{SITE_URL}/feed.xml"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Merriweather:wght@700;900&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="/assets/styles.css"/>
  <script type="application/ld+json">{json.dumps({"@context": "https://schema.org", "@type": "WebSite", "name": "IndiDesk.in", "url": f"{SITE_URL}/", "potentialAction": {"@type": "SearchAction", "target": f"{SITE_URL}/category/?q={{search_term_string}}", "query-input": "required name=search_term_string"}}, ensure_ascii=False)}</script>
{ONESIGNAL_SNIPPET}
</head>
<body>
  <div id="site-header-mount"></div>

  <main>
    <section class="broadsheet-section">
      <div class="container">
        <div class="broadsheet-grid">
          <div id="id-lead-container">{lead_html}</div>

          <div>
            <div class="col-head crimson">
              <h2 data-i18n="top_headlines">Top Headlines</h2>
              <a class="col-more" data-i18n="more_link" href="/category/?label=News">More →</a>
            </div>
            <ul class="headline-list" id="id-top-headlines">{hl_html}</ul>
          </div>

          <div class="broadsheet-rail">
            <div class="rail-box">
              <div class="col-head teal">
                <h3 data-i18n="side_calc_title">Popular Calculators</h3>
                <a class="col-more" data-i18n="all_link" href="/calculators/">All</a>
              </div>
              <div class="rail-calc-grid">
                <a class="rail-calc-btn" href="/emi-calculator/"><span data-i18n="c_emi">EMI</span><span>→</span></a>
                <a class="rail-calc-btn" href="/sip-calculator/"><span data-i18n="c_sip">SIP</span><span>→</span></a>
                <a class="rail-calc-btn" href="/income-tax-calculator/"><span data-i18n="c_tax">Tax 26-27</span><span>→</span></a>
                <a class="rail-calc-btn" href="/gst-calculator/"><span data-i18n="c_gst">GST</span><span>→</span></a>
                <a class="rail-calc-btn" href="/fd-calculator/"><span data-i18n="c_fd">FD / RD</span><span>→</span></a>
                <a class="rail-calc-btn" href="/in-hand-salary-calculator/"><span data-i18n="c_sal">Salary</span><span>→</span></a>
              </div>
            </div>
            <div class="rail-box">
              <div class="col-head amber">
                <h3 data-i18n="rail_jobs_title">Jobs &amp; Schemes Desk</h3>
                <a class="col-more" data-i18n="more_link" href="/category/?label=Jobs">More →</a>
              </div>
              <ul class="rail-links">
                <li><a href="/article/how-to-verify-govt-job-notifications-safely/">SSC / UPSC Official Portal Guide →</a></li>
                <li><a href="/article/pm-kisan-samman-nidhi-eligibility-status-guide/">PM-KISAN e-KYC &amp; Status →</a></li>
                <li><a href="/ssy-calculator/">Sukanya Samriddhi (8.2%) →</a></li>
                <li><a href="/age-calculator/">Exam Age Eligibility Tool →</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="cat-bands-wrap">
      <div class="container">
        <div class="cat-bands-grid">
          <div class="cat-band">
            <div class="cat-band-header crimson"><h2 data-i18n="band_news">India &amp; News</h2><a data-i18n="more_link" href="/category/?label=News">More →</a></div>
            <ul class="headline-list" id="band-list-news">{band_items("News")}</ul>
          </div>
          <div class="cat-band">
            <div class="cat-band-header blue"><h2 data-i18n="band_fin">Business &amp; Finance</h2><a data-i18n="more_link" href="/category/?label=Finance">More →</a></div>
            <ul class="headline-list blue" id="band-list-finance">{band_items("Finance")}</ul>
          </div>
          <div class="cat-band">
            <div class="cat-band-header amber"><h2 data-i18n="band_jobs">Job Vacancies</h2><a data-i18n="more_link" href="/category/?label=Jobs">More →</a></div>
            <ul class="headline-list amber" id="band-list-jobs">{band_items("Jobs")}</ul>
          </div>
          <div class="cat-band">
            <div class="cat-band-header teal"><h2 data-i18n="band_sch">Govt Schemes</h2><a data-i18n="more_link" href="/category/?label=Govt%20Schemes">More →</a></div>
            <ul class="headline-list teal" id="band-list-schemes">{band_items("Govt Schemes")}</ul>
          </div>
        </div>

        <div class="infocus-bar">
          <span class="infocus-lbl" data-i18n="infocus_lbl">In Focus:</span>
          <a href="/income-tax-calculator/">Income Tax FY 26-27</a>
          <a href="/ppf-calculator/">PPF 7.1%</a>
          <a href="/ssy-calculator/">SSY 8.2%</a>
          <a href="/scss-calculator/">SCSS 8.2%</a>
          <a href="/article/pm-kisan-samman-nidhi-eligibility-status-guide/">PM-KISAN</a>
          <a href="/category/?label=Jobs">Govt Jobs</a>
          <a href="/home-loan-emi-calculator/">Home Loan EMI</a>
          <a href="/calculators/#step-up-sip">Step-Up SIP</a>
        </div>
      </div>
    </section>

    <section class="page-shell">
      <div class="container">
        <div class="col-head" style="margin-bottom:16px;">
          <h2 data-i18n="latest_updates">Latest Updates</h2>
          <a class="col-more" href="/article/">All Articles →</a>
        </div>
        <div class="posts-grid cols-3" id="id-latest-grid">{latest_html}</div>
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


def build_sitemap(posts: list[dict]) -> None:
    latest_date = max(p["date"] for p in posts) if posts else "2026-12-26"
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        f'  <url><loc>{SITE_URL}/</loc><lastmod>{latest_date}</lastmod><priority>1.0</priority></url>',
        f'  <url><loc>{SITE_URL}/calculators/</loc><lastmod>{latest_date}</lastmod><priority>0.95</priority></url>',
    ]
    for c in CALC_SLUGS:
        lines.append(f'  <url><loc>{SITE_URL}/{c}/</loc><priority>0.9</priority></url>')
    for p in posts:
        prio = "0.9" if p["category"] in ("News", "Finance") and p["date"] >= "2026-12-25" else "0.8"
        lines.append(
            f'  <url><loc>{SITE_URL}/article/{p["slug"]}/</loc><lastmod>{p["date"]}</lastmod><priority>{prio}</priority></url>'
        )
    for t, prio in TRUST_SLUGS:
        lines.append(f'  <url><loc>{SITE_URL}/{t}/</loc><priority>{prio}</priority></url>')
    lines.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def build_feed(posts: list[dict]) -> None:
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        "  <channel>",
        "    <title>IndiDesk.in – Fast. Verified. Fearless News.</title>",
        f"    <link>{SITE_URL}/</link>",
        f'    <atom:link href="{SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>',
        "    <description>India news, business &amp; finance guides, tech updates, 109 financial calculators, job vacancies, and govt schemes.</description>",
        "    <language>en-in</language>",
    ]
    for p in posts:
        dt = datetime.datetime.fromisoformat(f"{p['date']}T00:00:00+00:00")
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


def main() -> None:
    with open(POSTS_PATH, "r", encoding="utf-8") as f:
        posts = json.load(f)
    build_article_pages(posts)
    build_legacy_article_index(posts)
    build_homepage(posts)
    build_sitemap(posts)
    build_feed(posts)
    print(f"Built {len(posts)} static article pages, article/index.html, index.html, sitemap.xml, and feed.xml.")


if __name__ == "__main__":
    main()
