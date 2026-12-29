#!/usr/bin/env python3
"""Verify Google Search and Google News crawl/indexation readiness for live IndiDesk URLs.

Important: Google does NOT participate in IndexNow, and Google's Indexing API is
restricted to JobPosting/BroadcastEvent pages (never used for ordinary articles).
This script verifies live crawlability, canonical tags, robots rules, sitemap
and news-sitemap membership, and Article/NewsArticle JSON-LD. If an authorized
read-only Search Console access token is supplied via env (`GSC_ACCESS_TOKEN`),
it can optionally report official URL Inspection verdicts; otherwise it reports
GSC status honestly as `gsc_not_connected`.
"""
from __future__ import annotations

import argparse
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

SITE = "https://indidesk.in"
HOST = "indidesk.in"
NS_SM = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
GSC_INSPECT_ENDPOINT = "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect"
MAX_BYTES = 8_000_000


class _PageInspector(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.canonicals: list[str] = []
        self.robots_meta: list[str] = []
        self.ld_json_blocks: list[str] = []
        self._in_ld_json = False
        self._buf: list[str] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag.lower() == "link" and "canonical" in a.get("rel", "").lower().split():
            self.canonicals.append(a.get("href", "").strip())
        elif tag.lower() == "meta" and a.get("name", "").lower() in ("robots", "googlebot", "googlebot-news"):
            self.robots_meta.append(a.get("content", "").lower())
        elif tag.lower() == "script" and a.get("type", "").lower().split(";")[0].strip() == "application/ld+json":
            self._in_ld_json = True
            self._buf = []

    def handle_data(self, data: str) -> None:
        if self._in_ld_json:
            self._buf.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "script" and self._in_ld_json:
            self.ld_json_blocks.append("".join(self._buf))
            self._in_ld_json = False
            self._buf = []


def default_fetch(url: str, timeout: int = 12) -> tuple[int, dict[str, str], bytes]:
    req = urllib.request.Request(
        url,
        headers={
            "Cache-Control": "no-cache",
            "User-Agent": "IndiDesk Google readiness verifier",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            headers = {k.lower(): v for k, v in resp.headers.items()}
            return resp.status, headers, resp.read(MAX_BYTES)
    except urllib.error.HTTPError as err:
        headers = {k.lower(): v for k, v in (err.headers.items() if err.headers else [])}
        return err.code, headers, b""


def _has_article_schema(blocks: list[str], require_news: bool) -> bool:
    accepted = {"NewsArticle"} if require_news else {"Article", "NewsArticle"}
    for raw in blocks:
        try:
            data = json.loads(raw)
        except (ValueError, TypeError):
            continue
        items = data if isinstance(data, list) else [data]
        for item in items:
            if not isinstance(item, dict):
                continue
            graph = item.get("@graph")
            if isinstance(graph, list):
                items.extend(g for g in graph if isinstance(g, dict))
            t = item.get("@type")
            types = set(t) if isinstance(t, list) else ({t} if isinstance(t, str) else set())
            if types & accepted:
                return True
    return False


def _robots_allows_all(robots_txt: str) -> tuple[bool, bool, bool]:
    allow_all = False
    in_star = False
    has_sm = f"sitemap: {SITE}/sitemap.xml".lower() in robots_txt.lower()
    has_news_sm = f"sitemap: {SITE}/news-sitemap.xml".lower() in robots_txt.lower()
    disallow_root = False
    for line in robots_txt.splitlines():
        clean = line.split("#", 1)[0].strip()
        if not clean or ":" not in clean:
            continue
        k, v = [p.strip() for p in clean.split(":", 1)]
        kl = k.lower()
        if kl == "user-agent":
            in_star = v == "*"
        elif in_star and kl == "allow" and v == "/":
            allow_all = True
        elif in_star and kl == "disallow" and v == "/":
            disallow_root = True
    return (allow_all and not disallow_root), has_sm, has_news_sm


def _extract_sitemap_locs(xml_bytes: bytes) -> set[str]:
    root = ET.fromstring(xml_bytes)
    return {el.text.strip() for el in root.findall(f".//{NS_SM}loc") if el.text}


def inspect_gsc(url: str, token: str, site_url: str = SITE + "/") -> dict:
    payload = json.dumps({"inspectionUrl": url, "siteUrl": site_url}).encode("utf-8")
    req = urllib.request.Request(
        GSC_INSPECT_ENDPOINT,
        data=payload,
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json; charset=utf-8",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read(65536).decode("utf-8"))
            idx = (data.get("inspectionResult") or {}).get("indexStatusResult") or {}
            return {
                "status": "inspected",
                "verdict": idx.get("verdict"),
                "coverageState": idx.get("coverageState"),
                "lastCrawlTime": idx.get("lastCrawlTime"),
            }
    except urllib.error.HTTPError as err:
        return {"status": "error", "httpStatus": err.code, "detail": f"GSC API HTTP {err.code}"}
    except (OSError, ValueError) as err:
        return {"status": "error", "httpStatus": None, "detail": str(err)[:160]}


def check_urls(
    entries: list[dict],
    fetch=default_fetch,
    gsc_token: str | None = None,
) -> dict:
    """Verify Google Search & Google News readiness for [{url, isNews}]."""
    if gsc_token is None:
        gsc_token = os.environ.get("GSC_ACCESS_TOKEN") or None

    robots_code, _, robots_body = fetch(f"{SITE}/robots.txt")
    robots_ok, robots_sm, robots_news_sm = (False, False, False)
    if robots_code == 200:
        robots_ok, robots_sm, robots_news_sm = _robots_allows_all(robots_body.decode("utf-8", errors="replace"))

    sm_code, _, sm_body = fetch(f"{SITE}/sitemap.xml")
    sm_locs = _extract_sitemap_locs(sm_body) if sm_code == 200 else set()

    ns_code, _, ns_body = fetch(f"{SITE}/news-sitemap.xml")
    ns_locs = _extract_sitemap_locs(ns_body) if ns_code == 200 else set()

    results: list[dict] = []
    all_ready = robots_ok and robots_sm and robots_news_sm and sm_code == 200 and ns_code == 200

    for item in entries:
        url = str(item.get("url") or "").strip()
        is_news = bool(item.get("isNews"))
        issues: list[str] = []
        parsed = urllib.parse.urlsplit(url)
        if parsed.scheme != "https" or parsed.netloc != HOST:
            issues.append("invalid_host_or_scheme")
            results.append({"url": url, "isNews": is_news, "crawlReady": False, "issues": issues, "gsc": {"status": "skipped"}})
            all_ready = False
            continue

        code, headers, body = fetch(url)
        if code != 200:
            issues.append(f"http_{code}")
        x_robots = headers.get("x-robots-tag", "").lower()
        if "noindex" in x_robots or "none" in x_robots.split(","):
            issues.append("x_robots_noindex")

        inspector = _PageInspector()
        inspector.feed(body.decode("utf-8", errors="replace"))
        inspector.close()

        if inspector.canonicals != [url]:
            issues.append("canonical_mismatch")
        if any("noindex" in m for m in inspector.robots_meta):
            issues.append("meta_noindex")
        if url not in sm_locs:
            issues.append("missing_sitemap")
        if is_news and url not in ns_locs:
            issues.append("missing_news_sitemap")
        if not _has_article_schema(inspector.ld_json_blocks, require_news=is_news):
            issues.append("missing_news_article_schema" if is_news else "missing_article_schema")

        gsc_status = inspect_gsc(url, gsc_token) if gsc_token else {
            "status": "not_connected",
            "detail": "GSC_ACCESS_TOKEN not configured; crawl-readiness verified only (not actual indexation).",
        }
        crawl_ready = robots_ok and robots_sm and robots_news_sm and not issues
        if not crawl_ready:
            all_ready = False
        results.append({
            "url": url,
            "isNews": is_news,
            "crawlReady": crawl_ready,
            "inSitemap": url in sm_locs,
            "inNewsSitemap": url in ns_locs,
            "issues": issues,
            "gsc": gsc_status,
        })

    return {
        "status": "crawl-ready" if all_ready else "issues-found",
        "robotsOk": robots_ok,
        "robotsDeclaresSitemaps": robots_sm and robots_news_sm,
        "sitemapHttp": sm_code,
        "newsSitemapHttp": ns_code,
        "gscConnected": bool(gsc_token),
        "results": results,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify Google Search & Google News readiness for live IndiDesk URLs.")
    parser.add_argument("--url", action="append", required=True, help="Live canonical HTTPS URL (repeatable)")
    parser.add_argument("--news", action="store_true", help="Require news-sitemap.xml and NewsArticle schema")
    args = parser.parse_args()
    report = check_urls([{"url": u, "isNews": args.news} for u in args.url])
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if report["status"] == "crawl-ready" else 1


if __name__ == "__main__":
    raise SystemExit(main())
