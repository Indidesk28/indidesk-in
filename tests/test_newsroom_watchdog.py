import datetime as dt
from pathlib import Path
import sys
import unittest
from unittest.mock import patch
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/"scripts"))
import publisher_queue as q
import newsroom_watchdog as w

class WatchdogTests(unittest.TestCase):
    def setUp(self):
        self.config=q.read_json(ROOT/"tests/fixtures/legacy-hourly-newsroom.json")
        self.now=dt.datetime(2026,12,30,10,12,tzinfo=q.IST)
    def test_every_slot_has_unique_identity_and_prepares_25_min_early(self):
        slots=self.config["schedule"]["dailySlots"]
        self.assertEqual(self.config["schedule"]["maxPostsPerSlot"],2)
        self.assertEqual(len(slots),18)
        self.assertEqual(len({s["timeIst"] for s in slots}),18)
        for agent in ("chatgpt-1","chatgpt-2","chatgpt-3","chatgpt-4","chatgpt-5","antigravity"):
            self.assertEqual(sum(s["agent"]==agent for s in slots),3)
        for s in slots:
            target=dt.datetime.fromisoformat("2026-12-30T"+s["timeIst"]+":00+05:30")
            prepare=dt.datetime.fromisoformat("2026-12-30T"+s["prepareAtIst"]+":00+05:30")
            self.assertEqual(target-prepare,dt.timedelta(minutes=25))
    def test_missing_late_early_and_committed_are_distinct(self):
        ledger=[
            {"status":"published","queueAgent":"chatgpt-1","queueSlot":"2026-12-30T06:00:00+05:30","queueRequest":"id1a","timestampIst":"2026-12-30T06:01:00+05:30"},
            {"status":"published","queueAgent":"chatgpt-1","queueSlot":"2026-12-30T06:00:00+05:30","queueRequest":"id1b","timestampIst":"2026-12-30T06:03:00+05:30"},
            {"status":"published","queueAgent":"chatgpt-2","queueSlot":"2026-12-30T07:00:00+05:30","queueRequest":"id2a","timestampIst":"2026-12-30T07:02:00+05:30"},
        ]
        inbox=[{"agent":"chatgpt-3","slot":"2026-12-30T08:00:00+05:30","request":"id3"},
               {"agent":"chatgpt-1","slot":"2026-12-30T12:00:00+05:30","request":"id7"}]
        rows=w.slot_rows(self.config,ledger,inbox,self.now)
        self.assertEqual(rows[0]["state"],"COMMITTED_LIVE_UNCHECKED")
        self.assertEqual(rows[1]["state"],"PARTIAL_OVERDUE")
        self.assertEqual(rows[2]["state"],"PENDING_OVERDUE")
        self.assertEqual(rows[3]["state"],"MISSED_NO_COMPLETE_REQUEST")
        self.assertEqual(rows[6]["state"],"READY_EARLY")
        self.assertEqual(rows[-1]["state"],"UPCOMING")
    def test_one_time_override_does_not_mark_four_as_duplicate(self):
        slot = dt.datetime(2027, 1, 1, 15, 0, tzinfo=q.IST)
        ledger = [{"status":"published", "queueAgent":"chatgpt-4", "queueSlot":slot.isoformat(),
                   "queueRequest":f"id{i}", "timestampIst":slot.isoformat()} for i in range(4)]
        rows = w.slot_rows(self.config, ledger, [], slot + dt.timedelta(minutes=30))
        row = next(r for r in rows if r["slot"] == slot.isoformat() and r["agent"] == "chatgpt-4")
        self.assertEqual(row["expectedCount"], 4)
        self.assertEqual(row["state"], "COMMITTED_LIVE_UNCHECKED")
        self.assertTrue(all(r["expectedCount"] == 2 for r in rows if r is not row))
        tomorrow = w.slot_rows(self.config, [], [], slot + dt.timedelta(days=1, minutes=30))
        self.assertTrue(all(r["expectedCount"] == 2 for r in tomorrow))

    def test_legacy_ledger_cannot_claim_slot(self):
        ledger=[{"status":"published","queueAgent":"chatgpt-1","queueRequest":"old","timestampIst":"2026-12-30T06:00:00+05:30"}]
        self.assertEqual(w.slot_rows(self.config,ledger,[],self.now)[0]["state"],"MISSED_NO_COMPLETE_REQUEST")
