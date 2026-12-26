#!/usr/bin/env python3
"""Build static article pages, v3 editorial homepage, sitemap.xml, and feed.xml from data/posts.json."""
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
          <!-- AD SLOT: Sidebar Responsive -->
          <div class="ad-slot-reserve" data-ad-slot="sidebar" aria-hidden="true"></div>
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
            <div class="col-head amber"><h3 data-i18n="side_jobs_title">Jobs &amp; Schemes Desk</h3></div>
            <div class="calc-list">
              <a class="calc-item" href="/jobs/"><span>Official Recruitment Portals</span><span>→</span></a>
              <a class="calc-item" href="/jobs/#odisha"><span>Odisha Govt Job Portals</span><span>→</span></a>
              <a class="calc-item" href="/article/pm-kisan-samman-nidhi-eligibility-status-guide/"><span>PM-KISAN Status &amp; e-KYC</span><span>→</span></a>
              <a class="calc-item" href="/age-calculator/"><span>Exam Age Eligibility</span><span>→</span></a>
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
    ("jobs", "0.9"),
    ("about", "0.6"),
    ("contact", "0.6"),
    ("editorial-policy", "0.6"),
    ("corrections-policy", "0.5"),
    ("advertise", "0.5"),
    ("privacy-policy", "0.5"),
    ("disclaimer", "0.5"),
    ("terms", "0.5"),
]

TOP_10_CALCS = [
    ("EMI Calculator", "Loan monthly payment", "/emi-calculator/"),
    ("SIP Calculator", "Mutual fund wealth", "/sip-calculator/"),
    ("Income Tax 26-27", "New vs Old Regime", "/income-tax-calculator/"),
    ("GST Calculator", "Add or remove GST", "/gst-calculator/"),
    ("FD Calculator", "Bank fixed deposit", "/fd-calculator/"),
    ("RD Calculator", "Recurring deposit", "/rd-calculator/"),
    ("Salary Calculator", "CTC to in-hand pay", "/in-hand-salary-calculator/"),
    ("Home Loan EMI", "Interest & tenure", "/home-loan-emi-calculator/"),
    ("Inflation Tool", "Future cost impact", "/calculators/#inflation"),
    ("Percentage Tool", "Quick % math", "/calculators/#percentage"),
]

TRENDING_TOPICS = [
    ("RBI ₹100/Day Rule", "/article/rbi-100-daily-compensation-failed-upi-payments/"),
    ("Punjab Elections 2027", "/article/punjab-elections-2027-congress-first-list-51-candidates/"),
    ("Sheikh Hasina News", "/article/sheikh-hasina-return-bangladesh-december-28/"),
    ("Income Tax FY 26-27", "/article/income-tax-fy-2026-27-new-vs-old-regime/"),
    ("PPF 7.1% Calculator", "/ppf-calculator/"),
    ("SSY 8.2% Calculator", "/ssy-calculator/"),
    ("PM-KISAN e-KYC", "/article/pm-kisan-samman-nidhi-eligibility-status-guide/"),
    ("SSC / UPSC Portals", "/jobs/"),
    ("Odisha Govt Jobs", "/jobs/#odisha"),
    ("Step-Up SIP Guide", "/article/step-up-sip-vs-regular-sip-guide/"),
    ("UPI Safety Tips", "/article/upi-digital-safety-tips-india/"),
    ("Home Loan Prepayment", "/article/how-to-reduce-home-loan-interest-prepayment/"),
]


def cat_class(cat: str) -> str:
    return {
        "Finance": "c-fin",
        "Tech": "c-tech",
        "Technology": "c-tech",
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


def slugify_heading(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s or "section"


def add_toc_to_body(body_html: str) -> tuple[str, str]:
    """Inject anchor ids into <h2> tags and return (updated_html, toc_html)."""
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
        '<summary><span>In This Article</span><span>▾</span></summary>'
        f"<ol>{items}</ol>"
        "</details>"
    )
    return updated, toc_html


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
        f'<div class="post-card-footer"><time datetime="{p["date"]}">{fmt_date_en(p["date"])} · {html.escape(p["readTime"])}</time>'
        f'<a class="read-more" href="{url}">Read →</a></div>'
        f'</div></article>'
    )


