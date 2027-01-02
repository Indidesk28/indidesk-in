#!/usr/bin/env python3
"""Read-only schedule watchdog. Never publishes, submits, deletes refs or wakes unverified agents."""
import argparse
import datetime as dt
import json
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET

import publisher_queue as q
import verify_queue_deployment as live

ROOT = Path(__file__).resolve().parent.parent

def slot_rows(newsroom, ledger, inbox, now):
    local = now.astimezone(q.IST)
    date = local.date()
    rows = []
    for cfg in newsroom["schedule"]["dailySlots"]:
        hour, minute = map(int, cfg["timeIst"].split(":"))
        target = dt.datetime.combine(date, dt.time(hour, minute, tzinfo=q.IST))
        key = target.isoformat()
        agent = cfg["agent"]
        max_per_slot = q.slot_limit(newsroom, agent, target)
        committed = [e for e in ledger if e.get("status") == "published"
                     and e.get("queueAgent") == agent and e.get("queueSlot") == key]
        pending = [e for e in inbox if e["agent"] == agent and e.get("slot") == key]
        due = now >= target
        overdue = now >= target + dt.timedelta(minutes=5)
        if len(committed) > max_per_slot:
            state = "DUPLICATE_SLOT"
        elif len(committed) >= max_per_slot:
            state = "COMMITTED_LIVE_UNCHECKED"
        elif committed:
            state = "PARTIAL_PENDING" if pending else ("PARTIAL_OVERDUE" if overdue else "PARTIAL_COMMITTED")
        elif pending:
            state = "PENDING_OVERDUE" if overdue else ("DUE_PENDING" if due else "READY_EARLY")
        elif overdue:
            state = "MISSED_NO_COMPLETE_REQUEST"
        elif due:
            state = "AWAITING_SUBMISSION"
        elif now >= target - dt.timedelta(minutes=25):
            state = "PREPARATION_WINDOW"
        else:
            state = "UPCOMING"
        if cfg.get("optional") and state in ("MISSED_NO_COMPLETE_REQUEST","PARTIAL_OVERDUE","PENDING_OVERDUE","AWAITING_SUBMISSION"):
            state = "OPTIONAL_REVIEW_WINDOW"
        reqs = [e.get("queueRequest") for e in committed if e.get("queueRequest")]
        rows.append({"slot":key, "agent":agent, "state":state,
                     "committedCount":len(committed), "expectedCount":max_per_slot,
                     "requests":reqs,
                     "request":reqs[0] if reqs else (pending[0]["request"] if pending else None),
                     "committedAt":committed[-1].get("timestampIst") if committed else None})
    return rows

def collect_inbox(root, newsroom, now):
    inbox = []
    for ref, sha, agent, rid in q.refs(root):
        item = {"agent": agent, "request":rid, "sha":sha}
        try:
            req = q.fetch_request(root, ref, sha, rid)
            q.validate_envelope(req, agent, rid, now)
            slot = q.target_slot(req, agent, newsroom, now)
            item.update(slot=slot.isoformat() if slot else None, state="VALID_ENVELOPE" if slot else "LEGACY_NO_SLOT")
        except (ValueError, TypeError, KeyError, AttributeError, OSError, subprocess.CalledProcessError) as err:
            item["state"] = q.hold_code(err, "intake")
        inbox.append(item)
    return inbox

def report(root, now, verify, out):
    base = q.git(root,"rev-parse","HEAD")
    newsroom = q.read_json(root/"data/newsroom_config.json")
    ledger = q.read_json(root/"data/publish_log.json")
    inbox = collect_inbox(root, newsroom, now)
    rows = slot_rows(newsroom, ledger, inbox, now)
    health = {"liveBaseline": "NOT_CHECKED"}
    if verify:
        try:
            live.live_read("")
            live.live_read("age-calculator/")
            posts = q.read_json(root/"data/posts.json")
            byid = {p.get("adminRequestId"): p for p in posts}
            today = now.astimezone(q.IST).date().isoformat()
            work = {}
            for entry in ledger:
                rid=entry.get("queueRequest")
                if entry.get("date") == today and entry.get("status") == "published" and rid:
                    post=byid.get(rid)
                    if not post:
                        raise live.VerificationError("Missing ledger post")
                    live.checked_entry(entry,post,rid)
                    work[rid]=(entry,post)
            checked={rid for rid,_ in live.verify_live(root,work)}
            if q.git(root,"ls-remote","--heads","origin","refs/heads/main") != base+"\trefs/heads/main":
                raise live.VerificationError("Main moved during check; retry")
            health={"liveBaseline":"VERIFIED_SNAPSHOT","verifiedCurrentArticles":len(checked)}
            for row in rows:
                if row["state"] == "COMMITTED_LIVE_UNCHECKED" and row["requests"] and all(r in checked for r in row["requests"]):
                    row["state"]="LIVE_VERIFIED_NOW"
        except (OSError, ValueError, RuntimeError, KeyError, ET.ParseError, subprocess.CalledProcessError):
            health={"liveBaseline":"UNVERIFIED_RETRY_REQUIRED"}
    date=now.astimezone(q.IST).date().isoformat()
    legacy=sum(1 for e in ledger if e.get("date")==date and e.get("status")=="published" and e.get("queueAgent") and not e.get("queueSlot"))
    result={"checkedAt":now.astimezone(q.IST).isoformat(),"base":base,"slots":rows,
            "legacyPublicationsNotAttributedToSlots":legacy,"inbox":inbox,"health":health}
    out.mkdir(parents=True,exist_ok=True)
    (out/"watchdog.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
    lines=["# IndiDesk newsroom watchdog",f"Checked (IST): {result['checkedAt']}",
           f"Live snapshot: {health['liveBaseline']}",
           "Commit times are not live delivery timestamps; check exact Actions verification logs.",
           f"Legacy ledger publications without slot identity: {legacy}",
           "| Target IST | Desk | Count | State | Request | Commit time |","|---|---|---|---|---|---|"]
    for row in rows:
        lines.append(f"| {row['slot'][11:16]} | {row['agent']} | {row['committedCount']}/{row['expectedCount']} | {row['state']} | {','.join(row['requests']) if row['requests'] else (row['request'] or '-')} | {row['committedAt'] or '-'} |")
    lines += ["", "## Retained request intake (no article content)"]
    for item in inbox:
        lines.append(f"- {item['agent']}/{item['request']}: {item['state']}")
    md="\n".join(lines)+"\n"
    (out/"watchdog.md").write_text(md,encoding="utf-8")
    print(md)
    return result

if __name__ == "__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--out",type=Path,required=True)
    p.add_argument("--verify",action="store_true",help="Check live site, daily article payloads and shared indexes")
    args=p.parse_args()
    report(ROOT,dt.datetime.now(dt.timezone.utc),args.verify,args.out)
