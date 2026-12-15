"""Run after release to audit static metadata and render the contact sheet."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import re, json, html
import xml.etree.ElementTree as ET

dist = Path("dist")
origin = 'https://fragmenta-next.pages.dev'
expected = {n.text for n in ET.parse(dist/'sitemap.xml').findall('./{*}url/{*}loc')}
assert origin+'/sitemap.xml' in (dist/'robots.txt').read_text()
assert 'noindex' in (dist/'404.html').read_text()
seen, titles, descriptions, images = set(), set(), set(), {}
for page in dist.rglob('index.html'):
    content = page.read_text()
    url = origin+'/'+str(page.relative_to(dist)).removesuffix('index.html')
    assert f'rel="canonical" href="{url}"' in content and 'noindex' not in content, url
    assert len(re.findall(r'<h1\b[^>]*>[^<\s]+',content)) == 1, url
    for img in re.findall('<img [^>]*>', content):
        assert 'alt=' in img, url
    tags = dict(re.findall(r'<meta (?:property|name)="([^"]+)" content="([^"]*)"',content))
    assert tags['og:url'] == url and tags['twitter:card'] == 'summary_large_image'
    assert tags['og:image'] == tags['twitter:image'] and tags['og:image'].startswith(origin+'/')
    assert tags['og:description'] == tags['description'] == tags['twitter:description']
    assert tags['og:title'] == tags['twitter:title'] == re.search('<title>(.*?)</title>',content)[1]
    image = dist / tags['og:image'][len(origin)+1:]
    assert Image.open(image).size == (1200,630)
    images[image] = html.unescape(tags['og:title'].split(' ｜')[0])
    seen.add(url)
    titles.add(tags['og:title'])
    descriptions.add(tags['description'])
    for data in re.findall('<script type="application/ld\\+json">(.*?)</script>',content):
        assert json.loads(data)['url'] == url
assert seen == expected
assert len(images) == len(seen) == len(titles) == len(descriptions)
print(len(seen), 'pages, max bytes', max(f.stat().st_size for f in images))
sheet = Image.new('RGB',(1600,((len(images)+4)//5)*204),'#f6f2e7')
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype('NotoSerifCJK-Bold.ttc',15)
for i, path in enumerate(sorted(images,key=lambda p:(p.name.startswith('entry-'),p.name))):
    x,y=i%5*320+10,i//5*204+10
    sheet.paste(Image.open(path).resize((300,158)),(x,y))
    draw.text((x,y+162),images[path][:19],font=font,fill='#193a37')
sheet.save('docs/phase-09c/ogp.jpg',quality=87)
