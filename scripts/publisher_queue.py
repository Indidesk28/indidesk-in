#!/usr/bin/env python3
"""Serial, fail-closed publication inbox; never force-push or execute draft code."""
import argparse
import datetime as dt
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unicodedata

import queue_source_image as source_image

ROOT = Path(__file__).resolve().parent.parent
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
REQUEST_REF = re.compile(r"refs/heads/publish-request/(chatgpt-[1-5]|antigravity)/([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$")
SHA = re.compile(r"[a-f0-9]{40}")
UUID = re.compile(r"[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}")
TOPIC = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
SLUG = TOPIC
MAX_REQUEST_BYTES = 600_000

def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))

def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def git(root, *args):
    return subprocess.check_output(["git", *args], cwd=root, stderr=subprocess.PIPE).decode("utf-8").strip()

def load_module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

def refs(root):
    result = []
    for line in git(root, "ls-remote", "--heads", "origin", "refs/heads/publish-request/*").splitlines():
        sha, ref = line.split("\t", 1)
        match = REQUEST_REF.fullmatch(ref)
        if match and SHA.fullmatch(sha):
            result.append((ref, sha, *match.groups()))
    return result

def fetch_request(root, ref, sha, request_id):
    git(root, "fetch", "--no-tags", "--depth=1", "origin", ref)
    if git(root, "rev-parse", "FETCH_HEAD") != sha:
        raise ValueError("Request changed during fetch; retry next cycle")
    object_name = f"{sha}:.github/publish-requests/{request_id}.json"
    size = int(git(root, "cat-file", "-s", object_name))
    if not 0 < size <= MAX_REQUEST_BYTES:
        raise ValueError("Request manifest too large; use numbered image parts")
    return json.loads(git(root, "show", object_name))

def read_image_part(root, sha, request_id, index):
    # All paths are derived from the pinned ref identity, never from draft input.
    if not SHA.fullmatch(sha) or not UUID.fullmatch(request_id):
        raise ValueError("Invalid pinned image part identity")
    object_name = f"{sha}:.github/publish-requests/{request_id}/image-{index:03d}.b64"
    size = int(git(root, "cat-file", "-s", object_name))
    if not 0 < size <= source_image.MAX_PART_BYTES:
        raise ValueError("Image part too large")
    part = git(root, "show", object_name)
    if len(part) != size:
        raise ValueError("Image part must be plain ASCII base64 without whitespace")
    return part

def normalized(text):
    return "".join(c for c in unicodedata.normalize("NFKC", text).casefold()
                   if unicodedata.category(c)[0] in "LMN")

def parse_timestamp(value, label):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Invalid {label} timestamp")
    stamp = dt.datetime.fromisoformat(value.replace("Z", "+00:00"))
    if stamp.tzinfo is None:
        raise ValueError(f"Invalid {label} timestamp")
    return stamp

def parse_publish_after(req, created_at):
    raw = req.get("publishAfter")
    if raw is None:
        return None
    release_at = parse_timestamp(raw, "publishAfter")
    if release_at < created_at - dt.timedelta(minutes=2):
        raise ValueError("publishAfter precedes createdAt")
    if release_at > created_at + dt.timedelta(days=7):
        raise ValueError("publishAfter exceeds 7-day scheduling window")
    return release_at

def validate_envelope(req, agent, request_id, now):
    if req.get("id") != request_id or req.get("agent") != agent:
        raise ValueError("Request identity does not match inbox ref")
    if req.get("review") != "routine-verified" or req.get("requiresOwnerReview") is not False:
        raise ValueError("Hold for owner review")
    topic = req.get("topicKey", "")
    if not isinstance(topic, str) or len(topic) > 120 or not TOPIC.fullmatch(topic):
        raise ValueError("Invalid topic key")
    stamp = parse_timestamp(req["createdAt"], "request")
    if stamp > now + dt.timedelta(minutes=2):
        raise ValueError("Invalid or future request timestamp")
    release_at = parse_publish_after(req, stamp)
    age_anchor = max(stamp, release_at) if release_at is not None else stamp
    if now - age_anchor > dt.timedelta(hours=24 if req["post"].get("isNews") else 168):
        raise ValueError("Stale request; reverify before resubmitting")
    return stamp

