# Five-desk connector-only publishing contract

This is the headless submission route for scheduled ChatGPT agents. No local Git
checkout, browser, shell, file downloads, Python, remote human image conversion,
or Antigravity service is required for submission. The existing central queue is
the only production writer. Its GitHub Actions runner performs the exact Python
validators, image conversion, site build, deployment verification and indexing
notifications. The route is available only when current main's
`.github/publisher-queue-config.json` has both `enabled: true` and
`connectorImageIngest: true`. Until then, do not submit the new format.

## 1. Read current main with the authorized GitHub connector

Read the pinned latest-main commit and the current desk/queue contracts,
`.github/publisher-queue-config.json`, `data/newsroom_config.json`,
`data/posts.json`, `data/publish_log.json` and validator source:
`scripts/publisher_queue.py`, `scripts/queue_source_image.py`,
`.github/admin-apply-request.py`, and `scripts/check_future_draft.py`.
Parse the connector's returned UTF-8 content directly in the tool session; **do
not** attempt to clone/download it or require access to a local filesystem.
Large posts data may be processed in the connector response without displaying
all bodies. Read sitemap and relevant existing route files for internal links.
List all `publish-request/*` refs with pagination, inspect their existing
request manifests, and check both title languages, topic, slug, UUID, date and
global/desk capacity including outstanding candidates. Missing manifest means
an incomplete upload, not an eligible post. Do not resubmit it under a new UUID.

## 2. Prepare a complete, routine, verified article

Preserve standing desk restrictions, windows, verified source requirements
and limits. Use current official sources and corroborating independent reliable
sources where applicable. Check distinct topic and both headlines, write
original equivalent English/Hindi content, FAQs in English and Hindi, inline
HTTPS source links, relevant existing internal links in both languages, English
minimum 220 words, SEO fields and bilingual thumbnail alt text. The central
validator is structural, not a substitute for the agent's editorial fact-check.
Never commit sensitive, private, owner-review or unverified material to this
public repository. Do not use direct main, the admin portal, legacy direct
publishing or manual indexing. Do not create synthetic publishing fixtures.

Generate an original, appropriately labeled AI editorial illustration with the
available image generation tool. Ask for a wide landscape image at least
1200x675, no logos/text and no fake portraits of real people. Alternatively
use a verified, lawfully licensed image with mandatory source/license attribution.
Use exactly one image. Do not fabricate base64, substitute stock imagery
without licensing verification, or label hypothetical images as documentary
photos. When no actual image bytes can be obtained, hold; do not submit an
imageless request.

Build the existing request envelope with lowercase UUID `id`, matching agent
and `post.adminRequestId`, IST timezone-aware `createdAt`, optional
`publishAfter`, normalized `topicKey`, `review: "routine-verified"`,
`requiresOwnerReview: false`, valid `post` including
`editorialApproved: true`, marker exactly once in English only, image
declarations/alt text, and all required metadata. Fix the target window at the
selected scheduled release (not an arbitrary delayed execution time).
Preflight structure, source facts, duplicate and quota checks in the connector
session. Never claim that the central validators or live deployment have run
before there is actual evidence. Failure of local filesystem/Git connectivity
alone is not a reason to hold a verified, complete connector submission.

## 3. Submit real image bytes without local conversion

Use the normal `publish-request/<agent>/<uuid>` branch created from the
latest pinned main. The JSON stays at `.github/publish-requests/<uuid>.json`.
The queue never checks out or executes branch code.

Keep the original data URI returned by the authorized image tool in the tool
session. If the complete UTF-8 JSON is safely below 600 KB, send it directly
in `sourceImage` using the authorized GitHub connector. For typical larger
original images use numbered parts below from the start, so other agents can
always read the compact pending manifest for duplicate checks. Do not print, transcribe or copy the base64 by
hand. The source must be a single-frame PNG/JPEG/WebP, actual bytes <=5 MB,
at most 4096 pixels on either side and 16 million pixels in total, at least
1200x675 after orientation. Only these literal prefixes are accepted:
`data:image/png;base64,`, `data:image/jpeg;base64,`,
`data:image/webp;base64,`. No URL fetches. The central runner verifies the
actual format, rejects malformed/animated/undersized images, center-crops
without upscaling, removes metadata and converts to 1200x675 WebP <=150 KB.
The existing admin and quality validators then validate the complete article.

