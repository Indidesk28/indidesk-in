#!/usr/bin/env python3
"""Generate all 11 bilingual (EN + HI) IndiDesk editorial credibility, profile & transparency pages.

Uses strictly owner-approved facts (Mr. Nayak, Founder & Editor-in-Chief,
Team IndiDesk byline, India, indidesk28@gmail.com, independent, self-funded, current revenue: none,
political affiliation: none, manual editorial review & approval before publication).
"""

import json
import os
import html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_URL = "https://indidesk.in"
LAST_UPDATED_EN = "December 27, 2026"
LAST_UPDATED_HI = "27 दिसंबर 2026"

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

EDITOR_ENTITY = {
    "@type": "Person",
    "@id": f"{SITE_URL}/editor/#person",
    "name": "Mr. Nayak",
    "jobTitle": "Founder and Editor-in-Chief",
    "email": "mailto:indidesk28@gmail.com",
    "url": f"{SITE_URL}/editor/",
    "homeLocation": {"@type": "Country", "name": "India"},
    "knowsLanguage": ["en", "hi"],
    "description": (
        "Mr. Nayak is the Founder and Editor-in-Chief of IndiDesk. "
        "He oversees editorial quality, factual accuracy and content approval at IndiDesk."
    ),
    "worksFor": {"@id": f"{SITE_URL}/#organization"},
}

TEAM_ENTITY = {
    "@type": "Organization",
    "@id": f"{SITE_URL}/author/#team",
    "name": "Team IndiDesk",
    "url": f"{SITE_URL}/author/",
    "email": "indidesk28@gmail.com",
    "parentOrganization": {"@id": f"{SITE_URL}/#organization"},
    "knowsLanguage": ["en", "hi"],
    "description": (
        "Team IndiDesk is the collective editorial byline of IndiDesk. "
        "All articles published under Team IndiDesk undergo manual editorial review and approval by "
        "Founder and Editor-in-Chief Mr. Nayak before publication."
    ),
}

ORG_ENTITY = {
    "@type": "Organization",
    "@id": f"{SITE_URL}/#organization",
    "name": "IndiDesk.in",
    "alternateName": "IndiDesk.in",
    "url": f"{SITE_URL}/",
    "email": "indidesk28@gmail.com",
    "logo": {
        "@type": "ImageObject",
        "url": f"{SITE_URL}/assets/indidesk-og.jpg",
        "width": 1344,
        "height": 756,
    },
    "areaServed": {"@type": "Country", "name": "India"},
    "knowsLanguage": ["en", "hi"],
    "description": (
        "IndiDesk (indidesk.in) is an independent, self-funded bilingual (English and Hindi) Indian "
        "digital news and financial information platform with no political affiliation."
    ),
    "founder": {"@id": f"{SITE_URL}/editor/#person"},
    "editor": {"@id": f"{SITE_URL}/editor/#person"},
    "publishingPrinciples": f"{SITE_URL}/editorial-policy/",
    "correctionsPolicy": f"{SITE_URL}/corrections-policy/",
    "ownershipFundingInfo": f"{SITE_URL}/ownership/",
    "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "editorial",
        "email": "indidesk28@gmail.com",
        "areaServed": "IN",
        "availableLanguage": ["English", "Hindi"],
    },
}

SIDEBAR_HTML = '''        <aside class="sidebar">
          <div class="side-card">
            <div class="col-head crimson"><h3 data-i18n="side_trust_title">Editorial Standards</h3></div>
            <div class="calc-list">
              <a class="calc-item" href="/about/"><span data-i18n="about_us">About Us</span><span>→</span></a>
              <a class="calc-item" href="/author/"><span data-i18n="author_profile">Team IndiDesk</span><span>→</span></a>
              <a class="calc-item" href="/editor/"><span data-i18n="editor_profile">Editor-in-Chief</span><span>→</span></a>
              <a class="calc-item" href="/editorial-policy/"><span data-i18n="editorial_pol">Editorial Policy</span><span>→</span></a>
              <a class="calc-item" href="/fact-checking-policy/"><span data-i18n="fact_pol">Fact-Checking Policy</span><span>→</span></a>
              <a class="calc-item" href="/corrections-policy/"><span data-i18n="corrections_pol">Corrections Policy</span><span>→</span></a>
              <a class="calc-item" href="/ownership/"><span data-i18n="ownership_disc">Ownership &amp; Funding</span><span>→</span></a>
            </div>
          </div>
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
        </aside>'''


def render_page(
    slug: str,
    title_en: str,
    title_hi: str,
    meta_desc: str,
    body_en: str,
    body_hi: str,
    page_schema: dict | list[dict],
) -> None:
    canonical = f"{SITE_URL}/{slug}/"
    breadcrumb_ld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_URL}/"},
            {"@type": "ListItem", "position": 2, "name": title_en, "item": canonical},
        ],
    }
    schemas = [breadcrumb_ld]
    if isinstance(page_schema, list):
        schemas.extend(page_schema)
    elif page_schema:
        schemas.append(page_schema)
    ld_tags = "\n  ".join(
        f'<script type="application/ld+json">{json.dumps(s, ensure_ascii=False)}</script>' for s in schemas
    )

    page_html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>{html.escape(title_en)} – IndiDesk.in</title>
  <meta name="description" content="{html.escape(meta_desc)}"/>
  <meta name="robots" content="index,follow,max-image-preview:large"/>
  <meta property="og:type" content="website"/>
  <meta property="og:site_name" content="IndiDesk.in"/>
  <meta property="og:title" content="{html.escape(title_en)} – IndiDesk.in"/>
  <meta property="og:description" content="{html.escape(meta_desc)}"/>
  <meta property="og:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>
  <meta property="og:url" content="{canonical}"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="{html.escape(title_en)} – IndiDesk.in"/>
  <meta name="twitter:description" content="{html.escape(meta_desc)}"/>
  <meta name="twitter:image" content="{SITE_URL}/assets/indidesk-og.jpg"/>
  <meta name="theme-color" content="#101D35"/>
  <link rel="icon" href="/favicon.ico" sizes="any"/>
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"/>
  <link rel="canonical" href="{canonical}"/>
  <link rel="alternate" type="application/rss+xml" title="IndiDesk.in RSS Feed" href="{SITE_URL}/feed.xml"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Merriweather:wght@700;900&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="/assets/styles.css"/>
  {ld_tags}
{ONESIGNAL_SNIPPET}
</head>
<body>
  <div id="site-header-mount"></div>
  <main class="page-shell">
    <div class="container">
      <div class="content-grid">
        <article class="article-shell">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="/" data-i18n="nav_home">Home</a>
            <span>›</span>
            <span data-lang-block="en">{html.escape(title_en)}</span>
            <span data-lang-block="hi">{html.escape(title_hi)}</span>
          </nav>
          <h1 class="article-title">
            <span data-lang-block="en">{html.escape(title_en)}</span>
            <span data-lang-block="hi">{html.escape(title_hi)}</span>
          </h1>
          <div class="article-body">
            <div data-lang-block="en">
{body_en}
            </div>
            <div data-lang-block="hi">
{body_hi}
            </div>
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
    out_dir = os.path.join(ROOT, slug)
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(page_html)


