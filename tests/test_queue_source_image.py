"""Isolated protocol tests: none of these fixtures is submitted or published."""
import base64
import datetime as dt
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import publisher_queue as q
import queue_source_image as ingest
import test_publisher_queue as legacy


def image_uri(fmt="PNG", size=(1600, 900), frames=1):
    b = io.BytesIO()
    img = Image.new("RGB", size, (73, 114, 164))
    params = {}
    if frames > 1:
        params = {"save_all": True, "append_images": [Image.new("RGB", size, "red")], "duration": 100}
    img.save(b, fmt, **params)
    mime = {"PNG": "image/png", "JPEG": "image/jpeg", "WEBP": "image/webp"}[fmt]
    return "data:" + mime + ";base64," + base64.b64encode(b.getvalue()).decode("ascii")


class SourceImageUtils(unittest.TestCase):
    def test_real_formats_normalized_to_webp(self):
        for fmt in ("PNG", "JPEG", "WEBP"):
            with self.subTest(fmt=fmt):
                out = ingest.prepare_request({"sourceImage": image_uri(fmt)})
                b = base64.b64decode(out["image"].split(",",1)[1], validate=True)
                self.assertLessEqual(len(b), 150000)
                with Image.open(io.BytesIO(b)) as im:
                    self.assertEqual((im.format, im.size, im.n_frames), ("WEBP", (1200,675), 1))
                    im.verify()

    def test_incomplete_bad_and_duplicate_transport(self):
        for req in ({}, {"image":"x","sourceImage":"x"}, {"sourceImage":"https://evil.invalid/"}, {"sourceImage":"data:image/png;base64,??"},
                    {"sourceImage":image_uri("PNG").replace("image/png","image/jpeg")},
                    {"sourceImage":image_uri("PNG",(600,400))}, {"sourceImage":image_uri("PNG",frames=2)}):
            with self.subTest(keys=list(req)):
                with self.assertRaises(ValueError):
                    ingest.prepare_request(req)

    def test_oversized_source_and_pixel_limit(self):
        with patch.object(ingest, "MAX_ENCODED", 10):
            with self.assertRaisesRegex(ValueError, "oversized"):
                ingest.prepare_request({"sourceImage": image_uri()})
        with patch.object(ingest, "MAX_PIXELS", 100):
            with self.assertRaisesRegex(ValueError, "dimensions"):
                ingest.prepare_request({"sourceImage": image_uri()})

    def test_parts_strict_and_reassembled(self):
        mime, encoded = image_uri()[5:].split(";base64,", 1)
        parts = [encoded[:1000], encoded[1000:]]
        req = {"sourceImageParts":{"mimeType":mime,"count":2}}
        actual=ingest.prepare_request(req, lambda i: parts[i])
        self.assertEqual(actual, ingest.prepare_request({"sourceImage":image_uri()}))
        with self.assertRaises(ValueError):
            ingest.prepare_request(req, lambda i: "")
        with self.assertRaises(ValueError):
            ingest.prepare_request(req, lambda i: "AA==")
        for count in (0, True, 65):
            with self.assertRaises(ValueError):
                ingest.read_parts({"mimeType":mime,"count":count}, lambda i: "AAAA")
        with self.assertRaises(ValueError):
            ingest.read_parts({"mimeType":mime,"count":1,"path":"../../x"}, lambda i: "AAAA")

    def test_git_manifest_last_and_pinned_parts(self):
        with tempfile.TemporaryDirectory() as td:
            base=Path(td)
            bare=base/"origin.git"; writer=base/"writer"; reader=base/"reader"
            subprocess.run(["git","init","--bare",str(bare)],check=True,capture_output=True)
            subprocess.run(["git","clone",str(bare),str(writer)],check=True,capture_output=True)
            def git_at(root,*args):
                return subprocess.check_output(["git",*args],cwd=root,stderr=subprocess.PIPE).decode().strip()
            git_at(writer,"config","user.name","Internal queue test")
            git_at(writer,"config","user.email","test@example.invalid")
            git_at(writer,"checkout","-b","main")
            (writer/"README.md").write_text("Local isolated fixture")
            git_at(writer,"add",".")
            git_at(writer,"commit","-m","base")
            git_at(writer,"push","origin","main")
            rid="1f111111-1111-4111-a111-111111111111"
            branch="publish-request/antigravity/"+rid
            ref="refs/heads/"+branch
            git_at(writer,"checkout","-b",branch)
            mime,encoded=image_uri()[5:].split(";base64,",1)
            parts=[encoded[:1000],encoded[1000:]]
            folder=writer/".github/publish-requests"/rid; folder.mkdir(parents=True)
            for i,chunk in enumerate(parts):
                (folder/f"image-{i:03d}.b64").write_text(chunk)
            git_at(writer,"add",".")
            git_at(writer,"commit","-m","parts only")
            git_at(writer,"push","origin",branch)
            sha=git_at(writer,"rev-parse","HEAD")
            subprocess.run(["git","clone","--no-checkout",str(bare),str(reader)],check=True,capture_output=True)
            with self.assertRaises(q.RequestHold) as ctx:
                q.fetch_request(reader,ref,sha,rid)
            self.assertEqual(ctx.exception.code,"MANIFEST_MISSING")
            manifest={"id":rid,"sourceImageParts":{"mimeType":mime,"count":2}}
            (folder.parent/(rid+".json")).write_text(json.dumps(manifest))
            git_at(writer,"add",".")
            git_at(writer,"commit","-m","manifest last")
            git_at(writer,"push","origin",branch)
            head=git_at(writer,"rev-parse","HEAD")
            with self.assertRaisesRegex(ValueError,"changed"):
                q.fetch_request(reader,ref,sha,rid)
            received=q.fetch_request(reader,ref,head,rid)
            out=ingest.prepare_request(received,lambda i:q.read_image_part(reader,head,rid,i))
            self.assertEqual(out["image"],ingest.prepare_request({"sourceImage":image_uri()})["image"])

    def test_pinned_part_path_and_missing_file(self):
        root=Path("/tmp")
        rid="1f111111-1111-4111-a111-111111111111"
        sha="c"*40
        with patch.object(q,"git",side_effect=["4","AAAA"]) as git:
            self.assertEqual(q.read_image_part(root,sha,rid,0),"AAAA")
            self.assertEqual(git.call_args_list[1].args[-1],sha+":.github/publish-requests/"+rid+"/image-000.b64")
        with patch.object(q,"git",side_effect=["5","AAAA"]):
            with self.assertRaisesRegex(ValueError,"whitespace"):
                q.read_image_part(root,sha,rid,0)
        with patch.object(q,"git",side_effect=subprocess.CalledProcessError(1,"git show")):
            with self.assertRaises(subprocess.CalledProcessError):
                q.read_image_part(root,sha,rid,0)


