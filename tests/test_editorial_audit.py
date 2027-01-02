"""Regression tests for editorial selection, guide classification, and FAQs."""
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import build_site as site
import build_localized as localized

def record(slug, category, labels, date="2027-01-02"):
    return {"slug": slug, "category": category, "labels": labels, "date": date}

class EditorialAuditTest(unittest.TestCase):
    def setUp(self):
        self.posts = [
            record("celebrity", "Entertainment", ["Entertainment"]),
            record("national", "India", ["India", "World"]),
            record("guide", "India", ["India", "Calculators", "Education"]),
            record("drought", "News", ["News", "India", "Agriculture"]),
            record("other-guide", "Finance", ["Finance", "Calculators", "GST"]),
            record("education-news", "India", ["India", "Education"]),
            record("yesterday", "News", ["News", "India"], "2027-01-01"),
        ]

    def test_edition(self):
        lead, headlines, latest = site.editorial_selection(self.posts)
        self.assertEqual(lead["slug"], "national")
        self.assertEqual(headlines[0]["slug"], "drought")
        self.assertFalse(any(site.is_calculator_guide(x) for x in [lead] + headlines))
        self.assertEqual(len([lead] + headlines + latest), len({x["slug"] for x in [lead] + headlines + latest}))
        self.assertIn("guide", [x["slug"] for x in latest])
        self.assertNotIn("guide", [x["slug"] for x in site.category_posts(self.posts, "India")])

    def test_related(self):
        self.assertEqual([x["slug"] for x in site.pick_related(self.posts[2], self.posts)], ["other-guide"])

    def test_faq_only_exact_duplicate(self):
        body = "<h2>FAQ</h2><h3>What is 25%?</h3><p>One quarter.</p>"
        self.assertTrue(site.faq_already_in_body(body, "What is 25%?", "One quarter."))
        self.assertFalse(site.faq_already_in_body(body, "What is 25%?", "A different answer."))
        self.assertFalse(site.faq_already_in_body(body, "Other question", "One quarter."))

    def test_hindi_date(self):
        self.assertEqual(localized.hindi_date("2027-01-02"), "2 जनवरी 2027")

if __name__ == "__main__":
    unittest.main()
