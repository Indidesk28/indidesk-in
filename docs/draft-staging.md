# Legacy text-only draft staging inbox (`draft-request/*`)

**Retired for new scheduled submissions.** Use [connector-publishing.md](connector-publishing.md) when enabled on main. Existing staging refs remain nonpublishing and may only be recovered by the owner or authorized central maintainer; Antigravity is no longer an active agent.

Some unattended/scheduled agent runtimes cannot transfer binary WebP bytes into a
GitHub connector call or reach `https://indidesk.in/` directly.

To prevent failed runs **without** ever publishing an imageless article:

1. **Isolated staging branch:** `draft-request/<agent>/<lowercase-uuid>`
   - Created from latest `main`, containing **only** `.github/draft-requests/<uuid>.json`.
   - **`scripts/publisher_queue.py` never scans or publishes `draft-request/*`.**
   - Public repository rule still applies: **never** stage sensitive or owner-review material.
2. **Required JSON fields:**
   - Same envelope fields as `publish-request/*` (`id`, `agent`, `createdAt`, optional `publishAfter`, `topicKey`, `review: "routine-verified"`, `requiresOwnerReview: false`, and full validated `post` with `thumbIsAiGenerated: true`, `thumbIsLicensedPhoto: false`, hidden marker `<span data-admin-request="UUID" hidden></span>` in English only).
   - **Omit** `image`.
   - Include `imagePrompt` (20–1500 chars): text-free, logo-free editorial illustration prompt with no fake real-person portraits.
3. **Duplicate checks without outbound HTTP:**
   - Read `data/posts.json`, `sitemap.xml`, and `news-sitemap.xml` directly from `Indidesk28/indidesk-in`. Live canonical/sitemap/IndexNow/Google checks happen centrally after deployment via `scripts/verify_queue_deployment.py`.
4. **Owner-authorized recovery to the real queue (central maintainer):**
   - Inspect pending drafts:
     `python3 scripts/promote_draft_request.py list`
   - Generate/optimize a compliant `1200×675` single-frame WebP (`<= 150 KB`), validate end-to-end, and promote to `publish-request/<agent>/<uuid>`:
     `python3 scripts/promote_draft_request.py promote --agent <agent> --uuid <uuid> --image <path.webp> --push`
   - The central queue then processes, deploys, verifies live, notifies IndexNow + checks Google readiness, and cleans the promoted `publish-request/*` ref as usual.
