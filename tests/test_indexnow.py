import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import notify_indexnow as idx

KEY = "a1b2c3d4e5f60718293a4b5c6d7e8f90"
HOST = "indidesk.in"
URL = f"https://{HOST}/article/sample-story/"


class IndexNowTests(unittest.TestCase):
    def make_root(self, enabled=True, endpoints=None, single_endpoint=None):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        (root / ".github").mkdir()
        (root / f"{KEY}.txt").write_text(KEY, encoding="utf-8")
        cfg = {
            "enabled": enabled,
            "host": HOST,
            "keyFile": f"{KEY}.txt",
            "timeoutSeconds": 10,
        }
        if endpoints is not None:
            cfg["endpoints"] = endpoints
        else:
            cfg["endpoint"] = single_endpoint or "https://api.indexnow.org/indexnow"
        (root / ".github/indexnow-config.json").write_text(json.dumps(cfg), encoding="utf-8")
        return root

    def test_normalize_urls_filters_and_deduplicates(self):
        urls = [
            URL,
            URL,
            "http://indidesk.in/article/insecure/",
            "https://example.org/article/foreign/",
            f"https://{HOST}/article/second/",
        ]
        self.assertEqual(idx.normalize_urls(urls, HOST), [URL, f"https://{HOST}/article/second/"])

    def test_disabled_skips_network(self):
        root = self.make_root(enabled=False)
        res = idx.submit_indexnow(root, [URL])
        self.assertEqual(res["status"], "disabled")

    def test_submit_success_verifies_key_and_posts_payload(self):
        root = self.make_root()
        seen = {}

        def fake_fetch(url, timeout):
            seen["key_url"] = url
            return 200, KEY.encode("utf-8")

        def fake_post(endpoint, payload, timeout):
            seen["endpoint"] = endpoint
            seen["payload"] = payload
            return 202, ""

        res = idx.submit_indexnow(root, [URL, URL], fetch=fake_fetch, post=fake_post)
        self.assertEqual(res["status"], "submitted")
        self.assertEqual(res["httpStatus"], 202)
        self.assertEqual(seen["key_url"], f"https://{HOST}/{KEY}.txt")
        self.assertEqual(seen["payload"]["urlList"], [URL])
        self.assertEqual(seen["payload"]["key"], KEY)

    def test_multi_engine_partial_success_reported_per_engine(self):
        root = self.make_root(endpoints=[
            {"name": "Bing", "url": "https://www.bing.com/indexnow"},
            {"name": "Yandex", "url": "https://yandex.com/indexnow"},
            {"name": "Seznam", "url": "https://search.seznam.cz/indexnow"},
        ])

        def fake_post(endpoint, payload, timeout):
            if "yandex" in endpoint:
                return 429, "Rate limited"
            return 200, ""

        res = idx.submit_indexnow(root, [URL], fetch=lambda u, t: (200, KEY.encode("utf-8")), post=fake_post)
        self.assertEqual(res["status"], "partial")
        by_name = {r["name"]: r for r in res["engines"]}
        self.assertEqual(by_name["Bing"]["httpStatus"], 200)
        self.assertEqual(by_name["Seznam"]["httpStatus"], 200)
        self.assertEqual(by_name["Yandex"]["httpStatus"], 429)
        self.assertEqual(by_name["Yandex"]["status"], "error")

    def test_live_key_retries_transient_404(self):
        calls = []

        def fake_fetch(url, timeout):
            calls.append(url)
            if len(calls) == 1:
                return 404, b""
            return 200, KEY.encode("utf-8")

        self.assertTrue(idx.verify_key_live(HOST, KEY, f"{KEY}.txt", fetch=fake_fetch, delay=0))
        self.assertEqual(len(calls), 2)

    def test_live_key_mismatch_fails_safely(self):
        root = self.make_root()
        posted = False

        def fake_post(*args, **kwargs):
            nonlocal posted
            posted = True
            return 200, ""

        res = idx.submit_indexnow(root, [URL], fetch=lambda u, t: (200, b"wrong"), post=fake_post)
        self.assertEqual(res["status"], "error")
        self.assertFalse(posted)

    def test_api_error_reported_cleanly(self):
        root = self.make_root()
        res = idx.submit_indexnow(
            root,
            [URL],
            fetch=lambda u, t: (200, KEY.encode("utf-8")),
            post=lambda e, p, timeout: (429, "Too Many Requests"),
        )
        self.assertEqual(res["status"], "error")
        self.assertEqual(res["httpStatus"], 429)


if __name__ == "__main__":
    unittest.main()
