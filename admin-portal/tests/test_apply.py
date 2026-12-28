import base64
import importlib.util
import io
import json
import tempfile
import unittest
from pathlib import Path
from PIL import Image

spec=importlib.util.spec_from_file_location("apply_request",Path(__file__).resolve().parents[1]/"apply_request.py")
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
ID="11111111-1111-1111-1111-111111111111"
class ApplyTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.root=Path(self.temp.name)
        (self.root/"data").mkdir();self.old=[{"slug":"existing","title":{"en":"Existing"}}]
        self.posts=self.root/"data/posts.json";self.posts.write_text(json.dumps(self.old))
        self.request=self.root/"request.json"
        buf=io.BytesIO();Image.new("RGB",(1200,675),(10,50,80)).save(buf,"WEBP")
        self.raw={"id":ID,"image":"data:image/webp;base64,"+base64.b64encode(buf.getvalue()).decode(),"post":{
            "slug":"new-post","category":"Finance","labels":["Finance"],"isNews":False,"readTime":"2 min read","title":{"en":"New article","hi":"नया लेख"},"excerpt":{"en":"A summary","hi":"सारांश"},"body":{"en":'<p><a href="https://example.org/">Official source</a></p><span data-admin-request="'+ID+'" hidden></span>',"hi":'<p><a href="https://example.org/">स्रोत</a></p>'},"seoTitle":"New article","metaDescription":"X"*140,"seoTitleHi":"नया लेख","metaDescriptionHi":"विवरण","thumb":"/assets/thumbs/new-post.webp","thumbAlt":"Photo","thumbAltHi":"चित्र","thumbIsAiGenerated":False,"thumbIsLicensedPhoto":False,"faqs":[],"editorialApproved":True,"adminRequestId":ID}}
    def tearDown(self):self.temp.cleanup()
    def run_apply(self):
        self.request.write_text(json.dumps(self.raw,ensure_ascii=False));return module.apply(self.request,ID,self.root)
    def test_append_only_and_idempotent(self):
        self.assertEqual(self.run_apply()["slug"],"new-post");self.assertEqual(json.loads(self.posts.read_text())[1:],self.old);self.assertTrue((self.root/"assets/thumbs/new-post.webp").exists());self.assertIsNone(self.run_apply())
    def test_duplicate_slug(self):
        self.raw["post"]["slug"]="existing";self.raw["post"]["thumb"]="/assets/thumbs/existing.webp";self.assertRaisesRegex(ValueError,"Duplicate slug",self.run_apply)
    def test_invalid_image(self):
        self.raw["image"]="data:image/webp;base64,AAAA";self.assertRaises(Exception,self.run_apply);self.assertEqual(json.loads(self.posts.read_text()),self.old)
    def test_unapproved_article(self):
        self.raw["post"]["editorialApproved"]=False;self.assertRaisesRegex(ValueError,"Unapproved",self.run_apply)
    def test_raw_html_rejected(self):
        self.raw["post"]["body"]["en"]+='<script>alert(1)</script>';self.assertRaisesRegex(ValueError,"Unexpected body tag",self.run_apply)
    def test_image_path_cannot_escape(self):
        self.raw["post"]["thumb"]="/assets/thumbs/../../abc.webp";self.assertRaisesRegex(ValueError,"Invalid thumbnail path",self.run_apply)
