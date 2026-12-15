"""Run after build --offline. Optional CAPTURE directory records Chromium."""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import os,hashlib
root=Path(__file__).resolve().parents[1]
capture=os.getenv("CAPTURE")
with sync_playwright() as d:
 for name in ("chromium","firefox","webkit"):
  browser=getattr(d,name).launch()
  for url in (os.environ.get("STUDIO_URL"),(root/"preview/Fragmenta-07F-Studio.html").as_uri()):
   if not url:continue
   record=capture and name=="chromium" and url.startswith("http")
   p=browser.new_page(viewport={"width":390,"height":844},has_touch=True,**({"record_video_dir":capture,"record_video_size":{"width":390,"height":844}} if record else {}))
   p.set_default_timeout(12000)
   p.goto(url)
   p.wait_for_selector("#maker[data-ready=true]")
   def pixels(id="pressCanvas"):
    return hashlib.sha256(p.eval_on_selector("#"+id,"c=>c.toDataURL()").encode()).digest()
   def png():
    with p.expect_download() as download:p.tap("#pressPNG")
    return hashlib.sha256(download.value.path().read_bytes()).digest()
   def seek(n):
    p.locator("#pressTime").fill(str(n))
    p.locator("#pressTime").dispatch_event("change")
   def show():
    if record:
     p.evaluate("scrollTo(0,0)")
     p.wait_for_timeout(850)
   def select(k,v):p.select_option("#"+k,v)
   show()
   select("mode","videoEn")
   select("movement","push")
   show()
   start=pixels()
   seek(100)
   show()
   end=pixels()
   assert end!=start
   p.tap("#pressFreeze")
   assert end==pixels("pressA")==pixels()
   seek(50)
   assert pixels() not in (start,end)
   show()
   p.tap("#pressGrid")
   assert p.input_value("#pressTime")=="50"
   select("aspect","1:1")
   p.tap("#pressReturn")
   assert pixels()==end
   show()
   select("mode","stillEn")
   assert p.input_value("#pressTime")=="0" and pixels()==start
   show()
   first=png()
   p.tap("#pressFull")
   large=pixels("pressLarge")
   p.tap("#pressClose")
   select("view","video")
   seek(100)
   select("view","image")
   assert pixels()==start and first==png()
   p.tap("#pressFull")
   assert pixels("pressLarge")==large
   p.tap("#pressClose")
   select("mode","videoEn")
   p.tap("#pressPlay")
   p.wait_for_function("Number(document.querySelector('#pressTime').value)>5")
   p.tap("#pressFreeze")
   assert pixels()==pixels("pressA") and int(p.input_value("#pressTime"))>0
   expect(p.locator("#pressPlay")).to_have_attribute("aria-pressed","false")
   show()
   p.context.close()
   print(name,url,"passed",flush=True)
  browser.close()
