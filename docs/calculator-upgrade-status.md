# Calculator platform upgrade — development branch

## Scope
- 256 directory entries: 109 existing financial/planning tools, 145 new general calculators, 2 currency converters.
- Existing IDs, URLs, standalone calculator routes and the inflation redirect remain.
- 238 generated standalone paths under /calculators/<id>/ (145 general and 93 legacy); 257 canonical calculator routes total including the 17 original root routes and 2 INR tools.
- /inr-to-words/ and /words-to-inr/ support exact nonnegative rupees and paise, English/Hindi words, lakh/crore grouping, copy, reset/clear, and print.
- New general tools: bilingual labels, formula descriptions, validation, worked examples, related links, copy/reset/print; directory supports search and category filtering.
- Article publishing workflow files, article data/content, Cloudflare configuration and schedules are unchanged. The existing build script changes only calculator navigation wording and calculator sitemap registration.

## Developer checks (from repository root)
```sh
node tests/inr-words.test.cjs
node tests/calculator-expansion.test.cjs
node tests/calculator-directory.test.cjs
node tests/calculator-pages.test.cjs
node tests/legacy-calculator.test.cjs
node scripts/generate_calculator_pages.cjs --check
python tests/calculator_sitemap_test.py
```

The first two test calculator math and input validation. The next two exercise the actual frontend JavaScript through a simulated DOM, not a real browser. The sitemap test calls the actual sitemap generator in an isolated directory. If changing a general tool, run `node scripts/generate_calculator_pages.cjs` and update the directory's static fallback and generated sitemap alongside the manifest. The normal article builder reads the standalone slug manifest when regenerating the sitemap; it does not generate calculator pages.

## Recorded validation
- 243 INR conversion checks, 788 general calculator assertions, 18 directory integration assertions, and 1,595 standalone metadata/simulated UI assertions passed.
- 238 standalone pages match the generator. The isolated sitemap generator emits all 257 standalone calculator routes and retains an article fixture.
- Complete branch snapshot at commit 218e95b4d378ff9b187c81f1a89bc58c788e053e: site build and existing validator passed with 0 errors (222 HTML pages, 32 posts, 32 thumbnails, 3,752 internal links; 219 sitemap URLs).
- Separate local-only overlay of main a783b97ba5c0027bcb50a33918c5eae75b70a683 (4 newer commits, 18 changed paths), rebuilt without changing either remote branch: 0 validator errors (223 HTML pages, 33 posts, 33 thumbnails, 3,804 internal links; 220 sitemap URLs); the daily report and all calculator checks also passed.
- The initial branch-only Chromium workflow passed on commit a65f8225b6a0f66bb30a484b18f3290d7245a888 (run 52249348015). Expanded legacy standalone and root-page checks are included in the workflow. No preview or production deployment was performed.

## Pre-production gate (not complete)
1. Reconcile with current main on the isolated branch, including newly published articles; regenerate the sitemap from the latest post data. Never overwrite newer news with this branch's older generated output.
2. Repeat the full existing build and site validator after branch reconciliation, then run browser smoke tests and actual mobile/desktop visual checks. No live production requests or deployment needed for these tests.
3. The 109 legacy tools now have shared validation, Hindi labels/results and targeted formula tests, but a domain expert should review remaining assumptions and statutory rules.
4. The new pages have original formula descriptions and worked examples; review Hindi wording, numerical edge cases, accessibility and individual SEO content quality before indexing. All legacy tools now have a standalone canonical page.
5. Obtain explicit final production approval before any merge/deployment. No deployment or indexing request is part of this branch work.
