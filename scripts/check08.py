from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit
import json,re
root=Path('dist')
class Audit(HTMLParser):
 def handle_starttag(self,tag,attrs):
  for key,value in attrs:
   if key in ('src','href','srcset') and value and not value.startswith(('data:','#','blob:')):
    for u in value.split(',') if key=='srcset' else [value]:
     if not u.strip():continue
     p=urlsplit(urljoin('https://fragmenta-next.pages.dev/'+str(f.relative_to(root)),u.strip().split()[0]))
     if p.netloc!='fragmenta-next.pages.dev':
      external.add(p.netloc);continue
     dest=root/p.path.lstrip('/')
     if dest.is_dir():dest=dest/'index.html'
     if not dest.is_file():bad.add((str(f),p.path))
external=set();bad=set()
pages=list(root.rglob('*.html'))
for f in pages:
 s=f.read_text()
 Audit().feed(s)
 assert ('noindex' in s)==(f.name=='404.html'),f
 assert 'property="og:image"' in s or f.name=='404.html'
ids=set(json.load(open('atlas/public.json')))
assert ids==set(x['id'] for x in json.load(open('dist/catalog.json'))['cards'])==set(x.name for x in (root/'entry').iterdir())
for p in root.rglob('*'):
 if p.is_file():assert p.stat().st_size<25*1024**2 and p.suffix in {'','.html','.css','.js','.mjs','.json','.svg','.woff2','.txt','.webp','.png','.jpg','.wasm','.xml'},p
for line in (root/'_redirects').read_text().splitlines():
 assert (root/line.split()[1].strip('/')/'index.html').is_file()
print(len(pages),'pages',len(ids),'entries',len(bad),'missing',sorted(bad)[:12],external)
assert not bad
