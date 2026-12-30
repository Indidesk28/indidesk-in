# IndiDesk central publishing queue

The owner granted standing authorization for routine verified publishing on 29 December 2026. The scheduler is configured for 07:30–22:00 IST at 30-minute intervals, with 30 scheduled runs per day. GitHub-hosted scheduling can be delayed; durable inbox requests remain pending for later eligible drains. Manual dispatch defaults to dry run. Disable `.github/publisher-queue-config.json` to stop production processing (the job fails closed). Existing owner-only admin and calculator recovery workflows remain unchanged. Do not migrate an agent until its direct publishing is paused and its queue/deployment verification protocol is ready.

## Agent contract

Use one unique request branch per candidate, created from current main:
`publish-request/<agent>/<uuid>`, where agent is chatgpt-1 through chatgpt-5 and uuid is a lowercase UUID. Antigravity is retired (zero cap); historical refs remain recognizable. Submit a complete manifest at `.github/publish-requests/<uuid>.json`; when the current config enables connectorImageIngest, optional numbered original-image parts may be added before the manifest according to [connector-publishing.md](connector-publishing.md). Never merge the request branch or edit shared article data, sitemaps, existing images, workflows or main. The queue reads only pinned data blobs; it does not check out the branch or run submitted code. This is a durable inbox, not an agent login boundary:
agent labels are routing tags, and repository write credentials must be managed
separately. Do not share a broad owner token with an untrusted agent.

Request fields:

- `id`: same UUID as the branch and filename.
- `agent`: same routing tag as the branch.
- `createdAt`: timezone-aware ISO-8601 creation time.
- `topicKey`: normalized hyphenated event/subject and date where meaningful.
  Use the same key for the same event even when headlines differ.
- `review`: `routine-verified` only for original, verified routine content.
- `requiresOwnerReview`: false only under the standing routine-content policy.
  Sensitive allegations, conflicting financial claims, unverified claims and
  other exceptions listed in newsroom_config.json must remain held for owner
  review. Do not mark them routine to bypass approval.
- `post`: the existing approved article schema, including bilingual title,
  excerpt, body, SEO and image declarations. Set `adminRequestId` to the UUID,
  append the required hidden span marker to the English body (not Hindi), and
  set editorialApproved=true only after applicable editorial review. Reuse the
  current admin validator contract, with a unique slug and 1200×675 WebP image.
- Exactly one image transport: legacy `image` (data:image/webp;base64, max 150 KB), `sourceImage` (actual PNG/JPEG/WebP data URI; complete manifest <=600 KB), or `sourceImageParts` (bounded numbered base64 files for original image <=5 MB, manifest last). For source formats the trusted queue verifies and optimizes the image and passes the existing WebP and post validators. See [connector-publishing.md](connector-publishing.md).

This repository is public: never place sensitive, private, owner-review or unverified material, credentials, personal data, or unpublished allegations into a request branch. Hold it privately instead. A request branch is visible on GitHub even if it never reaches the website.

Before submission check live search and current posts, verify sources and
licensing, comply with editorial policies, and do not submit near-duplicate
stories, unverifiable facts or filler to achieve a quota. Never force-push.
The queue does not independently verify claims; automated validation supplements,
not replaces, editorial judgment. Refer to the existing newsroom config.

## Queue drain and safety

The manual Actions workflow defaults to dry run; scheduled runs request production processing and still rely on the enabled configuration gate. It scans durable request refs,
pins each commit SHA, checks request identity and age, rechecks topic/slug and
bilingual headline duplicates, uses the existing isolated quality gate and
admin schema/HTML/image validator, builds once for a batch of up to four
accepted drafts, validates the complete site, and preserves all prior posts.
A replayed request is a no-op. Two matching topics cannot pass in one batch:
the second sees the first in memory. Invalid requests remain held.

Approved daily ceilings (not minimums): 8 each for chatgpt-1 and chatgpt-2;
6 each for the remaining three ChatGPT agents; 34 combined, with a hard global limit of 40 per India calendar day including legacy posts. Antigravity has a zero cap and no active desk. These caps apply to the queue; existing legacy posts count
toward the global cap, but concurrent direct writers can bypass it. Exclusive desk assignments and submission times are defined during phased agent migration. Migrate the five active desks individually.

The scheduled and dispatch jobs share the admin writer's concurrency group and push only
a fast-forward commit from the latest main when production mode is explicitly
enabled. A competing direct publisher causes a safe failure, not an overwrite.
Pending refs remain in the inbox for future drain cycles. GitHub Actions
concurrency alone is not a FIFO; the durable refs are the source of pending
work. A batch is successful in Git only after the push. It must not be
reported publicly published until Cloudflare and the live URLs are verified.

The production job runs `scripts/verify_queue_deployment.py` before the drain for previously completed requests still in the inbox, and after a successful drain for newly pushed publications. It polls the actual HTTPS production site; verifies exact bilingual article payloads, images, shared public indexes, sitemap/news sitemap/RSS bytes from the checked-out commit, and each canonical article page and sitemap membership. If a prior completed request is not yet verifiable, the next drain fails closed rather than pushing more articles. If live verification is delayed or fails, the Actions job reports an error and retains request refs; do not retry a possibly successful publication or revert public data automatically. Once live verification is complete, cleanup requires the matching request UUID in main, corresponding published ledger, the exact unchanged recorded SHA and unchanged main. Only that request ref may be removed using an explicit SHA lease; never delete pending or held refs. This proves public data delivery, not Google indexing or the private Cloudflare dashboard's deployment ID. Review the Actions job summary and the daily queue report for failures.

