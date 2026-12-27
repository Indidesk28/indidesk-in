#!/usr/bin/env python3
"""Generate IndiDesk.in daily newsroom automation performance report.

Writes reports/daily-YYYY-MM-DD.md covering publishing totals, category counts,
failures, duplicates prevented, manual-approval queue, sitemap status, SEO
validation results, and broken link checks.
"""

from __future__ import annotations

import argparse
import collections
import datetime
import json
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import validate_site  # noqa: E402

IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))


def load_json(rel_path: str, default):
    full = os.path.join(ROOT, rel_path)
    if not os.path.isfile(full):
        return default
    with open(full, "r", encoding="utf-8") as f:
        return json.load(f)


def generate_report(target_date: str, val_result: dict) -> str:
    posts = load_json("data/posts.json", [])
    publish_log = load_json("data/publish_log.json", [])
    pending = load_json("data/pending_review.json", [])
    config = load_json("data/newsroom_config.json", {})

    day_posts = [p for p in posts if p.get("date") == target_date]
    day_cat_counts = collections.Counter(p.get("category", "Uncategorized") for p in day_posts)
    total_cat_counts = collections.Counter(p.get("category", "Uncategorized") for p in posts)

    day_log = [e for e in publish_log if e.get("date") == target_date]
    failed_attempts = [e for e in day_log if e.get("status") == "failed"]
    duplicates_prevented = [e for e in day_log if e.get("status") in ("duplicate", "duplicate_skipped")]

    sm = val_result.get("sitemaps", {})
    sm_status = "OK" if (sm.get("sitemapUrls", 0) > 0 and sm.get("newsSitemapUrls", 0) >= 0 and sm.get("feedItems", 0) > 0 and sm.get("robotsOk")) else "CHECK REQUIRED"

    now_ist = datetime.datetime.now(IST).strftime("%Y-%m-%d %H:%M IST")
    lines = [
        f"# IndiDesk.in Daily Automation Report — {target_date}",
        "",
        f"Generated: `{now_ist}`",
        "",
        "## Summary",
        "",
        f"- **Articles published on {target_date}:** {len(day_posts)}",
        f"- **Total articles live:** {len(posts)}",
        f"- **Failed publishing attempts ({target_date}):** {len(failed_attempts)}",
        f"- **Duplicates prevented ({target_date}):** {len(duplicates_prevented)}",
        f"- **Similar title warnings (14-day lookback):** {len(val_result.get('duplicatePairs', []))}",
        f"- **Articles pending manual approval:** {len(pending)}",
        f"- **Sitemap & feed status:** {sm_status}",
        f"- **SEO validation:** {val_result.get('errorCount', 0)} errors, {val_result.get('warningCount', 0)} warnings",
        f"- **Broken internal links / anchors:** {len(val_result.get('brokenLinks', []))}",
        "",
        "## 7-Slot Daily Newsroom Report (IST)",
        "",
        "| Time | Scheduled Category | Post 1 Status | Post 2 Status | Published Story / Reason for Skipping |",
        "| --- | --- | --- | --- | --- |",
    ]

    daily_slots = ((config.get("schedule") or {}).get("dailySlots") or [])
    for slot_cfg in daily_slots:
        time_key = slot_cfg.get("timeIst", "")
        label = slot_cfg.get("label", time_key)
        cat = slot_cfg.get("category", "")
        slot_entries = [e for e in day_log if e.get("slot") == time_key]
        p1 = next((e for e in slot_entries if e.get("postRole") == "post1"), None)
        p2 = next((e for e in slot_entries if e.get("postRole") == "post2"), None)

        def fmt_status(entry):
            if not entry:
                return "Pending"
            st = str(entry.get("status", "")).lower()
            if st == "published":
                return "Published"
            if st == "failed":
                return "Failed"
            return "Skipped"

        details = []
        for role_lbl, entry in (("P1", p1), ("P2", p2)):
            if not entry:
                continue
            slug = entry.get("slug") or ""
            notes = (entry.get("notes") or "").replace("|", "/").strip()
            if entry.get("status") == "published" and slug:
                details.append(f"{role_lbl}: `{slug}`")
            elif notes:
                details.append(f"{role_lbl}: {notes}")
            else:
                details.append(f"{role_lbl}: {entry.get('status', 'skipped')}")
        detail_txt = " ; ".join(details) if details else "Slot not yet executed on this date"
        lines.append(f"| {label} | {cat} | {fmt_status(p1)} | {fmt_status(p2)} | {detail_txt} |")

    lines.extend([
        "",
        "## Category-Wise Publishing Count",
        "",
        "| Category | Published on " + target_date + " | Total Live |",
        "| --- | ---: | ---: |",
    ])
    all_cats = sorted(set(total_cat_counts.keys()) | set(day_cat_counts.keys()))
    for cat in all_cats:
        lines.append(f"| {cat} | {day_cat_counts.get(cat, 0)} | {total_cat_counts.get(cat, 0)} |")

    lines.extend([
        "",
        f"## Articles Published on {target_date}",
        "",
    ])
    if day_posts:
        for p in day_posts:
            slug = p.get("slug", "")
            title = (p.get("title") or {}).get("en", slug)
            cat = p.get("category", "")
            lines.append(f"- **[{cat}]** {title} (`https://indidesk.in/article/{slug}/`)")
    else:
        lines.append("- None recorded for this date.")

    lines.extend([
        "",
        "## Failed Publishing Attempts",
        "",
    ])
    if failed_attempts:
        for e in failed_attempts:
            lines.append(f"- `{e.get('slug', 'n/a')}` — {e.get('notes', 'No details')}")
    else:
        lines.append("- None.")

    lines.extend([
        "",
        "## Duplicates Prevented",
        "",
    ])
    if duplicates_prevented:
        for e in duplicates_prevented:
            lines.append(f"- `{e.get('slug', 'n/a')}` — {e.get('notes', 'Duplicate topic skipped')}")
    else:
        lines.append("- None logged for this date.")

    lines.extend([
        "",
        "## Manual Approval Queue",
        "",
    ])
    if pending:
        for item in pending:
            if isinstance(item, dict):
                lines.append(f"- **{item.get('title', item.get('slug', 'Untitled'))}** — Reason: {item.get('reason', 'Editorial review required')}")
            else:
                lines.append(f"- {item}")
    else:
        lines.append("- Queue is empty.")

    lines.extend([
        "",
        "## Sitemap & Feed Status",
        "",
        f"- `sitemap.xml`: **{sm.get('sitemapUrls', 0)}** URLs (**{sm.get('sitemapImageTags', 0)}** `<image:image>` tags)",
        f"- `news-sitemap.xml`: **{sm.get('newsSitemapUrls', 0)}** URLs",
        f"- `feed.xml`: **{sm.get('feedItems', 0)}** items",
        f"- `robots.txt`: {'OK' if sm.get('robotsOk') else 'Missing sitemap reference'}",
        "",
        "## SEO & Technical Validation",
        "",
        f"- HTML pages checked: **{val_result.get('htmlPagesChecked', 0)}**",
        f"- Internal links checked: **{val_result.get('internalLinksChecked', 0)}**",
        f"- Thumbnails checked: **{val_result.get('thumbnailsChecked', 0)}** (issues: {val_result.get('thumbnailIssues', 0)})",
        f"- Structured data counts: `{json.dumps(val_result.get('schemaCounts', {}))}`",
        f"- JavaScript syntax checks: `{json.dumps(val_result.get('jsChecks', {}))}`",
        "",
    ])

    if val_result.get("errors"):
        lines.append("### Errors")
        lines.append("")
        for err in val_result["errors"]:
            lines.append(f"- {err}")
        lines.append("")

    if val_result.get("warnings"):
        lines.append("### Warnings")
        lines.append("")
        for w in val_result["warnings"]:
            lines.append(f"- {w}")
        lines.append("")

    lines.extend([
        "## Broken Link Report",
        "",
    ])
    if val_result.get("brokenLinks"):
        for bl in val_result["brokenLinks"]:
            lines.append(f"- {bl}")
    else:
        lines.append("- 0 broken internal links or missing hash anchors found.")

    lines.append("")
    return "\n".join(lines)


def main() -> int:
    default_date = datetime.datetime.now(IST).date().isoformat()
    ap = argparse.ArgumentParser(description="Generate daily IndiDesk.in automation report.")
    ap.add_argument("--date", default=default_date, help="Report date YYYY-MM-DD (default: today IST)")
    ap.add_argument("--validation-json", help="Optional path to pre-computed validate_site.py JSON output")
    args = ap.parse_args()

    if args.validation_json and os.path.isfile(args.validation_json):
        with open(args.validation_json, "r", encoding="utf-8") as f:
            val_result = json.load(f)
    else:
        val_result = validate_site.run_validation()

    report_md = generate_report(args.date, val_result)
    out_dir = os.path.join(ROOT, "reports")
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, f"daily-{args.date}.md")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(report_md)

    print(f"Wrote daily report: {os.path.relpath(out_path, ROOT)}")
    return 0 if val_result.get("errorCount", 0) == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
