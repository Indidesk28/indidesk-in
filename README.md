# IndiDesk.in — News, Finance, Calculators, Jobs & Govt Schemes

Static bilingual (English & Hindi) website for **https://indidesk.in**, deployed automatically on **Cloudflare Workers (Static Assets)**.

## Structure
- `/` — Broadsheet homepage (`Breaking` ticker, pre-rendered Lead Story, Top Headlines, 4 color-coded bands, `In Focus`, `Quick Desk`)
- `/article/<slug>/` — Pre-rendered static HTML article pages (with `NewsArticle`/`Article` & `BreadcrumbList` JSON-LD, OpenGraph/Twitter tags, and instant EN/HI switching)
- `/article/` — Legacy `?slug=` redirector + full static article directory (`noindex,follow`)
- `/calculators/` — **10-Category, 109-Tool Bilingual Financial Calculator Hub** (FY 2026-27 tax & Q3 FY 2026-27 small savings rates)
- `/<tool>-calculator/` — 15 standalone SEO calculator pages (`WebApplication` & `FAQPage` JSON-LD)
- `/category/?label=...` — Category & combined article + calculator search viewer (`noindex,follow`)
- `/about/`, `/contact/`, `/editorial-policy/`, `/privacy-policy/`, `/disclaimer/`, `/terms/` — AdSense-ready trust & legal pages
- `/data/posts.json` — Source of truth for bilingual articles
- `/scripts/build_site.py` — Regenerates `/article/<slug>/index.html`, `/article/index.html`, `/index.html`, `/sitemap.xml`, and `/feed.xml`

## Publishing a New Article
1. Add the article object to `/data/posts.json`.
2. Run `python3 scripts/build_site.py`.
3. Commit and push to `main` — Cloudflare Workers auto-deploys within seconds.

## Adding Google AdSense Later (When Approved / Applying)
1. Place the `ads.txt` line Google gives you at `/ads.txt` (do **not** use placeholder IDs).
2. Add your `<meta name="google-adsense-account" content="ca-pub-..."/>` or AdSense script tag to page `<head>` templates and re-run `python3 scripts/build_site.py`.
