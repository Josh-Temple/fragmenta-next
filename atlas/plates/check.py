"""python atlas/plates/check.py http://127.0.0.1:8766"""

import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

base = sys.argv[1]
file = Path("preview/Fragmenta-07G.html").resolve().as_uri()
with sync_playwright() as pw:
    for engine in [pw.chromium, pw.firefox, pw.webkit]:
        b = engine.launch()
        errors = []
        t = b.new_page(has_touch=True, reduced_motion="reduce")
        t.on("pageerror", lambda e, errors=errors: errors.append(str(e)))
        t.on(
            "request",
            lambda r, errors=errors: (
                errors.append(r.url)
                if r.url.startswith("http") and not r.url.startswith(base)
                else None
            ),
        )
        t.set_default_timeout(6000)
        t.goto(base + "/exhibition/")
        for w in (320, 360, 390, 430, 768, 1440):
            t.set_viewport_size({"width": w, "height": 844})
            for i in range(4):
                t.locator("nav button").nth(i).tap()
                assert t.evaluate("document.body.scrollWidth<=innerWidth"), (
                    engine.name,
                    w,
                    i,
                )
                start = t.locator("canvas").evaluate("c=>c.toDataURL()")
                t.locator("input").first.press("End")
                t.wait_for_timeout(220)
                assert start != t.locator("canvas").evaluate("c=>c.toDataURL()"), (
                    engine.name,
                    w,
                    i,
                )
                t.tap("#undo")
                assert t.locator("input").first.input_value() == ("70" if i == 3 else "50")
            print(engine.name, w, flush=True)
        t.set_viewport_size({"width": 844, "height": 390})
        t.evaluate("document.body.style.zoom=2")
        t.tap("#guide")
        t.select_option("select", "5")
        t.click("#make")
        t.wait_for_function(
            'document.querySelector("#scene")?.value==="harbor" && document.querySelector("#p")?.value==="P-001"'
        )
        if engine.name == "webkit":
            t.route("http*://**", lambda route: route.abort())
        else:
            t.context.set_offline(True)
        t.goto(file)
        f = t.frame_locator("iframe")
        f.locator("nav button").nth(2).click()
        f.locator("#make").click()
        t.wait_for_function('document.querySelector("#scene")?.value==="camera"')
        assert not errors, errors
        print(engine.name, "offline, links OK", flush=True)
        b.close()
