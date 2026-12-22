import importlib.util, json, pathlib, re, unittest, xml.etree.ElementTree as ET
from html.parser import HTMLParser

ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("generator",ROOT/"tools/build_perspectives.py")
gen=importlib.util.module_from_spec(spec);spec.loader.exec_module(gen)

class Page(HTMLParser):
 def __init__(self,text):
  self.links=[];self.canonical=[];self.h1=0;self.lang=None;self.dir=None;self.alts={};self.feedback=[];self.ids=set();super().__init__();self.feed(text)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=="html":self.lang=a["lang"];self.dir=a["dir"]
  if tag=="h1":self.h1+=1
  if tag=="a":self.links.append(a.get("href"))
  if tag=="link" and a.get("rel")=="canonical":self.canonical.append(a["href"])
  if tag=="link" and a.get("rel")=="alternate":self.alts[a["hreflang"]]=a["href"]
  if "data-article" in a:self.feedback.append(a["data-article"])
  if "id" in a:
   assert a["id"] not in self.ids,a["id"];self.ids.add(a["id"])

class TestPerspectives(unittest.TestCase):
 def test_generated(self):gen.build(check=True)
 def test_routes(self):
  articles=gen.load_articles();self.assertGreaterEqual(len(articles),2)
  for lang in gen.LANGS:
   for article in [None]+articles:
    slug=article["slug"] if article else ""
    p=ROOT/gen.path(lang,slug).strip("/")/"index.html"
    page=Page(p.read_text())
    self.assertEqual(page.h1,1);self.assertEqual(page.lang,lang)
    self.assertEqual(page.dir,"rtl" if lang=="ar" else "ltr")
    self.assertEqual(page.canonical,[gen.url(lang,slug)])
    self.assertEqual(set(page.alts),set(gen.LANGS)|{"x-default"})
    for href in page.links:
     if href and href.startswith("/perspectives/"):
      self.assertTrue((ROOT/href.strip("/")/"index.html").exists(),href)
    if article:
     self.assertEqual(page.feedback,[slug]);self.assertTrue(any("linkedin.com/sharing" in x for x in page.links if x))
     markup=p.read_text(); feedback=markup.split('<section class="feedback"',1)[1].split('</section>',1)[0]
     self.assertNotIn(gen.e(gen.COPY[lang]["privacy"]),feedback)
     self.assertIn('<details class="voting-privacy"><summary>',markup.split('<footer>',1)[1])
    else:
     self.assertIn(gen.path(lang,articles[0]["slug"]),page.links)
 def test_sitemap(self):
  doc=ET.parse(ROOT/"sitemap.xml")
  ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
  locations=[x.text for x in doc.findall(".//s:loc",ns)]
  self.assertEqual(len(locations),len(set(locations)))
  self.assertEqual(sum("/perspectives/" in x for x in locations),len(gen.LANGS)*(1+len(gen.load_articles())))
 def test_home_nav(self):
  text=(ROOT/"index.html").read_text()
  self.assertIn('id="perspectives-nav" href="/perspectives/"',text)
  for lang in gen.LANGS:self.assertIn(gen.path(lang),text)
 def test_voting_config_is_complete(self):
  config=(ROOT/"perspectives/voting/config.js").read_text()
  m=re.search(r'endpoint:"([^"]*)",siteKey:"([^"]*)"',config)
  self.assertIsNotNone(m);endpoint,sitekey=m.groups()
  self.assertEqual(bool(endpoint),bool(sitekey))
  if endpoint: self.assertTrue(endpoint.startswith("https://"));self.assertTrue(re.fullmatch(r"[A-Za-z0-9_-]+",sitekey))

if __name__=="__main__":unittest.main()
