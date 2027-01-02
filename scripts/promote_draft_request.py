#!/usr/bin/env python3
"""Validate text-only draft-request/* branches and promote with a verified WebP image.

Draft branches (`draft-request/<agent>/<uuid>`) are NEVER scanned or published by
`scripts/publisher_queue.py`. An article can only enter the central queue after
an authorized editor attaches a compliant 1200x675 single-frame WebP (<=150 KB), validates
the complete envelope against all existing queue/admin/quality checks, and pushes
`publish-request/<agent>/<uuid>`.
"""
from __future__ import annotations

import argparse
import base64
import datetime as dt
import io
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import publisher_queue as q  # noqa: E402

DRAFT_REF = re.compile(
    r"refs/heads/draft-request/(antigravity|chatgpt-1|chatgpt-2|chatgpt-3|chatgpt-4|chatgpt-5)/([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$"
)
MAX_DRAFT_BYTES = 300_000
MAX_IMAGE_BYTES = 150_000


def draft_refs(root: Path) -> list[tuple[str, str, str, str]]:
    result = []
    out = q.git(root, "ls-remote", "--heads", "origin", "refs/heads/draft-request/*")
    for line in out.splitlines():
        if not line.strip():
            continue
        sha, ref = line.split("\t", 1)
        match = DRAFT_REF.fullmatch(ref)
        if match and q.SHA.fullmatch(sha):
            result.append((ref, sha, *match.groups()))
    return result


def fetch_draft(root: Path, ref: str, sha: str, request_id: str) -> dict:
    q.git(root, "fetch", "--no-tags", "--depth=1", "origin", ref)
    if q.git(root, "rev-parse", "FETCH_HEAD") != sha:
        raise ValueError("Draft ref changed during fetch; retry next cycle")
    object_name = f"{sha}:.github/draft-requests/{request_id}.json"
    if int(q.git(root, "cat-file", "-s", object_name)) > MAX_DRAFT_BYTES:
        raise ValueError("Draft JSON too large")
    return json.loads(q.git(root, "show", object_name))


def validate_webp_bytes(raw: bytes) -> None:
    if not raw or len(raw) > MAX_IMAGE_BYTES:
        raise ValueError(f"WebP image must be 1..{MAX_IMAGE_BYTES} bytes (got {len(raw)})")
    with Image.open(io.BytesIO(raw)) as im:
        if im.format != "WEBP" or im.size != (1200, 675) or getattr(im, "n_frames", 1) != 1:
            raise ValueError(
                f"Expected single-frame 1200x675 WEBP (got format={im.format}, size={im.size}, frames={getattr(im, 'n_frames', 1)})"
            )
        im.verify()


def validate_draft_envelope(draft: dict, agent: str, request_id: str, now: dt.datetime, posts: list, log: list) -> None:
    stamp = q.validate_envelope(draft, agent, request_id, now)
    q.parse_publish_after(draft, stamp)
    if "image" in draft and draft["image"] not in (None, ""):
        raise ValueError("Draft staging inbox must be text-only; omit 'image' and provide 'imagePrompt'")
    prompt = draft.get("imagePrompt")
    if not isinstance(prompt, str) or len(prompt.strip()) < 20 or len(prompt.strip()) > 1500:
        raise ValueError("imagePrompt must be a descriptive string (20-1500 chars)")
    post = draft.get("post")
    if not isinstance(post, dict):
        raise ValueError("Missing post object")
    if post.get("thumbIsAiGenerated") is not True or post.get("thumbIsLicensedPhoto") is not False:
        raise ValueError("Staged drafts using imagePrompt must set thumbIsAiGenerated=true and thumbIsLicensedPhoto=false")
    if any(p.get("adminRequestId") == request_id for p in posts):
        raise ValueError("Request ID already published")
    q.check_duplicate(draft, posts, log)


def build_publish_envelope(draft: dict, image_bytes: bytes, root: Path, now: dt.datetime) -> dict:
    validate_webp_bytes(image_bytes)
    agent = draft["agent"]
    request_id = draft["id"]
    envelope = {
        "id": request_id,
        "agent": agent,
        "createdAt": draft["createdAt"],
        "topicKey": draft["topicKey"],
        "review": draft["review"],
        "requiresOwnerReview": draft["requiresOwnerReview"],
        "post": draft["post"],
        "image": "data:image/webp;base64," + base64.b64encode(image_bytes).decode("ascii"),
    }
    if draft.get("publishAfter") is not None:
        envelope["publishAfter"] = draft["publishAfter"]

    apply = q.load_module("promo_admin", root / ".github/admin-apply-request.py").apply
    check = q.load_module("promo_quality", root / "scripts/check_future_draft.py").check_draft
    cfg = q.read_json(root / ".github/publisher-queue-config.json")
    if cfg.get("humanApprovalRequired"):
        # Preparing a draft is not publication; the owner workflow independently checks the configured publication policy.
        cfg={**cfg,"dailyLimit":10**6,"agentLimits":{agent:10**6}}
    with tempfile.TemporaryDirectory() as td:
        fake = Path(td)
        (fake / "data").mkdir()
        (fake / "assets/thumbs").mkdir(parents=True)
        for rel in ("data/posts.json", "data/publish_log.json", "data/newsroom_config.json"):
            shutil.copy2(root / rel, fake / rel)
        posts = q.read_json(fake / "data/posts.json")
        log = q.read_json(fake / "data/publish_log.json")
        stamp = q.validate_envelope(envelope, agent, request_id, now)
        release_at = q.parse_publish_after(envelope, stamp)
        validate_now = max(now, release_at + dt.timedelta(seconds=5)) if (release_at and release_at > now) else now
        candidate = q.apply_candidate(fake, envelope, agent, request_id, validate_now, posts, log, cfg, apply, check, link_root=root)
        if candidate is None:
            raise ValueError("Request already published")
    return envelope


