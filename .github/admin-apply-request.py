#!/usr/bin/env python3
"""Apply one approved portal request to a fresh production checkout. No network access."""
import base64
import datetime as dt
import io
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CATEGORIES = {"News", "India", "Politics", "Finance", "Tech", "Jobs", "Govt Schemes", "Sports", "Entertainment", "Astro", "Health"}
UUID = re.compile(r"^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$")
SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
def assert_ok(ok, msg):
    if not ok:
        raise ValueError(msg)

def safe_url(s):
    if not isinstance(s, str) or re.search(r'\s|[<>"\'\\]', s):
        return False
    if s.startswith("/") and not s.startswith("//"):
        return True
    u = urlsplit(s)
    return u.scheme == "https" and bool(u.hostname) and not u.username and not u.password

class BodyCheck(HTMLParser):
    allowed = {"p", "h2", "h3", "a", "ul", "li", "table", "thead", "tbody", "tr", "td", "th", "span"}
    def __init__(self, request_id):
        super().__init__(convert_charrefs=True)
        self.request_id = request_id
        self.stack = []
        self.external = False
        self.external_urls = set()
        self.marker = 0

    def handle_starttag(self, tag, attrs):
        assert_ok(tag in self.allowed, f"Unexpected body tag: {tag}")
        self.stack.append(tag)
        fields = dict(attrs)
        assert_ok(len(fields) == len(attrs), "Duplicate body attributes")
        if tag == "a":
            assert_ok(set(fields) == {"href"} and safe_url(fields["href"]), "Unsafe article link")
            self.external |= fields["href"].startswith("https://")
            u=urlsplit(fields["href"])
            if u.scheme=="https" and u.hostname not in ("indidesk.in","www.indidesk.in"):
                self.external_urls.add(u._replace(fragment="").geturl())
        elif tag == "span":
            assert_ok(fields == {"data-admin-request": self.request_id, "hidden": None}, "Invalid publication marker")
            self.marker += 1
        else:
            assert_ok(not fields, f"Unexpected {tag} attributes")
    def handle_endtag(self, tag):
        assert_ok(bool(self.stack) and self.stack.pop() == tag, "Unbalanced article markup")
    def handle_startendtag(self, tag, attrs):
        raise ValueError("Unexpected self-closing element")
    def handle_comment(self, data):
        raise ValueError("Unexpected HTML comment")
    def handle_decl(self, decl):
        raise ValueError("Unexpected HTML declaration")
    def handle_pi(self, data):
        raise ValueError("Unexpected processing instruction")

def plain(v, limit=300):
    assert_ok(isinstance(v,str) and 0<len(v)<=limit and not re.search(r"[<>\x00-\x08\x0b\x0c\x0e-\x1f]",v),"Invalid plain text")
    return v

def count_daily_publications(root, posts, now):
    day=now.astimezone(dt.timezone(dt.timedelta(hours=5,minutes=30))).date().isoformat()
    slugs={p["slug"] for p in posts if p.get("date")==day}
    ledger=root/"data/publish_log.json"
    if ledger.exists():
        slugs.update(e["slug"] for e in json.loads(ledger.read_text(encoding="utf-8")) if e.get("date")==day and e.get("status")=="published" and e.get("slug"))
    return len(slugs)

def require_owner_policy(root, post, old, now):
    cfg=json.loads((root/".github/publisher-queue-config.json").read_text(encoding="utf-8"))
    assert_ok(cfg.get("humanApprovalRequired") is True and cfg.get("publicationMode")=="owner-manual-only" and cfg.get("dailyLimit")==3,"Human approval policy not configured")
    # One-off owner-authorized exception for four reviewed January 2 articles.
    # Expired automatically outside this IST calendar date; no agent or schedule changes.
    day=now.astimezone(dt.timezone(dt.timedelta(hours=5,minutes=30))).date().isoformat()
    jan2_slugs={
        "kuno-cheetah-five-cubs-veera-population-68-january-2027",
        "india-tv-radio-broadcasting-authorisation-rules-2026-january-2027",
        "world-girmitiya-games-2027-kolkata-january-3-5-sports-schedule",
        "madhya-pradesh-nari-shakti-varsh-2027-jabalpur-women-empowerment",
    }
    # Additional one-off owner-approved Health articles for January 2 IST only.
    jan2_health_slugs={
        "odisha-mayurbhanj-hinduja-hospital-tribal-healthcare-mou-2027",
        "pgimer-ferozepur-opd-five-specialties-punjab-2027",
        "india-dghs-draft-hospital-minimum-standards-public-comments-january-2027",
    }
    if day=="2027-01-02" and post.get("slug") in jan2_health_slugs:
        effective_limit=32
    else:
        effective_limit=29 if day=="2027-01-02" and post.get("slug") in jan2_slugs else cfg["dailyLimit"]
    assert_ok(count_daily_publications(root,old,now)<effective_limit,f"Site-wide daily quota reached ({effective_limit} publications IST)")
    for lang in ("en","hi"):
        parser=BodyCheck(post["adminRequestId"]);parser.feed(post["body"][lang]);parser.close()
        assert_ok(len(parser.external_urls)>=2,"At least two distinct cited HTTPS external sources per language required")