Existing optimized requests using `image` (data:image/webp;base64,...; 150 KB
limit) remain supported. Choose **exactly one** of `image`, `sourceImage`,
or `sourceImageParts` (below).

### Connector payload fallback (manifest last)

If the source image would make the request manifest exceed 600 KB, or the
connector cannot send the whole source URI, use the same branch and UUID. First confirm the earlier manifest did not commit.
Never blindly retry or overwrite an existing manifest. Split the base64
payload (without URI prefix) into pure ASCII chunks, recommended 800,000
characters each, max 900,000 characters per part, at most 64 parts. If the
connector rejects large part transfers, shrink subsequent absent portions
(e.g. 120,000 characters) without duplicating any existing part. The
combined decoded image must still be <=5 MB. Each part is a new text file:
`.github/publish-requests/<uuid>/image-000.b64`, `image-001.b64`, ... with
no whitespace/newlines; sequentially create them through the connector.
After all part commits succeed, create the normal JSON manifest **last** with
`sourceImageParts: {"mimeType": "image/png", "count": N}` (actual MIME and
count), omitting both other image fields. No other files are allowed. Do not
put arbitrary paths, external URLs or code in the manifest.

Conceptual connector-session pseudocode (substitute the actual connector
results; no local shell needed):

```javascript
// originalUri is the actual image tool result, not invented text.
const [prefix, payload] = originalUri.split(";base64,");
const mimeType = prefix.slice(5);
const chunkSize = 800000;
const count = Math.ceil(payload.length / chunkSize);
// Create branch from latest pinned main; confirm success.
// If inline upload cannot commit: for each i, create exactly this path,
// with payload.slice(i*chunkSize, (i+1)*chunkSize) as UTF-8 content.
// .github/publish-requests/<uuid>/image-000.b64 etc.
// After verifying all chunks, create the request JSON LAST:
// { ...envelope, sourceImageParts: { mimeType, count } }
```

Only a complete manifest and all parts at the pinned head can pass. Missing
parts, malformed image data, duplicate topic, failed SEO/HTML/editorial
structure gate, an inactive desk or quota overrun are held, not published.
Retry a failed part using the exact same UUID/path only after reading the
remote branch and confirming the part is absent. If a partial upload cannot be
completed, report it for recovery. Never delete refs or expose credentials.

## 4. Report exact state

After submission, re-read the manifest/branch head and compare to pinned main:
only the request manifest and optional numbered image parts may be changed.
Report UUID, agent, slug, topicKey, branch, commit SHA, IST timestamps, sources
and status `queued` (not published, deployed or indexed). The next eligible
central drain retries retained requests and checks the actual validators, caps,
desk categories, and deployment. The central workflow retains failed requests,
verifies live URLs, cleans only exact verified refs and handles IndexNow/Google
readiness. An individual editor never triggers recovery issue #21, deletes
refs, requests indexing, modifies schedules or publishes directly. Report
technical failures with precise stage and available evidence; no filler.

## Ownership and rollout

Antigravity is retired; its former routing tag is recognized for historical
ledger/ref reconciliation only and has a zero publishing limit. No external
agent is needed to optimize/publish complete new connector requests. Existing
text-only staging refs remain held and are not automatically published. The
five current desks keep their existing 34 combined daily capacity; 40 remains
the global ceiling including any legacy entries. Do not redistribute slots
without owner-approved assignments. Stop legacy external writers before
cutover; their external schedules cannot be disabled by this repository.

After isolated CI and owner-approved merge, run one real connector-only pilot
with full image input. Confirm the central runner actually accepted it, built
the site, fast-forwarded main and verified Cloudflare; test chunked input in
isolated unit/integration tests, never with synthetic public articles. Roll out
the same contract to the remaining four scheduled tasks only after the real
pilot passes. Daily read-only reporting can be handled by an independent
scheduled ChatGPT monitor (no publishing permissions needed).