def build_all() -> None:
    # 1. About Us (/about/)
    render_page(
        slug="about",
        title_en="About Us",
        title_hi="हमारे बारे में",
        meta_desc="About IndiDesk (indidesk.in) — independent, self-funded bilingual English and Hindi Indian news, finance, schemes, and calculator platform led by Mr. Nayak.",
        body_en=f"""<p><strong>Welcome to IndiDesk (indidesk.in)</strong> — <em>Fast. Verified. Fearless News.</em></p>
<p>IndiDesk is an independent, self-funded bilingual digital news and information platform operating from India. We publish clear, factual, and accessible reporting in both <strong>English and Hindi</strong> for Indian readers.</p>

<h2>Publisher Details</h2>
<table class="eeat-facts">
  <tr><th>Brand / Website</th><td>IndiDesk (<a href="{SITE_URL}/">indidesk.in</a>)</td></tr>
  <tr><th>Owner &amp; Founder</th><td><a href="/editor/">Mr. Nayak</a></td></tr>
  <tr><th>Editor-in-Chief</th><td><a href="/editor/">Mr. Nayak</a></td></tr>
  <tr><th>Collective Byline</th><td><a href="/author/">Team IndiDesk</a></td></tr>
  <tr><th>Operating Location</th><td>India</td></tr>
  <tr><th>Languages</th><td>English and Hindi</td></tr>
  <tr><th>Ownership &amp; Funding</th><td>Independent · Self-funded · Current revenue: None</td></tr>
  <tr><th>Political Affiliation</th><td>None</td></tr>
  <tr><th>Editorial Review</th><td>Manual editorial review and approval required before publication</td></tr>
  <tr><th>Official &amp; Editorial Email</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
</table>

<h2>What We Cover</h2>
<ul>
  <li><strong>Indian &amp; International News:</strong> Factual updates on national developments, politics, and global events affecting India.</li>
  <li><strong>Personal Finance, Banking &amp; Taxation:</strong> Practical explainers on RBI rules, income tax, small savings, and accounting concepts.</li>
  <li><strong>Government Schemes &amp; Educational Guides:</strong> Verified citizen guides pointing readers to official portals (<code>.gov.in</code>, <code>.nic.in</code>, <code>rbi.org.in</code>).</li>
  <li><strong>Technology, Sports &amp; Entertainment:</strong> Clear, neutral reporting without sensationalism or unverified gossip.</li>
  <li><strong>Financial Calculators:</strong> Free browser-based calculators covering EMI, SIP, PPF, SSY, SCSS, NSC, Income Tax, GST, HRA, Gratuity, Compound Interest, and Inflation.</li>
</ul>

<h2>Transparency &amp; Policies</h2>
<p>Every article published on IndiDesk requires manual editorial review and approval before publication. Explore our <a href="/author/">Team IndiDesk author profile</a>, <a href="/editor/">Editor-in-Chief profile</a>, <a href="/ownership/">Ownership &amp; Funding Disclosure</a>, <a href="/editorial-policy/">Editorial Policy</a>, <a href="/fact-checking-policy/">Fact-Checking Policy</a>, and <a href="/corrections-policy/">Corrections Policy</a>.</p>
<p>IndiDesk is <strong>not</strong> affiliated with any government ministry, recruitment board, bank, or political party.</p>""",
        body_hi=f"""<p><strong>IndiDesk (indidesk.in) में आपका स्वागत है</strong> — <em>तेज़। सत्यापित। निष्पक्ष ख़बरें।</em></p>
<p>IndiDesk भारत से संचालित एक स्वतंत्र और स्व-वित्तपोषित द्विभाषी डिजिटल समाचार व सूचना प्लेटफ़ॉर्म है। हम भारतीय पाठकों के लिए <strong>अंग्रेज़ी और हिंदी</strong> दोनों भाषाओं में स्पष्ट, तथ्यात्मक और सरल जानकारी प्रकाशित करते हैं।</p>

<h2>प्रकाशक विवरण</h2>
<table class="eeat-facts">
  <tr><th>ब्रांड / वेबसाइट</th><td>IndiDesk (<a href="{SITE_URL}/">indidesk.in</a>)</td></tr>
  <tr><th>स्वामी व संस्थापक</th><td><a href="/editor/">श्री नायक (Mr. Nayak)</a></td></tr>
  <tr><th>प्रधान संपादक</th><td><a href="/editor/">श्री नायक</a></td></tr>
  <tr><th>लेखक नाम (बायलाइन)</th><td><a href="/author/">Team IndiDesk</a></td></tr>
  <tr><th>संचालन स्थान</th><td>भारत</td></tr>
  <tr><th>भाषाएँ</th><td>अंग्रेज़ी और हिंदी</td></tr>
  <tr><th>स्वामित्व व वित्तपोषण</th><td>स्वतंत्र · स्व-वित्तपोषित · वर्तमान राजस्व: शून्य (कोई नहीं)</td></tr>
  <tr><th>राजनीतिक संबद्धता</th><td>कोई नहीं</td></tr>
  <tr><th>संपादकीय समीक्षा</th><td>प्रकाशन से पहले प्रत्येक लेख की मैनुअल संपादकीय समीक्षा व स्वीकृति आवश्यक</td></tr>
  <tr><th>आधिकारिक व संपादकीय ईमेल</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
</table>

<h2>हम क्या कवर करते हैं</h2>
<ul>
  <li><strong>भारत और अंतर्राष्ट्रीय समाचार:</strong> राष्ट्रीय घटनाक्रम, राजनीति और भारत से जुड़े वैश्विक समाचार।</li>
  <li><strong>पर्सनल फ़ाइनेंस, बैंकिंग व टैक्स:</strong> RBI नियम, आयकर, छोटी बचत योजनाओं और लेखांकन से जुड़ी उपयोगी गाइड।</li>
  <li><strong>सरकारी योजनाएँ व शैक्षिक गाइड:</strong> आधिकारिक पोर्टलों (<code>.gov.in</code>, <code>.nic.in</code>, <code>rbi.org.in</code>) के संदर्भ सहित नागरिक गाइड।</li>
  <li><strong>प्रौद्योगिकी, खेल व मनोरंजन:</strong> सनसनी और अपुष्ट अफवाहों से दूर संतुलित रिपोर्टिंग।</li>
  <li><strong>वित्तीय कैलकुलेटर:</strong> EMI, SIP, PPF, SSY, SCSS, NSC, आयकर, GST, HRA, ग्रेच्युटी, चक्रवृद्धि ब्याज और मुद्रास्फीति के मुफ़्त ब्राउज़र-आधारित कैलकुलेटर।</li>
</ul>

<h2>पारदर्शिता व नीतियाँ</h2>
<p>हमारे <a href="/author/">Team IndiDesk लेखक प्रोफ़ाइल</a>, <a href="/editor/">प्रधान संपादक प्रोफ़ाइल</a>, <a href="/ownership/">स्वामित्व व वित्तपोषण प्रकटीकरण</a>, <a href="/editorial-policy/">संपादकीय नीति</a>, <a href="/fact-checking-policy/">फ़ैक्ट-चेकिंग नीति</a> और <a href="/corrections-policy/">सुधार नीति</a> देखें। IndiDesk किसी भी सरकारी मंत्रालय, भर्ती बोर्ड, बैंक या राजनीतिक दल से संबद्ध नहीं है।</p>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "AboutPage",
                "@id": f"{SITE_URL}/about/#page",
                "url": f"{SITE_URL}/about/",
                "name": "About Us – IndiDesk.in",
                "inLanguage": ["en-IN", "hi-IN"],
                "about": {"@id": f"{SITE_URL}/#organization"},
                "mainEntity": {"@id": f"{SITE_URL}/#organization"},
            },
            {"@context": "https://schema.org", **ORG_ENTITY},
            {"@context": "https://schema.org", **EDITOR_ENTITY},
        ],
    )

    # 2. Team IndiDesk Author Profile (/author/)
    render_page(
        slug="author",
        title_en="Team IndiDesk – Author Profile",
        title_hi="Team IndiDesk – लेखक प्रोफ़ाइल",
        meta_desc="Team IndiDesk is the collective editorial byline of IndiDesk.in, overseen by Founder and Editor-in-Chief Mr. Nayak.",
        body_en="""<span class="eeat-badge">Collective Editorial Byline</span>
<p><strong>Team IndiDesk</strong> is the collective editorial byline used for news briefs, policy explainers, personal finance guides, government scheme summaries, technology updates, sports reports, entertainment coverage, and educational guides published on <strong>IndiDesk (indidesk.in)</strong>.</p>

<h2>Editorial Oversight</h2>
<p>IndiDesk does not invent individual journalist profiles or fictional staff names. All articles carrying the <strong>Team IndiDesk</strong> byline are overseen and approved by <a href="/editor/"><strong>Mr. Nayak</strong></a>, Founder and Editor-in-Chief, under our mandatory manual editorial review process before publication.</p>

<table class="eeat-facts">
  <tr><th>Byline Name</th><td>Team IndiDesk</td></tr>
  <tr><th>Editor-in-Chief</th><td><a href="/editor/">Mr. Nayak</a></td></tr>
  <tr><th>Publication</th><td><a href="/">IndiDesk (indidesk.in)</a></td></tr>
  <tr><th>Languages</th><td>English and Hindi</td></tr>
  <tr><th>Location</th><td>India</td></tr>
  <tr><th>Editorial Contact</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
</table>

<h2>Coverage Areas</h2>
<ul>
  <li>Indian and international news &amp; politics</li>
  <li>Personal finance, banking, taxation &amp; RBI circulars</li>
  <li>Government schemes &amp; official recruitment verification guides</li>
  <li>Technology, sports, entertainment &amp; educational guides</li>
</ul>

<h2>How Content Is Reviewed</h2>
<p>Before publication, drafts prepared by Team IndiDesk are checked against primary official sources (such as <code>.gov.in</code>, <code>.nic.in</code>, <code>rbi.org.in</code>, <code>pib.gov.in</code>, and credible news agencies), reviewed for neutral wording and accurate English/Hindi translations, and manually approved for publication. Read our <a href="/editorial-policy/">Editorial Policy</a>, <a href="/fact-checking-policy/">Fact-Checking Policy</a>, and <a href="/corrections-policy/">Corrections Policy</a>.</p>
<p>Browse all published articles in our <a href="/article/">article archive</a>.</p>""",
        body_hi="""<span class="eeat-badge">सामूहिक संपादकीय बायलाइन</span>
<p><strong>Team IndiDesk</strong> वह सामूहिक संपादकीय नाम (बायलाइन) है जिसका उपयोग <strong>IndiDesk (indidesk.in)</strong> पर प्रकाशित समाचारों, नीति विश्लेषणों, पर्सनल फ़ाइनेंस गाइड, सरकारी योजनाओं, प्रौद्योगिकी, खेल, मनोरंजन और शैक्षिक लेखों के लिए किया जाता है।</p>

<h2>संपादकीय देखरेख</h2>
<p>IndiDesk किसी भी काल्पनिक पत्रकार या स्टाफ़ सदस्य का नाम नहीं बनाता। <strong>Team IndiDesk</strong> बायलाइन से प्रकाशित सभी लेख प्रकाशन से पहले संस्थापक व प्रधान संपादक <a href="/editor/"><strong>श्री नायक (Mr. Nayak)</strong></a> की देखरेख और मैनुअल संपादकीय स्वीकृति से गुजरते हैं।</p>

<table class="eeat-facts">
  <tr><th>बायलाइन नाम</th><td>Team IndiDesk</td></tr>
  <tr><th>प्रधान संपादक</th><td><a href="/editor/">श्री नायक</a></td></tr>
  <tr><th>प्रकाशन</th><td><a href="/">IndiDesk (indidesk.in)</a></td></tr>
  <tr><th>भाषाएँ</th><td>अंग्रेज़ी और हिंदी</td></tr>
  <tr><th>स्थान</th><td>भारत</td></tr>
  <tr><th>संपादकीय संपर्क</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
</table>

<h2>कवरेज क्षेत्र</h2>
<ul>
  <li>भारत और अंतर्राष्ट्रीय समाचार व राजनीति</li>
  <li>पर्सनल फ़ाइनेंस, बैंकिंग, टैक्सेशन व RBI परिपत्र</li>
  <li>सरकारी योजनाएँ व आधिकारिक भर्ती सत्यापन गाइड</li>
  <li>प्रौद्योगिकी, खेल, मनोरंजन व शैक्षिक गाइड</li>
</ul>

<h2>समीक्षा प्रक्रिया</h2>
<p>प्रकाशन से पहले हर ड्राफ़्ट की आधिकारिक व विश्वसनीय स्रोतों से जाँच, निष्पक्ष भाषा, सटीक अंग्रेज़ी-हिंदी अनुवाद और मैनुअल संपादकीय स्वीकृति की जाती है। अधिक जानकारी के लिए <a href="/editorial-policy/">संपादकीय नीति</a>, <a href="/fact-checking-policy/">फ़ैक्ट-चेकिंग नीति</a> और <a href="/corrections-policy/">सुधार नीति</a> देखें। सभी लेख <a href="/article/">लेख संग्रह</a> में पढ़ें।</p>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "ProfilePage",
                "@id": f"{SITE_URL}/author/#page",
                "url": f"{SITE_URL}/author/",
                "name": "Team IndiDesk – Author Profile",
                "inLanguage": ["en-IN", "hi-IN"],
                "mainEntity": {"@id": f"{SITE_URL}/author/#team"},
            },
            {"@context": "https://schema.org", **TEAM_ENTITY},
            {"@context": "https://schema.org", **ORG_ENTITY},
        ],
    )

    # 3. Founder & Editor-in-Chief Profile (/editor/) — STRICTLY TEXT-ONLY, NO PHOTO
    render_page(
        slug="editor",
        title_en="Mr. Nayak – Founder & Editor-in-Chief",
        title_hi="श्री नायक – संस्थापक एवं प्रधान संपादक",
        meta_desc="Mr. Nayak is the Founder and Editor-in-Chief of IndiDesk, overseeing editorial quality and approvals.",
        body_en="""<span class="eeat-badge">Founder &amp; Editor-in-Chief · Text-Only Profile</span>
<p>Mr. Nayak is the Founder and Editor-in-Chief of IndiDesk.</p>
<p>He oversees editorial quality, factual accuracy and content approval at IndiDesk.</p>
<p>He is committed to providing accurate, impartial and accessible information to readers in English and Hindi.</p>

<h2>Profile Summary</h2>
<table class="eeat-facts">
  <tr><th>Name</th><td>Mr. Nayak</td></tr>
  <tr><th>Role</th><td>Owner, Founder &amp; Editor-in-Chief, IndiDesk</td></tr>
  <tr><th>Areas of Oversight</th><td>Editorial quality, factual accuracy, source verification &amp; pre-publication approval</td></tr>
  <tr><th>Languages</th><td>English and Hindi</td></tr>
  <tr><th>Operating Location</th><td>India</td></tr>
  <tr><th>Editorial Contact</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
</table>

<h2>Editorial Responsibility</h2>
<p>Every article published on IndiDesk under the collective <a href="/author/">Team IndiDesk</a> byline requires manual editorial review and approval before publication. IndiDesk operates independently, is self-funded, currently earns no revenue, and holds no political affiliation.</p>
<p>To submit feedback, editorial inquiries, or factual correction requests, email <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>. See our <a href="/ownership/">Ownership &amp; Funding Disclosure</a>, <a href="/editorial-policy/">Editorial Policy</a>, and <a href="/corrections-policy/">Corrections Policy</a>.</p>""",
        body_hi="""<span class="eeat-badge">संस्थापक एवं प्रधान संपादक · केवल पाठ प्रोफ़ाइल</span>
<p>श्री नायक (Mr. Nayak) IndiDesk के संस्थापक और प्रधान संपादक हैं।</p>
<p>वे IndiDesk में संपादकीय गुणवत्ता, तथ्यात्मक सटीकता और प्रकाशन से पूर्व सामग्री स्वीकृति की देखरेख करते हैं।</p>
<p>वे अंग्रेज़ी और हिंदी में पाठकों को सटीक, निष्पक्ष और सुलभ जानकारी उपलब्ध कराने के लिए प्रतिबद्ध हैं।</p>

<h2>प्रोफ़ाइल सारांश</h2>
<table class="eeat-facts">
  <tr><th>नाम</th><td>श्री नायक (Mr. Nayak)</td></tr>
  <tr><th>भूमिका</th><td>स्वामी, संस्थापक एवं प्रधान संपादक, IndiDesk</td></tr>
  <tr><th>मुख्य दायित्व</th><td>संपादकीय गुणवत्ता, तथ्यात्मक जाँच, स्रोत सत्यापन एवं प्रकाशन स्वीकृति</td></tr>
  <tr><th>भाषाएँ</th><td>अंग्रेज़ी और हिंदी</td></tr>
  <tr><th>संचालन स्थान</th><td>भारत</td></tr>
  <tr><th>संपादकीय संपर्क</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
</table>

<h2>संपादकीय ज़िम्मेदारी</h2>
<p><a href="/author/">Team IndiDesk</a> बायलाइन से प्रकाशित हर लेख प्रकाशन से पहले मैनुअल संपादकीय समीक्षा और स्वीकृति से गुजरता है। IndiDesk स्वतंत्र, स्व-वित्तपोषित और गैर-राजनीतिक प्लेटफ़ॉर्म है। सुधार या संपादकीय प्रश्नों के लिए <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a> पर संपर्क करें।</p>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "ProfilePage",
                "@id": f"{SITE_URL}/editor/#page",
                "url": f"{SITE_URL}/editor/",
                "name": "Mr. Nayak – Founder & Editor-in-Chief",
                "inLanguage": ["en-IN", "hi-IN"],
                "mainEntity": {"@id": f"{SITE_URL}/editor/#person"},
            },
            {"@context": "https://schema.org", **EDITOR_ENTITY},
            {"@context": "https://schema.org", **ORG_ENTITY},
        ],
    )

    # 4. Ownership & Funding Disclosure (/ownership/)
    render_page(
        slug="ownership",
        title_en="Ownership & Funding Disclosure",
        title_hi="स्वामित्व एवं वित्तपोषण प्रकटीकरण",
        meta_desc="Ownership and funding disclosure for IndiDesk (indidesk.in): independently owned by Mr. Nayak, self-funded, no current revenue, and no political affiliation.",
        body_en=f"""<p><strong>Last Updated:</strong> {LAST_UPDATED_EN}</p>
<p>IndiDesk (<strong>indidesk.in</strong>) publishes this disclosure so readers always know who owns, operates, and funds the platform.</p>

<table class="eeat-facts">
  <tr><th>Owner &amp; Founder</th><td><a href="/editor/">Mr. Nayak</a></td></tr>
  <tr><th>Editor-in-Chief</th><td><a href="/editor/">Mr. Nayak</a></td></tr>
  <tr><th>Ownership Structure</th><td>Independent (individual ownership)</td></tr>
  <tr><th>Funding Model</th><td>Self-funded</td></tr>
  <tr><th>Current Revenue</th><td>None</td></tr>
  <tr><th>Political Affiliation</th><td>None</td></tr>
  <tr><th>Government Affiliation</th><td>None (not affiliated with any government ministry, bank, or recruitment board)</td></tr>
  <tr><th>Operating Location</th><td>India</td></tr>
  <tr><th>Contact Email</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
</table>

<h2>Editorial Independence</h2>
<p>Because IndiDesk is independently owned and self-funded with no political affiliation and no current commercial revenue, our editorial decisions are not directed by political parties, corporate sponsors, or advertisers. If advertising or sponsorship is enabled in the future, paid placements will be clearly labelled and strictly separated from editorial coverage.</p>

<h2>Questions &amp; Transparency Inquiries</h2>
<p>For questions about ownership, funding, or editorial independence, email <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>.</p>""",
        body_hi=f"""<p><strong>अंतिम अद्यतन:</strong> {LAST_UPDATED_HI}</p>
<p>IndiDesk (<strong>indidesk.in</strong>) यह प्रकटीकरण पाठकों की पारदर्शिता के लिए प्रकाशित करता है ताकि यह स्पष्ट रहे कि प्लेटफ़ॉर्म का स्वामी कौन है और इसका संचालन व वित्तपोषण कैसे होता है।</p>

<table class="eeat-facts">
  <tr><th>स्वामी व संस्थापक</th><td><a href="/editor/">श्री नायक (Mr. Nayak)</a></td></tr>
  <tr><th>प्रधान संपादक</th><td><a href="/editor/">श्री नायक</a></td></tr>
  <tr><th>स्वामित्व संरचना</th><td>स्वतंत्र (व्यक्तिगत स्वामित्व)</td></tr>
  <tr><th>वित्तपोषण मॉडल</th><td>स्व-वित्तपोषित (Self-funded)</td></tr>
  <tr><th>वर्तमान राजस्व</th><td>कोई नहीं (शून्य)</td></tr>
  <tr><th>राजनीतिक संबद्धता</th><td>कोई नहीं</td></tr>
  <tr><th>सरकारी संबद्धता</th><td>कोई नहीं (किसी मंत्रालय, बैंक या भर्ती बोर्ड से संबद्ध नहीं)</td></tr>
  <tr><th>संचालन स्थान</th><td>भारत</td></tr>
  <tr><th>संपर्क ईमेल</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
</table>

<h2>संपादकीय स्वतंत्रता</h2>
<p>IndiDesk स्वतंत्र और स्व-वित्तपोषित है तथा इसकी कोई राजनीतिक संबद्धता या वर्तमान वाणिज्यिक राजस्व नहीं है। यदि भविष्य में विज्ञापन जोड़े जाते हैं, तो उन्हें स्पष्ट रूप से विज्ञापन के रूप में चिह्नित किया जाएगा और संपादकीय सामग्री से अलग रखा जाएगा।</p>

<h2>संपर्क</h2>
<p>स्वामित्व या वित्तपोषण संबंधी किसी भी प्रश्न के लिए <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a> पर ईमेल करें।</p>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "@id": f"{SITE_URL}/ownership/#page",
                "url": f"{SITE_URL}/ownership/",
                "name": "Ownership & Funding Disclosure – IndiDesk.in",
                "inLanguage": ["en-IN", "hi-IN"],
                "about": {"@id": f"{SITE_URL}/#organization"},
            },
            {"@context": "https://schema.org", **ORG_ENTITY},
        ],
    )

    # 5. Editorial Policy (/editorial-policy/)
    render_page(
        slug="editorial-policy",
        title_en="Editorial Policy",
        title_hi="संपादकीय नीति",
        meta_desc="IndiDesk editorial standards: manual editorial review before publication, source verification, political neutrality, authentic photo licensing, and bilingual clarity.",
        body_en=f"""<p><strong>Last Updated:</strong> {LAST_UPDATED_EN}</p>
<p>At <strong>IndiDesk (indidesk.in)</strong> — <em>Fast. Verified. Fearless News.</em> — factual accuracy, independence, and reader trust guide every article we publish in English and Hindi.</p>

<h2>1. Independence, Ownership &amp; Neutrality</h2>
<p>IndiDesk is independently owned, self-funded, holds no political affiliation, and currently generates no revenue. We maintain neutral, balanced language across political, economic, and social coverage. See our <a href="/ownership/">Ownership &amp; Funding Disclosure</a>.</p>

<h2>2. Manual Editorial Review &amp; Byline Transparency</h2>
<p>Every article published on IndiDesk requires <strong>manual editorial review and approval before publication</strong>, overseen by Founder and Editor-in-Chief <a href="/editor/">Mr. Nayak</a>. Articles use the collective byline <a href="/author/">Team IndiDesk</a>; we do not invent individual journalists or staff profiles.</p>

<h2>3. Content Types &amp; Standards</h2>
<ul>
  <li><strong>News Reporting:</strong> Concise, factual reporting based on official announcements and credible news sources. Opinion, analysis, and educational explainers are clearly distinguished from news reports.</li>
  <li><strong>Personal Finance &amp; Taxation:</strong> Practical explanations grounded in official circulars (RBI, Income Tax Department, Finance Ministry, NSI). We never promise guaranteed financial returns and include relevant disclaimers.</li>
  <li><strong>Government Schemes &amp; Job Guides:</strong> Verified against official <code>.gov.in</code>, <code>.nic.in</code>, and recruitment-board portals with direct official links wherever available.</li>
  <li><strong>Bilingual Accuracy:</strong> Both English and Hindi versions are reviewed to preserve accurate meaning, numbers, names, and dates.</li>
  <li><strong>Originality:</strong> We do not plagiarize, copy articles verbatim, fabricate quotes/statistics, or use misleading clickbait headlines.</li>
</ul>

<h2>4. Photographs, Thumbnails &amp; Copyright</h2>
<p>For real-world news involving specific people, institutions, or events, we prioritize genuine, legally usable photographs (such as properly licensed Wikimedia Commons images or authorized press/official photographs) with required credits and license links. We do not generate fake photographs of public figures to depict real events, do not assume Google Images results are free to use, and do not upscale low-resolution images. For conceptual guides and evergreen explainers where no licensed photo applies, we use clean contextual illustrations.</p>

<h2>5. Future Advertising Separation</h2>
<p>IndiDesk currently has no advertising revenue. Whenever ads are enabled in the future, they will be clearly distinguished from editorial content and will never influence reporting or calculator outputs.</p>

<h2>6. Corrections &amp; Contact</h2>
<p>Read our <a href="/fact-checking-policy/">Fact-Checking Policy</a> and <a href="/corrections-policy/">Corrections Policy</a>, or contact the editorial desk at <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>.</p>""",
        body_hi=f"""<p><strong>अंतिम अद्यतन:</strong> {LAST_UPDATED_HI}</p>
<p><strong>IndiDesk (indidesk.in)</strong> में तथ्यात्मक सटीकता, स्वतंत्रता और पाठक विश्वास हर अंग्रेज़ी व हिंदी लेख का आधार हैं।</p>

<h2>1. स्वतंत्रता, स्वामित्व व निष्पक्षता</h2>
<p>IndiDesk स्वतंत्र, स्व-वित्तपोषित और गैर-राजनीतिक है तथा वर्तमान में इसका कोई राजस्व नहीं है। हम सभी राजनीतिक, आर्थिक और सामाजिक खबरों में निष्पक्ष व संतुलित भाषा का पालन करते हैं। देखें <a href="/ownership/">स्वामित्व व वित्तपोषण प्रकटीकरण</a>।</p>

<h2>2. मैनुअल संपादकीय समीक्षा व बायलाइन पारदर्शिता</h2>
<p>IndiDesk पर प्रकाशित प्रत्येक लेख के लिए प्रकाशन से पहले <strong>मैनुअल संपादकीय समीक्षा और स्वीकृति</strong> आवश्यक है, जिसकी देखरेख संस्थापक व प्रधान संपादक <a href="/editor/">श्री नायक (Mr. Nayak)</a> करते हैं। सभी लेख <a href="/author/">Team IndiDesk</a> सामूहिक बायलाइन से प्रकाशित होते हैं; हम काल्पनिक पत्रकारों के नाम नहीं बनाते।</p>

<h2>3. सामग्री मानक</h2>
<ul>
  <li><strong>समाचार रिपोर्टिंग:</strong> आधिकारिक घोषणाओं और विश्वसनीय स्रोतों पर आधारित तथ्यपरक ख़बरें। समाचार, विश्लेषण और शैक्षिक गाइड को स्पष्ट रूप से अलग रखा जाता है।</li>
  <li><strong>फ़ाइनेंस व टैक्सेशन:</strong> RBI, आयकर विभाग, वित्त मंत्रालय व NSI के आधिकारिक परिपत्रों पर आधारित जानकारी। हम कभी भी गारंटीड वित्तीय रिटर्न का वादा नहीं करते।</li>
  <li><strong>योजनाएँ व भर्ती गाइड:</strong> आधिकारिक <code>.gov.in</code> व <code>.nic.in</code> पोर्टलों से सत्यापित जानकारी व सीधे लिंक।</li>
  <li><strong>द्विभाषी सटीकता:</strong> अंग्रेज़ी और हिंदी दोनों संस्करणों में तथ्यों, नामों, तिथियों और आँकड़ों की समानता जाँची जाती है।</li>
  <li><strong>मौलिकता:</strong> नकल, काल्पनिक उद्धरण/आँकड़े या भ्रामक क्लिकबेट शीर्षकों का उपयोग सख़्त वर्जित है।</li>
</ul>

<h2>4. फ़ोटोग्राफ़, थंबनेल और कॉपीराइट</h2>
<p>वास्तविक व्यक्तियों या घटनाओं से जुड़ी ख़बरों के लिए हम कानूनी रूप से उपयोग योग्य वास्तविक तस्वीरों (जैसे उचित लाइसेंस वाली Wikimedia Commons या अधिकृत तस्वीरें) को प्राथमिकता देते हैं और आवश्यक क्रेडिट देते हैं। हम वास्तविक ख़बरों के लिए सार्वजनिक हस्तियों की नकली छवियाँ नहीं बनाते। शैक्षिक व सामान्य गाइड के लिए स्वच्छ प्रासंगिक चित्रण का उपयोग किया जाता है।</p>

<h2>5. संपर्क व सुधार</h2>
<p>हमारी <a href="/fact-checking-policy/">फ़ैक्ट-चेकिंग नीति</a> और <a href="/corrections-policy/">सुधार नीति</a> देखें, या <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a> पर संपर्क करें।</p>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "@id": f"{SITE_URL}/editorial-policy/#page",
                "url": f"{SITE_URL}/editorial-policy/",
                "name": "Editorial Policy – IndiDesk.in",
                "inLanguage": ["en-IN", "hi-IN"],
                "about": {"@id": f"{SITE_URL}/#organization"},
            },
            {"@context": "https://schema.org", **ORG_ENTITY},
        ],
    )

    # 6. Fact-Checking Policy (/fact-checking-policy/)
    render_page(
        slug="fact-checking-policy",
        title_en="Fact-Checking Policy",
        title_hi="फ़ैक्ट-चेकिंग नीति",
        meta_desc="How IndiDesk verifies facts, names, dates, statistics, official government notices, RBI rules, and news sources in English and Hindi before publication.",
        body_en=f"""<p><strong>Last Updated:</strong> {LAST_UPDATED_EN}</p>
<p>IndiDesk applies a primary-source-first verification standard before any news update, finance explainer, scheme guide, or job portal checklist is approved for publication.</p>

<h2>1. Authoritative Source Hierarchy</h2>
<ul>
  <li><strong>Official &amp; Government Sources:</strong> Press Information Bureau (<code>pib.gov.in</code>), Reserve Bank of India (<code>rbi.org.in</code>), Income Tax Department (<code>incometax.gov.in</code>), Parliament of India (<code>sansad.in</code>), Election Commission (<code>eci.gov.in</code>), National Savings Institute, and official ministry/recruitment portals.</li>
  <li><strong>Independent Credible Reporting:</strong> Established news agencies (PTI, ANI, Reuters) and recognized national newsrooms are cross-checked whenever primary releases are not yet published.</li>
  <li><strong>Disputed or Unverified Claims:</strong> Claims lacking reliable confirmation, serious allegations, or conflicting financial figures are held back from publication until verified.</li>
</ul>

<h2>2. Pre-Publication Checklist</h2>
<ol>
  <li>Verify names, designations, dates, locations, statistics, and direct quotations.</li>
  <li>Confirm relevant official source links work and point directly to the cited notice or report.</li>
  <li>Check English and Hindi versions side by side for numerical and factual consistency.</li>
  <li>Include clear context and disclaimers where financial rules, tax slabs, or scheme eligibility may change.</li>
  <li>Complete manual editorial review and approval overseen by <a href="/editor/">Mr. Nayak</a> (Founder &amp; Editor-in-Chief).</li>
</ol>

<h2>3. Image Verification</h2>
<p>Before attaching a photograph, we confirm that it depicts the correct person, institution, or location, check its copyright/licensing terms, label archival photos clearly, and include source credit where required.</p>

<h2>4. Request a Verification or Report an Error</h2>
<p>Email <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a> with the article URL and supporting primary source. See our <a href="/corrections-policy/">Corrections Policy</a>.</p>""",
        body_hi=f"""<p><strong>अंतिम अद्यतन:</strong> {LAST_UPDATED_HI}</p>
<p>IndiDesk पर किसी भी समाचार, फ़ाइनेंस गाइड, योजना या भर्ती संबंधी लेख की प्रकाशन स्वीकृति से पहले प्राथमिक स्रोत सत्यापन मानक लागू किया जाता है।</p>

<h2>1. स्रोत प्राथमिकता</h2>
<ul>
  <li><strong>आधिकारिक व सरकारी स्रोत:</strong> PIB (<code>pib.gov.in</code>), RBI (<code>rbi.org.in</code>), आयकर विभाग (<code>incometax.gov.in</code>), संसद (<code>sansad.in</code>), चुनाव आयोग (<code>eci.gov.in</code>), NSI और आधिकारिक भर्ती पोर्टल।</li>
  <li><strong>विश्वसनीय समाचार स्रोत:</strong> जहां प्राथमिक प्रेस विज्ञप्ति उपलब्ध न हो, वहाँ PTI, ANI, Reuters व स्थापित राष्ट्रीय समाचार माध्यमों से क्रॉस-चेक किया जाता है।</li>
  <li><strong>अपुष्ट या विवादित दावे:</strong> विश्वसनीय पुष्टि के बिना गंभीर आरोप, अफवाहें या परस्पर विरोधी वित्तीय आँकड़े प्रकाशित नहीं किए जाते।</li>
</ul>

<h2>2. प्रकाशन-पूर्व जाँच सूची</h2>
<ol>
  <li>नाम, पद, तिथियों, स्थानों, आँकड़ों और उद्धरणों की पुष्टि।</li>
  <li>आधिकारिक स्रोत लिंक की कार्यक्षमता और प्रासंगिकता की जाँच।</li>
  <li>अंग्रेज़ी और हिंदी संस्करणों में तथ्यों व आँकड़ों की समानता।</li>
  <li>वित्तीय नियमों या योजनाओं से जुड़ी उचित अस्वीकरण टिप्पणी।</li>
  <li>प्रधान संपादक <a href="/editor/">श्री नायक</a> की देखरेख में मैनुअल संपादकीय समीक्षा व स्वीकृति।</li>
</ol>

<h2>3. सत्यापन अनुरोध</h2>
<p>किसी भी तथ्य की जाँच या त्रुटि रिपोर्ट करने के लिए लेख का URL और प्राथमिक स्रोत <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a> पर भेजें। देखें हमारी <a href="/corrections-policy/">सुधार नीति</a>।</p>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "@id": f"{SITE_URL}/fact-checking-policy/#page",
                "url": f"{SITE_URL}/fact-checking-policy/",
                "name": "Fact-Checking Policy – IndiDesk.in",
                "inLanguage": ["en-IN", "hi-IN"],
                "about": {"@id": f"{SITE_URL}/#organization"},
            },
            {"@context": "https://schema.org", **ORG_ENTITY},
        ],
    )

    # 7. Corrections Policy (/corrections-policy/)
    render_page(
        slug="corrections-policy",
        title_en="Corrections Policy",
        title_hi="सुधार नीति",
        meta_desc="Submit factual correction requests to IndiDesk at indidesk28@gmail.com. Verified errors receive transparent correction notes, updated dates, and preserved URLs.",
        body_en=f"""<p><strong>Last Updated:</strong> {LAST_UPDATED_EN}</p>
<p>At <strong>IndiDesk (indidesk.in)</strong>, accuracy comes before speed. Whenever an error is identified in our English or Hindi reporting, finance guides, scheme details, official links, or calculator formulas, we investigate and correct verified inaccuracies promptly and transparently.</p>

<h2>1. How to Submit a Correction Request</h2>
<p>Email <a href="mailto:indidesk28@gmail.com"><strong>indidesk28@gmail.com</strong></a> with:</p>
<ul>
  <li>The exact article or calculator URL on <code>indidesk.in</code>.</li>
  <li>The specific sentence, figure, date, image, or link that appears inaccurate.</li>
  <li>A credible or official source supporting the correction (if available).</li>
</ul>

<h2>2. How We Handle Corrections</h2>
<ol>
  <li><strong>Investigation:</strong> Every correction request is reviewed against primary official sources or credible reporting.</li>
  <li><strong>Prompt Fix:</strong> Verified errors are corrected across both English and Hindi versions of the page.</li>
  <li><strong>Transparent Correction Note:</strong> For significant factual changes, we display a clear correction note explaining what was updated and why.</li>
  <li><strong>Accurate Modification Date:</strong> We update the article's visible "Updated" date and structured-data <code>dateModified</code> field.</li>
  <li><strong>Preserved URL:</strong> We preserve the original article URL so bookmarks, references, and search records stay intact.</li>
</ol>
<p>IndiDesk never silently alters major factual claims. Minor spelling, punctuation, or formatting fixes may be updated without a formal correction note.</p>

<h2>3. Response Target</h2>
<p>We aim to acknowledge correction requests within 24–48 business hours via <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>.</p>""",
        body_hi=f"""<p><strong>अंतिम अद्यतन:</strong> {LAST_UPDATED_HI}</p>
<p><strong>IndiDesk (indidesk.in)</strong> में गति से अधिक सटीकता को महत्व दिया जाता है। हमारे अंग्रेज़ी या हिंदी लेखों, फ़ाइनेंस गाइड, योजनाओं, आधिकारिक लिंक या कैलकुलेटर फ़ॉर्मूलों में कोई त्रुटि मिलने पर हम उसकी जाँच कर पारदर्शी रूप से सुधार करते हैं।</p>

<h2>1. सुधार अनुरोध कैसे भेजें</h2>
<p><a href="mailto:indidesk28@gmail.com"><strong>indidesk28@gmail.com</strong></a> पर निम्न जानकारी के साथ ईमेल भेजें:</p>
<ul>
  <li><code>indidesk.in</code> पर संबंधित लेख या कैलकुलेटर का सटीक URL।</li>
  <li>वह वाक्य, आँकड़ा, तिथि, चित्र या लिंक जिसमें त्रुटि प्रतीत होती है।</li>
  <li>समर्थन में आधिकारिक या विश्वसनीय स्रोत (यदि उपलब्ध हो)।</li>
</ul>

<h2>2. सुधार की प्रक्रिया</h2>
<ol>
  <li>प्राथमिक आधिकारिक स्रोतों से प्रत्येक अनुरोध की जाँच की जाती है।</li>
  <li>सत्यापित त्रुटियों को अंग्रेज़ी और हिंदी दोनों संस्करणों में तुरंत सुधारा जाता है।</li>
  <li>महत्वपूर्ण तथ्यात्मक सुधारों पर स्पष्ट <strong>सुधार नोट (Correction Note)</strong> जोड़ा जाता है।</li>
  <li>लेख की <strong>अद्यतन तिथि</strong> और <code>dateModified</code> मेटाडेटा को सही रूप से अपडेट किया जाता है।</li>
  <li>मूल लेख का URL सुरक्षित रखा जाता है।</li>
</ol>
<p>हम किसी भी बड़े तथ्यात्मक दावे को चुपचाप नहीं बदलते। साधारण वर्तनी या फ़ॉर्मेटिंग सुधार बिना नोट के किए जा सकते हैं।</p>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "@id": f"{SITE_URL}/corrections-policy/#page",
                "url": f"{SITE_URL}/corrections-policy/",
                "name": "Corrections Policy – IndiDesk.in",
                "inLanguage": ["en-IN", "hi-IN"],
                "about": {"@id": f"{SITE_URL}/#organization"},
            },
            {"@context": "https://schema.org", **ORG_ENTITY},
        ],
    )

    # 8. Contact Us (/contact/)
    render_page(
        slug="contact",
        title_en="Contact Us",
        title_hi="संपर्क करें",
        meta_desc="Contact IndiDesk (indidesk.in) for editorial inquiries, factual corrections, feedback, or general questions at indidesk28@gmail.com. Operating from India.",
        body_en="""<p>Have an editorial question, factual correction request, suggestion, or general inquiry for <strong>IndiDesk (indidesk.in)</strong>? Reach us directly by email.</p>

<h2>Contact Details</h2>
<table class="eeat-facts">
  <tr><th>Official Contact Email</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
  <tr><th>Editorial &amp; Corrections Email</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
  <tr><th>Editor-in-Chief</th><td><a href="/editor/">Mr. Nayak</a> (Founder &amp; Editor-in-Chief)</td></tr>
  <tr><th>Website</th><td><a href="https://indidesk.in/">https://indidesk.in/</a></td></tr>
  <tr><th>Operating Location</th><td>India</td></tr>
  <tr><th>Languages</th><td>English and Hindi</td></tr>
  <tr><th>Response Target</th><td>We aim to respond within 24–48 business hours.</td></tr>
</table>

<h2>When to Reach Out</h2>
<ul>
  <li><strong>Corrections &amp; Fact-Checks:</strong> Share the exact URL and supporting official link so we can verify and update the article promptly (see our <a href="/corrections-policy/">Corrections Policy</a>).</li>
  <li><strong>Editorial Inquiries &amp; Feedback:</strong> Suggestions on topics, policy explainers, or English/Hindi clarity.</li>
  <li><strong>Calculator Requests:</strong> Suggest useful Indian personal finance or everyday utility calculators.</li>
  <li><strong>Copyright or Image Credits:</strong> Notify us immediately if you believe an image attribution or license needs review.</li>
</ul>""",
        body_hi="""<p><strong>IndiDesk (indidesk.in)</strong> के लिए कोई संपादकीय प्रश्न, तथ्यात्मक सुधार अनुरोध, सुझाव या सामान्य जानकारी चाहिए? हमें सीधे ईमेल करें।</p>

<h2>संपर्क विवरण</h2>
<table class="eeat-facts">
  <tr><th>आधिकारिक संपर्क ईमेल</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
  <tr><th>संपादकीय व सुधार ईमेल</th><td><a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a></td></tr>
  <tr><th>प्रधान संपादक</th><td><a href="/editor/">श्री नायक (Mr. Nayak)</a> (संस्थापक एवं प्रधान संपादक)</td></tr>
  <tr><th>वेबसाइट</th><td><a href="https://indidesk.in/">https://indidesk.in/</a></td></tr>
  <tr><th>संचालन स्थान</th><td>भारत</td></tr>
  <tr><th>भाषाएँ</th><td>अंग्रेज़ी और हिंदी</td></tr>
  <tr><th>प्रतिक्रिया समय</th><td>24–48 कार्य घंटों में उत्तर देने का प्रयास।</td></tr>
</table>

<h2>कब संपर्क करें</h2>
<ul>
  <li><strong>सुधार व फ़ैक्ट-चेक:</strong> सटीक URL और समर्थक आधिकारिक लिंक भेजें (देखें <a href="/corrections-policy/">सुधार नीति</a>)।</li>
  <li><strong>संपादकीय सुझाव:</strong> नए विषयों या अंग्रेज़ी/हिंदी स्पष्टता के लिए सुझाव।</li>
  <li><strong>कैलकुलेटर अनुरोध:</strong> उपयोगी भारतीय वित्तीय या दैनिक कैलकुलेटर सुझाएँ।</li>
  <li><strong>कॉपीराइट / चित्र क्रेडिट:</strong> किसी भी छवि क्रेडिट या लाइसेंस समीक्षा के लिए तुरंत सूचित करें।</li>
</ul>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "ContactPage",
                "@id": f"{SITE_URL}/contact/#page",
                "url": f"{SITE_URL}/contact/",
                "name": "Contact Us – IndiDesk.in",
                "inLanguage": ["en-IN", "hi-IN"],
                "mainEntity": {"@id": f"{SITE_URL}/#organization"},
            },
            {"@context": "https://schema.org", **ORG_ENTITY},
        ],
    )

    # 9. Privacy Policy (/privacy-policy/)
    render_page(
        slug="privacy-policy",
        title_en="Privacy Policy",
        title_hi="गोपनीयता नीति",
        meta_desc="IndiDesk Privacy Policy: browser-only calculators, consent-based Google Analytics, opt-in push alerts, no current ad revenue, and privacy contact details.",
        body_en=f"""<p><strong>Last Updated:</strong> December 28, 2026</p>
<p>At <strong>IndiDesk (https://indidesk.in)</strong>, respecting reader privacy is fundamental. This policy describes accurately how data is handled on our site today.</p>

<h2>1. Information We Collect</h2>
<p>You can read articles and use all browser-based calculators without creating an account or submitting personal details. All calculator inputs (loan amount, salary, tax figures, investment values, dates) are calculated locally in your browser and are <strong>not</strong> sent to or stored on IndiDesk servers.</p>
<p>If you email us at <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>, we receive your email address and message solely to respond to your inquiry or correction request.</p>

<h2>2. Browser Preferences &amp; Push Notifications</h2>
<ul>
  <li><strong>Language Preference:</strong> We store your selected language (English or Hindi) in browser <code>localStorage</code> so pages stay in your preferred language.</li>
  <li><strong>Optional Push Notifications:</strong> If you explicitly click <em>Allow Alerts</em>, browser push notifications are delivered via OneSignal (a third-party push service). Prompts are opt-in only, and you can unsubscribe anytime through your browser settings.</li>
</ul>

<h2>3. Google Analytics (Optional)</h2>
<p>With your permission, we use Google Analytics 4 to understand page views, traffic sources, approximate location, device/browser characteristics, and general site engagement. Google may set analytics cookies such as <code>_ga</code> and <code>_ga_*</code> and process technical visit data. Google Analytics does not load unless you choose Allow analytics. We do not send calculator inputs, form contents, or URL query strings to Analytics; advertising personalization is disabled.</p>
<p>IndiDesk remembers your analytics choice in browser <code>localStorage</code>. Select Decline analytics or change your choice at any time using Analytics preferences in the footer. Declining never prevents access to the website or calculators. See <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from websites that use its services</a> for more information.</p>

<h2>4. Hosting, Security &amp; Third-Party Services</h2>
<p>IndiDesk is delivered over HTTPS through Cloudflare, which may process standard technical connection data (such as IP address, browser type, and requested URL) strictly for delivery, caching, and security. Google Fonts may be loaded by your browser to display typography.</p>

<h2>5. Advertising Status</h2>
<p>IndiDesk is currently self-funded and generates <strong>no advertising revenue</strong>. We do not currently serve Google AdSense ads. If advertising is enabled in the future, this Privacy Policy will be updated before activation to explain applicable cookies and opt-out controls.</p>

<h2>6. External Links</h2>
<p>Articles link to external official portals (such as <code>.gov.in</code>, <code>.nic.in</code>, <code>rbi.org.in</code>) and referenced news websites. We are not responsible for the privacy practices of external sites.</p>

<h2>7. Privacy Contact</h2>
<p>For privacy questions or requests, email <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>.</p>""",
        body_hi=f"""<p><strong>अंतिम अद्यतन:</strong> 28 दिसंबर 2026</p>
<p><strong>IndiDesk (https://indidesk.in)</strong> में पाठकों की गोपनीयता का सम्मान सर्वोपरि है। यह नीति बताती है कि हमारी वेबसाइट पर वर्तमान में डेटा को कैसे संभाला जाता है।</p>

<h2>1. हम कौन-सी जानकारी एकत्र करते हैं</h2>
<p>आप बिना खाता बनाए लेख पढ़ सकते हैं और सभी कैलकुलेटर उपयोग कर सकते हैं। कैलकुलेटर में दर्ज सभी संख्याएँ (ऋण, वेतन, टैक्स, निवेश आदि) केवल आपके ब्राउज़र में प्रोसेस होती हैं और IndiDesk सर्वर पर <strong>नहीं</strong> भेजी जातीं।</p>

<h2>2. भाषा व वैकल्पिक नोटिफ़िकेशन</h2>
<ul>
  <li><strong>भाषा वरीयता:</strong> आपकी चुनी गई भाषा (अंग्रेज़ी/हिंदी) ब्राउज़र के <code>localStorage</code> में सहेजी जाती है।</li>
  <li><strong>पुश नोटिफ़िकेशन:</strong> केवल आपकी सहमति (<em>Allow Alerts</em>) पर OneSignal के माध्यम से भेजे जाते हैं। आप कभी भी ब्राउज़र सेटिंग से इन्हें बंद कर सकते हैं।</li>
</ul>

<h2>3. Google Analytics (वैकल्पिक)</h2>
<p>आपकी अनुमति होने पर हम Google Analytics 4 से पेज विज़िट, ट्रैफ़िक के स्रोत, अनुमानित स्थान, डिवाइस/ब्राउज़र और वेबसाइट के सामान्य उपयोग को समझते हैं। Google <code>_ga</code> और <code>_ga_*</code> जैसी एनालिटिक्स कुकीज़ सेट कर सकता है और विज़िट से जुड़ी तकनीकी जानकारी संसाधित कर सकता है। एनालिटिक्स केवल आपकी सहमति पर लोड होता है। कैलकुलेटर में दर्ज जानकारी, फ़ॉर्म की सामग्री और URL की क्वेरी स्ट्रिंग एनालिटिक्स को नहीं भेजी जातीं; विज्ञापन वैयक्तिकरण बंद है।</p>
<p>आपकी पसंद ब्राउज़र के <code>localStorage</code> में सहेजी जाती है। आप किसी भी समय फ़ुटर में एनालिटिक्स की प्राथमिकताएँ चुनकर सहमति वापस ले सकते हैं। अस्वीकार करने से वेबसाइट या कैलकुलेटर का उपयोग बाधित नहीं होगा। अधिक जानकारी के लिए <a href="https://policies.google.com/technologies/partner-sites">Google द्वारा वेबसाइट डेटा के उपयोग</a> को देखें।</p>

<h2>4. होस्टिंग व सुरक्षा</h2>
<p>वेबसाइट Cloudflare के माध्यम से HTTPS पर चलती है, जो वितरण और सुरक्षा हेतु मानक तकनीकी अनुरोध डेटा संसाधित कर सकता है।</p>

<h2>5. विज्ञापन स्थिति</h2>
<p>IndiDesk वर्तमान में स्व-वित्तपोषित है और कोई विज्ञापन राजस्व नहीं कमाता। भविष्य में विज्ञापन चालू होने पर इस नीति को पहले अपडेट किया जाएगा।</p>

<h2>6. संपर्क</h2>
<p>गोपनीयता से जुड़े प्रश्नों के लिए <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a> पर ईमेल करें।</p>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "@id": f"{SITE_URL}/privacy-policy/#page",
                "url": f"{SITE_URL}/privacy-policy/",
                "name": "Privacy Policy – IndiDesk.in",
                "inLanguage": ["en-IN", "hi-IN"],
                "about": {"@id": f"{SITE_URL}/#organization"},
            },
            {"@context": "https://schema.org", **ORG_ENTITY},
        ],
    )

    # 10. Disclaimer (/disclaimer/)
    render_page(
        slug="disclaimer",
        title_en="Disclaimer",
        title_hi="अस्वीकरण",
        meta_desc="IndiDesk disclaimer: independent non-government portal, educational and informational finance content only, no guaranteed returns, verify official notices.",
        body_en=f"""<p><strong>Last Updated:</strong> {LAST_UPDATED_EN}</p>
<p>Information published on <strong>IndiDesk (https://indidesk.in)</strong> is provided in good faith for general informational and educational purposes only.</p>

<h2>1. Independent, Non-Government Platform</h2>
<p>IndiDesk is an independent, self-funded publication with <strong>no affiliation</strong> with the Government of India, any State Government, Ministry, bank, political party, or recruitment board (such as SSC, UPSC, RRB, IBPS, or State PSCs).</p>

<h2>2. Financial &amp; Calculator Disclaimer</h2>
<p>Finance guides, tax explainers, and calculator outputs are provided purely for educational illustration and planning estimates—<strong>not</strong> as personalized financial, investment, legal, or tax advice. IndiDesk <strong>never promises guaranteed financial returns</strong>. Interest rates, tax rules, and statutory limits can change; consult a qualified professional or check official notifications before making financial decisions.</p>

<h2>3. Jobs &amp; Government Schemes</h2>
<p>Always verify final eligibility criteria, vacancies, fees, deadlines, and scheme benefits directly on the official <code>.gov.in</code>, <code>.nic.in</code>, or issuing-organization portal before applying.</p>

<h2>4. External Links &amp; Accuracy</h2>
<p>While we strive for verified, accurate reporting, IndiDesk makes no absolute warranty of completeness or timeliness for third-party websites linked from our pages. To report an error, email <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>.</p>""",
        body_hi=f"""<p><strong>अंतिम अद्यतन:</strong> {LAST_UPDATED_HI}</p>
<p><strong>IndiDesk (https://indidesk.in)</strong> पर प्रकाशित जानकारी केवल सामान्य सूचना और शैक्षिक उद्देश्य के लिए सद्भावना में दी जाती है।</p>

<h2>1. स्वतंत्र व गैर-सरकारी प्लेटफ़ॉर्म</h2>
<p>IndiDesk किसी भी भारत सरकार या राज्य सरकार के मंत्रालय, बैंक, राजनीतिक दल या भर्ती बोर्ड (जैसे SSC, UPSC, RRB, IBPS, State PSC) से संबद्ध <strong>नहीं</strong> है।</p>

<h2>2. वित्तीय व कैलकुलेटर अस्वीकरण</h2>
<p>फ़ाइनेंस गाइड, टैक्स लेख और कैलकुलेटर परिणाम केवल शैक्षिक अनुमान के लिए हैं, व्यक्तिगत निवेश, कर या कानूनी सलाह नहीं। IndiDesk कभी भी <strong>गारंटीड वित्तीय रिटर्न</strong> का वादा नहीं करता। निर्णय लेने से पहले आधिकारिक अधिसूचना या योग्य सलाहकार से पुष्टि करें।</p>

<h2>3. नौकरियाँ व सरकारी योजनाएँ</h2>
<p>आवेदन करने से पहले पात्रता, रिक्तियाँ, शुल्क और अंतिम तिथियाँ हमेशा आधिकारिक <code>.gov.in</code> / <code>.nic.in</code> पोर्टल पर सत्यापित करें।</p>

<h2>4. त्रुटि सूचना</h2>
<p>किसी भी त्रुटि की सूचना देने के लिए <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a> पर ईमेल करें।</p>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "@id": f"{SITE_URL}/disclaimer/#page",
                "url": f"{SITE_URL}/disclaimer/",
                "name": "Disclaimer – IndiDesk.in",
                "inLanguage": ["en-IN", "hi-IN"],
                "about": {"@id": f"{SITE_URL}/#organization"},
            },
            {"@context": "https://schema.org", **ORG_ENTITY},
        ],
    )

    # 11. Terms & Conditions (/terms/)
    render_page(
        slug="terms",
        title_en="Terms & Conditions",
        title_hi="नियम एवं शर्तें",
        meta_desc="Terms and Conditions governing use of IndiDesk (indidesk.in), original content rights, browser-based calculators, external links, and updates.",
        body_en=f"""<p><strong>Last Updated:</strong> {LAST_UPDATED_EN}</p>
<p>By accessing and using <strong>IndiDesk (https://indidesk.in)</strong>, you agree to these Terms &amp; Conditions. If you disagree with any part, please discontinue using the site.</p>

<h2>1. Permitted Use</h2>
<p>Articles, explainers, and browser-based calculators are provided for personal, non-commercial informational use. You agree not to misuse the website, attempt to disrupt service availability, or scrape/republish original IndiDesk content verbatim without permission.</p>

<h2>2. Intellectual Property &amp; Third-Party Media</h2>
<p>Original text, layout, and code on IndiDesk belong to IndiDesk unless credited otherwise. Licensed third-party photographs (such as Creative Commons or Open Government Licence media) remain subject to their respective licence terms and attribution credits displayed on the article page.</p>

<h2>3. External Links &amp; Accuracy</h2>
<p>Links to government websites, news agencies, and reference portals are provided for reader convenience. Always confirm critical deadlines, financial rates, and legal rules directly on official sources. See our <a href="/disclaimer/">Disclaimer</a> and <a href="/corrections-policy/">Corrections Policy</a>.</p>

<h2>4. Changes &amp; Contact</h2>
<p>We may update these terms as site features evolve, with the updated date reflected above. Questions may be sent to <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>.</p>""",
        body_hi=f"""<p><strong>अंतिम अद्यतन:</strong> {LAST_UPDATED_HI}</p>
<p><strong>IndiDesk (https://indidesk.in)</strong> का उपयोग करके आप इन नियमों एवं शर्तों से सहमत होते हैं।</p>

<h2>1. अनुमत उपयोग</h2>
<p>सभी लेख, गाइड और कैलकुलेटर व्यक्तिगत व गैर-वाणिज्यिक सूचना उपयोग के लिए उपलब्ध हैं। वेबसाइट के दुरुपयोग या बिना अनुमति मूल सामग्री की कॉपी/री-पब्लिशिंग की अनुमति नहीं है।</p>

<h2>2. बौद्धिक संपदा व लाइसेंस प्राप्त चित्र</h2>
<p>IndiDesk की मूल सामग्री पर प्लेटफ़ॉर्म का अधिकार है। लेखों पर प्रयुक्त लाइसेंस प्राप्त तृतीय-पक्ष फ़ोटोग्राफ़ अपने मूल लाइसेंस और क्रेडिट शर्तों के अधीन रहते हैं।</p>

<h2>3. बाहरी लिंक व अद्यतन</h2>
<p>बाहरी सरकारी या संदर्भ लिंक सुविधा के लिए दिए जाते हैं। देखें हमारी <a href="/disclaimer/">अस्वीकरण</a> व <a href="/corrections-policy/">सुधार नीति</a>। प्रश्न हेतु <a href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a> पर ईमेल करें।</p>""",
        page_schema=[
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "@id": f"{SITE_URL}/terms/#page",
                "url": f"{SITE_URL}/terms/",
                "name": "Terms & Conditions – IndiDesk.in",
                "inLanguage": ["en-IN", "hi-IN"],
                "about": {"@id": f"{SITE_URL}/#organization"},
            },
            {"@context": "https://schema.org", **ORG_ENTITY},
        ],
    )

    print("Generated 11 bilingual E-E-A-T, author, editor, ownership & policy pages.")


if __name__ == "__main__":
    build_all()
