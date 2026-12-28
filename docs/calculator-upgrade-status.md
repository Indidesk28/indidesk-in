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

## Pre-production gate (not complete)
1. Reconcile with current main on the isolated branch, including newly published articles; regenerate the sitemap from the latest post data. Never overwrite newer news with this branch's older generated output.
2. Run the full existing build and site validator against a complete repository checkout, then browser smoke tests and actual mobile/desktop visual checks. No live production requests or deployment needed for these tests.
3. Audit the pre-existing 109 calculators' rates/formulas, edge cases and remaining untranslated labels/results separately. A default-output smoke test is not a financial or statutory accuracy certification.
4. The new pages have original formula descriptions and worked examples; review Hindi wording, numerical edge cases, accessibility and individual SEO content quality before indexing. The older hash-only financial tools do not all have individual canonical pages.
5. Obtain explicit final production approval before any merge/deployment. No deployment or indexing request is part of this branch work.
