#!/usr/bin/env python3
"""Isolated pre-publication quality gate for future IndiDesk.in drafts.

Tests a candidate article JSON object against owner-approved editorial, SEO,
authenticity/licensing, bilingual, and deduplication rules WITHOUT modifying
data/posts.json or any active cron trigger.
"""

import argparse
import datetime
import difflib
import json
import os
import re
import sys

try:
    from PIL import Image
except ImportError:
    Image = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def norm_title(text: str) -> str:
    return re.sub(r"[^a-z0-9\s]", "", text.lower()).strip()


def check_draft(draft: dict, existing_posts: list[dict], config: dict) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    seo = config.get("seoRules") or {}
    dedup = config.get("deduplication") or {}
    sim_threshold = float(dedup.get("titleSimilarityThreshold", 0.72))
    lookback_days = int(dedup.get("lookbackDays", 14))
    meta_min, meta_max = seo.get("metaDescriptionRange", [120, 165])
    title_max = int(seo.get("titleMaxChars", 70))
    thumb_cfg = seo.get("thumbnail") or {}
    req_w = int(thumb_cfg.get("width", 1200))
    req_h = int(thumb_cfg.get("height", 675))
    max_b = int(thumb_cfg.get("maxBytes", 150000))

    slug = str(draft.get("slug") or "").strip()
    if not slug or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        errors.append(f"Invalid or missing URL slug: {slug!r}")
    if any(p.get("slug") == slug for p in existing_posts):
        errors.append(f"Duplicate slug already exists in data/posts.json: {slug}")

    # Bilingual content
    title_en = ((draft.get("title") or {}).get("en") or "").strip()
    title_hi = ((draft.get("title") or {}).get("hi") or "").strip()
    body_en = ((draft.get("body") or {}).get("en") or "").strip()
    body_hi = ((draft.get("body") or {}).get("hi") or "").strip()
    if not title_en or not body_en:
        errors.append("Missing English title or body")
    if not title_hi or not body_hi:
        errors.append("Missing Hindi title or body (bilingual EN+HI required)")

    # SEO fields
    seo_title = (draft.get("seoTitle") or title_en).strip()
    if len(seo_title) > title_max:
        errors.append(f"seoTitle too long ({len(seo_title)} > {title_max} chars)")
    meta_desc = (draft.get("metaDescription") or "").strip()
    if not (meta_min <= len(meta_desc) <= meta_max):
        errors.append(f"metaDescription length {len(meta_desc)} outside {meta_min}-{meta_max}")
    if not (draft.get("primaryKeyword") or "").strip():
        warnings.append("Missing primaryKeyword")

    # Source links check
    if "href=\"http" not in body_en and "href='http" not in body_en:
        errors.append("Missing authoritative external source link in English body")

    # Headline similarity check against existing posts
    date_str = draft.get("date") or datetime.date.today().isoformat()
    try:
        draft_dt = datetime.date.fromisoformat(date_str)
    except Exception:
        errors.append(f"Invalid ISO date: {date_str!r}")
        draft_dt = None

    if title_en and draft_dt:
        nt = norm_title(title_en)
        for p in existing_posts:
            try:
                pdt = datetime.date.fromisoformat(p.get("date", ""))
            except Exception:
                continue
            if abs((draft_dt - pdt).days) > lookback_days:
                continue
            ratio = difflib.SequenceMatcher(None, nt, norm_title((p.get("title") or {}).get("en", ""))).ratio()
            if ratio >= sim_threshold:
                errors.append(f"Title similarity {ratio:.2f} >= {sim_threshold} with existing post {p.get('slug')}")

    # Thumbnail & authenticity/license checks
    if not (draft.get("thumbAlt") or "").strip():
        errors.append("Missing descriptive thumbAlt")
    thumb_path = (draft.get("thumb") or "").strip().lstrip("/")
    if not thumb_path:
        errors.append("Missing thumb path")
    else:
        full_img = os.path.join(ROOT, thumb_path)
        if os.path.isfile(full_img):
            sz = os.path.getsize(full_img)
            if sz > max_b:
                errors.append(f"Thumbnail exceeds {max_b} bytes ({sz} B)")
            if Image is not None:
                with Image.open(full_img) as im:
                    if (im.format or "").upper() != "WEBP":
                        errors.append(f"Thumbnail must be WEBP (got {im.format})")
                    if im.size != (req_w, req_h):
                        errors.append(f"Thumbnail dimensions {im.size[0]}x{im.size[1]} != {req_w}x{req_h}")
        else:
            warnings.append(f"Thumbnail file not yet staged at /{thumb_path}")

    if draft.get("thumbIsLicensedPhoto") is True:
        if not (draft.get("thumbCredit") or "").strip():
            errors.append("Licensed photo missing thumbCredit attribution")
        if not (draft.get("thumbSourceUrl") or "").strip().startswith("http"):
            errors.append("Licensed photo missing valid thumbSourceUrl")

    # Human editorial approval gate
    if draft.get("editorialApproved") is not True:
        errors.append("Draft held: editorialApproved must be true after manual editorial review before publishing")

    return errors, warnings


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate a candidate future draft in isolation.")
    ap.add_argument("draft_json", help="Path to a JSON file holding a single candidate post object")
    args = ap.parse_args()

    draft = json.load(open(args.draft_json, encoding="utf-8"))
    posts = json.load(open(os.path.join(ROOT, "data", "posts.json"), encoding="utf-8"))
    config = json.load(open(os.path.join(ROOT, "data", "newsroom_config.json"), encoding="utf-8"))

    errors, warnings = check_draft(draft, posts, config)
    for w in warnings:
        print(f"  [WARN] {w}")
    for e in errors:
        print(f"  [HOLD] {e}")
    if errors:
        print(f"\nHOLD: {len(errors)} check(s) failed — do NOT publish until resolved.")
        return 1
    print("\nAPPROVED: All isolated quality-gate checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
