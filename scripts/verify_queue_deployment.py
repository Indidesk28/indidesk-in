#!/usr/bin/env python3
"""Verify queue publications on the real Cloudflare site; clean only exact completed refs."""
import argparse
import hashlib
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import time
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET

import publisher_queue as q

SITE = "https://indidesk.in"
SHARED = ("article/posts-index.json", "article/ticker-index.json",
          "sitemap.xml", "news-sitemap.xml", "feed.xml")
MAX_BYTES = 8_000_000

class VerificationError(RuntimeError):
    pass

def checked_entry(entry, post, rid):
    if (entry is None or entry.get("queueRequest") != rid
            or entry.get("slug") != post.get("slug")
            or not isinstance(entry.get("queueSha"), str)
            or not q.SHA.fullmatch(entry["queueSha"])
            or not q.SLUG.fullmatch(post.get("slug", ""))
            or post.get("thumb") != "/assets/thumbs/" + post["slug"] + ".webp"):
        raise VerificationError("Completed request has inconsistent ledger or article: " + rid)

def select_work(posts, ledger, old_ids, request_refs):
    """Return only newly pushed entries and exact completed inbox refs."""
    by_id = {p["adminRequestId"]: p for p in posts if p.get("adminRequestId")}
    entries = {e["queueRequest"]: e for e in ledger
               if e.get("status") == "published" and e.get("queueRequest")}
    work = {}
    for rid, entry in entries.items():
        if rid in old_ids:
            continue
        if rid not in by_id:
            raise VerificationError("New queue ledger entry has no matching post: " + rid)
        checked_entry(entry, by_id[rid], rid)
        work[rid] = (entry, by_id[rid])
    clean = {}
    for ref, sha, agent, rid in request_refs:
        if rid not in by_id:
            continue  # pending, invalid, or held ref must never be deleted
        entry = entries.get(rid)
        checked_entry(entry, by_id[rid], rid)
        if entry.get("queueAgent") != agent or entry["queueSha"] != sha:
            raise VerificationError("Completed request ref changed; retain for manual review: " + rid)
        work[rid] = (entry, by_id[rid])
        clean[rid] = (ref, sha)
    return work, clean

def live_read(path):
    url = SITE + "/" + path.lstrip("/")
    request = urllib.request.Request(url, headers={
        "Accept-Encoding": "identity", "Cache-Control": "no-cache",
        "User-Agent": "IndiDesk deployment verification"})
    with urllib.request.urlopen(request, timeout=12) as response:
        actual = urllib.parse.urlsplit(response.geturl())
        if response.status != 200 or actual.scheme != "https" or actual.netloc != "indidesk.in":
            raise VerificationError("Unexpected live URL or HTTP status: " + path)
        data = response.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise VerificationError("Live response exceeds verification limit: " + path)
        return data

