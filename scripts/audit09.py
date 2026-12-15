"""python scripts/audit09.py http://localhost:8011 ../node_modules/axe-core/axe.min.js"""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip('/')
axe = Path(sys.argv[2])
mobile = dict(width=390, height=844)

def log(**props):
    print(json.dumps(props, ensure_ascii=False), flush=True)

def audit(p, cdp, case):
    if not p.evaluate("Boolean(window.axe)"):
        p.add_script_tag(path=axe)
    issues = p.evaluate("""async () => {
      await document.fonts.ready
      const result = await axe.run(document, {runOnly:{type:'tag',
        values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
      return result.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])
    }""")
    tree = cdp.send("Accessibility.getFullAXTree")["nodes"]
    sliders = [[n["name"]["value"], n.get("value",{}).get("value"),
                next((a["value"]["value"] for a in n.get("properties",[]) if a["name"]=="valuetext"),"")]
               for n in tree if n["role"]["value"]=="slider"]
    log(case=case, issues=issues, sliders=sliders)

def metrics(cdp):
    cdp.send("HeapProfiler.collectGarbage")
    return {item["name"]:item["value"] for item in cdp.send("Performance.getMetrics")["metrics"]}

def performance(b):
    p = b.new_page(viewport=mobile, locale='ja-JP')
    cdp = p.context.new_cdp_session(p)
    cdp.send("Performance.enable")
    p.goto(base+'/make/')
    p.locator('[data-direction]').first.wait_for()
    p.wait_for_timeout(600)
    scripts = p.evaluate(r"""performance.getEntriesByType("resource").filter(e=>/\.m?js$/.test(e.name)).
                       map(e=>[new URL(e.name).pathname,e.decodedBodySize])""")
    before = metrics(cdp)
    for i in range(12):
        p.locator('[data-direction]').nth(i % 6).click()
        p.wait_for_timeout(80)
    p.wait_for_timeout(500)
    after = metrics(cdp)
    log(scripts=scripts, JS=sum(s[1] for s in scripts), heap=[t['JSHeapUsedSize'] for t in [before,after]],
        cpuMs=round(1000*(after["TaskDuration"]-before["TaskDuration"])))
    p.close()

def studio(p, cdp):
    if not p.locator('[data-jump="pressFrame"]').count():
        return
    p.locator('[data-direction="1"]').tap()
    for tool in p.locator('[data-jump]').all():
        name = tool.get_attribute('data-jump')
        tool.press('Enter')
        assert tool.get_attribute('aria-pressed')=='true'
        assert p.evaluate("document.activeElement.id")==name
        audit(p, cdp, name)
        for w,h in [(320,650),(360,760),(430,900),(768,860),(1440,960),(844,390),(390,844)]:
            p.set_viewport_size(dict(width=w,height=h))
            if p.evaluate('document.documentElement.scrollWidth>innerWidth+1'):
                log(case=name,overflow=[w,h])
    p.locator('[data-jump="pressFrame"]').tap()
    p.locator('#space').press('ArrowRight')
    p.locator('#pressInitial').press('Enter')
    p.locator('#pressWipe').press('ArrowRight')
    audit(p, cdp, "初期と比較")
    p.locator('#pressInitial').tap()
    p.locator('#pressFull').press('Enter')
    p.wait_for_selector('#pressDialog[open]')
    p.keyboard.press('Escape')
    assert p.evaluate("document.activeElement.id")=='pressFull'
    p.locator('[data-jump="pressOutput"]').tap()
    p.locator('details:not([open]):has(#subject) > summary').tap()
    p.locator('#subject').focus()
    cdp.send("Input.imeSetComposition",dict(text='たびびと',selectionStart=4,selectionEnd=4))
    cdp.send("Input.insertText",dict(text='旅人'))
    p.keyboard.press('Tab')
    assert '旅人' in p.input_value('#prompt')
    assert '旅人' not in p.evaluate("decodeURIComponent(location.href)")
    cdp.send('Emulation.setPageScaleFactor',dict(pageScaleFactor=2))
    assert p.evaluate("visualViewport.scale")==2
    p.locator('#subject').press('Shift+Tab')
    cdp.send('Emulation.setPageScaleFactor',dict(pageScaleFactor=1))
    log(ime="旅人", pageScale=2)
    p.goto(base+'/ui/')
    p.locator('a.ui-go[href="/entry/elastic-button/"]').first.tap()
    p.locator('[data-bad="true"]').tap()
    assert p.get_attribute('[data-bad="true"]','aria-pressed')=='true'
    p.locator('[data-bad="false"]').tap()
    assert p.get_attribute('[data-bad="false"]','aria-pressed')=='true'
    p.locator('#pin').tap()
    p.reload()
    p.wait_for_selector('#pin[aria-pressed=true]')
    log(ui="elastic-button", favorite=True)
    p.add_init_script("""for(const k of ["localStorage","sessionStorage"])
      Object.defineProperty(window,k,{get(){throw new DOMException("Blocked","SecurityError")}})""")
    p.goto(base+'/make/')
    p.locator('[data-direction="4"]').tap()
    with p.expect_download() as download:
        p.locator('#pressPNG').tap()
    assert download.value.path().read_bytes().startswith(b'\x89PNG')
    p.locator('[data-jump="studioPlans"]').tap()
    log(storageBlocked=p.inner_text('[data-plan-blocked]'), png=True)


with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_page(viewport=mobile,locale='ja-JP',has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(30000)
    p.on("pageerror",lambda e:log(error=str(e)))
    cdp = p.context.new_cdp_session(p)
    log(browser=b.version)
    for path,sel in [('/prints/','[data-work]'),('/exhibition/','nav button')]:
        p.goto(base+path)
        for button in p.locator(sel).all():
            button.tap()
            slider = p.locator('input[type=range]').first
            slider.press('ArrowRight')
            assert slider.evaluate("s=>s===document.activeElement")
            widths=[]
            for w in [320,360,390,430,768,1440,390]:
                p.set_viewport_size(dict(width=w,height=844))
                if p.evaluate('document.documentElement.scrollWidth>innerWidth+1'):
                    widths.append(w)
            case=button.inner_text()
            if widths: log(case=case,overflow=widths)
            audit(p, cdp, case)
            p.locator('#compare').press('Space')
            assert p.get_attribute('#compare','aria-pressed')=='true'
            audit(p, cdp, case+" 比較")
            slider.press('ArrowRight')
            assert p.get_attribute('#compare','aria-pressed')=='false'
    for path in ['/','/make/']:
        p.goto(base+path)
        p.wait_for_timeout(500)
        audit(p, cdp, path)
    studio(p,cdp)
    p.close()
    performance(b)
    b.close()
