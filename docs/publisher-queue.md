# IndiDesk controlled direct publishing

The five ChatGPT editorial agents have standing authorization for original,
routine verified bilingual news. Antigravity and legacy direct-writing agents
remain retired. Each desk has six posts maximum per India calendar day; global
limit 30 including existing publications. Target slots are every 30 minutes from
07:30 through 22:00 IST, starting ChatGPT 1, alternating through ChatGPT 5
six times. Prepare 25 minutes before each target. See
[six-agent-publishing-prompts.md](six-agent-publishing-prompts.md).

## Immediate controlled publication

1. Each agent independently submits a complete data-only manifest on its own
   unique `publish-request/<agent>/<uuid>` branch from latest main.
2. A manifest push triggers the unprivileged `publication-signal.yml`.
   It checks out no code and has no write credentials. The default-branch
   `publisher-queue.yml` receives its successful same-repository push event,
   checks out trusted current main, and inspects only the validated request ref.
3. The trusted writer shares the existing admin workflow's
   `indidesk-manual-publication` concurrency group. It validates request ID,
   agent/category/quotas, duplicates, sources and bilingual editorial structure,
   dates, HTML, SEO, FAQs, actual image, and the complete built site. Structural
   validation supplements, not replaces, the agent's source fact-check.
4. It writes at most one article per fast-forward push; never force-pushes main.
   The owner-approved `minimumGapMinutes` is zero: due articles may publish
   immediately after validation and the prior live deployment check, without
   a forced time gap. The exclusive concurrency lock, one-article write limit,
   and recheck of main before pushing remain mandatory. If a positive gap of
   at least 30 minutes is explicitly configured in future, it is enforced.
5. It verifies actual live Cloudflare article payload, canonical, thumbnail,
   sitemap/news sitemap/RSS and public article indexes. Only after live proof
   does it attempt automatic indexing notifications and clean the exact
   unchanged completed submission ref using a SHA lease. Never delete a pending
   ref or reuse a UUID. Existing articles and calculators remain unchanged.

The routine path no longer waits for a half-hour batch. The submission branch is
durable recovery input, not a proposed PR or manually approved waiting queue.
No agent writes main or uses admin portal/API or recovery issue #21.
Never run submitted branch code or use its artifacts. Retained data-only refs
protect against delayed/canceled GitHub runs, main movement and transient failure.
GitHub Actions concurrency is not guaranteed FIFO; a pending job may be replaced,
so the five-minute scheduled recovery rechecks all remaining eligible refs
(07:30–22:25 IST). Malformed, stale, duplicate, wrong-desk and over-quota requests
are held; other eligible refs can proceed. A failed prior live deployment must
be verified before another production push, protecting existing content.

This is a target cadence, not a promise of exact wall-clock live times.
GitHub-hosted runner startup, build time and Cloudflare delivery can vary;
external direct writers must stay disabled. Agent labels are routing tags,
not credential boundaries. Never share unrestricted owner tokens.

## Request and release

Exactly the established approved manifest schema:
id (lowercase UUID), agent, createdAt (timezone-aware), topicKey, review
routine-verified, requiresOwnerReview false, post with editorialApproved true
and matching adminRequestId, and a real approved image transport.
The English body has the required hidden marker once, Hindi never. Use
[connector-publishing.md](connector-publishing.md) for the submission format.

Only routine verified public content belongs in this public repository.
Sensitive or unverified material remains private. Never commit owner-review
drafts or synthetic test news. Set publishAfter only for an actual intended
release (createdAt minus two minutes to plus seven days); omit it for an
immediately due submission. The production writer retains a future request
until its scheduled time and measures draft age from its later timestamp.
No extra arbitrary ten-minute delay: preparation starts ten minutes earlier.

## Fail-safe and recovery

The existing config `.github/publisher-queue-config.json` is the kill switch.
Manual workflow dispatch defaults to dry-run; optional legacy owner command on
the designated recovery issue remains guarded but is not an agent operation.
No normal publishing depends on owner's manual approval/comment.
Only the trusted writer performs indexing/cleanup. Failed deployment leaves
the exact ref intact so the next recovery run verifies again; an invalid request
must not be retried as a new UUID. Never revert potentially published content
automatically, delete changed refs or bypass validation to fill a quota.

Live verification uses `scripts/verify_queue_deployment.py`. Automatic
IndexNow attempts (hub, Bing, Yandex, Naver, Seznam) and Google/News readiness
checks use the existing .github/indexation-config.json and
.github/indexnow-config.json. Retained newly verified refs also receive
notifications, because a delayed deployment may have missed the first attempt.
Individual provider failures are reported without falsely claiming indexation.
Google indexing is separate; do not use its restricted ordinary-news Indexing API.
Check GSC if connected. Public deployment/notification/readiness do not prove
appearance in Google Search.

Infrastructure changes are tested in isolated CI before merging. A real
verified pilot and actual trigger/deployment evidence are required before
activating each scheduled editorial task. Preserve existing site functionality,
Cloudflare configuration, admin authentication and external publishing pauses.


## Slot reliability upgrade

New agents record targetSlotIst (exact assigned timestamp with +05:30). Early requests use publishAfter equal to that slot. Late recovery preserves targetSlotIst, uses true createdAt and omits publishAfter; maximum recovery window 60 minutes on the same IST date. Only one publication per explicitly identified slot is allowed. Legacy requests are not automatically assigned to a slot. The transition ends at 00:00 IST on 31 December 2026; missing explicit slot identity is held with SLOT_REQUIRED thereafter. A direct explicit-slot manifest arriving within five minutes of release may be built early; the protected writer still waits until release before pushing. The watchdog workflow reads trusted main, reports the complete daily slot schedule, pending intake diagnostic codes, and a live verification snapshot at 22:30 IST. It never writes main, publishes, deletes refs, or claims an absent request proves why an agent did not execute.