def quota(log, posts, cfg, agent, now):
    day = now.astimezone(IST).date().isoformat()
    published = [e for e in log if e.get("status") == "published" and e.get("date") == day]
    # Count all known published posts, including legacy paths, toward the daily cap.
    slugs = {e.get("slug") for e in published if e.get("slug")}
    slugs.update(p["slug"] for p in posts if p.get("date") == day)
    return (len(slugs) < cfg["dailyLimit"]
            and sum(e.get("queueAgent") == agent for e in published) < cfg["agentLimits"].get(agent, 0))

def check_duplicate(req, posts, log):
    p = req["post"]
    if any(e.get("queueTopic") == req["topicKey"] and e.get("status") == "published" for e in log):
        raise ValueError("Topic already published; use a genuinely distinct angle")
    for old in posts:
        if old.get("slug") == p["slug"]:
            raise ValueError("Duplicate slug")
        for lang in ("en", "hi"):
            a = normalized(p["title"][lang])
            b = normalized(old.get("title", {}).get(lang, ""))
            if a and a == b:
                raise ValueError("Duplicate bilingual headline")

def apply_candidate(root, req, agent, request_id, now, posts, log, cfg, apply, check, source_sha=None):
    stamp = validate_envelope(req, agent, request_id, now)
    release_at = parse_publish_after(req, stamp)
    if release_at is not None and release_at > now:
        raise ValueError("Scheduled for later release; still queued")
    if any(p.get("adminRequestId") == request_id for p in posts):
        return None
    if not quota(log, posts, cfg, agent, now):
        raise ValueError("Daily quota reached; still queued")
    check_duplicate(req, posts, log)
    if "agentCategories" in cfg and req["post"].get("category") not in cfg["agentCategories"].get(agent, []):
        raise ValueError("Article category outside assigned desk")
    slug = req["post"]["slug"]
    if not isinstance(slug, str) or not SLUG.fullmatch(slug):
        raise ValueError("Invalid slug")
    source = root / "data/posts.json"
    image = root / "assets/thumbs" / (slug + ".webp")
    before = source.read_bytes()
    existed = image.exists()
    try:
        mode = source_image.source_mode(req)
        if mode != "image":
            if cfg.get("connectorImageIngest") is not True:
                raise ValueError("Connector image ingest is disabled")
            source_image.validate_connector_post(root, req, read_json(root / "data/newsroom_config.json"))
            req = source_image.prepare_request(
                req, (lambda i: read_image_part(root, source_sha, request_id, i)) if source_sha else None)
        with tempfile.TemporaryDirectory() as directory:
            request = Path(directory) / "request.json"
            write_json(request, req)
            candidate = apply(request, request_id, root=root, now=now)
        if candidate is None:
            return None
        errors, warnings = check(candidate, posts, read_json(root / "data/newsroom_config.json"))
        if errors:
            raise ValueError("Quality check: " + "; ".join(errors))
        # A real fact-check still belongs to the submitting editor, not this lint.
        return candidate
    except Exception:
        source.write_bytes(before)
        if not existed and image.exists():
            image.unlink()
        raise

