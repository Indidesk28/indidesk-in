#!/usr/bin/env python3
"""Event-driven controlled publication; never force-push or execute submission code."""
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
import time
import unicodedata

import queue_source_image as source_image

ROOT = Path(__file__).resolve().parent.parent
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
REQUEST_REF = re.compile(r"refs/heads/publish-request/(antigravity|chatgpt-1|chatgpt-2|chatgpt-3|chatgpt-4|chatgpt-5)/([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$")
SHA = re.compile(r"[a-f0-9]{40}")
UUID = re.compile(r"[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}")
TOPIC = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
SLUG = TOPIC
MAX_REQUEST_BYTES = 7_000_000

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

class RequestHold(ValueError):
    """Stable safe diagnostic; never log untrusted request text."""
    def __init__(self, code, message):
        super().__init__(message)
        self.code = code

def hold_code(err, stage):
    if isinstance(err, RequestHold):
        return err.code
    if isinstance(err, json.JSONDecodeError):
        return "MANIFEST_JSON"
    if isinstance(err, KeyError):
        return "REQUIRED_FIELD_MISSING"
    if isinstance(err, subprocess.CalledProcessError):
        return "GIT_FETCH_OR_OBJECT"
    if isinstance(err, OSError):
        return "IMAGE_OR_IO"
    # Only fixed codes appear in public logs; never emit request-controlled data.
    msg = str(err)
    for needle, code in (
        ("identity", "REQUEST_IDENTITY"), ("owner review", "OWNER_REVIEW"),
        ("topic key", "TOPIC_KEY"), ("timestamp", "REQUEST_TIMESTAMP"),
        ("publishAfter", "RELEASE_TIME"), ("Stale", "STALE_DRAFT"),
        ("quota", "DAILY_QUOTA"), ("Duplicate", "DUPLICATE"),
        ("already published", "DUPLICATE"), ("outside assigned desk", "WRONG_DESK"),
        ("slug", "SLUG"), ("image", "IMAGE"), ("Image", "IMAGE"),
        ("WebP", "IMAGE"), ("FAQs", "FAQ"), ("word count", "ARTICLE_LENGTH"),
        ("link", "SOURCE_OR_INTERNAL_LINK"), ("SEO", "SEO"),
        ("marker", "REQUEST_MARKER"), ("body", "BODY_HTML"),
        ("markup", "BODY_HTML"), ("Quality check", "EDITORIAL_QUALITY"),
        ("plain text", "TEXT_FIELD"), ("labels", "LABELS"),
    ):
        if isinstance(err, ValueError) and needle in msg:
            return code
    return "ENVELOPE_INVALID" if stage == "intake" else "ARTICLE_INVALID"

def hold(agent, rid, sha, stage, err):
    code = hold_code(err, stage)
    line = f"HOLD {agent}/{rid}: {code} (stage={stage}, sha={sha})"
    print(line, flush=True)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as f:
            f.write(line + "\n\n")

def fetch_request(root, ref, sha, request_id):
    git(root, "fetch", "--no-tags", "--depth=1", "origin", ref)
    if git(root, "rev-parse", "FETCH_HEAD") != sha:
        raise RequestHold("REF_CHANGED", "Request changed during fetch; retry next cycle")
    object_name = f"{sha}:.github/publish-requests/{request_id}.json"
    try:
        size = int(git(root, "cat-file", "-s", object_name))
    except subprocess.CalledProcessError as exc:
        raise RequestHold("MANIFEST_MISSING", "Submission branch has no complete manifest") from exc
    if not 0 < size <= MAX_REQUEST_BYTES:
        raise RequestHold("MANIFEST_SIZE", "Request manifest too large or empty")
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

def target_slot(req, agent, newsroom, now):
    """Optional during migration: exact IST slot, independent of execution time."""
    raw = req.get("targetSlotIst")
    if raw is None:
        require_from = newsroom.get("schedule", {}).get("slotIdentityRequiredFromIst")
        if require_from and now.astimezone(IST).date() >= dt.date.fromisoformat(require_from):
            raise RequestHold("SLOT_REQUIRED", "Explicit assigned slot identity required after cutover")
        return None
    try:
        stamp = parse_timestamp(raw, "targetSlotIst")
    except (ValueError, TypeError) as exc:
        raise RequestHold("SLOT_FORMAT", "Invalid targetSlotIst") from exc
    if stamp.isoformat() != raw or stamp.utcoffset() != dt.timedelta(hours=5, minutes=30) or stamp.second or stamp.microsecond:
        raise RequestHold("SLOT_FORMAT", "Use YYYY-MM-DDTHH:MM:00+05:30")
    slots = newsroom.get("schedule", {}).get("dailySlots", [])
    if not any(s.get("agent") == agent and s.get("timeIst") == stamp.strftime("%H:%M") for s in slots):
        raise RequestHold("SLOT_DESK_MISMATCH", "Target slot is not assigned to this desk")
    if stamp.date() != now.astimezone(IST).date():
        raise RequestHold("SLOT_DATE", "Target slot must be on the current India calendar day")
    if now - stamp > dt.timedelta(minutes=60):
        raise RequestHold("SLOT_EXPIRED", "Missed slot exceeds the one-hour recovery window")
    if req.get("publishAfter") is not None and parse_timestamp(req["publishAfter"], "publishAfter") != stamp:
        raise RequestHold("SLOT_RELEASE_MISMATCH", "publishAfter must equal targetSlotIst when supplied")
    return stamp

