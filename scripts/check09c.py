"""python scripts/check09c.py http://localhost:8101 path/to/axe.min.js chromium"""
from playwright.sync_api import sync_playwright
import sys
base,axe,engine=sys.argv[1:]
paths=['','prints/','find/?q=孤独','entry/C-025/','make/','saved/','compare/','entry/tool-color-contrast/','entry/tool-japanese-typography/','entry/fluid-toggle/','styles/']
with sync_playwright() as pw:
 b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--enable-unsafe-swiftshader']} if engine=='chromium' else {}))
 print(engine,b.version)
 p=b.new_page(reduced_motion="reduce")
 p.set_default_timeout(60000)
 p.on('pageerror',lambda e:print('error',p.url,e))
 p.on('request',lambda r:print('network',r.url) if r.url.startswith('http') and not r.url.startswith(base+'/') else None)
 for path in paths:
  p.set_viewport_size(dict(width=390,height=844))
  r=p.goto(base+'/'+path,wait_until='domcontentloaded')
  assert r.ok,r.status
  p.wait_for_timeout(220)
  if engine=='chromium':
   p.add_script_tag(path=axe)
   print(path,p.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target)])"""))
  for w in [390,320,360,430,768,1440]:
   p.set_viewport_size(dict(width=w,height=844))
   p.wait_for_timeout(45)
   d=p.evaluate('document.documentElement.scrollWidth-innerWidth')
   if d>1: print('overflow',path,w,d)
 p.goto(base+'/find/')
 p.locator('main input').first.fill('孤独')
 p.locator('main input').first.press('Enter')
 p.wait_for_timeout(400)
 link=p.locator('main a[href^="/entry/"]:visible').last
 link.scroll_into_view_if_needed()
 y=p.evaluate('scrollY')
 url=p.url
 link.click()
 p.wait_for_url('**/entry/**')
 p.go_back()
 p.locator('#list a').first.wait_for()
 p.wait_for_function('(y)=>Math.abs(scrollY-y)<=1',arg=y,timeout=8000)
 assert url==p.url
 print('back',url==p.url,p.url,y,p.evaluate('scrollY'))
 p.set_viewport_size(dict(width=390,height=844))
 hint=p.locator('#suggest a[href^="/entry/"]').last
 hint.evaluate('e=>e.scrollIntoView({block:"center"})')
 y=p.evaluate('scrollY')
 hint.click()
 p.wait_for_url('**/entry/**')
 p.go_back()
 p.wait_for_function('(y)=>Math.abs(scrollY-y)<=1',arg=y,timeout=8000)
 assert url==p.url
 print('guide',y,p.evaluate('scrollY'))
 p.goto(base+'/')
 p.keyboard.press('Tab')
 print('focus',p.evaluate('document.activeElement.textContent.slice(0,12)'))
 p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}})")
 for path in ['','saved/','entry/C-025/','make/']:
  p.goto(base+'/'+path,wait_until='domcontentloaded')
  p.wait_for_timeout(400)
  if path.startswith('entry'):
   p.click('#pin')
   print('pin',p.locator('#pin').inner_text())
 print('complete')
 b.close()
