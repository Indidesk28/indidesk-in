#!/usr/bin/env python3
"""Submit verified live IndiDesk URLs to IndexNow safely and transparently.

A successful HTTP 200/202 response means the URL list was *submitted* to the
IndexNow endpoint — it does NOT guarantee search engine indexing.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ".github/indexnow-config.json"
INDEXNOW_KEY_RE = re.compile(r"^[A-Za-z0-9-]{8,128}$")
DEFAULT_ENDPOINT = "https://api.indexnow.org/indexnow"
MAX_URLS_PER_BATCH = 10000


def load_config(root: Path = ROOT) -> dict:
    path = root / CONFIG_PATH
    if not path.is_file():
        return {"enabled": False}
    return json.loads(path.read_text(encoding="utf-8"))


def normalize_urls(urls: list[str], host: str) -> list[str]:
    seen: set[str] = set()
    clean: list[str] = []
    for raw in urls:
        if not isinstance(raw, str):
            continue
        url = raw.strip()
        parsed = urllib.parse.urlsplit(url)
        if parsed.scheme != "https" or parsed.netloc != host or parsed.username or parsed.password:
            continue
        if url not in seen:
            seen.add(url)
            clean.append(url)
    return clean[:MAX_URLS_PER_BATCH]


def default_fetch(url: str, timeout: int = 15) -> tuple[int, bytes]:
    req = urllib.request.Request(
        url,
        headers={
            "Cache-Control": "no-cache",
            "User-Agent": "IndiDesk IndexNow verifier",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.status, resp.read(1024)


def default_post(endpoint: str, payload: dict, timeout: int = 15) -> tuple[int, str]:
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=data,
        method="POST",
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "IndiDesk IndexNow notifier",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read(512).decode("utf-8", errors="replace")
    except urllib.error.HTTPError as err:
        body = err.read(512).decode("utf-8", errors="replace") if err.fp else ""
        return err.code, body


def verify_key_live(host: str, key: str, key_file: str, fetch=default_fetch, timeout: int = 15) -> bool:
    key_url = f"https://{host}/{key_file.lstrip('/')}"
    status, body = fetch(key_url, timeout)
    return status == 200 and body.decode("utf-8", errors="replace").strip() == key


def submit_indexnow(
    root: Path,
    urls: list[str],
    fetch=default_fetch,
    post=default_post,
    dry_run: bool = False,
) -> dict:
    cfg = load_config(root)
    if not cfg.get("enabled"):
        return {"status": "disabled", "httpStatus": None, "urls": [], "detail": "IndexNow config disabled or missing"}

    host = str(cfg.get("host") or "").strip()
    key_file = str(cfg.get("keyFile") or "").strip()
    endpoint = str(cfg.get("endpoint") or DEFAULT_ENDPOINT).strip()
    timeout = int(cfg.get("timeoutSeconds") or 15)

    if not host or not key_file or "/" in key_file or ".." in key_file:
        return {"status": "error", "httpStatus": None, "urls": [], "detail": "Invalid IndexNow host or keyFile"}

    parsed_endpoint = urllib.parse.urlsplit(endpoint)
    if parsed_endpoint.scheme != "https" or not parsed_endpoint.hostname:
        return {"status": "error", "httpStatus": None, "urls": [], "detail": "Invalid IndexNow endpoint"}

    key_path = root / key_file
    if not key_path.is_file():
        return {"status": "error", "httpStatus": None, "urls": [], "detail": f"Missing key file: {key_file}"}

    key = key_path.read_text(encoding="utf-8").strip()
    if not INDEXNOW_KEY_RE.fullmatch(key) or key_file != f"{key}.txt":
        return {"status": "error", "httpStatus": None, "urls": [], "detail": "Invalid IndexNow key format or filename"}

    clean_urls = normalize_urls(urls, host)
    if not clean_urls:
        return {"status": "skipped", "httpStatus": None, "urls": [], "detail": "No eligible verified HTTPS URLs"}

    payload = {
        "host": host,
        "key": key,
        "keyLocation": f"https://{host}/{key_file}",
        "urlList": clean_urls,
    }

    if dry_run:
        return {
            "status": "dry-run",
            "httpStatus": None,
            "urls": clean_urls,
            "detail": f"Prepared {len(clean_urls)} URL(s) for {endpoint}",
        }

    try:
        if not verify_key_live(host, key, key_file, fetch=fetch, timeout=timeout):
            return {
                "status": "error",
                "httpStatus": None,
                "urls": clean_urls,
                "detail": f"Live key verification failed for https://{host}/{key_file}",
            }
        status, body = post(endpoint, payload, timeout=timeout)
    except (OSError, ValueError) as err:
        return {
            "status": "error",
            "httpStatus": None,
            "urls": clean_urls,
            "detail": str(err),
        }

    if status in (200, 202):
        return {
            "status": "submitted",
            "httpStatus": status,
            "urls": clean_urls,
            "detail": "URL list accepted by IndexNow; submission does not guarantee indexing.",
        }
    return {
        "status": "error",
        "httpStatus": status,
        "urls": clean_urls,
        "detail": (body or f"Unexpected HTTP {status}").strip()[:200],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Notify IndexNow for verified live IndiDesk URLs.")
    parser.add_argument("--url", action="append", required=True, help="Verified canonical HTTPS URL (repeatable)")
    parser.add_argument("--dry-run", action="store_true", help="Validate config and URLs without network calls")
    args = parser.parse_args()

    result = submit_indexnow(ROOT, args.url, dry_run=args.dry_run)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["status"] in ("submitted", "dry-run", "skipped", "disabled") else 1


if __name__ == "__main__":
    raise SystemExit(main())
