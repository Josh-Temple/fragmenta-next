"""Exercise real touch-event dispatch in Chromium, including idle and page hiding."""

import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch()
    t = b.new_page(has_touch=True, viewport={"width": 390, "height": 844})
    t.add_init_script("""window.paints=0
      const fn=CanvasRenderingContext2D.prototype.save
      CanvasRenderingContext2D.prototype.save=function(){
         if(this.canvas===document.querySelector('canvas'))window.paints++
         return fn.call(this)
      }""")
    t.goto(sys.argv[1] + "/exhibition/")
    client = t.context.new_cdp_session(t)
    for i in range(4):
        t.locator("nav button").nth(i).tap()
        for kind, x in [
            ("touchStart", 100),
            ("touchMove", 150),
            ("touchMove", 229),
            ("touchEnd", 0),
        ]:
            client.send(
                "Input.dispatchTouchEvent",
                {"type": kind, "touchPoints": [{"x": x, "y": 220}] if x else []},
            )
        t.wait_for_timeout(500)
        field = t.locator("input").first
        assert int(field.input_value()) > 70
        before = t.evaluate("paints")
        t.wait_for_timeout(1100)
        assert before == t.evaluate("paints")
        t.tap("#compare")
        t.tap("#compare")
        t.tap("#undo")
        assert field.input_value() == "50"
        print(i, "touch, idle, undo OK")
    t.evaluate(
        """Object.defineProperty(document,'hidden',{configurable:true,value:true})"""
    )
    before = t.evaluate("paints")
    t.locator("input").first.fill("80")
    t.wait_for_timeout(350)
    assert before == t.evaluate("paints")
    t.evaluate(
        """delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))"""
    )
    assert before < t.evaluate("paints")
    b.close()
