import datetime as dt
import io
from pathlib import Path
import sys
import unittest
import uuid

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import promote_draft_request as pdr
import publisher_queue as q


def make_webp(size=(1200, 675), color=(40, 110, 130)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, color).save(buf, format="WEBP", quality=80)
    return buf.getvalue()


class DraftStagingTests(unittest.TestCase):
    def setUp(self):
        self.now = dt.datetime(2026, 12, 30, 2, 0, tzinfo=dt.timezone.utc)
        self.rid = str(uuid.uuid4())
        self.slug = "unique-draft-staging-fixture-2026"
        self.title = "Unique staging fixture verifying text-only draft promotion"
        self.desc = "This internal test validates text-only draft staging for scheduled agents that cannot attach binary WebP bytes directly to GitHub requests."

    def draft(self):
        return {
            "id": self.rid,
            "agent": "antigravity",
            "createdAt": self.now.isoformat(),
            "topicKey": "unique-draft-staging-fixture-2026-12-30",
            "review": "routine-verified",
            "requiresOwnerReview": False,
            "imagePrompt": "Clean modern editorial illustration of fictional applicants reading exam guidelines at a desk, warm daylight, no text or logos.",
            "post": {
                "slug": self.slug,
                "category": "Jobs",
                "labels": ["Jobs"],
                "isNews": True,
                "title": {"en": self.title, "hi": "ड्राफ्ट स्टेजिंग परीक्षण लेख"},
                "excerpt": {"en": self.desc, "hi": "केवल आंतरिक ड्राफ्ट स्टेजिंग परीक्षण।"},
                "body": {
                    "en": f'<h2>Overview</h2><p>{"An isolated fixture sentence is used only for safe local testing. " * 24}<a href="https://www.india.gov.in/">Official portal</a> <a href="/jobs/">Jobs</a></p><span data-admin-request="{self.rid}" hidden></span>',
                    "hi": '<h2>विवरण</h2><p><a href="https://www.india.gov.in/">आधिकारिक पोर्टल</a> <a href="/jobs/">नौकरियां</a></p>',
                },
                "seoTitle": self.title,
                "seoTitleHi": "ड्राफ्ट स्टेजिंग परीक्षण",
                "metaDescription": self.desc,
                "metaDescriptionHi": "ड्राफ्ट स्टेजिंग आंतरिक परीक्षण विवरण।",
                "primaryKeyword": "draft staging test",
                "keywords": ["draft staging test"],
                "readTime": "3 min read",
                "thumb": f"/assets/thumbs/{self.slug}.webp",
                "thumbAlt": "AI-generated editorial illustration of fictional applicants; not a real photo",
                "thumbAltHi": "काल्पनिक आवेदकों का एआई-जनित संपादकीय चित्रण; वास्तविक तस्वीर नहीं",
                "thumbIsAiGenerated": True,
                "thumbIsLicensedPhoto": False,
                "faqs": [{"q":"Fixture?","a":"Internal test only."}],
                "adminRequestId": self.rid,
                "editorialApproved": True,
            },
        }

    def test_draft_ref_never_matches_publish_queue(self):
        ref = f"refs/heads/draft-request/antigravity/{self.rid}"
        self.assertIsNotNone(pdr.DRAFT_REF.fullmatch(ref))
        self.assertIsNone(q.REQUEST_REF.fullmatch(ref))
        self.assertIsNone(pdr.DRAFT_REF.fullmatch(f"refs/heads/draft-request/chatgpt-6/{self.rid}"))

    def test_valid_draft_and_promote_builds_valid_envelope(self):
        d = self.draft()
        pdr.validate_draft_envelope(d, "antigravity", self.rid, self.now, [], [])
        env = pdr.build_publish_envelope(d, make_webp(), ROOT, self.now)
        self.assertTrue(env["image"].startswith("data:image/webp;base64,"))
        self.assertNotIn("imagePrompt", env)

    def test_rejects_missing_prompt_or_bad_image(self):
        d = self.draft()
        d["imagePrompt"] = "too short"
        with self.assertRaisesRegex(ValueError, "imagePrompt"):
            pdr.validate_draft_envelope(d, "antigravity", self.rid, self.now, [], [])

        d = self.draft()
        d["image"] = "data:image/webp;base64,AAAA"
        with self.assertRaisesRegex(ValueError, "text-only"):
            pdr.validate_draft_envelope(d, "antigravity", self.rid, self.now, [], [])

        with self.assertRaisesRegex(ValueError, "1200x675"):
            pdr.validate_webp_bytes(make_webp(size=(640, 360)))

        with self.assertRaisesRegex(ValueError, "150000"):
            pdr.validate_webp_bytes(b"x" * 150_001)


if __name__ == "__main__":
    unittest.main()
