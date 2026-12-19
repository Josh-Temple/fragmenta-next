"""Build first. Offline mode loads a local HTML file with networking disabled.

The image comparison checks that each control works and resets. It does
not measure aesthetic quality or identify the pictured design style.
"""

import argparse
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
SIZES = {360: 800, 390: 844, 430: 932, 768: 1024, 1440: 900}
SOURCE = json.loads((ROOT / "docs/requirements/CONTENT_CATALOG.json").read_text())
WORKS = {item["id"]: item for item in SOURCE if item["section"] == "styles"}
assert len(SOURCE) == 334 and len(WORKS) == 24
for name, item in WORKS.items():
    assert item["publication"] == "live"
    assert item["selectionReview"] == "draft_unreviewed"
    assert item["parameters"] == []
    page = (DIST / "entry" / name / "index.html").read_text()
    assert item["titleJa"] in page and 'data-ferry="' + name + '"' in page
    assert 'class="ferry-print"' in page and "値未登録" not in page and "未検証の草稿" not in page
    assert (DIST / "styles/images" / (name + ".webp")).is_file()


class Silent(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def settle(p):
    p.evaluate("""async () => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    }""")


def fits(p):
    overflow = p.evaluate("document.documentElement.scrollWidth - innerWidth")
    assert overflow <= 0, (p.url, overflow, p.viewport_size)
    assert p.locator(".ferry-alert:not(:empty)").count() == 0


def shot(target):
    return Image.open(BytesIO(target.screenshot())).convert("RGB")


def difference(first, second):
    assert first.size == second.size
    return max(ImageStat.Stat(ImageChops.difference(first, second)).rms)


def plate(p, name):
    p.wait_for_selector(f'[data-ferry="{name}"] #proof-value')
    settle(p)
    fits(p)
    assert p.locator("h1").text_content() == WORKS[name]["titleJa"]
    assert p.locator('[role="img"]').first.get_attribute("aria-label")
    assert not p.locator("canvas").count()
    assert p.evaluate("document.getAnimations().every(a=>a.effect.getTiming().iterations!==Infinity)")
    assert p.evaluate("""() => {
      const ids = [...document.querySelectorAll('[id]')].map(el=>el.id);
      return new Set(ids).size===ids.length;
    }"""), name
    target = p.locator(".artboard")
    value = p.locator("#proof-value")
    layer = p.locator(".layer")
    start = int(value.input_value())
    limit = int(value.get_attribute("max"))
    # A few of the posters begin at zero. Always visit the other end.
    to = 0 if start * 2 >= limit else limit
    target.evaluate("el=>{window.originalPlate=el.innerHTML}")
    before = shot(target)
    value.press("Home" if to == 0 else "End")
    settle(p)
    assert int(value.input_value()) == to, (name, "keyboard")
    after = shot(target)
    assert difference(before, after) > 1, (name, "slider")
    p.locator(".rewind").press("Enter")
    settle(p)
    layer.press("Space")
    settle(p)
    assert layer.get_attribute("aria-pressed") == "true"
    assert int(value.input_value()) == start, (name, "layer after reset", start, value.input_value())
    layered = shot(target)
    assert difference(before, layered) > 1, (name, "layer")
    if name == "pixel-art":
        for i, label in enumerate(["猫の目元", "船室の窓", "灯台の光"]):
            p.select_option("#inspect", index=i)
            settle(p)
            assert label in p.locator(".state").text_content()
            assert label in p.locator("#edition-note").input_value()
            if i:
                updated = shot(target)
                assert difference(layered, updated) > 1, ("lens", label)
                layered = updated
    p.locator(".rewind").press("Enter")
    settle(p)
    assert layer.get_attribute("aria-pressed") == "false"
    if name == "pixel-art":
        assert p.locator("#inspect").is_hidden()
        assert p.locator("#inspect").input_value() == "猫の目元"
    # Chromium sometimes resamples antialiased paths when compositing the
    # same SVG a second time. Require exact structure AND low raster error.
    assert target.evaluate("el=>window.originalPlate===el.innerHTML"), (name, "markup")
    delta = difference(before, shot(target))
    assert delta < 2, (name, "reset", delta)
    assert value.get_attribute("aria-valuetext") == p.locator("output").text_content()
    # All exported example data is specific to this entry.
    p.locator(".output summary").press("Enter")
    p.select_option("#note-format", "json")
    data = json.loads(p.locator("#edition-note").input_value())
    assert data["example"] == name and data["enabled"] is False
    p.select_option("#note-format", "css")
    css = p.locator("#edition-note").input_value()
    assert "." + name + " {" in css and "--ink-1" in css
    fits(p)


def interaction(p):
    pos = p.locator(".artboard").bounding_box()
    x = pos["x"] + pos["width"] * 0.22
    y = pos["y"] + pos["height"] * 0.45
    p.mouse.move(x, y)
    p.mouse.down()
    p.mouse.move(x + pos["width"] * 0.46, y, steps=6)
    p.mouse.up()
    settle(p)
    value = p.locator("#proof-value")
    assert 50 < int(value.input_value()) < 100
    p.tap(".artboard")
    settle(p)
    assert p.locator(".layer").get_attribute("aria-pressed") == "true"
    p.locator(".magnify").press("Enter")
    p.wait_for_selector("dialog[open] #proof-value")
    p.locator(".zoom-tools button").nth(1).press("Enter")
    assert p.locator(".zoom-port").evaluate("el=>el.scrollWidth>1.95*el.clientWidth && el.scrollTop>0")
    p.locator(".zoom-tools button").nth(2).press("Enter")
    assert p.locator(".zoom-port").evaluate("el=>el.scrollHeight>2.9*el.clientHeight")
    p.locator("dialog .extremes button").first.tap()
    settle(p)
    assert value.input_value() == "0"
    p.keyboard.press("Escape")
    p.wait_for_selector(".press .artboard")
    assert p.locator(".magnify").evaluate("el=>document.activeElement===el")
    assert p.locator(".layer").get_attribute("aria-pressed") == "true"
    p.tap(".rewind")
    settle(p)
    # Printing while zoomed must move the live artwork out of the top layer.
    p.locator(".magnify").press("Enter")
    p.wait_for_selector("dialog[open]")
    p.evaluate('window.dispatchEvent(new Event("beforeprint"))')
    p.wait_for_selector(".press .artboard")
    assert p.locator(".ferry-zoom[open]").count() == 0
    assert p.locator(".print-sheet").is_visible()
    fits(p)


def alternate(p, tag, close_button=False):
    """The large prints must stay registered without swapping either role."""
    open_pair = p.locator("#alternate")
    options = p.locator(".pair-side select")
    pair = [opt.input_value() for opt in options.all()]
    link = p.url
    small = p.locator(".pair-side .pair-image").first.bounding_box()["width"]
    open_pair.press("Enter")
    p.wait_for_selector(".pair-focus[open]")
    flip = p.locator(".pair-flip")
    choice = p.locator(".pair-choices button")
    assert flip.evaluate("el=>document.activeElement===el")

    def check(side):
        assert choice.nth(side).get_attribute("aria-pressed") == "true"
        assert choice.nth(1 - side).get_attribute("aria-pressed") == "false"
        assert WORKS[pair[side]]["titleJa"] in p.locator("#pair-detail").text_content()
        displayed = p.locator("#pair-detail .pair-image:visible " + tag)
        assert p.locator("#pair-detail").get_by_role("img").count() == 1
        assert flip.get_attribute("aria-describedby") == "pair-detail"
        assert displayed.count() == 1
        assert displayed.evaluate(
            "(el,i)=>el.isEqualNode(document.querySelectorAll('.pair-side .pair-image > *')[i])",
            side,
        )
        assert displayed.bounding_box()["width"] > small
        fits(p)
        return displayed.bounding_box()

    start = check(0)
    p.keyboard.press("ArrowRight")
    assert start == check(1)
    p.keyboard.press("ArrowLeft")
    check(0)
    flip.tap()
    assert start == check(1)
    choice.first.tap()
    check(0)
    if close_button:
        p.locator(".pair-close").tap()
    else:
        p.keyboard.press("Escape")
    p.wait_for_function("""document.activeElement===document.getElementById('alternate')
        && !document.documentElement.classList.contains('ferry-open')""")
    assert [opt.input_value() for opt in options.all()] == pair
    assert p.url == link


def compare(p):
    p.wait_for_selector("#swap")
    selects = p.locator(".pair-side select")
    assert [select.input_value() for select in selects.all()] == ["swiss", "neo-brutalism"]
    assert all(select.locator("option").count() == 24 for select in selects.all())
    assert p.locator(".pair-image img").count() == 2
    for mode in ["1", "2"]:
        p.select_option("#example", mode)
        drawings = p.locator(".pair-image svg")
        assert drawings.count() == 2
        labels = [el.get_attribute("aria-label") for el in drawings.all()]
        assert labels[0] == labels[1] and "19:40" in labels[0]
        fits(p)
    alternate(p, "svg")
    for ratio in [0, 50, 100]:
        p.locator(f'[name=blend][value="{ratio}"]').check()
        text = p.locator("#direction").text_content()
        assert (WORKS["swiss"]["titleJa"] in text) == (ratio != 100)
        assert (WORKS["neo-brutalism"]["titleJa"] in text) == (ratio != 0)
        if ratio == 50:
            assert "整列" in text and "太枠" in text
    p.click("#swap")
    assert selects.first.input_value() == "neo-brutalism"
    selects.first.select_option("pixel-art")
    assert p.locator("#example").is_hidden()
    alternate(p, "img", close_button=True)
    p.locator(".pair-side a").first.click()
    p.wait_for_selector('[data-ferry="pixel-art"] .work-live')
    p.go_back()
    p.wait_for_selector("#swap")
    assert selects.first.input_value() == "pixel-art"
    assert p.locator('[name=blend][value="100"]').is_checked()
    fits(p)


def touch_scroll(p, visit):
    """Use Chromium's native gesture handling, including pointercancel."""
    visit("/entry/swiss/?value=0&layer=0")
    p.wait_for_selector('[data-ferry="swiss"] #proof-value')
    settle(p)
    box = p.locator(".artboard").bounding_box()
    value = p.locator("#proof-value")
    session = p.context.new_cdp_session(p)
    x = box["x"] + box["width"] * 0.2
    y = box["y"] + box["height"] * 0.62

    def gesture(dx, dy):
        def send(event, part):
            points = [] if event == "touchEnd" else [dict(x=x + dx * part, y=y + dy * part)]
            session.send("Input.dispatchTouchEvent", dict(type=event, touchPoints=points))

        send("touchStart", 0)
        for i in range(1, 13):
            send("touchMove", i / 12)
        send("touchEnd", 1)
        settle(p)

    gesture(box["width"] * 0.45, 5)
    adjusted = value.input_value()
    assert 60 < int(adjusted) < 80 and p.evaluate("scrollY") == 0
    # Preserve an intermediate position. A swipe back to a boundary could
    # hide small accidental changes when the value is clamped.
    gesture(40, -140)
    p.wait_for_function("scrollY > 60")
    assert value.input_value() == adjusted, "Scrolling down a work changed the slider"
    assert p.locator(".layer").get_attribute("aria-pressed") == "false"
    session.detach()


def replay(p, visit, base):
    visit("/entry/pixel-art/?value=27&layer=1&lens=9")
    p.wait_for_selector("#proof-value")
    settle(p)
    assert p.locator("#proof-value").input_value() == "3"
    assert p.locator("#inspect").is_hidden()
    p.locator("#proof-value").press("ArrowLeft")
    p.tap(".layer")
    p.select_option("#inspect", index=2)
    settle(p)
    p.locator(".output summary").press("Enter")
    p.select_option("#note-format", "json")
    assert json.loads(p.locator("#edition-note").input_value())["detail"] == "灯台の光"
    p.select_option("#note-format", "link")
    link = p.locator("#edition-note").input_value()
    prefix = "#" if base.startswith("file:") else base
    assert link == prefix + "/entry/pixel-art/?value=2&layer=1&lens=2"
    visit("/styles/")
    p.wait_for_selector("#unlabel")
    visit(link[len(prefix) :])
    p.wait_for_selector("#inspect")
    assert p.locator("#proof-value").input_value() == "2"
    assert p.locator("#inspect").input_value() == "灯台の光"
    p.locator(".print-data a").first.click()
    p.wait_for_selector("#study-note p")
    assert [i.input_value() for i in p.locator(".pair-side select").all()] == ["pixel-art", "flat"]
    p.go_back()
    p.wait_for_selector("#inspect")
    assert p.locator("#inspect").input_value() == "灯台の光"
    fits(p)


def follow_card(p, visit):
    # The top arrow goes to the same work. Restore the actual card used.
    visit("/entry/swiss/")
    p.wait_for_selector("#proof-value")
    p.locator("#proof-value").press("End")
    settle(p)
    card = p.locator(".another")
    card.evaluate("el=>{el.focus();el.scrollIntoView({block:'center'})}")
    p.keyboard.press("Enter")
    p.wait_for_selector('[data-ferry="art-deco"] #proof-value')
    p.go_back()
    p.wait_for_selector('[data-ferry="swiss"] #proof-value')
    p.wait_for_function("document.activeElement===document.querySelector('.another')")
    assert card.evaluate(
        """e=>e.getBoundingClientRect().top<innerHeight && e.getBoundingClientRect().bottom>0"""
    )
    assert p.locator("#proof-value").input_value() == "100"


def collection(p, visit):
    visit("/styles/")
    p.wait_for_selector("#unlabel")
    ids = p.locator(".edition").evaluate_all("els=>els.map(el=>el.dataset.key)")
    assert len(ids) == 24 and set(ids) == set(WORKS)
    p.evaluate("""async () => {
        await Promise.all([...document.querySelectorAll('.edition img')].map(el=>{
          el.loading='eager'; return el.decode()
        }))
    }""")
    assert p.locator(".edition-caption:visible").count() == 24
    fits(p)
    p.tap("#unlabel")
    assert not p.locator(".edition-caption:visible").count()
    family = WORKS["swiss"]["category"]
    p.select_option("#families", family)
    assert p.locator(".edition:visible").count() == sum(x["category"] == family for x in WORKS.values())
    p.tap('[data-key="swiss"]')
    p.wait_for_selector("#proof-value")
    interaction(p)
    p.go_back()
    p.wait_for_selector("#unlabel")
    assert not p.locator(".edition-caption:visible").count()
    assert p.locator("#families").input_value() == family
    for name in ["swiss", "neo-brutalism"]:
        visit("/entry/" + name + "/")
        # A fragment change can leave the previous work's controls visible
        # until hashchange. Only operate on the requested work.
        p.wait_for_selector(f'[data-ferry="{name}"] #proof-value')
        pin = f'#pin[data-id="{name}"]'
        p.wait_for_selector(pin + '[aria-pressed="false"]')
        settle(p)
        p.tap(pin)
        p.wait_for_selector(pin + '[aria-pressed="true"]')
    assert p.evaluate("JSON.parse(localStorage.getItem('fragmenta.atlas.public.v1')).pins") == ["swiss", "neo-brutalism"]
    visit("/saved/")
    p.wait_for_selector(".savedRow")
    assert p.locator(".savedRow img").count() == 2
    for btn in p.locator(".savedRow button").all():
        btn.tap()
    p.locator("#list>a[href^='/styles/compare/']").click()
    compare(p)
    visit("/styles/compare/?a=retired&b=missing")
    p.wait_for_selector("#swap")
    assert p.locator(".pair-side select").first.input_value() == "swiss"
    visit("/find/?section=styles&n=40")
    p.wait_for_selector("#list a")
    assert p.locator("#list img").count() == 24
    fits(p)
    # A string alias must not be spread into individual characters.
    visit("/find/?section=styles&q=シンプル")
    p.wait_for_function("document.querySelector('input[name=q]')?.value==='シンプル'")
    p.wait_for_selector('#list a[href="/entry/minimalism/"]')
    return ids


def exercise(browser, engine, base, args):
    local = base.startswith("file:")
    width_list = [args.width] if args.width else list(SIZES)
    for w in width_list:
        p = browser.new_page(
            viewport={"width": w, "height": SIZES[w]},
            reduced_motion="reduce",
            has_touch=True,
            is_mobile=w < 800 and engine != "firefox",
            # In Playwright WebKit, offline=True also blocks file: navigation.
            offline=local and engine != "webkit",
        )
        if local:
            p.route("http://**", lambda route: route.abort())
            p.route("https://**", lambda route: route.abort())
        p.set_default_timeout(12000)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)[:300]))
        p.on("response", lambda r: errors.append((r.url[:120], r.status)) if r.status >= 400 else None)
        p.on(
            "request",
            lambda r: (
                errors.append(r.url[:140])
                if urlsplit(r.url).scheme in ("http", "https") and (local or not r.url.startswith(base))
                else None
            ),
        )
        print("file" if local else "site", w, flush=True)

        def visit(path):
            p.goto(base + path)

        ids = collection(p, visit)
        follow_card(p, visit)
        replay(p, visit, base)
        assert not errors, errors[:4]
        for name in ids:
            visit("/entry/" + name + "/")
            plate(p, name)
            assert not errors, (name, errors[:4])
            print(name, end=" ", flush=True)
        if engine == "chromium" and w < 768:
            touch_scroll(p, visit)
            assert not errors, errors[:4]
        print("PASS", flush=True)
        p.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file", type=Path, help="also exercise this single HTML file")
    parser.add_argument("--width", type=int, choices=SIZES)
    parser.add_argument("--engine", choices=["chromium", "webkit", "firefox"], default="chromium")
    parser.add_argument("--executable", help="optional local Playwright-compatible browser")
    args = parser.parse_args()
    with sync_playwright() as pw, ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(Silent, directory=DIST)
    ) as srv:
        Thread(target=srv.serve_forever, daemon=True).start()
        chromium = args.engine == "chromium"
        engine = getattr(pw, args.engine)
        binary = args.executable or (os.getenv("CHROME_BIN") if chromium else None)
        browser = engine.launch(executable_path=binary, args=["--disable-webgl"] if chromium else [])
        print(args.engine, browser.version, flush=True)
        exercise(browser, args.engine, f"http://127.0.0.1:{srv.server_port}", args)
        if args.file:
            exercise(browser, args.engine, args.file.resolve().as_uri() + "#", args)
        browser.close()
        srv.shutdown()


if __name__ == "__main__":
    main()
