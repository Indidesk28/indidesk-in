# Calculator platform upgrade — development branch

## Scope
- 256 directory entries: 109 existing financial/planning tools, 145 new general calculators, 2 currency converters.
- Existing IDs, URLs, standalone calculator routes and the inflation redirect remain.
- 145 new standalone paths under /calculators/<id>/; generated from assets/calculator-expansion.js.
- /inr-to-words/ and /words-to-inr/ support exact nonnegative rupees and paise, English/Hindi words, lakh/crore grouping, copy, reset/clear, and print.
- New general tools: bilingual labels, formula descriptions, validation, worked examples, related links, copy/reset/print; directory supports search and category filtering.
- Article publishing workflow files, article data/content, Cloudflare configuration and schedules are unchanged. The existing build script changes only calculator navigation wording and calculator sitemap registration.

## Developer checks (from repository root)
```sh
node tests/inr-words.test.cjs
node tests/calculator-expansion.test.cjs
node tests/calculator-directory.test.cjs
node tests/calculator-pages.test.cjs
node scripts/generate_calculator_pages.cjs --check
python tests/calculator_sitemap_test.py
```

The first two test calculator math and input validation. The next two exercise the actual frontend JavaScript through a simulated DOM, not a real browser. The sitemap test calls the actual sitemap generator in an isolated directory. If changing a general tool, run `node scripts/generate_calculator_pages.cjs` and update the directory's static fallback and generated sitemap alongside the manifest. The normal article builder reads the standalone slug manifest when regenerating the sitemap; it does not generate calculator pages.

## Recorded validation
- 243 INR conversion checks, 788 general calculator assertions, 18 directory integration assertions, and 1,595 standalone metadata/simulated UI assertions passed.
- 145 standalone pages match the generator. The isolated sitemap generator emits all 164 standalone calculator routes and retains an article fixture.
- Complete branch snapshot at commit 218e95b4d378ff9b187c81f1a89bc58c788e053e: site build and existing validator passed with 0 errors (222 HTML pages, 32 posts, 32 thumbnails, 3,752 internal links; 219 sitemap URLs).
- Separate local-only overlay of main a783b97ba5c0027bcb50a33918c5eae75b70a683 (4 newer commits, 18 changed paths), rebuilt without changing either remote branch: 0 validator errors (223 HTML pages, 33 posts, 33 thumbnails, 3,804 internal links; 220 sitemap URLs); the daily report and all calculator checks also passed.
- Real browser smoke/visual testing remains unverified: the local Chromium executable is unavailable, and the cloud browser could not connect to the isolated localhost server. No preview or production deployment was performed.

## Pre-production gate (not complete)
1. Reconcile with current main on the isolated branch, including newly published articles; regenerate the sitemap from the latest post data. Never overwrite newer news with this branch's older generated output.
2. Repeat the full existing build and site validator after branch reconciliation, then run browser smoke tests and actual mobile/desktop visual checks. No live production requests or deployment needed for these tests.
3. Audit the pre-existing 109 calculators' rates/formulas, edge cases and remaining untranslated labels/results separately. A default-output smoke test is not a financial or statutory accuracy certification.
4. The new pages have original formula descriptions and worked examples; review Hindi wording, numerical edge cases, accessibility and individual SEO content quality before indexing. The older hash-only financial tools do not all have individual canonical pages.
5. Obtain explicit final production approval before any merge/deployment. No deployment or indexing request is part of this branch work.