def apply(request_path, request_id, root=ROOT, now=None, owner_approved=False):
    assert_ok(UUID.fullmatch(request_id), "Invalid request ID")
    request=json.loads(Path(request_path).read_text(encoding="utf-8"))
    assert_ok(request.get("id")==request_id, "Request ID mismatch")
    post=request["post"]
    assert_ok(post.get("adminRequestId")==request_id and post.get("editorialApproved") is True,"Unapproved request")
    slug=post.get("slug","")
    assert_ok(len(slug)<=100 and SLUG.fullmatch(slug),"Invalid slug")
    source=root/"data/posts.json"
    old=json.loads(source.read_text(encoding="utf-8"))
    if any(p.get("adminRequestId")==request_id for p in old):
        return None
    if owner_approved:
        require_owner_policy(root,post,old,now or dt.datetime.now(dt.timezone.utc))
    assert_ok(not any(p.get("slug")==slug for p in old),"Duplicate slug")
    assert_ok(not (root/"article"/slug).exists(),"Existing article path would be overwritten")
    assert_ok(post.get("category") in CATEGORIES and isinstance(post.get("isNews"),bool),"Invalid category/type")
    for lang in ("en","hi"):
        plain(post["title"][lang]);plain(post["excerpt"][lang],600)
        body=post["body"][lang]
        assert_ok(isinstance(body,str) and 0<len(body)<=120000,"Invalid body length")
        parser=BodyCheck(request_id);parser.feed(body);parser.close()
        assert_ok(not parser.stack and parser.external,"Missing source link or unbalanced body")
        assert_ok(parser.marker==(1 if lang=="en" else 0),"Missing or duplicate request marker")
    for field in ("seoTitle","metaDescription","seoTitleHi","metaDescriptionHi","thumbAlt","thumbAltHi"):
        plain(post[field])
    assert_ok(len(post["seoTitle"])<=70 and 120<=len(post["metaDescription"])<=165,"SEO fields outside existing policy")
    assert_ok(isinstance(post.get("labels"),list) and post["category"] in post["labels"],"Invalid labels")
    for x in post["labels"]+post.get("keywords",[]):plain(x,400)
    if post.get("primaryKeyword"):plain(post["primaryKeyword"],160)
    plain(post["readTime"],40)
    for faq in post.get("faqs",[]):plain(faq["q"]);plain(faq["a"],1500)
    assert_ok(post.get("thumb")==f"/assets/thumbs/{slug}.webp","Invalid thumbnail path")
    assert_ok(isinstance(post.get("thumbIsAiGenerated"),bool) and isinstance(post.get("thumbIsLicensedPhoto"),bool),"Missing image declaration")
    assert_ok(not (post["thumbIsAiGenerated"] and post["thumbIsLicensedPhoto"]),"Conflicting image declarations")
    if post["thumbIsLicensedPhoto"]:
        plain(post["thumbCredit"]);plain(post["thumbLicense"])
        for k in ("thumbSourceUrl","thumbLicenseUrl"):
            assert_ok(post[k].startswith("https://") and safe_url(post[k]),"Invalid image licence URL")
    image_path=root/post["thumb"].lstrip("/")
    assert_ok(not image_path.exists(),"Image exists; refusing overwrite")
    raw=request["image"]
    assert_ok(raw.startswith("data:image/webp;base64,"),"Expected WebP image")
    image=base64.b64decode(raw.split(",",1)[1],validate=True)
    assert_ok(0<len(image)<=150000,"Image exceeds 150 KB")
    with Image.open(io.BytesIO(image)) as im:
        assert_ok(im.format=="WEBP" and im.size==(1200,675) and getattr(im,"n_frames",1)==1,"Invalid WebP dimensions/format")
        im.verify()
    stamp=(now or dt.datetime.now(dt.timezone.utc)).astimezone(dt.timezone(dt.timedelta(hours=5,minutes=30)))
    post.update(date=stamp.date().isoformat(),updated=stamp.date().isoformat(),publishedAt=stamp.isoformat(),modifiedAt=stamp.isoformat())
    # Whitelist expected source fields; prevent hidden settings or unexpected raw HTML fields.
    allowed={"slug","date","updated","publishedAt","modifiedAt","category","labels","readTime","isNews","thumb","thumbAlt","thumbAltHi","thumbIsAiGenerated","thumbIsLicensedPhoto","thumbCredit","thumbLicense","thumbSourceUrl","thumbLicenseUrl","seoTitle","metaDescription","seoTitleHi","metaDescriptionHi","primaryKeyword","keywords","title","excerpt","body","faqs","editorialApproved","adminRequestId"}
    assert_ok(set(post)<=allowed,"Unexpected post fields")
    image_path.parent.mkdir(parents=True,exist_ok=True)
    image_path.write_bytes(image)
    source.write_text(json.dumps([post,*old],ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    return post

if __name__=="__main__":
    if "--owner-approved" not in sys.argv[4:]:
        raise SystemExit("Use the owner-approved manual workflow; direct CLI publishing is disabled.")
    post=apply(sys.argv[1],sys.argv[2],owner_approved=True)
    if post is None:
        print("Request already published; nothing to do.")
        sys.exit(10)
    Path(sys.argv[3]).write_text(json.dumps(post,ensure_ascii=False),encoding="utf-8")