def run(root, publish=False):
    cfg = read_json(root / ".github/publisher-queue-config.json")
    if publish and not cfg["enabled"]:
        raise RuntimeError("Production queue is disabled; owner activation required")
    if git(root, "status", "--porcelain"):
        raise RuntimeError("Queue requires a clean checkout")
    base = git(root, "rev-parse", "HEAD")
    if git(root, "ls-remote", "origin", "refs/heads/main").split("\t")[0] != base:
        raise RuntimeError("Main moved; rerun with a fresh checkout")
    now = dt.datetime.now(dt.timezone.utc)
    posts_path, log_path = root/"data/posts.json", root/"data/publish_log.json"
    posts, log = read_json(posts_path), read_json(log_path)
    original_posts = posts.copy()
    completed = {p.get("adminRequestId") for p in posts}
    apply = load_module("queue_admin", root/".github/admin-apply-request.py").apply
    check = load_module("queue_quality", root/"scripts/check_future_draft.py").check_draft
    pending = []
    for ref, sha, agent, rid in refs(root):
        if rid in completed:
            continue
        try:
            req = fetch_request(root, ref, sha, rid)
            timestamp = validate_envelope(req, agent, rid, now)
            release_at = parse_publish_after(req, timestamp)
            if release_at is not None and release_at > now:
                print(f"DEFER {agent}/{rid}: scheduled for {release_at.isoformat()} (not yet due)")
                continue
            pending.append((release_at or timestamp, timestamp, rid, agent, sha, req))
        except (ValueError, TypeError, KeyError, AttributeError, subprocess.CalledProcessError):
            print(f"HOLD {agent}/{rid}: invalid, changed, or needs review")
    accepted = []
    for _, _, rid, agent, sha, req in sorted(pending, key=lambda item: (item[0], item[1], item[2])):
        if len(accepted) >= cfg["batchLimit"]:
            break
        try:
            candidate = apply_candidate(root, req, agent, rid, now, posts, log, cfg, apply, check, source_sha=sha)
        except (ValueError, TypeError, KeyError, AttributeError, OSError, subprocess.CalledProcessError):
            print(f"HOLD {agent}/{rid}: duplicate, quota, image, or quality check failed")
            continue
        if candidate is None:
            continue
        posts.insert(0, candidate)
        log.append({"date": candidate["date"], "timestampIst": candidate["publishedAt"],
                    "status": "published", "slug": candidate["slug"], "category": candidate["category"],
                    "postRole": "queue", "queueAgent": agent, "queueTopic": req["topicKey"],
                    "queueRequest": rid, "queueSha": sha})
        accepted.append(candidate)
        print(f"READY {agent}/{rid}: {candidate['slug']}")
    if not accepted:
        print("No eligible draft found; no build or push.")
        return
    if read_json(posts_path) != posts or posts[len(accepted):] != original_posts:
        raise RuntimeError("Existing posts changed; refusing publication")
    write_json(log_path, log)
    subprocess.run([sys.executable, "scripts/build_site.py"], cwd=root, check=True)
    trust = "about advertise author editor ownership contact editorial-policy fact-checking-policy corrections-policy privacy-policy disclaimer terms".split()
    git(root, "restore", "--", *trust)
    subprocess.run([sys.executable, "scripts/validate_site.py", "--json-out", "/tmp/queue-validation.json"], cwd=root, check=True)
    paths = "data/posts.json data/publish_log.json article index.html sitemap.xml news-sitemap.xml feed.xml jobs finance news politics technology government-schemes india sports entertainment".split()
    paths += [p["thumb"].lstrip("/") for p in accepted]
    git(root, "add", "--", *paths)
    if not publish:
        print(f"DRY RUN: {len(accepted)} draft(s) validated; no commit or push.")
        return
    if git(root, "ls-remote", "origin", "refs/heads/main").split("\t")[0] != base:
        raise RuntimeError("Main moved; all requests remain queued")
    git(root, "-c", "user.name=IndiDesk queue publisher", "-c", "user.email=indidesk28@gmail.com",
        "commit", "-m", f"Publish {len(accepted)} validated queue article(s)")
    # A non-fast-forward push fails safely if another publisher wins the race.
    git(root, "push", "origin", "HEAD:refs/heads/main")
    print(f"PUSHED {len(accepted)} draft(s); confirm Cloudflare live before reporting published.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--publish", action="store_true")
    args = parser.parse_args()
    run(ROOT, args.publish)
