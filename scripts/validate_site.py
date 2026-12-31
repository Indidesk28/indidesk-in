#!/usr/bin/env python3
"""IndiDesk.in static site, SEO, link, thumbnail, and newsroom validator.

Exits non-zero on hard errors; warnings are reported without failing CI.
Supports --json-out <path> for consumption by scripts/daily_report.py.
"""

from __future__ import annotations

import argparse
import datetime
import difflib
import json
import os
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import unquote, urlparse

from build_site import (CATEGORY_PAGES, category_posts, public_post_summary,
                        public_post_ticker, public_post_detail)

try:
    from PIL import Image
except ImportError:
    Image = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_HOST = "indidesk.in"
SKIP_DIRS = {".git", ".github", "node_modules", "reports", "docs", "scripts", "data", "__pycache__"}
HASH_ALLOWLIST = {("/calculators/", "inflation")}


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: set[str] = set()
        self.links: list[str] = []
        self.canonical: str | None = None
        self.og_image: str | None = None
        self.has_favicon_ico = False
        self.is_noindex = False
        self.theme_colors: list[str] = []
        self.meta_description: str | None = None
        self.h1_count = 0
        self.json_ld_blocks: list[str] = []
        self._in_json_ld = False
        self._json_ld_buf: list[str] = []
        self._in_script = False
        self._script_buf: list[str] = []
        self.scripts_inline: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        ad = {k.lower(): (v or "") for k, v in attrs}
        if ad.get("id"):
            self.ids.add(ad["id"])
        if tag == "h1":
            self.h1_count += 1
        elif tag == "a" and ad.get("href"):
            self.links.append(ad["href"].strip())
        elif tag == "link":
            rel = ad.get("rel", "").lower()
            href = ad.get("href", "").strip()
            if "canonical" in rel.split():
                self.canonical = href
            if "icon" in rel.split() and href.endswith("/favicon.ico"):
                self.has_favicon_ico = True
        elif tag == "meta":
            name = ad.get("name", "").lower()
            prop = ad.get("property", "").lower()
            content = ad.get("content", "")
            if prop == "og:image":
                self.og_image = content
            if name == "robots" and "noindex" in content.lower():
                self.is_noindex = True
            if name == "theme-color":
                self.theme_colors.append(content)
            if name == "description":
                self.meta_description = content
        elif tag == "script":
            stype = ad.get("type", "").lower().strip()
            if stype == "application/ld+json":
                self._in_json_ld = True
                self._json_ld_buf = []
            elif not ad.get("src"):
                self._in_script = True
                self._script_buf = []

    def handle_data(self, data: str) -> None:
        if self._in_json_ld:
            self._json_ld_buf.append(data)
        elif self._in_script:
            self._script_buf.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "script":
            if self._in_json_ld:
                self.json_ld_blocks.append("".join(self._json_ld_buf).strip())
                self._in_json_ld = False
                self._json_ld_buf = []
            elif self._in_script:
                self.scripts_inline.append("".join(self._script_buf))
                self._in_script = False
                self._script_buf = []


def load_json_file(rel_path: str, errors: list[str]):
    full = os.path.join(ROOT, rel_path)
    if not os.path.exists(full):
        errors.append(f"Missing required JSON file: {rel_path}")
        return None
    try:
        with open(full, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as exc:
        errors.append(f"Invalid JSON in {rel_path}: {exc}")
        return None


def collect_html_files() -> list[str]:
    files: list[str] = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIRS)
        for fn in sorted(filenames):
            if fn.endswith(".html"):
                files.append(os.path.join(dirpath, fn))
    return files


def rel(path: str) -> str:
    return os.path.relpath(path, ROOT)


def normalize_title(text: str) -> str:
    return re.sub(r"[^a-z0-9\s]", "", text.lower()).strip()


