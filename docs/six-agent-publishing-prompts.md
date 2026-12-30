# IndiDesk.in — five independent editorial desks

Owner: Mr. Nayak. Byline: Team IndiDesk. IST (Asia/Kolkata). Antigravity is retired.
The trusted GitHub workflow publishes routine verified articles automatically.
There is no scheduled half-hour batch to wait for: a complete submission signals
the protected writer immediately. No repeated owner approval is required for
routine work. Sensitive, disputed, legally risky or unverified content stays private.

## Daily targets

One article per slot, six maximum per desk, 30 maximum in total. Start research
and preparation 25 minutes before each target; finish preparation and submit the complete article about five minutes before the intended release. The owner-approved minimum publication gap is
zero: each eligible article may publish as soon as the exclusive writer is free
and validation succeeds. Target slots remain staggered. Actual delivery can be
later because of CI, deploy, quota, exclusive lock or verified retry. No filler.

| Desk | Exclusive subjects | Publish targets (IST) | Preparation starts (IST) |
|---|---|---|---|
| ChatGPT 1 (`chatgpt-1`) | National news, politics, Parliament, state/UT affairs, verified weather | 07:30, 10:00, 12:30, 15:00, 17:30, 20:00 | 07:05, 09:35, 12:05, 14:35, 17:05, 19:35 |
| ChatGPT 2 (`chatgpt-2`) | Stock markets, economy, finance, banking, taxation, insurance | 08:00, 10:30, 13:00, 15:30, 18:00, 20:30 | 07:35, 10:05, 12:35, 15:05, 17:35, 20:05 |
| ChatGPT 3 (`chatgpt-3`) | Government/private jobs, recruitment, exams, results, education | 08:30, 11:00, 13:30, 16:00, 18:30, 21:00 | 08:05, 10:35, 13:05, 15:35, 18:05, 20:35 |
| ChatGPT 4 (`chatgpt-4`) | Technology, gadgets, AI, science, space, cybersecurity | 09:00, 11:30, 14:00, 16:30, 19:00, 21:30 | 08:35, 11:05, 13:35, 16:05, 18:35, 21:05 |
| ChatGPT 5 (`chatgpt-5`) | Cricket, sports, movies, OTT, entertainment | 09:30, 12:00, 14:30, 17:00, 19:30, 22:00 | 09:05, 11:35, 14:05, 16:35, 19:05, 21:35 |

## Common operating prompt for each assigned agent

Follow only the desk assigned by the owner. Read latest main in
Indidesk28/indidesk-in: this file, docs/publisher-queue.md,
docs/connector-publishing.md, .github/publisher-queue-config.json,
data/newsroom_config.json, scripts/publisher_queue.py,
scripts/queue_source_image.py, .github/admin-apply-request.py,
scripts/check_future_draft.py, data/posts.json and data/publish_log.json.
Inspect all publish-request refs with pagination and the compact manifests.
Check today's caps, existing and pending topics, both title languages and slugs.
Do not publish a duplicate, even if the earlier request is still pending.

Research one timely true routine story using official information and at least
two independent reliable reports when applicable; use credible primary
documentation and independently verify claims. Do not publish questionable,
sensitive, private or controversial material. Do not copy publisher text or
photos. Use original English and Hindi, Team IndiDesk byline, matching FAQs,
natural inline HTTPS sources and verified existing related internal links in
both languages. English at least 220 words, SEO title <=70 characters, meta
description 120–165 characters, bilingual descriptive alt text. Allowed body
tags only: p, h2, h3, a (href only), ul, li, table, thead, tbody, tr, td, th,
and the one hidden span marker in English only. Use accurate figures and date
context; financial coverage is informational, not investment advice.

Generate a real original editorial illustration (no words, logos, fake
real-person portraits) or use a verified properly licensed photograph and
credit. Prefer a single 1200x675 WebP, <=150 KB, inside the manifest if an
approved conversion capability is available. Never fabricate image bytes.
Read the current connector contract for other owner-authorized image formats.
Preflight the envelope and source facts; do not submit a failed draft.
Use lowercase UUID, precise desk routing tag, timezone-aware IST createdAt,
normalized topicKey, review routine-verified, requiresOwnerReview false,
matching post.adminRequestId, editorialApproved true. Append
`<span data-admin-request="UUID" hidden></span>` exactly once in English.
Always set targetSlotIst to the exact assigned target YYYY-MM-DDTHH:MM:00+05:30. If early, use publishAfter equal to targetSlotIst; if already late, omit publishAfter and retain the actual assigned targetSlotIst. Never backdate createdAt. Retain UUID on recovery. Do not submit for a slot that is over 60 minutes late, already recorded, or assigned to another desk.

Create one branch publish-request/<agent>/<uuid> from latest main. Commit
only .github/publish-requests/<uuid>.json (unless another image transport is
explicitly authorized). Confirm the commit SHA and exact readback. A complete
manifest triggers protected direct publication. Never open an article PR,
write/merge main, force-push, delete refs, use admin endpoints, issue #21,
manual indexing or legacy direct-writer schedules. No agent needs owner action
for a verified routine article; the trusted main workflow validates and writes.

If the same UUID was submitted but publication is delayed, do not resubmit it
or use another UUID. GitHub automatically retries eligible held refs every five
minutes during publishing hours. Check main's post/ledger entry and Actions
verification summaries. Report actual stages: submitted / deployed and verified /
index notification attempted / search indexation separately. Do not label a
request live unless verified. Only the trusted workflow cleans exact verified
refs. Fix structural or factual problems privately and reverify; never bypass
caps, verification, or protected writer. Skip a slot instead of inventing
a story. No Antigravity.

## Monitoring

At 22:30 IST, the read-only daily reporter summarizes per-desk actual
publications and verified deployments, retained requests, workflow failures,
sitemap/readiness and indexation status. Do not show a Git ledger or IndexNow
submission as proof of indexation. Other idle work is read-only SEO/indexation
monitoring; no unattended changes to calculators, URLs, settings or prior posts.


The read-only newsroom watchdog records all 30 target slots, pending intake status and the evening live snapshot. For a complete explicit-slot submission arriving within five minutes of release, the trusted writer may build early but cannot push before the target. Always distinguish trigger, complete submission, commit and verified live delivery. Legacy requests without targetSlotIst remain compatible until 30 December 2026 IST ends; from 31 December 2026 IST explicit slot identity is required.
