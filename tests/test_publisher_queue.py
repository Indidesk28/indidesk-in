import base64
import datetime as dt
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
import uuid
from unittest.mock import patch

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import publisher_queue as q

class QueueTests(unittest.TestCase):
    def setUp(self):
        self.now = dt.datetime(2026, 12, 29, 10, tzinfo=dt.timezone.utc)
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        (self.root / "data").mkdir()
        (self.root / ".github").mkdir()
        self.cfg = q.read_json(ROOT / "tests/fixtures/legacy-queue-config.json")
        q.write_json(self.root / ".github/publisher-queue-config.json", self.cfg)
        self.source = self.root / "data/posts.json"
        self.old = [{"slug":"existing-story", "date":"2026-12-28", "title":{"en":"An unrelated earlier headline", "hi":"पुराना समाचार"}}]
        q.write_json(self.source, self.old)
        q.write_json(self.root / "data/newsroom_config.json", q.read_json(ROOT / "tests/fixtures/legacy-hourly-newsroom.json"))
        self.apply = q.load_module("apply", ROOT / ".github/admin-apply-request.py").apply
        self.check = q.load_module("quality", ROOT / "scripts/check_future_draft.py").check_draft
        self.log = []
        (self.root / "news").mkdir()
        (self.root / "news" / "index.html").write_text("Internal route fixture")

    def req(self, agent="antigravity", topic="test-unique", slug="test-unique"):
        rid = str(uuid.uuid4())
        title = "Unique internal queue test verifying an unrelated process"
        desc = "This synthetic internal fixture checks the publishing queue without making any public release, and verifies that the existing article source is preserved."
        image = io.BytesIO()
        Image.new("RGB", (1200,675), (30,90,120)).save(image, "WEBP")
        return {"id":rid, "agent":agent, "createdAt":self.now.isoformat(),
            "review":"routine-verified", "requiresOwnerReview":False, "topicKey":topic,
            "image":"data:image/webp;base64,"+base64.b64encode(image.getvalue()).decode(),
            "post":{"slug":slug, "category":"India", "labels":["India"], "isNews":False,
                "title":{"en":title,"hi":"अप्रकाशित परीक्षण"},
                "excerpt":{"en":desc,"hi":"आंतरिक परीक्षण केवल।"},
                "body":{"en":'<h2>Internal test</h2><p>'+("An isolated fixture sentence is used only for safe local testing. "*24)+'<a href="https://www.india.gov.in/">Official portal</a> <a href="/news/">News</a></p><span data-admin-request="'+rid+'" hidden></span>',
                        "hi":'<h2>परीक्षण</h2><p><a href="https://www.india.gov.in/">सरकारी पोर्टल</a> <a href="/news/">समाचार</a></p>'},
                "seoTitle":title,"seoTitleHi":"अप्रकाशित परीक्षण","metaDescription":desc,"metaDescriptionHi":"आंतरिक परीक्षण।",
                "primaryKeyword":"queue testing", "keywords":["queue testing"], "readTime":"2 min",
                "thumb":"/assets/thumbs/"+slug+".webp","thumbAlt":"Test fixture","thumbAltHi":"परीक्षण चित्र",
                "thumbIsAiGenerated":True,"thumbIsLicensedPhoto":False,"faqs":[{"q":"Fixture?","a":"Internal test only."}],
                "adminRequestId":rid,"editorialApproved":True}}

    def apply_req(self, r, posts=None, check=None):
        return q.apply_candidate(self.root,r,r["agent"],r["id"],self.now,
            self.old if posts is None else posts,self.log,self.cfg,self.apply,check or self.check)

    def test_publish_disabled(self):
        # Exercise the disabled safety gate regardless of the live rollout flag.
        self.cfg["enabled"] = False
        q.write_json(self.root / ".github/publisher-queue-config.json", self.cfg)
        with self.assertRaisesRegex(RuntimeError, "disabled"):
            q.run(self.root, True)

    def test_valid_and_idempotent(self):
        r = self.req()
        p = self.apply_req(r)
        self.assertEqual(q.read_json(self.source), [p, *self.old])
        self.assertTrue((self.root / p["thumb"].lstrip("/")).exists())
        self.assertIsNone(self.apply_req(r, [p, *self.old]))

    def test_sensitive_and_stale_hold(self):
        r = self.req()
        r["requiresOwnerReview"] = True
        with self.assertRaisesRegex(ValueError, "owner review"):
            self.apply_req(r)
        r["requiresOwnerReview"] = False
        r["createdAt"] = (self.now - dt.timedelta(days=8)).isoformat()
        with self.assertRaisesRegex(ValueError, "Stale"):
            self.apply_req(r)
        self.assertEqual(q.read_json(self.source), self.old)

    def test_duplicate_slug_and_hindi(self):
        r = self.req(slug="existing-story")
        with self.assertRaisesRegex(ValueError, "Duplicate slug"):
            self.apply_req(r)
        r = self.req()
        r["post"]["title"]["hi"] = self.old[0]["title"]["hi"] + "!"
        with self.assertRaisesRegex(ValueError, "Duplicate bilingual"):
            self.apply_req(r)

    def test_duplicate_topic_across_agents(self):
        r = self.req(agent="antigravity")
        self.log.append({"status":"published","queueTopic":r["topicKey"]})
        with self.assertRaisesRegex(ValueError, "Topic already published"):
            self.apply_req(r)

    def test_quality_failure_rolls_back(self):
        r = self.req()
        before = self.source.read_bytes()
        with self.assertRaisesRegex(ValueError, "Quality check"):
            self.apply_req(r, check=lambda *args: (["failure"], []))
        self.assertEqual(self.source.read_bytes(), before)
        self.assertFalse((self.root / r["post"]["thumb"].lstrip("/")).exists())

    def test_daily_quota_counts_legacy(self):
        r = self.req()
        self.cfg["dailyLimit"] = 1
        existing = [{**self.old[0], "date":"2026-12-29"}]
        with self.assertRaisesRegex(ValueError, "quota"):
            self.apply_req(r, existing)

    def test_unlimited_owner_publication_preserves_approval_and_duplicates(self):
        self.cfg.update(enabled=False, humanApprovalRequired=True,
                        publicationMode="owner-manual-only", dailyLimit=None)
        self.cfg["agentLimits"] = {agent: 0 for agent in self.cfg["agentLimits"]}
        q.write_json(self.root / ".github/publisher-queue-config.json", self.cfg)
        old = [{"slug":f"existing-{i}", "date":"2026-12-29"} for i in range(40)]
        q.write_json(self.source, old)
        r = self.req()
        for lang in ("en", "hi"):
            r["post"]["body"][lang] = r["post"]["body"][lang].replace(
                "</p>", '<a href="https://www.rbi.org.in/">Second source</a></p>', 1)
        request = self.root / "request.json"
        def save():
            q.write_json(request, r)
        r["post"]["editorialApproved"] = False
        save()
        with self.assertRaisesRegex(ValueError, "Unapproved"):
            self.apply(request, r["id"], self.root, self.now, owner_approved=True)
        r["post"]["editorialApproved"] = True
        save()
        self.cfg["humanApprovalRequired"] = False
        q.write_json(self.root / ".github/publisher-queue-config.json", self.cfg)
        with self.assertRaisesRegex(ValueError, "Human approval"):
            self.apply(request, r["id"], self.root, self.now, owner_approved=True)
        self.cfg.update(humanApprovalRequired=True, dailyLimit=3)
        q.write_json(self.root / ".github/publisher-queue-config.json", self.cfg)
        with self.assertRaisesRegex(ValueError, "quota"):
            self.apply(request, r["id"], self.root, self.now, owner_approved=True)
        self.cfg["dailyLimit"] = None
        q.write_json(self.root / ".github/publisher-queue-config.json", self.cfg)
        self.assertEqual(q.read_json(self.source), old)
        p = self.apply(request, r["id"], self.root, self.now, owner_approved=True)
        self.assertEqual(q.read_json(self.source), [p, *old])
        self.assertIsNone(self.apply(request, r["id"], self.root, self.now, owner_approved=True))
        with self.assertRaisesRegex(RuntimeError, "disabled"):
            q.run(self.root, True)

    def test_per_agent_limit(self):
        r = self.req()
        self.cfg["agentLimits"]["antigravity"] = 1
        self.log.append({"status":"published","date":"2026-12-29","slug":"something","queueAgent":"antigravity"})
        with self.assertRaisesRegex(ValueError, "quota"):
            self.apply_req(r)

    def test_ref_validation(self):
        self.assertIsNotNone(q.REQUEST_REF.fullmatch("refs/heads/publish-request/antigravity/"+str(uuid.uuid4())))
        self.assertIsNotNone(q.REQUEST_REF.fullmatch("refs/heads/publish-request/chatgpt-5/"+str(uuid.uuid4())))
        self.assertIsNone(q.REQUEST_REF.fullmatch("refs/heads/publish-request/chatgpt-6/"+str(uuid.uuid4())))
        self.assertIsNone(q.REQUEST_REF.fullmatch("refs/heads/publish-request/other/"+str(uuid.uuid4())))

    def test_publish_after_defers_until_due(self):
        r = self.req()
        r["publishAfter"] = (self.now + dt.timedelta(hours=2)).isoformat()
        # Valid envelope even though release is in the future
        self.assertEqual(q.validate_envelope(r, r["agent"], r["id"], self.now), self.now)
        with self.assertRaisesRegex(ValueError, "later release"):
            self.apply_req(r)
        # Once time passes publishAfter, it becomes eligible
        due_now = self.now + dt.timedelta(hours=2, minutes=1)
        p = q.apply_candidate(self.root, r, r["agent"], r["id"], due_now, self.old, self.log, self.cfg, self.apply, self.check)
        self.assertIsNotNone(p)

    def test_publish_after_bounds_and_staleness(self):
        r = self.req()
        r["publishAfter"] = (self.now - dt.timedelta(hours=1)).isoformat()
        with self.assertRaisesRegex(ValueError, "precedes"):
            self.apply_req(r)
        r["publishAfter"] = (self.now + dt.timedelta(days=8)).isoformat()
        with self.assertRaisesRegex(ValueError, "7-day"):
            self.apply_req(r)
        r["publishAfter"] = (self.now + dt.timedelta(hours=2)).isoformat()
        r["publishAfter"] = r["publishAfter"].replace("+00:00", "")
        with self.assertRaisesRegex(ValueError, "Invalid publishAfter"):
            self.apply_req(r)

        # News article prepared early for release 30h later should not expire while waiting
        r2 = self.req()
        r2["post"]["isNews"] = True
        r2["publishAfter"] = (self.now + dt.timedelta(hours=30)).isoformat()
        release_time = self.now + dt.timedelta(hours=31)
        self.assertEqual(q.validate_envelope(r2, r2["agent"], r2["id"], release_time), self.now)
        with self.assertRaisesRegex(ValueError, "Stale"):
            q.validate_envelope(r2, r2["agent"], r2["id"], self.now + dt.timedelta(hours=55))

    def test_direct_controlled_caps_and_gap(self):
        self.assertEqual(self.cfg["dailyLimit"], 36)
        self.assertEqual(self.cfg["batchLimit"], 1)
        self.assertEqual(self.cfg["minimumGapMinutes"], 0)
        self.assertEqual(self.cfg["agentLimits"]["chatgpt-1"], 6)
        self.assertEqual(self.cfg["agentLimits"]["chatgpt-2"], 6)
        self.assertEqual(self.cfg["agentLimits"]["chatgpt-3"], 6)
        self.assertEqual(self.cfg["agentLimits"]["chatgpt-4"], 6)
        self.assertEqual(self.cfg["agentLimits"]["chatgpt-5"], 6)
        self.assertEqual(self.cfg["agentLimits"]["antigravity"], 6)
        ago=lambda minutes:(self.now-dt.timedelta(minutes=minutes)).isoformat()
        # A slow build's commit is newer than the article's stored timestamp.
        log=[{"status":"published","timestampIst":ago(35)}]
        self.assertEqual(q.gap_remaining(log, [], ago(22), self.now, 30), dt.timedelta(minutes=8))
        self.assertEqual(q.gap_remaining(log, [], ago(30), self.now, 30), dt.timedelta(0))
        # Also account for legacy/manual publications recorded independently.
        posts=[{"publishedAt":ago(5)}]
        self.assertEqual(q.gap_remaining([], posts, ago(45), self.now, 30), dt.timedelta(minutes=25))
        # Disabled gap must not delay even a just-published article.
        self.assertEqual(q.gap_remaining(log, posts, ago(0), self.now, 0), dt.timedelta(0))
        for invalid in (-1, 1, 29, None, True):
            with self.assertRaisesRegex(ValueError, "publication gap"):
                q.gap_remaining([], [], ago(45), self.now, invalid)

    def test_gap_defers_before_fetching_or_writing_any_candidate(self):
        self.cfg["minimumGapMinutes"] = 30
        q.write_json(self.root / ".github/publisher-queue-config.json", self.cfg)
        q.write_json(self.root / "data/publish_log.json", [])
        fresh=dt.datetime.now(dt.timezone.utc).isoformat()
        with patch.object(q,"git",side_effect=["", "a"*40, "a"*40+"\trefs/heads/main", fresh]), \
             patch.object(q,"request_refs") as scan:
            q.run(self.root, True)
            scan.assert_not_called()
        self.assertEqual(q.read_json(self.source), self.old)

    def test_zero_gap_scans_immediately_after_recent_publication(self):
        q.write_json(self.root / "data/publish_log.json", [])
        fresh=dt.datetime.now(dt.timezone.utc).isoformat()
        with patch.object(q,"git",side_effect=["", "a"*40, "a"*40+"\trefs/heads/main", fresh]), \
             patch.object(q,"load_module"), \
             patch.object(q,"request_refs",return_value=[]) as scan:
            q.run(self.root, True)
            scan.assert_called_once_with(self.root, None)
        self.assertEqual(q.read_json(self.source), self.old)

    def test_optimized_image_cannot_bypass_editorial_structure(self):
        r=self.req()
        r["post"]["faqs"]=[]
        with self.assertRaisesRegex(ValueError,"requires FAQs"):
            self.apply_req(r)

    def test_direct_event_targets_only_its_submission(self):
        rid1, rid2=str(uuid.uuid4()),str(uuid.uuid4())
        a=("refs/heads/publish-request/antigravity/"+rid1, "a"*40, "antigravity", rid1)
        b=("refs/heads/publish-request/antigravity/"+rid2, "b"*40, "antigravity", rid2)
        with patch.object(q,"refs",return_value=[a,b]):
            self.assertEqual(q.request_refs(self.root,a[0][len("refs/heads/"):]),[a])
            self.assertEqual(q.request_refs(self.root),[a,b])
            self.assertEqual(q.request_refs(self.root,"publish-request/antigravity/"+str(uuid.uuid4())),[])
            self.assertEqual(q.request_refs(self.root,"publish-request/chatgpt-1/"+rid1),[])
            self.assertEqual(q.request_refs(self.root,"publish-request/chatgpt-2/"+rid1),[])
            self.assertEqual(q.request_refs(self.root,"publish-request/chatgpt-3/"+rid1),[])
            self.assertEqual(q.request_refs(self.root,"publish-request/chatgpt-4/"+rid1),[])
            self.assertEqual(q.request_refs(self.root,"publish-request/chatgpt-5/"+rid1),[])
            with self.assertRaisesRegex(ValueError,"Invalid"):
                q.request_refs(self.root,"publish-request/chatgpt-6/"+rid1)
            with self.assertRaisesRegex(ValueError,"Invalid"):
                q.request_refs(self.root,"main")

    def test_all_five_desk_routes_and_assigned_slots(self):
        categories=["India","Finance","Jobs","Tech","Sports"]
        # Exercise slot & desk routing logic with a test-only quota/desk config while live config revokes chatgpt-1..5.
        local_cfg = json.loads(json.dumps(self.cfg))
        local_cfg["agentLimits"].update({f"chatgpt-{n}": 6 for n in range(1,6)})
        local_cfg["agentCategories"].update({
            "chatgpt-1": ["News", "India", "Politics"],
            "chatgpt-2": ["Finance"],
            "chatgpt-3": ["Jobs"],
            "chatgpt-4": ["Tech"],
            "chatgpt-5": ["Sports", "Entertainment"],
        })
        for n,cat in enumerate(categories,1):
            with self.subTest(desk=n):
                r=self.req(agent=f"chatgpt-{n}",slug=f"desk-{n}",topic=f"desk-{n}")
                r["post"]["category"]=cat
                r["post"]["labels"]=[cat]
                # Use the exact corresponding 12:00..16:00 hourly target on a controlled clock.
                slot=dt.datetime(2026,12,29,12,0,tzinfo=q.IST)+dt.timedelta(hours=n-1)
                r["createdAt"]=(slot-dt.timedelta(minutes=15)).isoformat()
                r["targetSlotIst"]=slot.isoformat()
                r["publishAfter"]=slot.isoformat()
                q.write_json(self.source,self.old)
                with self.assertRaisesRegex(ValueError,"later release"):
                    q.apply_candidate(self.root,r,r["agent"],r["id"],slot-dt.timedelta(minutes=1),self.old,self.log,local_cfg,self.apply,self.check)
                p=q.apply_candidate(self.root,r,r["agent"],r["id"],slot,self.old,self.log,local_cfg,self.apply,self.check)
                self.assertEqual(p["category"],cat)
                self.assertEqual(q.read_json(self.source),[p,*self.old])

    def test_slot_mismatch_and_duplicate(self):
        local_cfg = json.loads(json.dumps(self.cfg))
        local_cfg["agentLimits"]["chatgpt-1"] = 6
        local_cfg["agentCategories"]["chatgpt-1"] = ["India"]
        r=self.req(agent="chatgpt-1")
        slot=dt.datetime(2026,12,29,12,0,tzinfo=q.IST)
        r["createdAt"]=(slot-dt.timedelta(minutes=5)).isoformat()
        r["targetSlotIst"]=(slot+dt.timedelta(hours=1)).isoformat()
        with self.assertRaises(q.RequestHold) as ctx:
            q.apply_candidate(self.root,r,r["agent"],r["id"],slot,self.old,self.log,local_cfg,self.apply,self.check)
        self.assertEqual(ctx.exception.code,"SLOT_DESK_MISMATCH")
        # 2nd post in the same hourly slot is allowed (maxPostsPerSlot = 2)
        r["targetSlotIst"]=slot.isoformat()
        self.log.append({"status":"published","queueAgent":r["agent"],"queueSlot":slot.isoformat()})
        p2=q.apply_candidate(self.root,r,r["agent"],r["id"],slot,self.old,self.log,local_cfg,self.apply,self.check)
        self.assertIsNotNone(p2)
        # 3rd post in the same hourly slot is blocked
        q.write_json(self.source,self.old)
        self.log.append({"status":"published","queueAgent":r["agent"],"queueSlot":slot.isoformat()})
        with self.assertRaises(q.RequestHold) as ctx:
            q.apply_candidate(self.root,r,r["agent"],r["id"],slot,self.old,self.log,local_cfg,self.apply,self.check)
        self.assertEqual(ctx.exception.code,"SLOT_ALREADY_PUBLISHED")

    def test_one_time_slot_override_is_exact_and_fourth_post_allowed(self):
        newsroom = q.read_json(self.root / "data/newsroom_config.json")
        slot = dt.datetime(2027, 1, 1, 15, 0, tzinfo=q.IST)
        self.assertEqual(q.slot_limit(newsroom, "chatgpt-4", slot), 4)
        self.assertEqual(q.slot_limit(newsroom, "chatgpt-4", slot + dt.timedelta(days=1)), 2)
        self.assertEqual(q.slot_limit(newsroom, "chatgpt-4", slot - dt.timedelta(hours=6)), 2)
        self.assertEqual(q.slot_limit(newsroom, "chatgpt-4", slot + dt.timedelta(hours=6)), 2)
        self.assertEqual(q.slot_limit(newsroom, "chatgpt-3", slot), 2)
        self.assertEqual(q.slot_limit(newsroom, "chatgpt-4", None), 2)
        for n in (3, 4, 5):
            with self.subTest(pending_post=n):
                self.log = [{"status": "published", "queueAgent": "chatgpt-4",
                             "queueSlot": slot.isoformat(), "date": "2027-01-01"}
                            for _ in range(n - 1)]
                r = self.req(agent="chatgpt-4", slug=f"override-{n}", topic=f"override-{n}")
                r["createdAt"] = (slot - dt.timedelta(minutes=5)).isoformat()
                r["targetSlotIst"] = r["publishAfter"] = slot.isoformat()
                q.write_json(self.source, self.old)
                if n <= 4:
                    self.assertIsNotNone(q.apply_candidate(self.root, r, r["agent"], r["id"],
                        slot, self.old, self.log, self.cfg, self.apply, self.check))
                else:
                    with self.assertRaises(q.RequestHold) as ctx:
                        q.apply_candidate(self.root, r, r["agent"], r["id"], slot, self.old,
                            self.log, self.cfg, self.apply, self.check)
                    self.assertEqual(ctx.exception.code, "SLOT_ALREADY_PUBLISHED")

    def test_ambiguous_or_invalid_slot_override_fails_closed(self):
        newsroom = q.read_json(self.root / "data/newsroom_config.json")
        slot = dt.datetime(2027, 1, 1, 15, 0, tzinfo=q.IST)
        override = newsroom["schedule"]["slotOverrides"][0]
        override["maxPostsPerSlot"] = True
        self.assertEqual(q.slot_limit(newsroom, "chatgpt-4", slot), 2)
        override["maxPostsPerSlot"] = 100
        self.assertEqual(q.slot_limit(newsroom, "chatgpt-4", slot), 2)
        override["maxPostsPerSlot"] = 4
        newsroom["schedule"]["slotOverrides"].append(override.copy())
        self.assertEqual(q.slot_limit(newsroom, "chatgpt-4", slot), 2)

    def test_due_recovery_day_and_window(self):
        r=self.req(agent="chatgpt-1")
        slot=dt.datetime(2026,12,29,12,0,tzinfo=q.IST)
        r["createdAt"]=(slot+dt.timedelta(minutes=20)).isoformat()
        r["targetSlotIst"]=slot.isoformat()
        # Late recovery is allowed without falsifying publishAfter or createdAt.
        self.assertEqual(q.target_slot(r,r["agent"],q.read_json(self.root/"data/newsroom_config.json"),slot+dt.timedelta(minutes=30)),slot)
        with self.assertRaises(q.RequestHold) as ctx:
            q.target_slot(r,r["agent"],q.read_json(self.root/"data/newsroom_config.json"),slot+dt.timedelta(minutes=61))
        self.assertEqual(ctx.exception.code,"SLOT_EXPIRED")

    def test_only_explicit_direct_slot_can_prebuild_within_five_minutes(self):
        slot=dt.datetime(2026,12,29,15,0,tzinfo=q.IST)
        req={"targetSlotIst":slot.isoformat()}
        self.assertEqual(q.ready_time(req,slot,slot-dt.timedelta(minutes=5),True),slot)
        self.assertIsNone(q.ready_time(req,slot,slot-dt.timedelta(minutes=6),True))
        self.assertIsNone(q.ready_time(req,slot,slot-dt.timedelta(minutes=4),False))
        self.assertIsNone(q.ready_time({},slot,slot-dt.timedelta(minutes=4),True))
        self.assertEqual(q.ready_time(req,slot,slot,True),slot)

    def test_cutover_blocks_old_unidentified_requests(self):
        r=self.req()
        newsroom=q.read_json(self.root/"data/newsroom_config.json")
        before=dt.datetime(2026,12,31,23,59,tzinfo=q.IST)
        after=dt.datetime(2027,1,1,0,0,tzinfo=q.IST)
        self.assertIsNone(q.target_slot(r,r["agent"],newsroom,before))
        with self.assertRaises(q.RequestHold) as ctx:
            q.target_slot(r,r["agent"],newsroom,after)
        self.assertEqual(ctx.exception.code,"SLOT_REQUIRED")

    def test_safe_hold_codes(self):
        self.assertEqual(q.hold_code(q.RequestHold("MANIFEST_MISSING","hidden"),"intake"),"MANIFEST_MISSING")
        self.assertEqual(q.hold_code(ValueError("Invalid WebP dimensions/format"),"validation"),"IMAGE")
        self.assertEqual(q.hold_code(KeyError("untrusted content"),"validation"),"REQUIRED_FIELD_MISSING")
        self.assertEqual(q.hold_code(ValueError("unrecognized sensitive data"),"intake"),"ENVELOPE_INVALID")

if __name__ == "__main__":
    unittest.main()

