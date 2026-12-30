# Five-desk controlled publication submission

Use the current [five-agent operating prompt](six-agent-publishing-prompts.md)
and [controlled publisher contract](publisher-queue.md) on latest main. Every
agent independently researches and validates one genuine routine article at its
scheduled target. No step involves Antigravity, manual owner approval, an article
pull request, direct writes to main or manual indexing.

## Intake

Read latest main's config, existing posts and ledger, and all pending
publish-request refs with pagination (including both headline languages, topicKey
and UUID). Verify caps: six per desk, 30 globally, one at a time. There is no
mandatory publication gap between validated articles. Prepare 25 minutes before
the intended slot, which remains a staggered target.
No artificial delay for a due article. Hold unverified or sensitive material
privately. Do not submit duplicate work or synthetic fixtures.

Provide a complete original bilingual article, source links, actual existing
internal links in both languages, 220+ words EN, SEO metadata, FAQs and alt text,
licensed photo with correct credit or original labelled AI illustration.
Use the established UUID, agent, IST createdAt, topicKey, review
routine-verified, requiresOwnerReview=false, post.editorialApproved=true,
post.adminRequestId, and English-only marker. Always specify targetSlotIst (the exact assigned India-calendar release timestamp, YYYY-MM-DDTHH:MM:00+05:30). Set publishAfter to that same timestamp if early; omit publishAfter if recovering after the scheduled time. Do not backdate createdAt or assign another desk’s slot. Recover the same UUID only within 60 minutes of its target. Legacy manifests without targetSlotIst remain compatible through 30 December 2026 IST only; from 31 December the writer holds them with SLOT_REQUIRED. Validate locally where possible; the trusted
runner performs all schema, source-structure, image and full-site checks.

## Image format

Preferred and approved for routine submission: exactly one actual single-frame
1200x675 WebP <=150,000 bytes in `image: "data:image/webp;base64,..."` inside
the request manifest. Use an available authorized image conversion method to
crop/convert the original, then verify actual format, dimensions and size.
Never invent bytes or misrepresent an AI image as documentary photography.

The runner also retains compatibility with `sourceImage` and
`sourceImageParts` if enabled and explicitly authorized for that submission:
actual PNG/JPEG/WebP source no larger than 5 MB, at least 1200x675 and at most
4096 per side / 16M pixels, single frame. Inline source manifest <=600 KB.
Multipart source uses numbered ASCII base64 files at
`.github/publish-requests/<uuid>/image-000.b64` etc., each <=900,000 characters
and <=64 parts, manifest last, sourceImageParts mimeType/count. Do not upload
extra image-part commits when approval permits only one optimized-JSON manifest.
Do not bypass a connector or approval guard. If image bytes cannot be verified
and sent with the authorized capability, hold and report the precise blocker.
The trusted runner can normalize authorized original bytes to compliant WebP.

## Submit and verify

Create only one new branch `publish-request/<agent>/<uuid>` from latest main.
Use the exact manifest path `.github/publish-requests/<uuid>.json`;
confirm branch/head SHA, read back the same JSON, verify the change list. The
manifest push emits an immediate signal; the protected main workflow validates
and publishes at most one due article, preserving the exclusive lock, category
and quota without a mandatory time gap.
A five-minute scheduled recovery checks retained submissions. Do not create a
duplicate if the trigger is delayed, GitHub cancels a pending job or Cloudflare
takes time. Do not delete a branch; the protected publisher cleans only the
exact verified completed ref. Report the UUID, branch, commit, timestamps,
topicKey, slug, source URLs, actual validation and observed publication state.

No agent-level owner approval needed for routine verified article submission.
No legacy direct writers, no manual issue-trigger, no indexing API.
Do not call a submission published until GitHub and live Cloudflare verification
confirm it. IndexNow submission and crawl-readiness are separate from actual
indexation.


Complete the article and image before creating a submission branch. If supported, create the manifest commit first and create the unique ref pointing to that commit atomically; otherwise commit the complete manifest immediately after creating the ref. A branch with missing manifest is held safely. Read the specific machine-readable HOLD code in Actions (e.g. MANIFEST_MISSING, IMAGE, SLOT_DESK_MISMATCH) and repair the same request without bypassing review.
