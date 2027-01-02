import json
from pathlib import Path
from urllib.parse import urlsplit
import unittest
import xml.etree.ElementTree as ET
from lxml import html

ROOT=Path(__file__).resolve().parent.parent
SITE='https://indidesk.in'
NS={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
def doc(path): return html.parse(str(ROOT / path.strip('/') / 'index.html'))
def canonical(d): return d.xpath('//head/link[@rel="canonical"]/@href')
def alts(d): return dict(zip(d.xpath('//head/link[@hreflang]/@hreflang'),d.xpath('//head/link[@hreflang]/@href')))
def schemas(d):
    for script in d.xpath('//script[@type="application/ld+json"]'):
        data=json.loads(script.text)
        yield from data.get('@graph',[data])
class BilingualSEO(unittest.TestCase):
    def test_sitemap_and_reciprocal_languages(self):
        urls=[x.text for x in ET.parse(ROOT/'sitemap.xml').findall('.//s:loc',NS)]
        self.assertEqual(len(urls),len(set(urls)))
        urls=set(urls)
        locales=json.loads((ROOT/'assets/locale-routes.json').read_text())
        for slug in locales:
            en=SITE+'/'+(slug+'/' if slug else '')
            hi=SITE+'/hi/'+(slug+'/' if slug else '')
            expected={'en-IN':en,'hi-IN':hi,'x-default':en}
            for url,lang in [(en,'en'),(hi,'hi')]:
                with self.subTest(url=url):
                    self.assertIn(url,urls)
                    d=doc(urlsplit(url).path)
                    self.assertEqual(canonical(d),[url])
                    self.assertEqual(alts(d),expected)
                    self.assertTrue(d.xpath('/html/@lang')[0].startswith(lang))
                    self.assertFalse(any('noindex' in s.lower() for s in d.xpath('//meta[@name="robots"]/@content')))
        for url in urls:
            self.assertEqual(canonical(doc(urlsplit(url).path)),[url])
    def test_articles_static_metadata(self):
        posts=json.loads((ROOT/'data/posts.json').read_text())
        for lang,prefix in [('en',''),('hi','/hi')]:
            titles=set()
            descriptions=set()
            for post in posts:
                with self.subTest(lang=lang,slug=post['slug']):
                    route=prefix+'/article/'+post['slug']+'/'
                    d=doc(route)
                    title=d.xpath('//title/text()')[0]
                    desc=d.xpath('//meta[@name="description"]/@content')[0]
                    self.assertTrue(title.strip() and desc.strip())
                    self.assertNotIn(title,titles);titles.add(title)
                    self.assertNotIn(desc,descriptions);descriptions.add(desc)
                    self.assertEqual(d.xpath('//meta[@property="og:url"]/@content'),[SITE+route])
                    body=d.xpath('//*[@id="id-art-body"]')[0].text_content()
                    self.assertGreater(len(body.strip()),50)
                    self.assertTrue(any(x.get('@type') in ('Article','NewsArticle') for x in schemas(d)))
    def test_home_org_and_approval_config(self):
        self.assertTrue(any(x.get('@type')=='Organization' and x.get('name')=='IndiDesk.in' for x in schemas(doc('/'))))
        cfg=json.loads((ROOT/'.github/publisher-queue-config.json').read_text())
        self.assertFalse(cfg['enabled']); self.assertIsNone(cfg['dailyLimit'])
        self.assertEqual(cfg['publicationMode'],'owner-manual-only')
        newsroom=json.loads((ROOT/'data/newsroom_config.json').read_text())
        self.assertIsNone(newsroom['schedule']['maxDailyPosts'])
        self.assertTrue(cfg['humanApprovalRequired'])
        self.assertTrue(all(n==0 for n in cfg['agentLimits'].values()))