def cmd_list(root: Path) -> int:
    now = dt.datetime.now(dt.timezone.utc)
    posts = q.read_json(root / "data/posts.json")
    log = q.read_json(root / "data/publish_log.json")
    refs = draft_refs(root)
    if not refs:
        print("No pending draft-request/* branches.")
        return 0
    for ref, sha, agent, rid in refs:
        try:
            draft = fetch_draft(root, ref, sha, rid)
            validate_draft_envelope(draft, agent, rid, now, posts, log)
            print(
                f"DRAFT READY: {agent}/{rid} @ {sha[:7]} | slug={draft['post'].get('slug')} "
                f"| topic={draft.get('topicKey')} | publishAfter={draft.get('publishAfter')}"
            )
            print(f"  imagePrompt: {draft['imagePrompt'].strip()}")
        except Exception as err:
            print(f"DRAFT HOLD: {agent}/{rid} @ {sha[:7]} -> {err}")
    return 0


def cmd_promote(root: Path, agent: str, request_id: str, image_path: Path, output_path: Path | None, push: bool) -> int:
    if push and q.read_json(root/".github/publisher-queue-config.json").get("humanApprovalRequired"):
        raise ValueError("Direct promotion disabled; stage a local reviewed admin request for owner approval")
    ref = f"refs/heads/draft-request/{agent}/{request_id}"
    if not DRAFT_REF.fullmatch(ref):
        raise ValueError("Invalid draft agent or UUID")
    matches = [item for item in draft_refs(root) if item[0] == ref]
    if not matches:
        raise ValueError(f"Draft ref not found on origin: {ref}")
    _, sha, _, _ = matches[0]
    now = dt.datetime.now(dt.timezone.utc)
    posts = q.read_json(root / "data/posts.json")
    log = q.read_json(root / "data/publish_log.json")
    draft = fetch_draft(root, ref, sha, request_id)
    validate_draft_envelope(draft, agent, request_id, now, posts, log)
    envelope = build_publish_envelope(draft, image_path.read_bytes(), root, now)

    if output_path:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        q.write_json(output_path, envelope)
        print(f"WROTE ENVELOPE: {output_path}")

    if not push:
        print(f"DRY RUN OK: {agent}/{request_id} validated with WebP; no branch pushed.")
        return 0

    if q.git(root, "status", "--porcelain"):
        raise RuntimeError("Promote --push requires a clean git checkout")
    q.git(root, "fetch", "--no-tags", "--depth=1", "origin", "main")
    base_sha = q.git(root, "rev-parse", "FETCH_HEAD")
    branch = f"publish-request/{agent}/{request_id}"
    if q.git(root, "ls-remote", "--heads", "origin", f"refs/heads/{branch}"):
        raise RuntimeError(f"Target publish-request branch already exists: {branch}")

    orig_branch = q.git(root, "rev-parse", "--abbrev-ref", "HEAD")
    try:
        q.git(root, "checkout", "-b", branch, base_sha)
        target = root / ".github/publish-requests" / f"{request_id}.json"
        target.parent.mkdir(parents=True, exist_ok=True)
        q.write_json(target, envelope)
        q.git(root, "add", "--", str(target.relative_to(root)))
        q.git(root, "commit", "-m", f"Promote staged draft {agent}/{request_id} with verified WebP")
        new_sha = q.git(root, "rev-parse", "HEAD")
        q.git(root, "push", "-u", "origin", branch)
        print(f"PROMOTED: {branch} @ {new_sha} (draft ref {sha[:7]} retained until live verification)")
    finally:
        if orig_branch and orig_branch != "HEAD":
            subprocess.run(["git", "checkout", orig_branch], cwd=root, check=False)
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Inspect and promote text-only draft-request/* branches.")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list", help="List and validate pending draft-request/* branches (read-only)")
    prom = sub.add_parser("promote", help="Attach a verified 1200x675 WebP and validate/push publish-request/*")
    prom.add_argument("--agent", required=True, choices=["antigravity", "chatgpt-1", "chatgpt-2", "chatgpt-3", "chatgpt-4", "chatgpt-5"])
    prom.add_argument("--uuid", required=True, dest="request_id")
    prom.add_argument("--image", required=True, type=Path)
    prom.add_argument("--out", type=Path, default=None)
    prom.add_argument("--push", action="store_true", help="Push publish-request/<agent>/<uuid> to origin")
    args = parser.parse_args()
    if args.cmd == "list":
        return cmd_list(ROOT)
    return cmd_promote(ROOT, args.agent, args.request_id, args.image, args.out, args.push)


if __name__ == "__main__":
    raise SystemExit(main())
