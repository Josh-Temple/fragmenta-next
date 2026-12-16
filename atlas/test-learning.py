"""Run against a served release build, passing its root URL."""
import sys
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROME_BIN", "/usr/bin/chromium"))
    page = browser.new_page(viewport={"width": 360, "height": 800})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    for route in ["prints/#city", "prints/#landscape", *("exhibition/"+n+"/" for n in ("city","sea","camera","pose"))]:
        page.goto(sys.argv[1].rstrip("/") + "/" + route)
        note = page.locator("#lesson")
        initial = note.inner_text()
        notes = {initial}
        for axis in page.locator("input[type=range], select").all():
            axis.press("End")
            expect(page.locator("#lesson[data-observed]")).to_be_visible()
            expect(note).not_to_have_text(initial)
            assert note.inner_text() not in notes
            notes.add(note.inner_text())
            if len(notes) == 2 and route == "prints/#city":
                expect(note).to_contain_text("運動視差")
            previous = note.inner_text()
            axis.press("Home")
            expect(note).not_to_have_text(previous)
            page.locator("#reset").click()
            expect(note).to_have_text(initial)
        page.locator("#axis-0").press("End")
        expect(note).not_to_have_text(initial)
        page.locator("#compare").click()
        expect(note).to_have_text(initial)
        page.locator("#compare").click()
        expect(note).not_to_have_text(initial)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        print(route, len(notes)-1)
    browser.close()
    assert not errors, errors
