"""Measure the current exhibition. Optional second URL serves the baseline dist."""

import json
import sys

from playwright.sync_api import sync_playwright

# Alternate one change and one paint boundary, discarding four warmup samples.
sample = """async () => {
 const field=document.querySelector('input'),canvas=document.querySelector('canvas')
 const tick=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
 const gaps=[],latency=[]
 let last=await tick()
 for(let i=0;i<64;i++){
   const start=performance.now()
   field.value=10+(i*3)%80
   field.dispatchEvent(new Event('input',{bubbles:true}))
   const end=await tick()
   if(i>=4){gaps.push(end-last);latency.push(end-start)}
   last=end
 }
 const stats=v=>v.sort((a,b)=>a-b).filter((_,i)=>i===29||i===56).map(n=>+n.toFixed(1))
 return {interval:stats(gaps),inputToDraw:stats(latency),width:canvas.width}
}"""
results = {}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    t = b.new_page(viewport={"width": 390, "height": 844})
    c = t.context.new_cdp_session(t)

    def heap():
        c.send("HeapProfiler.collectGarbage")
        return c.send("Runtime.getHeapUsage")["usedSize"]

    for rate in [1, 4]:
        c.send("Emulation.setCPUThrottlingRate", {"rate": rate})
        data = results[str(rate)] = {}
        for id in ["city", "sea", "camera", "pose"]:
            t.goto(sys.argv[1] + "/exhibition/" + id + "/")
            cold = t.evaluate("performance.now()")
            t.wait_for_timeout(300)
            data[id] = {"ready": round(cold, 1), **t.evaluate(sample)}
            print(rate, id, data[id], file=sys.stderr, flush=True)
    c.send("Emulation.setCPUThrottlingRate", {"rate": 1})
    t.wait_for_timeout(350)
    before = heap()
    t.evaluate(
        """()=>{for(let i=0;i<20;i++)document.querySelectorAll("nav button")[i%4].click()}"""
    )
    t.wait_for_timeout(350)
    results["heapDelta"] = heap() - before
    if len(sys.argv) > 2:
        t.goto(sys.argv[2] + "/make/")
        t.select_option("#scene", "cape")
        t.wait_for_timeout(500)
        results["07F"] = t.evaluate("""async()=>{
          const canvas=document.querySelector('#pressCanvas'),field=document.querySelector('#space')
          const gaps=[]
          for(let i=0;i<35;i++){
            const start=performance.now()
            field.value=40+i%5;field.dispatchEvent(new Event("input",{bubbles:true}))
            await new Promise(resolve=>requestAnimationFrame(resolve))
            canvas.getContext("2d").getImageData(0,0,1,1)
            gaps.push(performance.now()-start)
          }
          return {width:canvas.width,interval:gaps.slice(5).sort((a,b)=>a-b).filter((_,i)=>i===14||i===28)}
        }""")
    b.close()
print(json.dumps(results, indent=2))
