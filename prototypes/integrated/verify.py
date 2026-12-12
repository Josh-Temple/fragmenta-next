"""Serve repository root locally on port 8899. Set CHROME_BIN if needed."""
import os
from playwright.sync_api import sync_playwright
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.environ.get("CHROME_BIN"),args=['--enable-unsafe-swiftshader'])
def page(n,w,h):
 p=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:8899/prototypes/'+n+'/')
 return p
for w,h in [(360,800),(390,844),(430,930),(768,960),(800,360),(1440,900)]:
 p=page('integrated',w,h)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 if w==360: p.route('**/stage.js',lambda r:r.abort())
 def click(i):p.locator('#'+i).click()
 def check():
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth && document.querySelector("#lab").scrollWidth<=document.querySelector("#lab").clientWidth+1')
 click('launch');check();click('away')
 assert '0.5 倍' in p.inner_text('#meter')
 click('solve')
 assert '1.5 倍' in p.inner_text('#meter')
 if w in [360,390,1440]:
  click('gpu');p.wait_for_timeout(650)
  assert p.locator('#model canvas').is_visible()==(w!=360)
  if w==360:assert '利用できません' in p.inner_text('#labmsg')
  p.screenshot(path='/tmp/phase05-'+str(w)+'.png')
 check()
 p.locator('#rail').press('ArrowLeft')
 assert '11.9' in p.inner_text('#metres')
 p.locator('#transfer summary').click()
 p.locator('#transfer button').first.click()
 assert 'そのとおり' in p.inner_text('#answer')
 click('use')
 assert '11.9' in p.inner_text('#measures')
 click('launch');click('away');p.keyboard.press('Escape')
 assert '11.9' in p.inner_text('#measures')
 click('tab2');click('save')
 p.wait_for_function('document.querySelector("#notice").textContent.includes("保存しました")',timeout=2500)
 p.reload();click('saved');click('restore')
 p.wait_for_function('document.querySelector("#measures").textContent.includes("11.9")',timeout=2500)
 click('saved');click('remove')
 assert not errors,errors
 print('PASS',w,h)
 p.close()
b.close()
