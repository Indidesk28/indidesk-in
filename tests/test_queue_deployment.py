import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import verify_queue_deployment as v

RID = "10000000-0000-0000-0000-000000000001"
PENDING = "10000000-0000-0000-0000-000000000002"
SHA = "a" * 40
REF = "refs/heads/publish-request/antigravity/" + RID
ENTRY = {"queueRequest": RID, "queueSha": SHA, "queueAgent": "antigravity",
         "slug": "story", "status": "published"}
POST = {"adminRequestId": RID, "slug": "story", "thumb": "/assets/thumbs/story.webp"}
URL = "https://indidesk.in/article/story/"

class DeploymentVerificationTests(unittest.TestCase):
    def test_disabled_gate_does_not_inspect_or_delete_refs(self):
        with patch.object(v.q, "read_json", return_value={"enabled": False}), patch.object(v.q, "git") as git:
            with self.assertRaisesRegex(v.VerificationError, "disabled"):
                v.run(ROOT, SHA, 0)
            git.assert_not_called()

    def test_empty_recovery_baseline_is_checked_without_deletion(self):
        with patch.object(v.q, "read_json", side_effect=[{"enabled": True}, [], []]), \
             patch.object(v.q, "git", return_value=SHA) as git, \
             patch.object(v.q, "refs", return_value=[]), \
             patch.object(v, "verify_live", return_value=[]) as live, \
             patch.object(v, "live_read", return_value=b"page") as read, \
             patch.object(v, "report") as report:
            v.run(ROOT, SHA, 0, verify_empty=True)
            live.assert_called_once_with(ROOT, {})
            self.assertEqual([c.args[0] for c in read.call_args_list], ["", "age-calculator/"])
            git.assert_called_once_with(ROOT, "rev-parse", "HEAD")
            self.assertIn("VERIFIED LIVE BASELINE", report.call_args.args[0])

    def test_empty_baseline_mismatch_fails_without_deletion(self):
        with patch.object(v.q, "read_json", side_effect=[{"enabled": True}, [], []]), \
             patch.object(v.q, "git", return_value=SHA) as git, \
             patch.object(v.q, "refs", return_value=[]), \
             patch.object(v, "verify_live", side_effect=v.VerificationError("mismatch")):
            with self.assertRaisesRegex(v.VerificationError, "still pending/failed"):
                v.run(ROOT, SHA, 0, verify_empty=True)
            git.assert_called_once_with(ROOT, "rev-parse", "HEAD")

    def test_new_and_completed_selected(self):
        work, clean = v.select_work([POST], [ENTRY], set(), [(REF, SHA, "antigravity", RID)])
        self.assertEqual(list(work), [RID])
        self.assertEqual(clean, {RID: (REF, SHA)})
        work, clean = v.select_work([POST], [ENTRY], {RID}, [(REF, SHA, "antigravity", RID)])
        self.assertEqual(list(work), [RID])
        self.assertEqual(clean, {RID: (REF, SHA)})

    def test_pending_never_cleaned(self):
        work, clean = v.select_work([POST], [ENTRY], {RID},
            [("refs/heads/publish-request/antigravity/" + PENDING, SHA, "antigravity", PENDING)])
        self.assertEqual(work, {})
        self.assertEqual(clean, {})

    def test_changed_ref_held(self):
        with self.assertRaisesRegex(v.VerificationError, "changed"):
            v.select_work([POST], [ENTRY], {RID}, [(REF, "b"*40, "antigravity", RID)])

    def test_new_ledger_missing_post_fails(self):
        with self.assertRaisesRegex(v.VerificationError, "no matching"):
            v.select_work([], [ENTRY], set(), [])

    def fixture(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        payload = {p: b"shared" for p in v.SHARED}
        payload["sitemap.xml"] = ('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+URL+'</loc></url></urlset>').encode()
        payload["article/story/post-data.json"] = b'{"title":{"en":"Test","hi":"Fixture"}}'
        payload["assets/thumbs/story.webp"] = b"image fixture"
        for p, b in payload.items():
            dest = root / p
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(b)
        payload["article/story/"] = ('<html><head><link rel="canonical" href="' + URL + '"></head></html>').encode()
        return root, payload

    def test_exact_live_and_canonical(self):
        root, payload = self.fixture()
        self.assertEqual(v.verify_live(root, {RID:(ENTRY, POST)}, payload.__getitem__), [(RID, URL)])

    def test_mismatched_payload_fails(self):
        root, payload = self.fixture()
        payload["article/story/post-data.json"] = b"wrong"
        with self.assertRaisesRegex(v.VerificationError, "differs"):
            v.verify_live(root, {RID:(ENTRY, POST)}, payload.__getitem__)

    def test_wrong_canonical_fails(self):
        root, payload = self.fixture()
        payload["article/story/"] = b'<link rel="canonical" href="https://example.org/">'
        with self.assertRaisesRegex(v.VerificationError, "canonical"):
            v.verify_live(root, {RID:(ENTRY, POST)}, payload.__getitem__)

    def test_cleanup_only_exact_sha_and_verified_deleted(self):
        with patch.object(v.q, "git", side_effect=[SHA+"\t"+REF, "", ""]) as git:
            v.cleanup_ref(ROOT, REF, SHA)
            self.assertEqual(git.call_args_list[1].args,
                (ROOT, "push", "--force-with-lease="+REF+":"+SHA, "origin", ":"+REF))

    def test_cleanup_changed_sha_skips_delete(self):
        with patch.object(v.q, "git", return_value="b"*40+"\t"+REF) as git:
            with self.assertRaises(v.VerificationError):
                v.cleanup_ref(ROOT, REF, SHA)
            self.assertEqual(git.call_count, 1)

    def test_indexnow_new_and_retained_verified_urls_and_non_blocking(self):
        import check_google_readiness
        import notify_indexnow
        with patch.object(v.q, "read_json", side_effect=[{"enabled": True}, [POST], [ENTRY]]), \
             patch.object(v.q, "git", side_effect=[SHA, "[]", SHA+"\trefs/heads/main", SHA+"\trefs/heads/main"]), \
             patch.object(v.q, "refs", return_value=[(REF, SHA, "antigravity", RID)]), \
             patch.object(v, "verify_live", return_value=[(RID, URL)]), \
             patch.object(v, "cleanup_ref") as cleanup, \
             patch.object(v, "report") as report, \
             patch.object(notify_indexnow, "submit_indexnow", return_value={"status": "submitted", "httpStatus": 200, "urls": [URL], "detail": "ok"}) as ix, \
             patch.object(check_google_readiness, "check_urls", return_value={"status": "crawl-ready", "gscConnected": False, "results": []}) as gr:
            v.run(ROOT, "0"*40, 0)
            cleanup.assert_called_once()
            ix.assert_called_once_with(ROOT, [URL])
            gr.assert_called_once()
            self.assertTrue(any("INDEXNOW SUBMITTED" in c.args[0] for c in report.call_args_list))
            self.assertTrue(any("GOOGLE READINESS OK" in c.args[0] for c in report.call_args_list))

        # Retained completed ref may have missed notification because prior deployment verification failed.
        with patch.object(v.q, "read_json", side_effect=[{"enabled": True}, [POST], [ENTRY]]), \
             patch.object(v.q, "git", side_effect=[SHA, SHA+"\trefs/heads/main", SHA+"\trefs/heads/main"]), \
             patch.object(v.q, "refs", return_value=[(REF, SHA, "antigravity", RID)]), \
             patch.object(v, "verify_live", return_value=[(RID, URL)]), \
             patch.object(v, "cleanup_ref"), \
             patch.object(v, "report"), \
             patch.object(notify_indexnow, "submit_indexnow", return_value={"status":"submitted","httpStatus":200,"urls":[URL],"detail":"ok"}) as ix, \
             patch.object(check_google_readiness, "check_urls", return_value={"status":"crawl-ready","gscConnected":False,"results":[]}) as gr:
            v.run(ROOT, SHA, 0)
            ix.assert_called_once_with(ROOT, [URL])
            gr.assert_called_once()

if __name__ == "__main__":
    unittest.main()
