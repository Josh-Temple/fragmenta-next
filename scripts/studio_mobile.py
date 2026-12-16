"""Run against a local static build with python scripts/studio_mobile.py URL."""
import os
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.getenv("CHROME_BIN", "/usr/bin/chromium"))
    for width, height in [(360, 680), (390, 844), (430, 900), (768, 1024), (1440, 900), (844, 390)]:
        page = browser.new_page(viewport={"width": width, "height": height},
                                is_mobile=width < 1000, has_touch=True, reduced_motion="reduce")
        page.goto(sys.argv[1].rstrip("/") + "/make/")
        page.locator(".press-jump button").nth(1).tap()
        page.locator("#pressInitial").tap()
        space = page.locator("#space")
        initial = int(space.input_value())
        space.press("ArrowRight")
        assert int(space.input_value()) == initial + 1
        page.wait_for_function("""() => {
            const art = document.querySelector('.press-art').getBoundingClientRect();
            const slider = document.querySelector('#space').getBoundingClientRect();
            return art.top >= 0 && art.bottom <= innerHeight &&
                slider.top >= 0 && slider.bottom <= innerHeight &&
                (slider.left >= art.right || slider.top >= art.bottom);
        }""", timeout=3000)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        print(width, "OK")
        page.close()
    browser.close()