def effective_release(req, agent, newsroom, created_at, now):
    release_at = parse_publish_after(req, created_at)
    return target_slot(req, agent, newsroom, now) or release_at

def slot_limit(newsroom, agent, slot):
    """Return the cap for a single exact agent/date/time; default otherwise.

    An expired override cannot match a subsequent India-calendar date.
    Malformed or ambiguous overrides fail closed to the normal slot cap.
    """
    schedule = newsroom.get("schedule", {})
    default = schedule.get("maxPostsPerSlot", 1)
    if slot is None:
        return default
    overrides = schedule.get("slotOverrides", [])
    if not isinstance(overrides, list):
        return default
    matches = [entry for entry in overrides if isinstance(entry, dict)
               and entry.get("agent") == agent
               and entry.get("targetSlotIst") == slot.isoformat()]
    if len(matches) != 1:
        return default
    limit = matches[0].get("maxPostsPerSlot")
    return limit if type(limit) is int and 1 <= limit <= 6 else default

def slot_already_published(log, agent, slot, max_per_slot=1):
    return slot is not None and sum(
        e.get("status") == "published" and e.get("queueAgent") == agent
        and e.get("queueSlot") == slot.isoformat() for e in log) >= max_per_slot

def ready_time(req, release_at, now, direct):
    """A complete explicit-slot event can build at most five minutes early.
    The production push remains gated by the release timestamp.
    """
    if release_at is None or release_at <= now:
        return now
    if direct and req.get("targetSlotIst") and release_at - now <= dt.timedelta(minutes=5):
        return release_at
    return None

