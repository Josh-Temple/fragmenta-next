"""Run after package.py with dist served on 8042. Chromium via Playwright."""

from pathlib import Path
import json, io
from PIL import Image
from playwright.sync_api import sync_playwright

out = Path("docs/phase-07g1")
url = "http://127.0.0.1:8042/atlas/07g1/"
samples = {}
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.on("pageerror", lambda error: errors.append(str(error)))
    cdp = page.context.new_cdp_session(page)
    shots = []
    for location in [url, (out / "Fragmenta.html").resolve().as_uri()]:
        local = location.startswith("file:")
        page.context.set_offline(local)
        page.goto(location)
        assert not page.evaluate("document.documentElement.scrollWidth>innerWidth")
        for work in ["city", "landscape"]:
            page.locator("[data-work=" + work + "]").click()
            for i, value in enumerate(["0.4", "0.87", "0.54", "0.84"]):
                page.locator("input").nth(i).fill(value)
                page.wait_for_function(
                    "document.querySelector('#status').innerText.includes('640')"
                )
            changed = page.evaluate("document.querySelector('canvas').toDataURL()")
            page.click("#compare")
            page.wait_for_function(
                "document.querySelector('#status').innerText.includes('初期構図　640')"
            )
            assert changed != page.evaluate(
                "document.querySelector('canvas').toDataURL()"
            )
            page.click("#compare")
            page.wait_for_function("!document.querySelector('#save').hidden")
            page.click("#grid")
            if not local:
                shots.append(Image.open(io.BytesIO(page.screenshot())))
                for rate in [1, 4]:
                    cdp.send("Emulation.setCPUThrottlingRate", {"rate": rate})
                    samples[work + str(rate)] = page.evaluate("""async ()=>{
                      let times=[];
                      for(let i=0;i<26;i++){
                        const start=performance.now();
                        await new Promise(done=>{
                          const observer=new MutationObserver(()=>{observer.disconnect();done()});
                          observer.observe(canvas,{attributes:true,attributeFilter:['data-frame']});
                          inputs[0].value=-.6+i*.04;
                          inputs[0].dispatchEvent(new Event('input'));
                          clearTimeout(timer);
                        });
                        times.push(+(performance.now()-start).toFixed(2))
                      }
                      return times.slice(2)
                    }""")
                    cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
            page.click("#grid")
        if local:
            page.click("nav a")
            viewer = page.frames[-1]
        else:
            page.click("#studio")
            page.wait_for_function(
                "document.querySelector('#light')?.value==='reverse'"
            )
            assert page.locator("#scene").input_value() == "cape"
            page.goto(url + "body.html")
            viewer = page
        viewer.wait_for_function("!!window.show")
        viewer.select_option("#pose", "14")
        viewer.click("#next")
        assert float(viewer.locator("#time").input_value()) > 0
        viewer.click("#bones")
        viewer.click("#guide")
        viewer.select_option("#speed", ".5")
        viewer.click("#play")
        viewer.wait_for_timeout(400)
        viewer.click("#play")
        if local:
            viewer.click('a[href="#"]')
            assert page.locator("iframe").is_hidden()
        else:
            for rate in [1, 4]:
                cdp.send("Emulation.setCPUThrottlingRate", {"rate": rate})
                samples["body" + str(rate)] = page.evaluate("""async()=>{
                  let times=[],last=performance.now();
                  const yaw=document.querySelector('#yaw');
                  for(let i=0;i<26;i++){
                    await new Promise(requestAnimationFrame);
                    yaw.value=20+i*2;
                    yaw.dispatchEvent(new Event('input'));
                    const now=performance.now();
                    times.push(+(now-last).toFixed(2));last=now;
                  }
                  return times.slice(2)
                }""")
                cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
    print(browser.version, errors)
    assert not errors
    browser.close()

result = Image.new("RGB", (1170, 844))
for i, img in enumerate(shots + [Image.open(out / "body-mobile.webp")]):
    img.thumbnail((390, 844))
    result.paste(img, (390 * i, 0))
result.save(out / "mobile.webp", quality=92)
(out / "metrics.json").write_text(json.dumps(samples, indent=2) + "\n")
for key, t in samples.items():
    print(key, sorted(t)[12], sorted(t)[22])
