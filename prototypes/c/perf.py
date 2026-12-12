from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p,open('evidence/final.jsonl','w') as log:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-gpu'])
 def emit(x):print(json.dumps(x),file=log,flush=True)
 emit(b.version)
 for i in range(10):
  a=b.new_page(viewport={'width':390,'height':844})
  c=a.context.new_cdp_session(a)
  c.send('Network.enable')
  c.send('Network.setCacheDisabled',{'cacheDisabled':True})
  c.send('Network.emulateNetworkConditions',dict(offline=False,latency=150,downloadThroughput=500000,uploadThroughput=500000))
  a.add_init_script("""window.cls=0; new PerformanceObserver(l=>l.getEntries().forEach(x=>window.lcp=x.startTime)).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(x=>{if(!x.hadRecentInput)window.cls+=x.value})).observe({type:'layout-shift',buffered:true})""")
  a.goto('http://localhost:4173')
  a.wait_for_timeout(600)
  emit(a.evaluate("""()=>({ready:performance.getEntriesByName('ready')[0].startTime,lcp,cls,bytes:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(x=>[x.name,x.transferSize,x.duration])})"""))
  if i<9:a.close()
 a.locator('#d').scroll_into_view_if_needed()
 for j in range(3):
  emit(a.evaluate("""()=>new Promise(done=>{
   let start=performance.now(),last=start,frames=[],response=[]
   function tick(now){
    let elapsed=performance.now()-start
    if(elapsed>30000){done({frames,response});return}
    let r=document.querySelector('#d')
    r.value=9+3*Math.sin(elapsed/700)
    r.dispatchEvent(new Event('input'))
    requestAnimationFrame(()=>{let end=performance.now();frames.push(end-last);last=end;response.push(end-start-elapsed);tick()})
   }
   tick()
  })"""))
 def heap():
  c.send('HeapProfiler.collectGarbage')
  return c.send('Runtime.getHeapUsage')['usedSize']
 before=heap()
 for i in range(20):
  a.click('#book');a.keyboard.press('Escape')
 emit(dict(before=before,after=heap()))
