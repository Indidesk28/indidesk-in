from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import check_google_readiness as g

URL = "https://indidesk.in/article/sample-story/"
ROBOTS_OK = b"User-agent: *\nAllow: /\nSitemap: https://indidesk.in/sitemap.xml\nSitemap: https://indidesk.in/news-sitemap.xml\n"
SITEMAP_OK = (
    b'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    b'<url><loc>https://indidesk.in/article/sample-story/</loc></url></urlset>'
)
PAGE_NEWS_OK = (
    b'<html><head><link rel="canonical" href="https://indidesk.in/article/sample-story/"/>'
    b'<script type="application/ld+json">{"@type":"NewsArticle","headline":"Test"}</script></head></html>'
)
PAGE_ARTICLE_OK = (
    b'<html><head><link rel="canonical" href="https://indidesk.in/article/sample-story/"/>'
    b'<script type="application/ld+json">{"@type":"Article","headline":"Test"}</script></head></html>'
)


def make_fetcher(page=PAGE_NEWS_OK, robots=ROBOTS_OK, sitemap=SITEMAP_OK, news_sitemap=SITEMAP_OK, headers=None):
    mapping = {
        "https://indidesk.in/robots.txt": (200, {}, robots),
        "https://indidesk.in/sitemap.xml": (200, {}, sitemap),
        "https://indidesk.in/news-sitemap.xml": (200, {}, news_sitemap),
        URL: (200, headers or {}, page),
    }
    return lambda url, timeout=12: mapping[url]


class GoogleReadinessTests(unittest.TestCase):
    def test_news_article_crawl_ready(self):
        rep = g.check_urls([{"url": URL, "isNews": True}], fetch=make_fetcher(), gsc_token="")
        self.assertEqual(rep["status"], "crawl-ready")
        self.assertTrue(rep["results"][0]["crawlReady"])
        self.assertEqual(rep["results"][0]["gsc"]["status"], "not_connected")

    def test_evergreen_article_exempt_from_news_sitemap(self):
        empty_ns = b'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>'
        rep = g.check_urls(
            [{"url": URL, "isNews": False}],
            fetch=make_fetcher(page=PAGE_ARTICLE_OK, news_sitemap=empty_ns),
            gsc_token="",
        )
        self.assertEqual(rep["status"], "crawl-ready")
        self.assertFalse(rep["results"][0]["inNewsSitemap"])

    def test_news_article_missing_news_sitemap_fails(self):
        empty_ns = b'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>'
        rep = g.check_urls(
            [{"url": URL, "isNews": True}],
            fetch=make_fetcher(news_sitemap=empty_ns),
            gsc_token="",
        )
        self.assertEqual(rep["status"], "issues-found")
        self.assertIn("missing_news_sitemap", rep["results"][0]["issues"])

    def test_noindex_meta_and_header_flagged(self):
        noindex_page = (
            b'<html><head><meta name="robots" content="noindex, follow"/>'
            b'<link rel="canonical" href="https://indidesk.in/article/sample-story/"/>'
            b'<script type="application/ld+json">{"@type":"NewsArticle"}</script></head></html>'
        )
        rep = g.check_urls(
            [{"url": URL, "isNews": True}],
            fetch=make_fetcher(page=noindex_page, headers={"x-robots-tag": "noindex"}),
            gsc_token="",
        )
        self.assertEqual(rep["status"], "issues-found")
        self.assertIn("meta_noindex", rep["results"][0]["issues"])
        self.assertIn("x_robots_noindex", rep["results"][0]["issues"])

    def test_robots_disallow_all_flagged(self):
        bad_robots = b"User-agent: *\nDisallow: /\n"
        rep = g.check_urls([{"url": URL, "isNews": True}], fetch=make_fetcher(robots=bad_robots), gsc_token="")
        self.assertEqual(rep["status"], "issues-found")
        self.assertFalse(rep["robotsOk"])


if __name__ == "__main__":
    unittest.main()
