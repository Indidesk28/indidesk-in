# IndiDesk.in — News, Finance, Calculators, Jobs & Govt Schemes

Static bilingual (English & Hindi) website for **https://indidesk.in**, deployed automatically on **Cloudflare Workers (Static Assets)**.

## Structure
- `/` — Broadsheet homepage (`Breaking` ticker, pre-rendered Lead Story, Top Headlines, 4 color-coded bands, `In Focus`, `Quick Desk`)
- `/article/<slug>/` — Pre-rendered static HTML article pages (with `NewsArticle`/`Article` & `BreadcrumbList` JSON-LD, OpenGraph/Twitter tags, and instant EN/HI switching)
- `/article/` — Legacy `?slug=` redirector + full static article directory (`noindex,follow`)
- `/calculators/` — **Bilingual calculator hub with 258 calculator URLs** (20 established calculator routes and 238 standalone calculator routes)
- `/<tool>-calculator/` — 20 established calculator routes, including the currency converter and both INR word converters (`WebApplication` & `FAQPage` JSON-LD)
- `/calculators/<slug>/` — 238 generated standalone calculator pages, with their registry in `calculators/standalone-slugs.json`.
- `/category/?label=...` — Category & combined article + calculator search viewer (`noindex,follow`)
- `/about/`, `/contact/`, `/editorial-policy/`, `/privacy-policy/`, `/disclaimer/`, `/terms/` — AdSense-ready trust & legal pages
- `/data/posts.json` — Source of truth for bilingual articles; retained as a compatibility fallback, not downloaded on normal page loads.
- `/article/posts-index.json`, `/article/ticker-index.json`, `/article/<slug>/post-data.json` — Generated lightweight list, ticker and selected-article payloads. Publishing must commit these with the generated article pages. Do not manually edit them.
- `/scripts/build_site.py` — Regenerates `/article/<slug>/index.html`, `/article/index.html`, `/index.html`, `/sitemap.xml`, and `/feed.xml`

## Publishing a New Article
1. Add the article object to `/data/posts.json`.
2. Run `python3 scripts/build_site.py`.
3. Validate with `python3 scripts/validate_site.py`; use the approved publishing workflow or validated pull request. Cloudflare Workers deploys the committed public assets from `main`.

## Deployment hygiene
- `.assetsignore` excludes development-only scripts, tests, runbooks, reports and publishing request/queue files from the website deployment. They remain in GitHub for build and automation use.
- Keep the public page folders, URLs, shared assets, `data/posts.json`, calculator registries, feeds, and sitemaps intact.
- Preserve the independent admin portal, approved manual-publication and calculator-publishing-recovery workflows, and normal site validation.
- External agent schedules are not hosted in this repository. The former seven-slot newsroom schedule is historical reference; no Antigravity job should be reactivated from it.
- Retired one-off SEO and calculator branch workflow wrappers; their reusable test scripts remain in the repository.

## Adding Google AdSense Later (When Approved / Applying)
1. Place the `ads.txt` line Google gives you at `/ads.txt` (do **not** use placeholder IDs).
2. Add your `<meta name="google-adsense-account" content="ca-pub-..."/>` or AdSense script tag to page `<head>` templates and re-run `python3 scripts/build_site.py`.
