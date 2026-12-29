# IndiDesk.in — Publishing Runbook

> The original seven-slot external-agent schedule below is historical reference. It is not a GitHub Actions schedule; do not reactivate it without owner approval. Keep the independent admin and calculator publishing workflows and validation enabled.

## 1. Live Architecture (Verified)
- **Domain:** `https://indidesk.in/` (GoDaddy is the domain registrar only)
- **Hosting & Deploy:** Cloudflare Workers Static Assets, auto-deployed from GitHub `Indidesk28/indidesk-in` (`main`)
- **Content Source:** `data/posts.json` (bilingual EN/HI articles) compiled into static HTML, `sitemap.xml`, `news-sitemap.xml`, and `feed.xml` by `scripts/build_site.py`
- **Safety Rollback Tag:** `backup-pre-automation-upgrade` (points to commit `c16b76a`)

## 2. Critical Protection Rule (Existing Posts)
- **Never** delete, remove, overwrite, replace, unpublish, or modify any previously published post, slug, URL, image, or content in `data/posts.json` without explicit owner authorization.
- All newly researched stories are added as **separate new posts**.

## 3. Historical 7-Slot Daily IST Schedule (`Asia/Kolkata`)
| Time (IST) | Cron | Scheduled Category | Trigger ID |
| --- | --- | --- | --- |
| **7:30 AM** | `30 7 * * *` | Jobs & Recruitment (Government + Private) | `d986105e-acf6-5ce9-959e-fb18d8c27b46` |
| **9:30 AM** | `30 9 * * *` | Politics, Elections & Trending News | `1512f748-0671-56e3-9aec-8179cafdaebd` |
| **12:30 PM** | `30 12 * * *` | Finance, Banking & Government Schemes | `5efe1d69-7e9c-56b2-8bde-2edb7ea4d711` |
| **3:30 PM** | `30 15 * * *` | Sports & Technology | `c385fdb4-10b5-56af-9aec-a9d73c1c071c` |
| **6:00 PM** | `0 18 * * *` | Breaking News & Political Analysis | `0132533c-03b4-5c82-b691-51ea5ff0827b` |
| **7:30 PM** | `30 19 * * *` | Major News, Explainers & National Updates | `3a7d0312-77e7-5144-829c-de0e7bba334f` |
| **8:30 PM** | `30 20 * * *` | Entertainment, Movies & Trending Stories | `b81355ba-0075-5bd7-a63a-36f091dcf89b` |

Every slot runs **two independent research tasks** (full topics & specialist websites in `data/newsroom_config.json`):
- **Post 1 (Scheduled Category):** Published only when worthwhile, verified news is available. Jobs slot strictly covers **both** government & private-sector recruitment.
- **Post 2 (Optional General Trending & Breaking):** Independently monitors **all categories** (X Trending, Google Trends, PTI, ANI, Reuters, NDTV, India Today, News18, TOI). Never compulsory; skip minor trends or unverified viral claims. *(Currently **paused** as of Dec 27, 2026 — see `post2Paused: true` / `maxPostsPerSlot: 1` in `data/newsroom_config.json`; Post 1 only until owner orders resume.)*

### Combined Publishing Decision Matrix
| Situation | Action |
| --- | --- |
| Post 1 available + Post 2 available | Publish both posts |
| Post 1 available + Post 2 unavailable | Publish Post 1 only |
| Post 1 unavailable + Post 2 available | Publish Post 2 only |
| Neither has worthwhile news | Publish nothing in that slot |

## 4. Pipeline Files
| File | Purpose |
| --- | --- |
| `data/newsroom_config.json` | 7-slot IST timetable, specialist & trending sources, govt+private Jobs (12 fields), Schemes (7 fields), Existing Posts Protection, manual-approval triggers, SEO/thumbnail rules, deduplication (`0.72` / `14` days) |
| `data/pending_review.json` | Queue for sensitive, controversial, disputed, defamation-risk, or unverified viral stories awaiting owner approval |
| `data/publish_log.json` | Slot-level audit log (`slot`, `postRole`, `status`: `published` / `skipped` / `duplicate_skipped` / `failed`) |
| `scripts/build_site.py` | Compiles `data/posts.json` into static HTML, `NewsArticle` / `Article` / `BreadcrumbList` / `FAQPage` JSON-LD, `sitemap.xml` (`<image:image>` + `<lastmod>`), `news-sitemap.xml`, and `feed.xml` |
| `scripts/validate_site.py` | Full integrity, SEO, link, anchor, XML, thumbnail, and JS syntax validator |
| `scripts/daily_report.py` | Generates `reports/daily-YYYY-MM-DD.md` including the **7-Slot Daily Newsroom Report table** |
| `.github/workflows/validate-and-build.yml` | CI build + validation + daily report artifact upload on pushes/PRs to `main` |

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

## 6. Approved Publisher Info & 16-Step Future Publishing Quality Workflow
- **Owner / Founder / Editor-in-Chief:** Mr. Nayak (text-only profile at `/editor/`; education and experience are not published)
- **Collective Byline:** Team IndiDesk (`/author/`) · **Contact:** `indidesk28@gmail.com`
- **Status:** Independent · Self-funded · Current revenue: None · Political affiliation: None
- **Historical trigger IDs:** Retained for audit/reference; managed outside this repository and not an instruction to reactivate external agents.

1. Identify a relevant and timely topic.
2. Research reliable and authoritative sources.
3. Verify facts, dates, names, and statistics.
4. Write original content independently in IndiDesk's own editorial style after verifying facts from reliable sources; never copy articles from other publishers.
5. Prepare accurate English and Hindi versions.
6. Generate unique SEO titles (50–60 chars target, max 70) and meta descriptions (120–165 chars, 140–160 ideal).
7. Prefer original AI-generated editorial illustrations with a discreet “AI-generated illustration” caption (`thumbIsAiGenerated: true`). Use verified, legally usable licensed photographs (Wikimedia Commons CC/PD/OGL, authorized press/official release) when necessary, retaining mandatory licence attribution. Never generate fake portraits of public figures or present AI-generated illustrations as authentic news photographs.
8. Optimize the thumbnail to `1200×675` WebP (`< 150 KB`), preserving natural proportions with no upscaling or unnecessary text overlays.
9. For AI-generated editorial illustrations, set `thumbIsAiGenerated: true` (not `thumbIsLicensedPhoto: true`) so the discreet “AI-generated illustration” caption displays, and describe the illustration in `thumbAlt`. When using a licensed photo, retain `thumbAlt`, `thumbCredit`, `thumbLicense`, `thumbLicenseUrl`, `thumbSourceUrl`, and `thumbIsLicensedPhoto: true`, keeping the visible credit concise and discreet (e.g., `Photo: PMO India · GODL-India` with the required licence link, no verbose text). Never invent attribution or omit licence-required credit.
10. Add relevant internal links (articles, categories, calculators). Do not add bulky, separate source-credit sections — integrate relevant external source links and attribution naturally within the article body in both languages (including quotations, reported claims, and official application links). Retain all existing citations on previously published articles.
11. Generate connected structured data (`Organization`, `Person`, `Team IndiDesk`, `Article`/`NewsArticle`, `BreadcrumbList`, optional `FAQPage`).
12. Run `python3 scripts/check_future_draft.py <draft.json>` (isolated gate) plus `build_site.py` and `validate_site.py`.
13. Obtain manual editorial review and approval (`editorialApproved: true`).
14. Publish only approved articles.
15. Verify category pages, `sitemap.xml`, `news-sitemap.xml`, and `feed.xml`.
16. Generate the daily quality report (`scripts/daily_report.py`).