def quota(log, posts, cfg, agent, now):
    day = now.astimezone(IST).date().isoformat()
    published = [e for e in log if e.get("status") == "published" and e.get("date") == day]
    # Count all known published posts, including legacy paths, toward the daily cap.
    slugs = {e.get("slug") for e in published if e.get("slug")}
    slugs.update(p["slug"] for p in posts if p.get("date") == day)
    return ((cfg["dailyLimit"] is None or len(slugs) < cfg["dailyLimit"])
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

def apply_candidate(root, req, agent, request_id, now, posts, log, cfg, apply, check, source_sha=None, link_root=None):
    stamp = validate_envelope(req, agent, request_id, now)
    newsroom = read_json(root / "data/newsroom_config.json")
    slot = target_slot(req, agent, newsroom, now)
    release_at = effective_release(req, agent, newsroom, stamp, now)
    if release_at is not None and release_at > now:
        raise ValueError("Scheduled for later release; still queued")
    if any(p.get("adminRequestId") == request_id for p in posts):
        return None
    if slot_already_published(log, agent, slot, slot_limit(newsroom, agent, slot)):
        raise RequestHold("SLOT_ALREADY_PUBLISHED", "Maximum publications reached for assigned slot")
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
        if mode != "image" and cfg.get("connectorImageIngest") is not True:
            raise ValueError("Connector image ingest is disabled")
        # Every image transport must pass the same editorial structure gate.
        source_image.validate_connector_post(link_root or root, req, read_json(root / "data/newsroom_config.json"))
        if mode != "image":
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

def gap_remaining(log, posts, latest_content_commit, now, minutes):
    """Return zero for the owner-approved disabled gap, otherwise use publication timestamps.

    A build may take minutes after publishedAt is assigned. The last content
    commit is a conservative lower bound on the previous production push.
    Full git history is required by the production workflow.
    """
    if type(minutes) is not int or (minutes != 0 and minutes < 30):
        raise ValueError("Invalid publication gap; expected 0 (disabled) or at least 30 minutes")
    if minutes == 0:
        return dt.timedelta(0)
    stamps = [parse_timestamp(latest_content_commit, "last article commit")]
    for entry in log:
        if entry.get("status") == "published" and entry.get("timestampIst"):
            stamps.append(parse_timestamp(entry["timestampIst"], "published ledger"))
    for post in posts:
        if post.get("publishedAt"):
            stamps.append(parse_timestamp(post["publishedAt"], "published article"))
    return max(dt.timedelta(0), max(stamps) + dt.timedelta(minutes=minutes) - now)

def request_refs(root, request_branch=None):
    """A direct event only authorizes inspection of its own data-only ref."""
    if request_branch is None:
        return refs(root)
    ref = "refs/heads/" + request_branch
    match = REQUEST_REF.fullmatch(ref)
    if not match:
        raise ValueError("Invalid or inactive direct publication branch")
    return [item for item in refs(root) if item[0] == ref]

def run(root, publish=False, request_branch=None):
    cfg = read_json(root / ".github/publisher-queue-config.json")
    if publish and (not cfg["enabled"] or cfg.get("humanApprovalRequired") is True):
        raise RuntimeError("Production queue is disabled; use owner-approved manual publication")
    if git(root, "status", "--porcelain"):
        raise RuntimeError("Queue requires a clean checkout")
    base = git(root, "rev-parse", "HEAD")
    if git(root, "ls-remote", "origin", "refs/heads/main").split("\t")[0] != base:
        raise RuntimeError("Main moved; rerun with a fresh checkout")
    now = dt.datetime.now(dt.timezone.utc)
    posts_path, log_path = root/"data/posts.json", root/"data/publish_log.json"
    posts, log = read_json(posts_path), read_json(log_path)
    if cfg.get("batchLimit") != 1:
        raise RuntimeError("Controlled publication requires exactly one article per write")
    last_content_commit = git(root, "log", "-1", "--format=%cI", "--", "data/posts.json")
    if not last_content_commit:
        raise RuntimeError("Cannot establish latest article publication; full git history required")
    remaining = gap_remaining(log, posts, last_content_commit, now, cfg.get("minimumGapMinutes"))
    earliest_push = now + remaining
    # If the gap is almost over, validate/build during the last few minutes.
    # This avoids adding a full build duration to every 30-minute interval.
    if remaining > dt.timedelta(minutes=5):
        print(f"DEFER: minimum publication gap; retry after {earliest_push!s}")
        return
    push_not_before = earliest_push
    original_posts = posts.copy()
    completed = {p.get("adminRequestId") for p in posts}
    apply = load_module("queue_admin", root/".github/admin-apply-request.py").apply
    check = load_module("queue_quality", root/"scripts/check_future_draft.py").check_draft
    pending = []
    newsroom = read_json(root / "data/newsroom_config.json")
    for ref, sha, agent, rid in request_refs(root, request_branch):
        if rid in completed:
            continue
        try:
            req = fetch_request(root, ref, sha, rid)
            timestamp = validate_envelope(req, agent, rid, now)
            release_at = effective_release(req, agent, newsroom, timestamp, now)
            ready = ready_time(req, release_at, now, bool(request_branch))
            if ready is None:
                print(f"DEFER {agent}/{rid}: scheduled for {release_at.isoformat()} (not yet due)")
                continue
            pending.append((release_at or timestamp, timestamp, rid, agent, sha, req, ready))
        except (ValueError, TypeError, KeyError, AttributeError, subprocess.CalledProcessError) as err:
            hold(agent, rid, sha, "intake", err)
    accepted = []
    for _, _, rid, agent, sha, req, ready in sorted(pending, key=lambda item: (item[0], item[1], item[2])):
        if len(accepted) >= cfg["batchLimit"]:
            break
        try:
            candidate_time = max(earliest_push, ready)
            candidate = apply_candidate(root, req, agent, rid, candidate_time, posts, log, cfg, apply, check, source_sha=sha)
        except (ValueError, TypeError, KeyError, AttributeError, OSError, subprocess.CalledProcessError) as err:
            hold(agent, rid, sha, "validation", err)
            continue
        if candidate is None:
            continue
        posts.insert(0, candidate)
        log.append({"date": candidate["date"], "timestampIst": candidate["publishedAt"],
                    "status": "published", "slug": candidate["slug"], "category": candidate["category"],
                    "postRole": "queue", "queueAgent": agent, "queueTopic": req["topicKey"],
                    "queueRequest": rid, "queueSha": sha,
                    **({"queueSlot": req["targetSlotIst"]} if req.get("targetSlotIst") else {})})
        accepted.append(candidate)
        push_not_before = max(push_not_before, candidate_time)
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
    paths = "data/posts.json data/publish_log.json article index.html sitemap.xml news-sitemap.xml feed.xml _redirects jobs finance news politics technology government-schemes india sports entertainment astro health".split()
    paths += [p["thumb"].lstrip("/") for p in accepted]
    git(root, "add", "--", *paths)
    if not publish:
        print(f"DRY RUN: {len(accepted)} draft(s) validated; no commit or push.")
        return
    remaining_seconds = (push_not_before - dt.datetime.now(dt.timezone.utc)).total_seconds()
    if remaining_seconds > 0:
        print(f"Validated and built; waiting {remaining_seconds:.0f}s for the intended release or safety gap")
        time.sleep(remaining_seconds)
    if dt.datetime.now(dt.timezone.utc) < push_not_before:
        raise RuntimeError("Publication clock moved; retry without pushing")
    if git(root, "ls-remote", "origin", "refs/heads/main").split("\t")[0] != base:
        raise RuntimeError("Main moved; submission retained for a fresh retry")
    git(root, "-c", "user.name=IndiDesk queue publisher", "-c", "user.email=indidesk28@gmail.com",
        "commit", "-m", f"Publish {len(accepted)} validated queue article(s)")
    # A non-fast-forward push fails safely if another publisher wins the race.
    git(root, "push", "origin", "HEAD:refs/heads/main")
    print(f"PUSHED {len(accepted)} draft(s); confirm Cloudflare live before reporting published.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--publish", action="store_true")
    parser.add_argument("--request-branch", help="Inspect only the validated branch from a direct submission event")
    args = parser.parse_args()
    run(ROOT, args.publish, args.request_branch)

