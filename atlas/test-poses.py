"""Run with OFFLINE set to the generated one-file preview."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True)
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(Path(os.environ["OFFLINE"]).resolve().as_uri())
    page.locator(".poses>a").tap()
    cards = page.locator(".poses .gallery a")
    cards.first.wait_for()
    assert cards.count() == 24
    for i in range(24):
        entry = f"P-{i+1:03d}"
        cards.nth(i).tap()
        figure = page.locator(f'[data-plate="{entry}"]')
        figure.wait_for()
        pair = figure.locator(".pair")
        assert pair.locator("svg").count() == 2
        for width in (360, 390, 430, 768, 1440):
            page.set_viewport_size(dict(width=width, height=844))
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (entry,width)
        page.set_viewport_size(dict(width=390, height=844))
        buttons = figure.locator("button")
        images = {pair.screenshot()}
        buttons.nth(1).tap()
        images.add(pair.screenshot())
        buttons.last.tap()
        assert pair.evaluate("el=>el.classList.contains('side')")
        images.add(pair.screenshot())
        for name in ("silhouette","guide"):
            figure.locator(f'[name="{name}"]').tap()
            images.add(pair.screenshot())
        assert len(images) == 5, entry
        figure.locator(".wipe input").fill("45")
        assert pair.locator(".cut").is_visible()
        if not i:
            figure.locator(".next a").last.tap()
            page.wait_for_selector('[data-plate="P-002"]')
            page.go_back()
            figure.wait_for()
            assert figure.locator(".layers input:checked").count() == 2
            assert figure.locator(".wipe input").input_value() == "45"
        figure.locator(".next a").first.tap()
        cards.first.wait_for()
        assert not errors, errors
        print(entry, "PASS")
    browser.close()