def resolve_internal_path(url_path: str) -> str | None:
    """Resolve a root-relative URL path to a file on disk, or None if missing."""
    clean = unquote(url_path.split("?", 1)[0].split("#", 1)[0])
    if not clean:
        return None
    if not clean.startswith("/"):
        clean = "/" + clean
    candidate = os.path.join(ROOT, clean.lstrip("/"))
    if os.path.isfile(candidate):
        return candidate
    if os.path.isdir(candidate):
        idx = os.path.join(candidate, "index.html")
        if os.path.isfile(idx):
            return idx
    # Handle URL without trailing slash pointing to folder
    if not clean.endswith("/"):
        idx = os.path.join(candidate, "index.html")
        if os.path.isfile(idx):
            return idx
    return None


def run_validation() -> dict:
    errors: list[str] = []
    warnings: list[str] = []
    broken_links: list[str] = []
    duplicate_pairs: list[dict] = []
    schema_counts: dict[str, int] = {}

    # 1. JSON files
    posts = load_json_file("data/posts.json", errors)
    config = load_json_file("data/newsroom_config.json", errors)
    pending_review = load_json_file("data/pending_review.json", errors)
    publish_log = load_json_file("data/publish_log.json", errors)

    dedup_cfg = (config or {}).get("deduplication", {})
    sim_threshold = float(dedup_cfg.get("titleSimilarityThreshold", 0.72))
    lookback_days = int(dedup_cfg.get("lookbackDays", 14))
    thumb_cfg = ((config or {}).get("seoRules") or {}).get("thumbnail", {})
    max_thumb_bytes = int(thumb_cfg.get("maxBytes", 120000))
    req_w = int(thumb_cfg.get("width", 1200))
    req_h = int(thumb_cfg.get("height", 675))
    meta_range = ((config or {}).get("seoRules") or {}).get("metaDescriptionRange", [120, 165])
    require_hi = bool(((config or {}).get("seoRules") or {}).get("requireBilingualHi", True))

    if isinstance(pending_review, list):
        pass
    elif pending_review is not None:
        errors.append("data/pending_review.json must be a JSON array")

    if isinstance(publish_log, list):
        pass
    elif publish_log is not None:
        errors.append("data/publish_log.json must be a JSON array")

    if isinstance(posts, list):
        for name, expected in (
            ("article/posts-index.json", [public_post_summary(p) for p in posts]),
            ("article/ticker-index.json", [public_post_ticker(p) for p in posts]),
        ):
            actual = load_json_file(name, errors)
            if actual != expected:
                errors.append(f"Stale or incomplete public article index: {name}")
        for p in posts:
            if p.get("slug") and "body" in p:
                name = f"article/{p['slug']}/post-data.json"
                if load_json_file(name, errors) != public_post_detail(p):
                    errors.append(f"Stale or incomplete public article detail: {name}")

    # 2. Posts, duplicates, bilingual & thumbnail audit
    thumb_checked = 0
    thumb_issues = 0
    if isinstance(posts, list):
        seen_slugs: set[str] = set()
        for p in posts:
            slug = str(p.get("slug", "")).strip()
            if not slug:
                errors.append("Post in data/posts.json missing slug")
                continue
            if slug in seen_slugs:
                errors.append(f"Duplicate slug in data/posts.json: {slug}")
            seen_slugs.add(slug)

            # Date validation
            try:
                datetime.date.fromisoformat(p.get("date", ""))
            except Exception:
                errors.append(f"Invalid date for post {slug}: {p.get('date')!r}")

            # Bilingual check
            if require_hi:
                if not ((p.get("title") or {}).get("hi") or "").strip():
                    warnings.append(f"Missing Hindi title (title.hi) on {slug}")
                if not ((p.get("body") or {}).get("hi") or "").strip():
                    warnings.append(f"Missing Hindi body (body.hi) on {slug}")

            # Thumbnail audit
            thumb_rel = (p.get("thumb") or "").strip().lstrip("/")
            thumb_alt = (p.get("thumbAlt") or "").strip()
            if not thumb_alt:
                errors.append(f"Missing thumbAlt on post {slug}")
                thumb_issues += 1
            if not thumb_rel:
                errors.append(f"Missing thumb path on post {slug}")
                thumb_issues += 1
            else:
                thumb_full = os.path.join(ROOT, thumb_rel)
                thumb_checked += 1
                if not os.path.isfile(thumb_full):
                    errors.append(f"Missing thumbnail file for {slug}: /{thumb_rel}")
                    thumb_issues += 1
                else:
                    size_b = os.path.getsize(thumb_full)
                    if size_b > max_thumb_bytes:
                        warnings.append(f"Thumbnail exceeds {max_thumb_bytes} bytes ({size_b} B): /{thumb_rel}")
                        thumb_issues += 1
                    if Image is not None:
                        try:
                            with Image.open(thumb_full) as im:
                                fmt = (im.format or "").upper()
                                w, h = im.size
                                if fmt != "WEBP":
                                    warnings.append(f"Thumbnail not WebP ({fmt}): /{thumb_rel}")
                                    thumb_issues += 1
                                if (w, h) != (req_w, req_h):
                                    warnings.append(f"Thumbnail dimensions {w}x{h} != {req_w}x{req_h}: /{thumb_rel}")
                                    thumb_issues += 1
                        except Exception as exc:
                            errors.append(f"Could not read thumbnail /{thumb_rel}: {exc}")
                            thumb_issues += 1
                    elif not thumb_rel.lower().endswith(".webp"):
                        warnings.append(f"Thumbnail extension not .webp: /{thumb_rel}")
                        thumb_issues += 1
            if p.get("thumbIsLicensedPhoto") is True:
                if not (p.get("thumbCredit") or "").strip():
                    warnings.append(f"Licensed photo missing thumbCredit: {slug}")
                if not (p.get("thumbSourceUrl") or "").strip().startswith("http"):
                    warnings.append(f"Licensed photo missing thumbSourceUrl: {slug}")

        # Fuzzy title similarity check within lookback window
        for i in range(len(posts)):
            for j in range(i + 1, len(posts)):
                a, b = posts[i], posts[j]
                try:
                    da = datetime.date.fromisoformat(a.get("date", ""))
                    db = datetime.date.fromisoformat(b.get("date", ""))
                except Exception:
                    continue
                if abs((da - db).days) > lookback_days:
                    continue
                ta = normalize_title((a.get("title") or {}).get("en", ""))
                tb = normalize_title((b.get("title") or {}).get("en", ""))
                if not ta or not tb:
                    continue
                ratio = difflib.SequenceMatcher(None, ta, tb).ratio()
                if ratio >= sim_threshold:
                    pair = {
                        "slugA": a.get("slug"),
                        "slugB": b.get("slug"),
                        "similarity": round(ratio, 3),
                    }
                    duplicate_pairs.append(pair)
                    warnings.append(
                        f"Similar article titles ({ratio:.2f} >= {sim_threshold}): "
                        f"{a.get('slug')} <-> {b.get('slug')}"
                    )

    # 3. XML feeds & sitemaps + robots.txt
    sitemap_stats = {
        "sitemapUrls": 0,
        "sitemapImageTags": 0,
        "newsSitemapUrls": 0,
        "feedItems": 0,
        "newsSitemapHasRecentSports": None,
        "robotsOk": False,
    }
    ns_sm = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9", "img": "http://www.google.com/schemas/sitemap-image/1.1"}
    sm_path = os.path.join(ROOT, "sitemap.xml")
    if os.path.isfile(sm_path):
        try:
            tree = ET.parse(sm_path)
            root_el = tree.getroot()
            urls = root_el.findall("sm:url", ns_sm)
            imgs = root_el.findall(".//img:image", ns_sm)
            sitemap_stats["sitemapUrls"] = len(urls)
            sitemap_stats["sitemapImageTags"] = len(imgs)
            if isinstance(posts, list) and len(imgs) < len(posts):
                warnings.append(f"sitemap.xml has {len(imgs)} <image:image> tags for {len(posts)} posts")
        except Exception as exc:
            errors.append(f"Invalid XML in sitemap.xml: {exc}")
    else:
        errors.append("Missing sitemap.xml")

    ns_path = os.path.join(ROOT, "news-sitemap.xml")
    if os.path.isfile(ns_path):
        try:
            tree = ET.parse(ns_path)
            root_el = tree.getroot()
            urls = root_el.findall("sm:url", ns_sm)
            sitemap_stats["newsSitemapUrls"] = len(urls)
            locs = [u.findtext("sm:loc", default="", namespaces=ns_sm) for u in urls]
            target_sports = "ind-w-vs-sa-w-1st-t20i-2026-shafali-verma-india-win"
            # Only require if still within 48h window of latest post
            if isinstance(posts, list) and posts:
                latest_d = datetime.date.fromisoformat(max(p["date"] for p in posts))
                sports_post = next((p for p in posts if p.get("slug") == target_sports), None)
                if sports_post and (latest_d - datetime.date.fromisoformat(sports_post["date"])).days <= 2:
                    has_it = any(target_sports in loc for loc in locs)
                    sitemap_stats["newsSitemapHasRecentSports"] = has_it
                    if not has_it:
                        errors.append(f"news-sitemap.xml missing eligible Sports article: {target_sports}")
        except Exception as exc:
            errors.append(f"Invalid XML in news-sitemap.xml: {exc}")
    else:
        errors.append("Missing news-sitemap.xml")

    feed_path = os.path.join(ROOT, "feed.xml")
    if os.path.isfile(feed_path):
        try:
            tree = ET.parse(feed_path)
            items = tree.getroot().findall("./channel/item")
            sitemap_stats["feedItems"] = len(items)
        except Exception as exc:
            errors.append(f"Invalid XML in feed.xml: {exc}")
    else:
        errors.append("Missing feed.xml")

    robots_path = os.path.join(ROOT, "robots.txt")
    if os.path.isfile(robots_path):
        rtxt = open(robots_path, "r", encoding="utf-8").read()
        ok = "sitemap.xml" in rtxt and "news-sitemap.xml" in rtxt
        sitemap_stats["robotsOk"] = ok
        if not ok:
            warnings.append("robots.txt missing sitemap.xml or news-sitemap.xml reference")
    else:
        errors.append("Missing robots.txt")

    # 4. HTML pages audit + collect ids for hash-anchor checks
    html_files = collect_html_files()
    parsed_pages: dict[str, PageParser] = {}
    for fp in html_files:
        rpath = rel(fp)
        content = open(fp, "r", encoding="utf-8", errors="replace").read()
        parser = PageParser()
        try:
            parser.feed(content)
        except Exception as exc:
            errors.append(f"HTML parse error in {rpath}: {exc}")
            continue
        parsed_pages[fp] = parser

        # Register JS-defined calculator tab IDs on /calculators/
        if rpath.replace("\\", "/") == "calculators/index.html":
            for sc in parser.scripts_inline:
                for m in re.finditer(r"\bid\s*:\s*['\"]([a-z0-9-]+)['\"]", sc):
                    parser.ids.add(m.group(1))

        if not parser.is_noindex:
            if not parser.canonical:
                errors.append(f"Missing canonical URL: {rpath}")
            elif not parser.canonical.startswith(f"https://{SITE_HOST}/"):
                errors.append(f"Canonical not on https://{SITE_HOST}/ ({parser.canonical}): {rpath}")

            if not parser.og_image:
                errors.append(f"Missing og:image: {rpath}")
        elif parser.canonical and not parser.canonical.startswith(f"https://{SITE_HOST}/"):
            errors.append(f"Canonical not on https://{SITE_HOST}/ ({parser.canonical}): {rpath}")

        if not parser.has_favicon_ico:
            errors.append(f"Missing /favicon.ico link: {rpath}")

        for tc in parser.theme_colors:
            if tc.strip().upper() == "#0F172A":
                errors.append(f"Stale theme-color #0F172A found: {rpath}")

        if re.search(r"autoPrompt\s*:\s*true", content):
            errors.append(f"OneSignal autoPrompt: true found (must be false): {rpath}")

        if re.search(r"ca-pub-\d+", content):
            errors.append(f"Unexpected ca-pub- AdSense ID found: {rpath}")

        # JSON-LD validation
        for idx, block in enumerate(parser.json_ld_blocks, start=1):
            if not block:
                continue
            try:
                data = json.loads(block)
                items = data if isinstance(data, list) else [data]
                for item in items:
                    if isinstance(item, dict) and item.get("@type"):
                        t = str(item["@type"])
                        schema_counts[t] = schema_counts.get(t, 0) + 1
            except Exception as exc:
                errors.append(f"Invalid JSON-LD block #{idx} in {rpath}: {exc}")

        # Article-specific checks
        norm_rel = rpath.replace("\\", "/")
        if norm_rel.startswith("article/") and norm_rel != "article/index.html":
            if parser.h1_count != 1:
                errors.append(f"Article page must have exactly 1 <h1> (found {parser.h1_count}): {rpath}")
            if parser.meta_description is None or not parser.meta_description.strip():
                errors.append(f"Missing meta description on article page: {rpath}")
            else:
                mlen = len(parser.meta_description.strip())
                if mlen < meta_range[0] or mlen > meta_range[1]:
                    warnings.append(f"Meta description length {mlen} outside {meta_range[0]}-{meta_range[1]}: {rpath}")

    # Category regressions: validate generated pages and the ordinary sitemap.
    if isinstance(posts, list) and os.path.isfile(sm_path):
        try:
            sitemap_locs = [el.text for el in ET.parse(sm_path).findall(".//sm:loc", ns_sm)]
            legacy_page = parsed_pages.get(os.path.join(ROOT, "category", "index.html"))
            if not legacy_page or not legacy_page.is_noindex:
                errors.append("Legacy category/search page must remain noindex")
            home_page = parsed_pages.get(os.path.join(ROOT, "index.html"))
            if home_page and home_page.h1_count != 1:
                errors.append(f"Homepage must have exactly 1 <h1> (found {home_page.h1_count}): index.html")
            archive_page = parsed_pages.get(os.path.join(ROOT, "article", "index.html"))
            if archive_page and archive_page.canonical != f"https://{SITE_HOST}/article/":
                errors.append(f"Article archive must self-canonicalize to https://{SITE_HOST}/article/ (found {archive_page.canonical})")
            for label, (slug, _, description) in CATEGORY_PAGES.items():
                url = f"https://{SITE_HOST}/{slug}/"
                fp = os.path.join(ROOT, slug, "index.html")
                page = parsed_pages.get(fp)
                matching = category_posts(posts, label)
                if not page:
                    errors.append(f"Missing generated category page: {slug}")
                    continue
                if page.canonical != url or page.h1_count != 1 or page.meta_description != description:
                    errors.append(f"Incorrect canonical, heading or meta description: {slug}")
                if page.is_noindex != (not matching) or sitemap_locs.count(url) != int(bool(matching)):
                    errors.append(f"Category robots/sitemap policy mismatch: {slug}")
                expected = {f"/article/{post['slug']}/" for post in matching}
                actual = {link for link in page.links if link.startswith("/article/")}
                if actual != expected:
                    errors.append(f"Category article link mismatch: {slug}")
                schemas = {json.loads(block).get("@type") for block in page.json_ld_blocks}
                if not {"CollectionPage", "BreadcrumbList"}.issubset(schemas):
                    errors.append(f"Missing category structured data: {slug}")
                markup = open(fp, encoding="utf-8").read()
                if f'data-category="{label}"' not in markup:
                    errors.append(f"Missing category filter binding: {slug}")
        except Exception as exc:
            errors.append(f"Category validation failed: {exc}")

    # 5. Internal link & #hash anchor check
    checked_links = 0
    for fp, parser in parsed_pages.items():
        rpath = rel(fp)
        for href in parser.links:
            if not href or href.startswith(("mailto:", "tel:", "javascript:", "data:")):
                continue
            if "${" in href or "{{" in href:
                continue
            parsed = urlparse(href)
            if parsed.scheme in ("http", "https"):
                if parsed.netloc not in (SITE_HOST, f"www.{SITE_HOST}"):
                    continue
                target_path = parsed.path or "/"
                fragment = parsed.fragment
            elif parsed.scheme:
                continue
            elif href.startswith("#"):
                target_path = None
                fragment = href[1:]
            else:
                base_dir = "/" + os.path.dirname(rpath).replace("\\", "/").strip("/")
                if base_dir == "/":
                    target_url_path = parsed.path if parsed.path.startswith("/") else "/" + parsed.path
                else:
                    target_url_path = parsed.path if parsed.path.startswith("/") else f"{base_dir}/{parsed.path}"
                target_path = target_url_path
                fragment = parsed.fragment

            checked_links += 1
            if target_path is None:
                target_fp = fp
                norm_target_path = "/" + rpath.replace("\\", "/")
            else:
                target_fp = resolve_internal_path(target_path)
                norm_target_path = target_path if target_path.endswith("/") else target_path + "/"
                if target_fp is None:
                    msg = f"Broken internal link in {rpath} -> {href}"
                    broken_links.append(msg)
                    errors.append(msg)
                    continue

            if fragment:
                if (norm_target_path, fragment) in HASH_ALLOWLIST:
                    continue
                if target_fp in parsed_pages:
                    if fragment not in parsed_pages[target_fp].ids:
                        msg = f"Broken anchor in {rpath} -> {href} (missing id='{fragment}')"
                        broken_links.append(msg)
                        errors.append(msg)

    # 6. JS syntax checks
    js_checks: dict[str, str] = {}
    if shutil.which("node"):
        for js_rel in ("assets/site.js", "assets/seo-calc.js"):
            js_full = os.path.join(ROOT, js_rel)
            if os.path.isfile(js_full):
                res = subprocess.run(
                    ["node", "--check", js_full],
                    capture_output=True,
                    text=True,
                )
                if res.returncode == 0:
                    js_checks[js_rel] = "ok"
                else:
                    js_checks[js_rel] = "failed"
                    errors.append(f"JS syntax error in {js_rel}: {res.stderr.strip()}")
    else:
        js_checks["node"] = "skipped (node not found)"

    return {
        "timestampUtc": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
        "htmlPagesChecked": len(html_files),
        "internalLinksChecked": checked_links,
        "postsCount": len(posts) if isinstance(posts, list) else 0,
        "thumbnailsChecked": thumb_checked,
        "thumbnailIssues": thumb_issues,
        "duplicatePairs": duplicate_pairs,
        "schemaCounts": dict(sorted(schema_counts.items())),
        "sitemaps": sitemap_stats,
        "jsChecks": js_checks,
        "brokenLinks": broken_links,
        "errorCount": len(errors),
        "warningCount": len(warnings),
        "errors": errors,
        "warnings": warnings,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate IndiDesk.in site integrity and SEO.")
    ap.add_argument("--json-out", help="Write validation report JSON to this path")
    args = ap.parse_args()

    result = run_validation()
    if args.json_out:
        os.makedirs(os.path.dirname(os.path.abspath(args.json_out)), exist_ok=True)
        with open(args.json_out, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2, ensure_ascii=False)

    print(
        f"Validated {result['htmlPagesChecked']} HTML pages, "
        f"{result['postsCount']} posts, "
        f"{result['thumbnailsChecked']} thumbnails, "
        f"{result['internalLinksChecked']} internal links."
    )
    print(
        f"Sitemaps: sitemap.xml={result['sitemaps']['sitemapUrls']} URLs "
        f"({result['sitemaps']['sitemapImageTags']} image tags), "
        f"news-sitemap.xml={result['sitemaps']['newsSitemapUrls']} URLs, "
        f"feed.xml={result['sitemaps']['feedItems']} items."
    )
    print(f"Schema counts: {result['schemaCounts']}")
    print(f"JS checks: {result['jsChecks']}")

    if result["warnings"]:
        print(f"\nWarnings ({result['warningCount']}):")
        for w in result["warnings"]:
            print(f"  [WARN] {w}")

    if result["errors"]:
        print(f"\nErrors ({result['errorCount']}):")
        for e in result["errors"]:
            print(f"  [ERR]  {e}")
        return 1

    print("\nPASS: 0 errors.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

