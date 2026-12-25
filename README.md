# IndiDesk.in — News, Finance, Calculators, Jobs & Govt Schemes

Static bilingual (English & Hindi) website for **https://www.indidesk.in**, ready for free automatic deployment on **Cloudflare Pages**.

## Structure
- `/` — Broadsheet homepage (`Breaking` ticker, Lead Story, Top Headlines, 4 color-coded bands, `In Focus`, `Quick Desk`)
- `/calculators/` — **10-Category, 109-Tool Bilingual Financial Calculator Hub** (FY 2026-27 tax & Q3 FY 2026-27 small savings rates)
- `/category/?label=...` — Category & search viewer (`India`, `News`, `Finance`, `Tech`, `Jobs`, `Govt Schemes`)
- `/article/?slug=...` — Bilingual article reader with WhatsApp/Telegram/X sharing & related posts
- `/about/`, `/contact/`, `/editorial-policy/`, `/privacy-policy/`, `/disclaimer/`, `/terms/` — AdSense-ready trust & legal pages
- `/data/posts.json` — Add or edit bilingual articles here; Cloudflare Pages auto-deploys on every `git push`.

## Cloudflare Pages Setup
- **Framework preset:** `None`
- **Build command:** *(leave blank)*
- **Build output directory:** `/` (or leave blank)
