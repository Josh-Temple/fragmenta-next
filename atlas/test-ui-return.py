"""Interactive 07E fixes in static and single-file editions. Run after --offline."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import json
import os

repo = Path(__file__).resolve().parents[1]
proof = Path(os.environ.get("EVIDENCE", repo / "preview" / "proof"))
proof.mkdir(parents=True, exist_ok=True)
before = bool(os.environ.get("BASELINE_07E"))
offline = Path(os.environ.get("OFFLINE", repo / "preview" / "Fragmenta-07E.html"))
catalog = json.loads((repo / "docs/requirements/CONTENT_CATALOG.json").read_text())
works = [c["id"] for c in catalog if c["section"] == "browse"]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(repo / "dist")))
Thread(target=server.serve_forever, daemon=True).start()
site = "http://127.0.0.1:" + str(server.server_port)
engine = os.environ.get("BROWSER", "chromium")
report = {}
label = "before" if before else "after"

def test(page, entry, edition):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(4500)
    def visit(slug):
        page.goto(entry + "/entry/" + slug + "/")
        page.locator('[data-ready][data-ui="' + slug + '"]').wait_for()
        page.evaluate("document.fonts.ready")
    def shot(key):
        page.screenshot(path=proof / f"{engine}-{label}-{edition}-{key}.png")
    def read():
        return page.evaluate("""() => {
            const q = s => document.querySelector(s);
            return {lift: q('[data-param=lift]').valueAsNumber,
              shown: q('ui-work').shadowRoot.querySelector('.lift').innerText.trim(),
              bad: q('[data-bad=true]').getAttribute('aria-pressed')==='true',
              width: q('[data-width]').value, dark: q('[data-dark]').checked,
              reduce: q('[data-reduce]').checked, bounds: q('[data-bounds]').checked,
              inspector: q('.ui-inspector').open, settings: q('.ui-settings').open,
              tuner: !q('#tuner').hidden, selected:q('[data-tune-key]').value
            }}""")
    visit("elastic-button")
    page.locator("[data-param=lift]").press("ArrowRight")
    page.locator("[data-bad=true]").click()
    page.locator(".ui-settings summary").click()
    page.select_option("[data-width]", "600")
    page.locator("[data-dark]").check()
    page.locator("[data-reduce]").check()
    page.locator("[data-inspect]").click()
    page.locator("[data-bounds]").check()
    page.locator("[data-tune]").click()
    page.select_option("[data-tune-key]", "spring")
    orig = read()
    assert orig["lift"] == 5 and orig["bad"] and orig["width"] == "600"
    page.locator(".ui-folio div a").last.click()
    page.locator('[data-ready][data-ui="smart-skeleton"]').wait_for()
    page.go_back()
    page.locator('[data-ready][data-ui="elastic-button"]').wait_for()
    restored = read()
    page.evaluate("scrollTo(0,0)")
    shot("elastic")
    if not before:
        assert restored == orig, (orig, restored)
        page.go_forward()
        page.locator('[data-ready][data-ui="smart-skeleton"]').wait_for()
        page.go_back()
        page.locator('[data-ready][data-ui="elastic-button"]').wait_for()
        assert read() == orig
        page.reload()
        page.locator('[data-ready][data-ui="elastic-button"]').wait_for()
        assert read() == orig
        page.locator("[data-reset]").click()
        assert read()["lift"] == 4 and not read()["bad"]
        page.reload()
        page.locator('[data-ready][data-ui="elastic-button"]').wait_for()
        assert read()["lift"] == 4 and not read()["bad"]
    visit("command-palette")
    field = page.locator("ui-work .query input")
    field.fill("文字")
    page.wait_for_function("document.querySelector('ui-work').shadowRoot.querySelector('.work').hasAttribute('data-live')")
    field.press("Control+k")
    typed = field.input_value()
    shot("shortcut")
    if not before:
        assert typed == "文字"
        field.press("Meta+k")
        expect(field).to_have_value("文字")
        field.dispatch_event("compositionstart")
        field.press("Control+k")
        field.press("Enter")
        expect(field).to_have_value("文字")
        expect(field).to_be_focused()
        field.dispatch_event("compositionend")
        page.locator("[data-reset]").focus()
        page.keyboard.press("Control+k")
        expect(field).to_have_value("文字")
        expect(field).to_be_focused()
        field.fill("私的な仮入力です")
        page.locator(".ui-folio div a").last.click()
        page.locator('[data-ready][data-ui="modal-dialog-drawer"]').wait_for()
        page.go_back()
        page.locator('[data-ready][data-ui="command-palette"]').wait_for()
        assert "私的な" not in page.evaluate("JSON.stringify([history.state, localStorage,sessionStorage])")
    fold = {}
    for slug in works:
        visit(slug)
        page.evaluate("scrollTo(0,0)")
        primary = page.locator("[data-tune]")
        affordance = primary if before else page.locator("[data-tune-access]")
        box = affordance.bounding_box()
        fold[slug] = {"bottom":round(box['y']+box['height']), "width": round(page.locator("ui-work").bounding_box()["width"])}
        if slug == "responsive-data-table":
            shot("entry")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        if not before:
            assert box["y"] >= 0 and box["y"]+box["height"]<=844, (slug, box)
            affordance.tap()
            expect(page.locator("#tuner")).to_be_visible()
            expect(affordance).to_have_attribute("aria-expanded","true")
            expect(primary).to_have_attribute("aria-expanded","true")
    assert not errors, errors
    report[edition] = dict(current=orig, restored=restored, CtrlK=typed,
          belowFold=sum(x["bottom"] > 844 for x in fold.values()), works=fold)
    print(edition, orig, restored, repr(typed), report[edition]["belowFold"], "below fold", flush=True)


with sync_playwright() as pw:
    browser = getattr(pw, engine).launch(executable_path=os.getenv("CHROME_BIN") if engine=="chromium" else os.getenv("TEST_BROWSER_BIN"))
    report.update(engine=engine, version=browser.version, width=390, height=844)
    for edition, entry in [("static", site), ("standalone", offline.resolve().as_uri() + "#")]:
        page = browser.new_page(viewport=dict(width=390, height=844),has_touch=True)
        test(page,entry,edition)
        page.close()
    browser.close()
server.shutdown()
(proof / f"{engine}-{label}.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))
