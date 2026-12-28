"""Test calculator links and article retention through the actual sitemap generator, in an isolated directory."""
import importlib.util
import json
from pathlib import Path
import tempfile
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("build_site", root / "scripts/build_site.py")
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)
slugs = json.loads((root / "calculators/standalone-slugs.json").read_text())
ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
def locations(file):
    urls = [el.text for el in ET.parse(file).findall("sm:url/sm:loc", ns)]
    assert len(urls) == len(set(urls))
    return set(urls)
expected = {"https://indidesk.in/" + slug + "/" for slug in builder.CALC_SLUGS}
assert len(slugs) == 238
assert len(builder.CALC_SLUGS) == 257
assert expected <= locations(root / "sitemap.xml")
for slug in slugs:
    assert (root / "calculators" / slug / "index.html").is_file()
fixture = {"slug": "test-article", "date": "2026-12-28", "category": "News", "labels": ["News"], "title": {"en": "Test article"}}
with tempfile.TemporaryDirectory() as temp:
    builder.ROOT = temp
    builder.build_sitemap([fixture])
    urls = locations(Path(temp) / "sitemap.xml")
    assert expected <= urls
    assert "https://indidesk.in/article/test-article/" in urls
print("Sitemap generator: 257 calculator routes, no duplicates, article fixture retained.")
