# IndiDesk.in — Upgraded 3-Hour Newsroom Automation Runbook

## 1. Live Architecture (Verified)
- **Domain:** `https://indidesk.in/` (GoDaddy is the domain registrar only)
- **Hosting & Deploy:** Cloudflare Workers Static Assets, auto-deployed from GitHub `Indidesk28/indidesk-in` (`main`)
- **Content Source:** `data/posts.json` (bilingual EN/HI articles) compiled into static HTML, `sitemap.xml`, `news-sitemap.xml`, and `feed.xml` by `scripts/build_site.py`
- **Safety Rollback Tag:** `backup-pre-automation-upgrade` (points to commit `c16b76a`, immediately before this upgrade)

## 2. Pipeline Files
| File | Purpose |
| --- | --- |
| `data/newsroom_config.json` | Topics, all 36 states/UTs, Jobs 12-field & Schemes 7-field rules, trusted sources, manual-approval triggers, SEO/thumbnail rules, deduplication (`0.72` / `14` days) |
| `data/pending_review.json` | Queue for sensitive, controversial, disputed, or unverified stories awaiting manual owner approval |
| `data/publish_log.json` | Structured audit log of `published`, `failed`, and `duplicate_skipped` attempts |
| `scripts/build_site.py` | Rebuilds all pages, supports optional `seoTitle`, `metaDescription`, `primaryKeyword`, `keywords`, `updated`, `faqs` (`FAQPage` JSON-LD), `isNews`, `NewsArticle` schema (including `Sports`), `sitemap.xml` `<image:image>` + `<lastmod>`, and `news-sitemap.xml` |
| `scripts/validate_site.py` | Checks JSON, duplicate slugs & fuzzy title similarity, XML feeds, `robots.txt`, canonicals, OG tags, `favicon.ico`, JSON-LD, single `<h1>`, `autoPrompt: false`, fake `ca-pub-`, stale theme color, internal links & `#hash` anchors, thumbnails (WebP, `1200×675`, `<=120 KB`, `thumbAlt`), and `node --check` |
| `scripts/daily_report.py` | Generates `reports/daily-YYYY-MM-DD.md` summarizing published counts, categories, failures, duplicates prevented, manual-approval queue, sitemap counts, SEO validation, and broken links |
| `.github/workflows/validate-and-build.yml` | Runs build + validator + daily report on pushes/PRs to `main` and uploads `reports/` as an artifact |

## 3. Schedule Configuration
- **Cron:** `0 */3 * * *`
- **Time zone:** `Asia/Kolkata` (IST — 00:00, 03:00, 06:00, 09:00, 12:00, 15:00, 18:00, 21:00 IST)
- **Max articles per run:** `2` (skip cleanly if no major new verified story exists since the last successful run)

> **Activation Note:** Automated scheduling is ready to activate using `/schedule` once Antigravity offline scheduling authorization is refreshed (previous `create_trigger` call returned an offline OAuth `unauthorized_client` error).

## 4. Ready-to-Paste 3-Hour Automation Prompt

```text
Scheduled IndiDesk.in 3-hour newsroom run (cron 0 */3 * * *, Asia/Kolkata):

1. Read repo config and state in /home/antigravity/Indidesk28/indidesk-in:
   - data/newsroom_config.json
   - data/posts.json
   - data/pending_review.json
   - data/publish_log.json
   Pull latest origin/main first.

2. Discover major verified Indian stories published since the previous successful run across:
   - National news & all 36 Indian states/UTs
   - Politics & Parliament
   - Business, banking, finance & corporate developments
   - Government policies & infrastructure
   - Technology & AI
   - Education, examinations & government jobs (UPSC, SSC, RRB, Banking, Defence, PSUs, State Govts, Teaching, Universities)
   - Central & state government schemes
   - International affairs affecting India
   - Major Sports
   Never invent facts, dates, vacancies, fees, payouts, or quotes. Never copy or scrape any single outlet verbatim. Require at least 2 independent credible sources (or 1 primary official .gov.in / .nic.in / rbi.org.in / sansad.in / eci.gov.in / bcci.tv release + editorial confirmation).

3. Enforce deduplication:
   - Skip any topic matching an existing slug or with English title similarity >= 0.72 within the last 14 days (log as status="duplicate_skipped" in data/publish_log.json).
   - Maximum 2 new articles per run. Skip publishing if no major new verified story exists.

4. Enforce editorial safety (DO NOT auto-publish):
   - Append to data/pending_review.json (with title, slug, reason, sources, summary, timestampIst) instead of publishing if the story involves:
     sensitive political allegations, controversial claims, communal/religious issues, serious criminal accusations, unverified breaking news, or conflicting financial information.

5. For Government Jobs & Schemes articles, include all required fields from data/newsroom_config.json:
   - Jobs (12 fields): organization, postName, vacancies, qualification, ageLimit, salary, applicationFee, startDate, lastDate, selectionProcedure, officialNotificationPdf, officialApplicationLink.
   - Schemes (7 fields): objectives, eligibility, benefits, requiredDocuments, applicationProcess, importantDates, officialWebsite.

6. For each approved story, add a bilingual (EN + HI) entry to data/posts.json with:
   - Unique slug, category, labels, date, updated, readTime, title (en/hi), excerpt (en/hi), body (en/hi with proper H2/H3 headings, facts separated from analysis, official source links)
   - SEO fields: seoTitle (<=70 chars), metaDescription (120-165 chars), primaryKeyword, keywords, isNews (true/false), and optional faqs (only when genuinely useful)
   - Unique WebP thumbnail at assets/thumbs/<slug>.webp (1200x675, <=120 KB, no overlaid text or misleading politician portraits, consistent IndiDesk navy/teal editorial look) + descriptive thumbAlt.

7. Append outcomes to data/publish_log.json (status: "published" | "duplicate_skipped" | "failed").

8. Rebuild, validate, and report:
   - python3 scripts/build_site.py
   - python3 scripts/validate_site.py --json-out /tmp/validate_report.json
   - python3 scripts/daily_report.py --validation-json /tmp/validate_report.json
   Fix any validation errors before committing.

9. Commit & push changes to origin/main, wait ~45 seconds for Cloudflare Workers Static Assets deploy, and verify HTTP 200 on the new article URLs, sitemap.xml, news-sitemap.xml, and feed.xml.

10. Reply with a concise summary: published URLs (or "no new major stories"), duplicates skipped, pending review items, validation status, and daily report path.
```

## 5. Manual Commands Reference
```bash
python3 scripts/build_site.py
python3 scripts/validate_site.py
python3 scripts/daily_report.py
```
To roll back to the pre-upgrade snapshot if ever needed:
```bash
git checkout backup-pre-automation-upgrade
```