class Canonical(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and "canonical" in a.get("rel", "").lower().split():
            self.links.append(a.get("href"))

def verify_live(root, work, fetch=live_read):
    def exact(path):
        expected = (root / path).read_bytes()
        observed = fetch(path)
        if hashlib.sha256(expected).digest() != hashlib.sha256(observed).digest():
            raise VerificationError("Live asset differs from verified Git checkout: " + path)
        return observed
    shared = {path: exact(path) for path in SHARED}
    sitemap = ET.fromstring(shared["sitemap.xml"])
    urls = {n.text for n in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
    verified = []
    for rid, (_, post) in sorted(work.items()):
        slug = post["slug"]
        path = "article/" + slug + "/"
        canonical = SITE + "/" + path
        parser = Canonical()
        parser.feed(fetch(path).decode("utf-8"))
        parser.close()
        if parser.links != [canonical] or canonical not in urls:
            raise VerificationError("Live canonical or sitemap membership missing: " + slug)
        # Exact bilingual generated payload and image bytes; full site validation
        # ran before the push. Shared feed/news sitemap exactly match the checkout.
        exact(path + "post-data.json")
        exact(post["thumb"].lstrip("/"))
        verified.append((rid, canonical))
    return verified

def cleanup_ref(root, ref, sha):
    # Deleting a completed ref is guarded by an explicit expected remote SHA.
    # This does not force-push main or overwrite a request branch.
    if not q.REQUEST_REF.fullmatch(ref) or not q.SHA.fullmatch(sha):
        raise VerificationError("Ref cleanup target is malformed")
    remote = q.git(root, "ls-remote", "--heads", "origin", ref)
    if remote != sha + "\t" + ref:
        raise VerificationError("Ref changed or disappeared; retain/inspect: " + ref)
    q.git(root, "push", "--force-with-lease=" + ref + ":" + sha, "origin", ":" + ref)
    if q.git(root, "ls-remote", "--heads", "origin", ref):
        raise VerificationError("Ref deletion did not verify: " + ref)

def report(message):
    print(message, flush=True)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as f:
            f.write(message + "\n\n")

def run(root, base_sha, timeout, verify_empty=False):
    if not q.SHA.fullmatch(base_sha):
        raise VerificationError("Invalid base commit SHA")
    if not q.read_json(root / ".github/publisher-queue-config.json")["enabled"]:
        raise VerificationError("Queue disabled; verification/cleanup production gate is closed")
    head = q.git(root, "rev-parse", "HEAD")
    posts = q.read_json(root / "data/posts.json")
    ledger = q.read_json(root / "data/publish_log.json")
    old = ledger if head == base_sha else json.loads(q.git(root, "show", base_sha + ":data/publish_log.json"))
    old_ids = {e.get("queueRequest") for e in old if e.get("status") == "published"}
    work, clean = select_work(posts, ledger, old_ids, q.refs(root))
    if not work and not verify_empty:
        report("No new or retained completed queue requests to verify; no ref cleanup.")
        return
    deadline = time.monotonic() + timeout
    while True:
        try:
            verified = verify_live(root, work)
            if not work:
                live_read("")
                live_read("age-calculator/")
            break
        except (VerificationError, OSError, ValueError, ET.ParseError) as err:
            if time.monotonic() >= deadline:
                raise VerificationError("Cloudflare live verification still pending/failed; no ref cleanup: " + str(err)) from err
            print("Waiting for matching public deployment: " + str(err), flush=True)
            time.sleep(min(15, max(0, deadline - time.monotonic())))
    if not work:
        report("VERIFIED LIVE BASELINE: public article/ticker indexes, sitemap, news sitemap and RSS match main; homepage and age calculator returned HTTP 200. No articles published or refs deleted.")
        return
    for rid, url in verified:
        report("VERIFIED LIVE: " + rid + " " + url + " (bilingual payload, image, canonical and generated feeds/sitemaps)")
    if q.git(root, "ls-remote", "--heads", "origin", "refs/heads/main") != head + "\trefs/heads/main":
        raise VerificationError("Main changed during verification; no ref cleanup")
    # Notify both newly pushed and previously retained, now-verified entries.
    # A retry after a Cloudflare delay must not silently skip notifications.
    notify_ids = {rid for rid, _ in verified if rid not in old_ids or rid in clean}
    new_urls = [url for rid, url in verified if rid in notify_ids]
    if new_urls:
        try:
            import notify_indexnow
            ix = notify_indexnow.submit_indexnow(root, new_urls)
            engines = ix.get("engines") or []
            if engines:
                breakdown = ", ".join(
                    f"{r['name']}=HTTP {r['httpStatus']}" if r.get("httpStatus") else f"{r['name']}=ERR"
                    for r in engines
                )
                report(f"INDEXNOW {ix['status'].upper()} ({len(ix['urls'])} URL(s)): {breakdown} — {ix['detail']}")
            elif ix["status"] == "submitted":
                report(f"INDEXNOW SUBMITTED (HTTP {ix['httpStatus']}): {len(ix['urls'])} URL(s) — {ix['detail']}")
            else:
                report(f"INDEXNOW {ix['status'].upper()} (HTTP {ix.get('httpStatus')}): {ix['detail']}")
        except Exception as ix_err:
            report("INDEXNOW ERROR: " + str(ix_err))
        try:
            import check_google_readiness
            g_entries = [{"url": url, "isNews": bool(work[rid][1].get("isNews"))} for rid, url in verified if rid in notify_ids]
            gr = check_google_readiness.check_urls(g_entries)
            gsc_note = "GSC inspected" if gr.get("gscConnected") else "GSC not connected (crawl-ready check only)"
            if gr["status"] == "crawl-ready":
                report(f"GOOGLE READINESS OK ({len(g_entries)} URL(s)): robots/canonical/sitemap/news-sitemap/schema verified — {gsc_note}.")
            else:
                bad = [f"{r['url']}={','.join(r['issues'])}" for r in gr["results"] if not r["crawlReady"]]
                report(f"GOOGLE READINESS ISSUES: {'; '.join(bad) or 'robots/sitemap check failed'} — {gsc_note}.")
        except Exception as g_err:
            report("GOOGLE READINESS ERROR: " + str(g_err))
    # Cleanup only after the notification attempts; retrying a notification is safe.
    # If main or the request changes, retain the ref for a fresh verification.
    if q.git(root, "ls-remote", "--heads", "origin", "refs/heads/main") != head + "\trefs/heads/main":
        raise VerificationError("Main changed during notification; no ref cleanup")
    for rid, (ref, sha) in clean.items():
        cleanup_ref(root, ref, sha)
        report("CLEANED VERIFIED REQUEST: " + rid + " " + sha)
    report("Indexing remains a separate Search Console check; live deployment and IndexNow submission are not proof of indexing.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-sha", required=True)
    parser.add_argument("--timeout", type=int, default=360)
    parser.add_argument("--verify-empty", action="store_true", help="Verify public baseline even when no completed articles exist")
    args = parser.parse_args()
    try:
        run(q.ROOT, args.base_sha, args.timeout, args.verify_empty)
    except Exception as e:
        # Fail the Actions run, retain pending refs and stop the next drain until
        # retained completed publications have been checked. Do not roll back
        # public data or retry a publication that may already have succeeded.
        report("DEPLOYMENT VERIFICATION ERROR: " + str(e))
        raise SystemExit(1)