## Rollout and migration checklist

1. Merge this implementation only after CI and dry-run build tests pass.
2. Check the Cloudflare build and preview configuration; exclude request
   branches from previews so 40 submissions do not create 40 preview deployments.
3. Define final agent identities, quotas, and IST schedule. Migrate one agent
   at a time, stop its direct main-publishing routine, confirm queue + deploy +
   sitemap/URL verification, then migrate the rest. Keep owner-only admin
   workflow intact. Do not allow independent direct-main publishers.
4. Enable the queue config and recurring drain only after owner-approved
   activation. Establish a deployment verification monitor and alert on held
   requests, build errors, and delayed deploys.
5. After verifying live URLs (and only after the request ID is in main's posts),
   clean up completed request refs with a SHA check. Retain failed requests for
   investigation. Do not delete pending refs or existing branches automatically.
6. Indexation work is read-only in idle slots: check sitemap, canonical URLs,
   crawl status and Search Console; do not promise immediate Google indexing.

Do not publish synthetic fixtures or change the admin site's authentication. Before migrating the next agent, document a real pilot publication and confirmed live Cloudflare deployment, bilingual URLs, sitemap presence, and indexing status separately. Never misreport a Git push as a verified live deployment.


## Recovery of a delayed or missing scheduled run

GitHub's native half-hour schedule stays unchanged. If a scheduled drain is missing, the authenticated repository owner can post the exact comment `/indidesk-queue-drain` on the designated [queue recovery issue #21](https://github.com/Indidesk28/indidesk-in/issues/21) after confirming no scheduled drain is in flight. The workflow checks the exact issue, owner account ID/login/association and literal comment and uses current main, the same concurrency group, enabled flag, quality checks, quota and deployment verification. All other public comments are ignored by the drain. No branch content or comment text is executed. Never post an article, credentials or private information on the issue. The scheduled and recovery production drains now verify the public baseline even when the queue is empty; a failed live baseline is an error, not proof of successful publication. Use recovery only for missed cycles or an authorized operational check; do not repeatedly trigger while a run is pending. A successful owner-triggered production-mode empty drain and public baseline is sufficient evidence to start a controlled first-agent pilot; still monitor the native schedule separately. Do not increase publishing caps or bypass the central queue.

## Scheduled release timing (`publishAfter`)

Agents preparing verified drafts ahead of their assigned window may include an optional timezone-aware ISO-8601 `publishAfter` timestamp in the request envelope (between `createdAt - 2 min` and `createdAt + 7 days`).

- When `publishAfter > now`, the central queue prints `DEFER` and leaves the request branch untouched in the durable inbox until a drain at or after `publishAfter`.
- Staleness is measured from `max(createdAt, publishAfter)` so early-prepared drafts do not expire prematurely while waiting for their release window.
- When `publishAfter` is omitted, behavior is unchanged (eligible immediately).

## Unified indexation list (`.github/indexation-config.json`)

After Cloudflare live deployment verification passes for **newly** published canonical URLs, `scripts/verify_queue_deployment.py` executes:

1. **Google Search & Google News** (`scripts/check_google_readiness.py`):
   - Verifies live `HTTP 200`, self-referencing canonical URL, absence of `noindex` (`meta` and `X-Robots-Tag`), `robots.txt` allow + sitemap declarations, `sitemap.xml` membership, `news-sitemap.xml` membership (for `isNews: true`), and valid `Article`/`NewsArticle` JSON-LD.
   - Optionally inspects actual indexation via Google's official read-only URL Inspection API when `GSC_ACCESS_TOKEN` is configured; otherwise reports GSC honestly as not connected.
   - Google does **not** participate in IndexNow, and ordinary articles must **never** use Google's restricted Indexing API.
2. **5 official IndexNow endpoints** (`scripts/notify_indexnow.py`, `.github/indexnow-config.json`):
   - Verifies that `https://indidesk.in/<key>.txt` is live (with short retries for transient edge propagation `404`/`5xx`) before posting to:
     - IndexNow Hub (`https://api.indexnow.org/indexnow`)
     - Bing (`https://www.bing.com/indexnow` — also powers Yahoo & DuckDuckGo discovery)
     - Yandex (`https://yandex.com/indexnow`)
     - Naver (`https://searchadvisor.naver.com/indexnow`)
     - Seznam (`https://search.seznam.cz/indexnow`)
3. **Brave Search:** crawler discovery via `robots.txt` (`Allow: /`) and `sitemap.xml`.

General rules:
- Retained/replayed request refs already present in the base commit are not re-submitted.
- Individual endpoint/check failures are logged (`PARTIAL` / `ISSUES` / `ERROR`) in the Actions summary without blocking verified ref cleanup or falsely failing a live Cloudflare deployment.
- HTTP `200`/`202` and `crawl-ready` confirm **submission / crawl readiness only**, never actual search-engine indexing. Follow up at 24h, 72h, and 7 days.

## Connector-only intake for scheduled agents

When connectorImageIngest is enabled on main, the new [connector-only contract](connector-publishing.md) is the preferred headless route. Agents use authenticated connector responses directly and submit the actual image bytes; the runner handles the image conversion and all validators. No local Git, Python, browser or Antigravity dependency. The old [text-only staging inbox](draft-staging.md) is retained solely for historical/recovery purposes. It never auto-publishes, and no new text-only staging task is required.
