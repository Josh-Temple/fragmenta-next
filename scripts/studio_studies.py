"""Verify single-axis transfer and undo against a served release."""
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as api:
    browser = api.chromium.launch(executable_path="/usr/bin/chromium")
    page = browser.new_page(viewport={"width":360,"height":740}, has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(sys.argv[1].rstrip("/")+"/make/")
    page.set_default_timeout(4000)
    def state():
        return page.evaluate("document.querySelector('#maker').studio.snapshot()")
    page.locator("#openStudy").wait_for()
    original = state()
    dialog = page.locator(".field-study")
    for i,key in enumerate(["c","a","light","chroma","space","p","haze","occupancy"]):
        page.locator("#openStudy").tap()
        dialog.locator("select").select_option(index=i)
        canvas = dialog.locator("canvas")
        a = canvas.evaluate("c=>c.toDataURL()")
        dialog.locator("div button").last.tap()
        assert a != canvas.evaluate("c=>c.toDataURL()"), key
        if key=="c":  # Initial state already uses thirds.
            dialog.locator("div button").first.tap()
        assert state()==original
        dialog.locator(":scope > button").tap()
        modified = state()
        assert modified["public"].pop(key)!=original["public"].get(key)
        assert modified["public"]=={k:v for k,v in original["public"].items() if k!=key}
        page.locator("#pressUndo").tap()
        assert state()==original
    page.locator("#openStudy").tap()
    for width,height in [(360,740),(844,390),(390,844),(430,900),(768,1024),(1440,900)]:
        page.set_viewport_size({"width":width,"height":height})
        assert dialog.evaluate("d=>d.scrollWidth<=d.clientWidth && d.scrollHeight<=d.clientHeight"),width
    page.keyboard.press("Escape")
    assert state()==original and not errors, errors
    print("8 transfers, undo, resize and dismiss OK")