def pick_related(post: dict, posts: list[dict], limit: int = 3) -> list[dict]:
    cur_labels = set(post["labels"])
    scored = []
    for idx, x in enumerate(posts):
        if x["slug"] == post["slug"]:
            continue
        overlap = len(cur_labels.intersection(x["labels"]))
        same_cat = 1 if x["category"] == post["category"] else 0
        scored.append((overlap * 2 + same_cat, -idx, x))
    scored.sort(key=lambda t: (t[0], t[1]), reverse=True)
    return [t[2] for t in scored[:limit]]


def build_article_pages(posts: list[dict]) -> None:
    for i, p in enumerate(posts):
        slug = p["slug"]
        title_en = p["title"]["en"]
        excerpt_en = p["excerpt"]["en"]
        raw_body_en = p["body"]["en"]
        body_en, toc_html = add_toc_to_body(raw_body_en)
        date_iso = p["date"]
        updated_iso = p.get("updated", date_iso)
        read_time = p["readTime"]
        category = p["category"]
        canonical = f"{SITE_URL}/article/{slug}/"
        og_img = extract_first_image(raw_body_en)
        word_count = len(strip_tags(raw_body_en).split())
        schema_type = "NewsArticle" if category in ("News", "India") else "Article"

        article_ld = {
            "@context": "https://schema.org",
            "@type": schema_type,
            "headline": title_en,
            "description": excerpt_en,
            "image": [og_img],
            "datePublished": f"{date_iso}T00:00:00+05:30",
            "dateModified": f"{updated_iso}T00:00:00+05:30",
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
        related = pick_related(p, posts, 3)
        related_html = "".join(
            f'<a class="related-item" href="/article/{x["slug"]}/">{html.escape(x["title"]["en"])}</a>'
            for x in related
        )

        newer_post = posts[i - 1] if i > 0 else None
        older_post = posts[i + 1] if i + 1 < len(posts) else None
        prev_card = (
            f'<a class="pn-link" href="/article/{older_post["slug"]}/">'
            f'<span class="pn-lbl">← Previous Story</span>'
            f'<span class="pn-title">{html.escape(older_post["title"]["en"])}</span></a>'
            if older_post
            else '<a class="pn-link" href="/article/"><span class="pn-lbl">Browse Archive</span><span class="pn-title">View All Articles →</span></a>'
        )
        next_card = (
            f'<a class="pn-link next" href="/article/{newer_post["slug"]}/">'
            f'<span class="pn-lbl">Next Story →</span>'
            f'<span class="pn-title">{html.escape(newer_post["title"]["en"])}</span></a>'
            if newer_post
            else '<a class="pn-link next" href="/calculators/"><span class="pn-lbl">Tools Hub</span><span class="pn-title">Open 109 Free Calculators →</span></a>'
        )

        share_url = quote(canonical, safe="")
        share_title = quote(title_en, safe="")
        updated_span = (
            f'<span>·</span><span>Updated: <time datetime="{updated_iso}">{fmt_date_en(updated_iso)}</time></span>'
            if updated_iso != date_iso
            else f'<span>·</span><span>Updated: <time datetime="{date_iso}">{fmt_date_en(date_iso)}</time></span>'
        )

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
  <meta property="article:modified_time" content="{updated_iso}T00:00:00+05:30"/>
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
      <!-- AD SLOT: Below Navigation -->
      <div class="ad-slot-reserve" data-ad-slot="below-nav" aria-hidden="true"></div>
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
          <p class="article-standfirst" id="id-art-standfirst">{html.escape(excerpt_en)}</p>
          <div class="article-meta">
            <span data-i18n="by_team">By IndiDesk Editorial</span>
            <span>·</span>
            <span>Published: <time id="id-art-date" datetime="{date_iso}">{fmt_date_en(date_iso)}</time></span>
            {updated_span}
            <span>·</span>
            <span id="id-art-read">{html.escape(read_time)}</span>
          </div>
          {toc_html}
          <!-- AD SLOT: Article Top -->
          <div class="ad-slot-reserve" data-ad-slot="in-article" aria-hidden="true"></div>
          <div class="article-body" id="id-art-body">{body_en}</div>
          <div class="verify-box" data-i18n="verify_note">Always verify final job, exam, tax, and scheme details on official .gov.in portals before applying or making financial decisions.</div>
          <!-- AD SLOT: Article End -->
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


def build_ed_cat_card(title: str, color_cls: str, view_all_href: str, list_id: str, items: list[dict], empty_msg: str) -> str:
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
        ul_cls = {
            "blue": "headline-list blue",
            "amber": "headline-list amber",
            "teal": "headline-list teal",
        }.get(color_cls, "headline-list")
        list_html = f'<ul class="{ul_cls}">{rest_html}</ul>' if rest_html else ""
        body_inner = feat_html + list_html
    else:
        body_inner = f'<p class="ed-mini-empty">{empty_msg}</p>'
    return (
        f'<div class="ed-cat-card">'
        f'<div class="ed-cat-head {color_cls}"><h3>{html.escape(title)}</h3><a href="{view_all_href}">View All →</a></div>'
        f'<div class="ed-cat-body" id="{list_id}">{body_inner}</div>'
        f'</div>'
    )


def build_homepage(posts: list[dict]) -> None:
    first = posts[0]
    lead_html = (
        f'<a class="lead-card" href="/article/{first["slug"]}/">'
        f'<div class="lead-top-row"><span class="lead-badge">{html.escape(first["category"])}</span>'
        f'<span class="lead-kicker">Featured Lead Story</span></div>'
        f'<div class="lead-bottom">'
        f'<h2 class="lead-title">{html.escape(first["title"]["en"])}</h2>'
        f'<p class="lead-excerpt">{html.escape(first["excerpt"]["en"])}</p>'
        f'<div class="lead-meta-row"><span>{fmt_date_en(first["date"])} · {html.escape(first["readTime"])}</span>'
        f'<span class="lead-cta">Read Story →</span></div>'
        f'</div></a>'
    )

    hl_html = "".join(
        f'<li><span class="hl-num">{i:02d}</span>'
        f'<div class="hl-content">'
        f'<div class="hl-meta"><span class="hl-cat {cat_class(p["category"])}">{html.escape(p["category"])}</span>'
        f'<span>{fmt_date_en(p["date"])}</span><span>· {html.escape(p["readTime"])}</span></div>'
        f'<a class="hl-title" href="/article/{p["slug"]}/">{html.escape(p["title"]["en"])}</a>'
        f'</div></li>'
        for i, p in enumerate(posts[1:7], start=1)
    )

    trending_html = "".join(
        f'<a class="trend-chip" href="{href}">{html.escape(lbl)}</a>'
        for lbl, href in TRENDING_TOPICS
    )

    calc_tiles_html = "".join(
        f'<a class="calc-hub-tile" href="{href}">'
        f'<span class="calc-hub-name">{html.escape(name)}</span>'
        f'<span class="calc-hub-sub">{html.escape(sub)}</span>'
        f'<span class="calc-hub-arrow">Calculate →</span></a>'
        for name, sub, href in TOP_10_CALCS
    )

    def by_label(label: str) -> list[dict]:
        return [p for p in posts if label in p["labels"] or p["category"] == label]

    cat_cards_html = "".join([
        build_ed_cat_card(
            "India & National News", "crimson", "/category/?label=India", "ed-cat-india",
            by_label("India"),
            "Latest verified India reports will appear here as published."
        ),
        build_ed_cat_card(
            "Politics & Elections", "politics", "/category/?label=Politics", "ed-cat-politics",
            by_label("Politics"),
            "Verified election schedules, candidate lists, and political explainers appear here."
        ),
        build_ed_cat_card(
            "Business & Finance", "blue", "/category/?label=Finance", "ed-cat-finance",
            by_label("Finance"),
            "RBI circulars, tax rules, SIP math, and personal finance guides appear here."
        ),
        build_ed_cat_card(
            "Technology", "indigo", "/category/?label=Tech", "ed-cat-tech",
            by_label("Tech"),
            "Digital safety, public tech platforms, and UPI explainers appear here."
        ),
        build_ed_cat_card(
            "Government Schemes", "teal", "/category/?label=Govt%20Schemes", "ed-cat-schemes",
            by_label("Govt Schemes"),
            "Verified Central & State welfare scheme explainers appear here."
        ),
        build_ed_cat_card(
            "Jobs & Recruitment", "amber", "/jobs/", "ed-cat-jobs",
            by_label("Jobs"),
            "Visit the Jobs & Official Portals Hub for verified .gov.in recruitment links."
        ),
        build_ed_cat_card(
            "Sports", "slate", "/category/?label=Sports", "ed-cat-sports",
            by_label("Sports"),
            "IndiDesk Sports desk is launching soon. Verified cricket, Indian athletics & tournament briefs will publish here—no unverified scores or rumors."
        ),
        build_ed_cat_card(
            "Entertainment", "slate", "/category/?label=Entertainment", "ed-cat-entertainment",
            by_label("Entertainment"),
            "IndiDesk Entertainment desk is launching soon. Verified Indian cinema, OTT & cultural updates will publish here."
        ),
    ])

    latest_html = "".join(make_post_card(p) for p in posts[:6])

    website_ld = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "IndiDesk.in",
        "url": f"{SITE_URL}/",
        "potentialAction": {
            "@type": "SearchAction",
            "target": f"{SITE_URL}/category/?q={{search_term_string}}",
            "query-input": "required name=search_term_string",
        },
    }
    org_ld = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "IndiDesk.in",
        "url": f"{SITE_URL}/",
        "logo": f"{SITE_URL}/assets/indidesk-og.jpg",
        "email": "indidesk28@gmail.com",
        "description": "Fast. Verified. Fearless News. Independent Indian portal for news, finance, 109 calculators, jobs, and govt schemes in English and Hindi.",
    }

    index_html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>IndiDesk.in – Fast. Verified. Fearless News. | Calculators, Jobs &amp; Govt Schemes</title>
  <meta name="description" content="IndiDesk.in delivers fast, verified, fearless India news, business &amp; finance guides, tech updates, 109 free financial calculators, job portals, and govt schemes in English and Hindi."/>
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
  <script type="application/ld+json">{json.dumps(website_ld, ensure_ascii=False)}</script>
  <script type="application/ld+json">{json.dumps(org_ld, ensure_ascii=False)}</script>
{ONESIGNAL_SNIPPET}
</head>
<body>
  <div id="site-header-mount"></div>

  <!-- D. Trending Topics Strip -->
  <div class="trending-bar" aria-label="Trending topics">
    <div class="container trending-inner">
      <span class="trending-lbl"><span class="trending-dot"></span>Trending</span>
      <div class="trending-track">{trending_html}</div>
    </div>
  </div>

  <main>
    <!-- AD SLOT: Below Navigation -->
    <div class="container"><div class="ad-slot-reserve" data-ad-slot="below-nav" aria-hidden="true"></div></div>

    <!-- C. Featured News Editorial Section -->
    <section class="broadsheet-section">
      <div class="container">
        <div class="hero-grid">
          <div id="id-lead-container">{lead_html}</div>
          <div>
            <div class="col-head crimson">
              <h2 data-i18n="top_headlines">Top Headlines</h2>
              <a class="col-more" data-i18n="more_link" href="/category/?label=News">More →</a>
            </div>
            <ol class="numbered-headlines" id="id-top-headlines">{hl_html}</ol>
          </div>
        </div>
      </div>
    </section>

    <!-- E. Popular Calculators Hub -->
    <section class="portal-section alt">
      <div class="container">
        <div class="col-head teal">
          <h2 data-i18n="home_calc_title">Popular Financial Calculators</h2>
          <a class="col-more" href="/calculators/">All 109 Tools →</a>
        </div>
        <div class="calc-hub-grid">{calc_tiles_html}</div>
      </div>
    </section>

    <!-- F. Jobs & Government Schemes Desk -->
    <section class="portal-section">
      <div class="container">
        <div class="col-head amber">
          <h2 data-i18n="rail_jobs_title">Jobs &amp; Government Schemes Desk</h2>
          <a class="col-more" href="/jobs/">Open Jobs Hub →</a>
        </div>
        <div class="desk-showcase">
          <div class="desk-panel">
            <div class="desk-panel-head jobs">
              <h3>Jobs &amp; Recruitment Desk</h3>
              <a href="/jobs/">All Portals →</a>
            </div>
            <div class="desk-panel-body">
              <div class="desk-chip-grid">
                <a class="desk-chip jobs" href="/jobs/#ssc"><span>SSC Recruitment</span><span>→</span></a>
                <a class="desk-chip jobs" href="/jobs/#upsc"><span>UPSC Recruitment</span><span>→</span></a>
                <a class="desk-chip jobs" href="/jobs/#railway"><span>Railway Jobs (RRB)</span><span>→</span></a>
                <a class="desk-chip jobs" href="/jobs/#banking"><span>Banking (IBPS / SBI)</span><span>→</span></a>
                <a class="desk-chip jobs" href="/jobs/#odisha"><span>Odisha Govt Jobs</span><span>→</span></a>
                <a class="desk-chip jobs" href="/jobs/#state"><span>State Govt Portals</span><span>→</span></a>
                <a class="desk-chip jobs" href="/jobs/#admit-cards"><span>Admit Cards</span><span>→</span></a>
                <a class="desk-chip jobs" href="/jobs/#results"><span>Exam Results</span><span>→</span></a>
                <a class="desk-chip jobs" href="/article/how-to-verify-govt-job-notifications-safely/"><span>Verify Job Notices</span><span>→</span></a>
                <a class="desk-chip jobs" href="/age-calculator/"><span>Age Eligibility Tool</span><span>→</span></a>
              </div>
              <p class="desk-note">Verified official <code>.gov.in</code> / <code>.nic.in</code> links only. Always confirm last dates on the issuing board's official PDF.</p>
            </div>
          </div>

          <div class="desk-panel">
            <div class="desk-panel-head schemes">
              <h3>Government Schemes Desk</h3>
              <a href="/category/?label=Govt%20Schemes">View All →</a>
            </div>
            <div class="desk-panel-body">
              <div class="desk-chip-grid">
                <a class="desk-chip schemes" href="/article/pm-kisan-samman-nidhi-eligibility-status-guide/"><span>PM-KISAN Status &amp; e-KYC</span><span>→</span></a>
                <a class="desk-chip schemes" href="/article/small-savings-rates-q3-fy-2026-27/"><span>Small Savings Rates Q3</span><span>→</span></a>
                <a class="desk-chip schemes" href="/article/india-public-digital-platforms-citizens/"><span>myScheme &amp; UMANG</span><span>→</span></a>
                <a class="desk-chip schemes" href="https://scholarships.gov.in/" target="_blank" rel="noopener noreferrer"><span>Scholarships (NSP)</span><span>↗</span></a>
                <a class="desk-chip schemes" href="/ssy-calculator/"><span>Sukanya Samriddhi (8.2%)</span><span>→</span></a>
                <a class="desk-chip schemes" href="/scss-calculator/"><span>SCSS Senior (8.2%)</span><span>→</span></a>
                <a class="desk-chip schemes" href="/ppf-calculator/"><span>PPF Calculator (7.1%)</span><span>→</span></a>
                <a class="desk-chip schemes" href="/nsc-calculator/"><span>NSC Calculator (7.7%)</span><span>→</span></a>
              </div>
              <p class="desk-note">Independent citizen explainer desk — not a government website. Official applications open only on <code>.gov.in</code> portals.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- AD SLOT: Between Content Sections -->
    <div class="container"><div class="ad-slot-reserve" data-ad-slot="mid-home" aria-hidden="true"></div></div>

    <!-- G. 8 Editorial News Category Sections -->
    <section class="portal-section alt">
      <div class="container">
        <div class="col-head crimson">
          <h2>Explore by Desk</h2>
          <a class="col-more" href="/article/">Full Archive →</a>
        </div>
        <div class="ed-cat-grid">{cat_cards_html}</div>
      </div>
    </section>

    <!-- H. Latest Updates Card Feed -->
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
            f'  <url><loc>{SITE_URL}/article/{p["slug"]}/</loc><lastmod>{p.get("updated", p["date"])}</lastmod><priority>{prio}</priority></url>'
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
        "    <description>India news, business &amp; finance guides, tech updates, 109 financial calculators, job portals, and govt schemes.</description>",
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
    print(f"Built {len(posts)} static article pages (with TOC & prev/next), v3 homepage, sitemap.xml, and feed.xml.")


if __name__ == "__main__":
    main()
