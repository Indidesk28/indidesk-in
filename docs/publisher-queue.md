# IndiDesk central publishing queue

The owner granted standing authorization for routine verified publishing on 29 December 2026. The scheduler is configured for 07:30–22:00 IST at 30-minute intervals, with 30 scheduled runs per day. GitHub-hosted scheduling can be delayed; durable inbox requests remain pending for later eligible drains. Manual dispatch defaults to dry run. Disable `.github/publisher-queue-config.json` to stop production processing (the job fails closed). Existing owner-only admin and calculator recovery workflows remain unchanged. Do not migrate an agent until its direct publishing is paused and its queue/deployment verification protocol is ready.

## Agent contract

Use one unique request branch per candidate, created from current main:
`publish-request/<agent>/<uuid>`, where agent is chatgpt-1 through chatgpt-5 or
antigravity and uuid is a lowercase UUID. Submit only one file at
`.github/publish-requests/<uuid>.json` on that branch. Never merge the request
branch or edit shared article data, sitemaps, images, workflows or main.
The queue reads only the pinned JSON blob; it does not check out the branch
or run any submitted code. This is a durable inbox, not an agent login boundary:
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
- `image`: data:image/webp;base64, followed by the encoded image (max 150 KB).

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
6 each for the remaining three ChatGPT agents and Antigravity, 40 total per
India calendar day. These caps apply to the queue; existing legacy posts count
toward the global cap, but concurrent direct writers can bypass it. Exclusive desk assignments and submission times are defined during phased agent migration. Do not start all six agents at once.

The scheduled and dispatch jobs share the admin writer's concurrency group and pushes only
a fast-forward commit from the latest main when production mode is explicitly
enabled. A competing direct publisher causes a safe failure, not an overwrite.
Pending refs remain in the inbox for future drain cycles. GitHub Actions
concurrency alone is not a FIFO; the durable refs are the source of pending
work. A batch is successful in Git only after the push. It must not be
reported publicly published until Cloudflare and the live URLs are verified.

## Rollout and migration checklist

1. Merge this implementation only after CI and dry-run build tests pass.
2. Check the Cloudflare build and preview configuration; exclude request
   branches from previews so 40 submissions do not create 40 preview deployments.
3. Define final agent identities, quotas, and IST schedule. Migrate one agent
   at a time, stop its direct main-publishing routine, confirm queue + deploy +
   sitemap/URL verification, then migrate the rest. Keep owner-only admin
   workflow intact. Do not allow six independent direct-main publishers.
4. Enable the queue config and recurring drain only after owner-approved
   activation. Establish a deployment verification monitor and alert on held
   requests, build errors, and delayed deploys.
5. After verifying live URLs (and only after the request ID is in main's posts),
   clean up completed request refs with a SHA check. Retain failed requests for
   investigation. Do not delete pending refs or existing branches automatically.
6. Indexation work is read-only in idle slots: check sitemap, canonical URLs,
   crawl status and Search Console; do not promise immediate Google indexing.

Do not publish synthetic fixtures or change the admin site's authentication. Before migrating the next agent, document a real pilot publication and confirmed live Cloudflare deployment, bilingual URLs, sitemap presence, and indexing status separately. Never misreport a Git push as a verified live deployment.
