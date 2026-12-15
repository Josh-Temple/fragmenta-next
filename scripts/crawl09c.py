"""After the release build, run with the local test server origin."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
import sys
root=sys.argv[1].rstrip('/')
paths=['/'+str(f.relative_to('dist')).removesuffix('index.html') for f in Path('dist').rglob('index.html')]
seen=set()
out={}
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=320,height=760),reduced_motion='reduce')
 p.on('pageerror',lambda e:errors.append((p.url,str(e))))
 p.on('request',lambda r:errors.append((p.url,r.url)) if r.url.startswith('http') and not r.url.startswith(root+'/') else None)
 for path in paths:
  assert p.goto(root+path).ok
  if path=='/find/':
   p.locator('#list a').first.wait_for()
   while p.locator('#more').is_visible():p.locator('#more').click()
  p.wait_for_timeout(70)
  out[path]=[urlsplit(a).path for a in p.locator('a[href]').evaluate_all('els=>els.filter(e=>e.origin===location.origin).map(e=>e.href)')]
  if p.evaluate('document.documentElement.scrollWidth>innerWidth+1'):errors.append((path,'overflow'))
  if path.startswith('/entry/') and not any(h in ['/find/','/composition/','/angles/','/poses/','/ui/','/styles/','/tools/'] for h in out[path]):errors.append((path,'no return'))
  if len(out)%30==0:print(len(out),errors[:4],flush=True)
 b.close()
queue=['/']
while queue:
 q=queue.pop()
 if q in seen:continue
 seen.add(q)
 queue+=out.get(q,[])
print('unreachable',set(paths)-seen,'errors',errors[:15],len(errors))
assert not (set(paths)-seen) and not errors