class ConnectorCandidateTests(unittest.TestCase):
    # Reuse setup and helpers without duplicating the legacy test suite.
    setUp=legacy.QueueTests.setUp
    req=legacy.QueueTests.req
    apply_req=legacy.QueueTests.apply_req

    def draft(self):
        r=self.req(agent="antigravity")
        r.pop("image")
        r["sourceImage"]=image_uri()
        p=r["post"]
        p["thumbIsAiGenerated"]=True
        p["faqs"]=[{"q":"Question?","a":"Answer."}]
        (self.root/"news").mkdir(exist_ok=True)
        (self.root/"news"/"index.html").write_text("existing internal route")
        p["body"]["en"]=p["body"]["en"].replace("<p>","<p>"+("An internal fixture sentence is used only for testing. "*25)+'<a href="/news/">News</a> ')
        p["body"]["hi"]=p["body"]["hi"].replace("<p>",'<p><a href="/news/">समाचार</a> ')
        return r

    def test_full_connector_candidate(self):
        r=self.draft()
        original=self.source.read_bytes()
        post=self.apply_req(r)
        self.assertEqual(q.read_json(self.source),[post,*self.old])
        self.assertNotEqual(original,self.source.read_bytes())
        with Image.open(self.root/post["thumb"].lstrip("/")) as image:
            self.assertEqual(image.size,(1200,675))
        self.assertIn("sourceImage",r)  # stored request remains untouched

    def test_parts_full_candidate(self):
        r=self.draft()
        mime,encoded=r.pop("sourceImage")[5:].split(";base64,",1)
        r["sourceImageParts"]={"mimeType":mime,"count":2}
        chunks=[encoded[:1000],encoded[1000:]]
        with patch.object(q,"read_image_part",side_effect=lambda root,sha,rid,i:chunks[i]) as read:
            post=q.apply_candidate(self.root,r,r["agent"],r["id"],self.now,self.old,self.log,self.cfg,self.apply,self.check,source_sha="c"*40)
        self.assertEqual(read.call_count,2)
        self.assertEqual(post["adminRequestId"],r["id"])

    def test_deferred_request_does_not_decode(self):
        r=self.draft()
        r["publishAfter"]=(self.now+dt.timedelta(minutes=30)).isoformat()
        with patch.object(ingest,"prepare_request") as decode:
            with self.assertRaisesRegex(ValueError,"later release"):
                self.apply_req(r)
            decode.assert_not_called()
        self.assertEqual(q.read_json(self.source),self.old)

    def test_failed_candidate_preserves_posts_and_image(self):
        for mutate in (lambda r:r.update(sourceImage="data:image/png;base64,!!"),
                       lambda r:r["post"].update(faqs=[]),
                       lambda r:r["post"]["body"].update(en="<p>Short.</p>"),
                       lambda r:r["post"]["body"].update(hi='<p><a href="/absent/">missing</a></p>')):
            r=self.draft(); mutate(r)
            before=self.source.read_bytes()
            with self.assertRaises(ValueError):
                self.apply_req(r)
            self.assertEqual(self.source.read_bytes(),before)
            self.assertFalse((self.root/r["post"]["thumb"].lstrip("/")).exists())

    def test_disabled_ingest_retired_agent_and_desk_boundaries(self):
        r=self.draft()
        self.cfg["connectorImageIngest"]=False
        with self.assertRaisesRegex(ValueError,"disabled"):
            self.apply_req(r)
        self.cfg["connectorImageIngest"]=True
        r["agent"]="chatgpt-5"
        with self.assertRaisesRegex(ValueError,"quota"):
            self.apply_req(r)
        r["agent"]="chatgpt-4"
        with self.assertRaisesRegex(ValueError,"quota"):
            self.apply_req(r)
        r["agent"]="antigravity"
        self.cfg["agentCategories"]["antigravity"]=["Finance"]
        with self.assertRaisesRegex(ValueError,"assigned desk"):
            self.apply_req(r)

    def test_legacy_input_works_with_new_config(self):
        r=self.req()
        self.assertIsNotNone(self.apply_req(r))


if __name__ == "__main__":
    unittest.main()

