"""Validate generated metadata and rendered routes without submitting to search engines."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET
import json, struct
from seo import BASE, DATA, default, file, generate, path, url

class Tags(HTMLParser):
 def __init__(self,s):
  super().__init__()
  self.links={};self.meta={};self.lang=None;self.targets=[]
  self.feed(s)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='html':self.lang=a['lang']
  if tag=='meta':self.meta[a.get('name',a.get('property'))]=a.get('content')
  if tag=='link':self.links[a.get('hreflang',a['rel'])]=a['href']
  if tag=='a' and 'data-tool' in a:self.targets.append((a['data-tool'],a['href'].split('?')[0]))

def static_check():
 titles=set()
 for p,expected in generate():assert p.read_text()==expected,p
 locs=[el.text for el in ET.parse('sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
 assert sorted(locs)==sorted([url(k,l) for k in DATA for l in ('en','vi')]+[BASE+'/case-studies/',BASE+'/data/',BASE+'/data/v2/',BASE+'/data/review/',BASE+'/exam/'])
 assert BASE+'/sitemap.xml' in Path('robots.txt').read_text()
 for k in DATA:
  raw=Path('social/'+k+'.png').read_bytes()
  assert raw[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',raw[16:24])==(1200,630)
  for l in ('en','vi'):
   s=file(k,l).read_text()
   tags=Tags(s)
   assert tags.lang==l and tags.links['canonical']==tags.meta['og:url']==url(k,l)
   assert tags.links['x-default']==url(k,default(k))
   for lang in ('en','vi'):assert tags.links[lang]==url(k,lang)
   assert tags.links['icon']=='/favicon.svg'
   title=tags.meta['og:title']
   assert title not in titles and title==tags.meta['twitter:title']
   titles.add(title)
   assert tags.meta['description']==tags.meta['og:description']==tags.meta['twitter:description']
   assert tags.meta['og:image']==tags.meta['twitter:image']==BASE+'/social/'+k+'.png'
   for target,dest in tags.targets:assert dest==path(target,l),(k,target,dest)
   data=json.loads(s.split('<script type="application/ld+json">')[1].split('</script>')[0])
   assert data['@graph'][-1]['url']==url(k,l)
 print('SEO metadata, sitemap and images passed for',len(locs),'URLs')

def browser_check(browser,base,live):
 static_check()
 for l in ('en','vi'):
  p=browser.new_page(viewport={'width':360,'height':820})
  p.set_default_timeout(12000)
  for k in DATA:
   dest=urljoin(base,path(k,l))
   r=p.goto(dest)
   assert r.ok and p.url==dest,(dest,p.url,r.status)
   assert p.locator('html').get_attribute('lang')==l,dest
   assert p.title()==DATA[k][1+(l=='vi')],dest
   assert p.locator('link[rel=canonical]').get_attribute('href')==url(k,l)
   assert p.locator('h1:visible').count()>=1,dest
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),dest
   if l=='en':
    card=p.request.get(urljoin(base,'social/'+k+'.png'))
    assert card.ok and card.headers['content-type'].startswith('image/png')
   if k!='home':
    p.click('#lang')
    p.wait_for_url(urljoin(base,path(k,'vi' if l=='en' else 'en')))
    assert p.locator('html').get_attribute('lang')!=l
  p.close()
 for width in (320,768,1440):
  p=browser.new_page(viewport={'width':width,'height':840})
  assert p.goto(base+'case-studies/').ok
  assert p.locator('article').count()==6
  assert p.locator('article#examlab .links a').first.get_attribute('href')=='https://exam.kaivo.info.vn/?example=shuffle'
  for lang in ('en','vi'):
   assert '/case-studies/#examlab' in file('home',lang).read_text()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  for key in ('lab','ticketlens','datacheck','shiftpay','sheetdiff'):
   assert p.locator('article#'+key+' .links a').first.get_attribute('href')==path(key,'en')
   for lang in ('en','vi'):
    assert '/case-studies/#'+key in file('home',lang).read_text()
  p.close()
 # A crawler requests these resources directly, outside the page's script CSP.
 with browser.new_page() as p:
  robots=p.request.get(urljoin(base,'robots.txt'))
  assert robots.status==200 and robots.headers['content-type'].startswith('text/plain')
  rules=RobotFileParser()
  rules.parse(robots.text().splitlines())
  assert BASE+'/sitemap.xml' in (rules.site_maps() or [])
  r=p.request.get(urljoin(base,'sitemap.xml'))
  def locations(root):
   return sorted(el.text for el in root.iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'))
  assert r.ok and locations(ET.fromstring(r.body()))==locations(ET.parse('sitemap.xml').getroot())
  for dest in locations(ET.fromstring(r.body())):
   assert rules.can_fetch('Googlebot',dest) and rules.can_fetch('*',dest),dest
   assert p.request.get(dest.replace(BASE+'/',base,1)).ok,dest
 print('SEO routes passed',base)

if __name__=='__main__':static_check()
