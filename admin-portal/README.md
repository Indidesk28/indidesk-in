# IndiDesk editorial admin (development branch)

A separate, GitHub OAuth-protected Cloudflare Worker for creating **new** bilingual articles, private D1 drafts, image optimization in-browser, translations, live previews, scheduling and SEO checks. Public website templates, URLs, existing articles, calculator pages, newsroom configuration and Antigravity schedules remain unchanged. The existing static-site builder consumes the same post schema. No ChatGPT or Antigravity dependency.

The Worker is initially deployed with production publication disabled and refuses publishing unless PUBLISH_ENABLED is explicitly set to true. No credentials belong in this repository.

## Preview locally
From the repository root run:
```
python3 -m http.server 8080 --directory admin-portal/public
```
Open http://localhost:8080. This editor preview has working form, switching between languages, image compression, FAQ inputs, formatting, preview and local SEO checks. It deliberately cannot save drafts, translate or publish without its private backend.

## One-time production setup (after owner approval)
1. Review the branch and tests; merge only with explicit production approval after checking latest main changes and the active Antigravity job schedule. If workflow changes are rejected by the GitHub installation, the owner must install the reviewed workflow file manually from the branch.
2. The private D1 database `indidesk-admin-drafts` and its drafts table/index were created and verified on 2026-12-28. The isolated Wrangler project already binds it as **DB**. Apply the OAuth session-table migration from `schema.sql` if it is not already present. No public-site migration is involved.
3. GitHub sign-in is now the chosen authentication mode (avoids Zero Trust payment-method enrollment). Register an OAuth App under the owner's GitHub Developer settings with homepage `https://admin.indidesk.in/` and callback `https://admin.indidesk.in/auth/callback`. Store its client ID and client secret as Cloudflare Worker secrets `GITHUB_OAUTH_CLIENT_ID` / `GITHUB_OAUTH_CLIENT_SECRET`. The app asks for identity only, no repository scope. It verifies immutable owner ID 373588471, uses S256 PKCE, state verification and 8-hour hashed D1 sessions with Secure/HttpOnly/SameSite host-only cookies. Do not substitute a publishing token for the OAuth secret.
4. Deploy separately from `admin-panel`, root directory `admin-portal`, Worker name `indidesk-admin`. Leave `PUBLISH_ENABLED=false`. Direct assets/API requests fail closed until the owner signs in.
5. Add custom domain **admin.indidesk.in** to the separate Worker using Cloudflare's dashboard or its route configuration. Do not replace the existing live indidesk-in Worker or its deployment settings. The previous proposed /admin address can be redirected to the subdomain separately with owner approval; using an isolated domain avoids changes to the public site's Worker.
6. Create a fine-grained GitHub token scoped solely to Indidesk28/indidesk-in with Contents read/write, Actions read/write, and Metadata read. Store via `npx wrangler secret put GITHUB_TOKEN`. Never share it in chat or place it in HTML or the repo. Rotate when needed. Confirm the repository Actions policy allows the new workflow to obtain contents:write with the workflow's GITHUB_TOKEN.
7. Enable Google Cloud Translation Basic API in the owner's Google Cloud project (billing/quotas as necessary), restrict its API key to Cloud Translation, and store with `npx wrangler secret put TRANSLATE_API_KEY`. Translation runs server-side, no AI agent account required. Manual bilingual entry works without a translation key. Translation is not fact checking; review every result. API fees/quotas may apply.
8. Deploy this separate Worker with `npx wrangler deploy` **from admin-portal/**, with PUBLISH_ENABLED still false. Confirm owner-only GitHub login protection on UI and every API, including direct worker/preview URLs. Confirm D1 drafts save, translation in both directions, image upload and preview, SEO and search listing. Do not enter private material in the local unauthenticated frontend.
9. Test a publication against an isolated sandbox repository/staging site before enabling production: exercise the exact source JSON schema and image, existing quality gate, build, validator, duplicate slug prevention, failure status, scheduled trigger, race with a fresh main update, and live URL confirmation. Review Cloudflare's deployment settings and verify GitHub Actions pushes trigger a live deployment. The included connector-side tests do not replace this integration test.
10. With the owner's separate approval, set PUBLISH_ENABLED=true and redeploy the admin Worker. Publish an owner-approved article and verify it in the live site, homepage, category, sitemap and Search Console.

## Publishing behavior
- Drafts and scheduled content remain in private D1 until the selected time. The five-minute cron checks queued and scheduled items; exact second-level timing is not guaranteed.
- At submission, mandatory checks and the owner's review confirmations must pass. An approved request is written as one commit on **admin-request/<UUID>**, not directly to main. This is a public GitHub repository: approved staging content is publicly visible to GitHub viewers after submission/dispatch, even before the deployment.
- The manual GitHub Actions workflow on main fetches that exact pinned request, revalidates safe article markup and image, applies it only if the slug and path are unused, then runs the existing draft checker, static site builder, and full site validator. It pushes a single non-forced fast-forward commit. A competing Antigravity change will make the push fail rather than overwrite it. The same request can safely be retried (unique request id); an existing article with the same slug is never modified.
- The Worker checks the exact request id in the production posts index and a marker on the live page before showing Published. Build or deployment failures are not reported as success. Inspect GitHub Actions if status is failed. The Worker does not auto-merge anything on this development branch. Approved staged request branches are retained for audit until the owner cleans them up.
- Article URLs use the existing /article/<slug>/ convention. The builder already generates canonical tags, NewsArticle/Article, breadcrumbs, social cards, related articles, feeds, and XML/news sitemaps; the current article format is **one bilingual URL**, not two distinct language URLs. Hindi metadata and alt text are stored as additional fields for future template upgrades; the existing canonical HTML uses English SEO metadata. FAQ rich results, News/Discover appearance, rankings and indexing are never guaranteed.
- Existing published articles are read-only in the admin panel, per newsroom policy. Editing/deleting legacy content or changing URLs requires a separate explicit owner-authorized feature with audit/redirect safeguards.
- Source-link checks validate format and presence, not the factual reliability or accessibility of every remote link; the existing site validator handles internal links and structural checks. Search Console analytics/indexing integration, revision history and automatic external link checks are future phases.
- Automated content creation, automatic fact checking and generation of an authentic photograph are deliberately not included. User writes and verifies content.

## Tests
```
node --test admin-portal/tests/*.test.mjs
python3 -m unittest discover -s admin-portal/tests -p 'test_*.py'
```
These tests cover safe HTML, author approval, duplicate slug, translation preservation and authentication, image validation, idempotency and append-only article source handling. Cloudflare D1, live OAuth/translation, CI permissions and production deployment require the setup above.

## Development verification (2026-12-28)
- 9 Node tests and 6 Python tests passed locally.
- Isolated draft gate and actual static builder passed on a temporary copy of the December 28 production article index, using a test-only candidate. All 35 pre-existing post objects remained unchanged; the generated article HTML, homepage, finance category and sitemap contained the fixture post. No fixture was pushed or published.
- The existing static builder renders the English article in HTML and supplies the Hindi version through the website’s language-switch mechanism; distinct server-rendered Hindi pages are not part of this branch.
- Local browser smoke test could not run because the environment lacks a runnable Chromium binary. The full live-site validator, private D1, OAuth and real translation end-to-end checks still need the production-equivalent sandbox described above.

- GitHub OAuth authentication selected by owner; six additional Node tests passed (15 Node + 6 Python = 21 total). Production publication remains disabled.
