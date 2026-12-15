"""Render share cards from public build inputs only. Run in atlas/."""
import base64
import io
import functools
import json
import re
import html
from pathlib import Path

import cairosvg
from PIL import Image, ImageDraw, ImageFont, ImageOps

dist = Path('../dist')
out = dist / 'social'
out.mkdir(exist_ok=True)
paper = '#f6f2e7'
ink = '#193a37'
cards = {c['id']: c for c in json.loads((dist/'catalog.json').read_text())['cards']}
samples = {
    'composition':'C-001', 'angles':'A-001', 'poses':'P-001',
    'styles':'swiss', 'styles-compare':'memphis', 'ui':'elastic-button',
    'entry-practical-page-patterns':'responsive-data-table', 'entry-motion-essentials':'fluid-toggle',
    'entry-interactive-controls':'elastic-button', 'entry-editorial-design':'readable-article',
}
works = {'exhibition-city':'1','exhibition-sea':'2','exhibition-camera':'3','exhibition-pose':'4',
         'exhibition':'1','home':'city','prints':'landscape'}

def source(key):
    if key in works:
        return Image.open(dist/'prints'/(works[key]+'.webp'))
    if key == 'make':
        return Image.open('social-studio.webp')
    item = samples.get(key, key.removeprefix('entry-'))
    section = cards.get(item, {}).get('s')
    if section in ('styles','browse'):
        folder = 'styles' if section == 'styles' else 'ui'
        return Image.open(dist/folder/'thumbs'/(item+'.webp'))
    if section == 'composition':
        svg = (dist/'plates'/(item+'.svg')).read_bytes()
    elif section in ('angles','poses'):
        page = (dist/'entry'/item/'index.html').read_text()
        if section == 'angles':
            png = re.search(r'data:image/png;base64,([a-zA-Z0-9+/=]+)',page)[1]
            return Image.open(io.BytesIO(base64.b64decode(png)))
        svg = re.findall(r'<svg viewBox="[^"]*".*?</svg>', page, re.S)[-1].encode()
    else:
        return Image.open(dist/'prints'/'city.webp')
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg,output_height=520)))

@functools.cache
def font(size):
    return ImageFont.truetype('NotoSerifCJK-Bold.ttc', size)

for page in sorted(dist.rglob('index.html')):
    key = '-'.join(page.relative_to(dist).parts[:-1]) or 'home'
    title = html.unescape(re.search('<title>(.*?)</title>',page.read_text())[1].split(' ｜')[0])
    art = source(key).convert('RGB')
    if key in works:
        card = ImageOps.fit(art,(1200,630),centering=(.5,.58))
    else:
        card = Image.new('RGB',(1200,630),paper)
        art = ImageOps.contain(art,(1120,480))
        card.paste(art,((1200-art.width)//2,32))
        draw = ImageDraw.Draw(card)
        size = 46
        while font(size).getlength(title)>850:
            size -= 2
        draw.text((46,569),'Fragmenta',font=font(33),anchor='lm',fill=ink)
        draw.ellipse((256,561,272,577),fill='#c43b20')
        draw.text((1154,563),title,font=font(size),anchor='rm',fill=ink)
    card.save(out/(key+'.jpg'),quality=84,optimize=True)
