"""Browser checks for the public release. Pass the local dist server's URL."""

import argparse
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

PAIRS = [
    ("swiss", "editorial"),
    ("brutalism", "neo-brutalism"),
    ("bauhaus", "constructivism"),
    ("art-deco", "retro-futurism"),
    ("vaporwave", "y2k"),
    ("minimalism", "wabi-sabi"),
]
TASKS = [
    "inline-validation",
    "empty-state",
    "responsive-data-table",
    "modal-dialog-drawer",
    "toast-notifications",
    "smart-skeleton",
]


def fit(p):
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), p.url
    # Each instance, including the one in the alternating view, owns its references.
    assert p.evaluate("""() => {
      const ids = [...document.querySelectorAll('[id]')].map(x => x.id);
      return new Set(ids).size === ids.length &&
        Array.from(document.querySelectorAll('svg')).every(svg =>
          [...svg.outerHTML.matchAll(/url\\(#([\\w-]+)\\)/g)].every(([,id]) => svg.querySelector('#'+id)));
    }"""), p.url


def evidence(el, name):
    if args.shots:
        el.screenshot(path=args.shots / (name + ".png"), animations="disabled")


def exhibition(p):
    loc = p.locator
    p.goto(args.base + "/")
    expect(loc(".sceneList a")).to_have_count(5)
    expect(loc(".sceneList a img").last).to_have_attribute("src", "/prints/4.webp")
    expect(loc("canvas")).to_have_count(0)
    directory = loc(".directory").filter(has=loc('a[href="/composition/"]'))
    assert directory.locator("a").evaluate_all("links=>links.map(a=>a.pathname)") == [
        "/composition/",
        "/angles/",
        "/poses/",
        "/styles/",
        "/ui/",
    ]
    loc(".sceneList a").last.click()
    expect(loc("h1")).to_have_text("風を切る")
    axes = [loc(f"#axis-{i}") for i in range(3)]
    assert [x.input_value() for x in axes] == ["70", "15", "3"]
    assert p.evaluate("typeof window.pose === 'function' && !window.camera && !window.sea")
    art = loc("canvas")
    before = art.evaluate("c=>c.toDataURL()")
    # A transient zero-width layout must neither reset nor rasterize the canvas.
    art.evaluate("""c=>{
      c.style.display='none';
      const toggle=document.querySelector('#compare');
      toggle.click();
      toggle.click();
      c.style.display='';
    }""")
    assert art.evaluate("c=>c.toDataURL()") == before
    axes[0].fill("0")
    axes[1].fill("100")
    axes[2].select_option("5")
    loc("#compare").tap()
    assert art.evaluate("c=>c.toDataURL()") == before
    loc("#compare").tap()
    assert [x.input_value() for x in axes] == ["0", "100", "5"]
    assert art.evaluate("c=>c.toDataURL()") != before
    loc("#reset").tap()
    # Switch back to the runner before the two other renderers have arrived.
    p.evaluate("""() => {
      const buttons=document.querySelectorAll('nav button');
      for (const i of [1,2,3]) buttons[i].click();
    }""")
    p.wait_for_function("() => !!window.camera && !!window.sea")
    expect(loc("h1")).to_have_text("風を切る")
    expect(loc("#png")).to_be_enabled()
    assert art.evaluate("c=>c.toDataURL()") == before
    print("exhibition: static cover, comparison, restore and rapid selection", flush=True)


def composition(p):
    p.goto(args.base + "/composition/")
    loc = p.locator
    trial = loc("#sampleBoat svg")
    expect(trial.first).to_be_visible()
    loc("#sampleBoat").tap(force=True)
    expect(trial.last).to_be_visible()
    loc("[data-boat]").press("Enter")
    expect(trial.last).to_be_hidden()
    paths = loc(".gallery a").evaluate_all("els=>els.map(el=>el.getAttribute('href'))")
    assert len(paths) == len(set(paths)) == 15
    assert len(loc(".choicePair a").all()) == 6
    assert all(a.get_attribute("href") in paths for a in loc(".choicePair a").all())
    fit(p)
    loc(".folioTop a[href^='/find/']").tap()
    expect(loc("#section")).to_have_value("composition")
    expect(loc("#list a")).to_have_count(15)
    loc("[name=q]").fill("三分割")
    expect(loc('#list a[href="/entry/C-001/"]')).to_be_visible()
    seen = set()
    for href in paths:
        p.goto(args.base + href)
        pair = loc(".composition .pair")
        guide, gray = loc("[name=guide]"), loc("[name=mono]")
        buttons, slider = loc(".switch button"), loc(".wipe input")
        expect(buttons.first).to_have_attribute("aria-pressed", "true")
        expect(guide).not_to_be_checked()
        original = pair.inner_html()
        guide.check()
        lines = pair.locator(".marks")
        expect(lines).to_have_count(2)
        assert lines.evaluate_all("""marks=>marks.every(m=>
          getComputedStyle(m).display!=='none' && m.querySelector('path').getTotalLength()>0)""")
        seen.add(lines.first.inner_html())
        buttons.nth(1).tap()
        expect(slider).to_have_value("0")
        expect(pair).to_have_attribute("aria-label", "B　" + pair.get_attribute("data-b"))
        gray.check()
        buttons.last.tap()
        expect(pair).to_have_css("filter", "grayscale(1)")
        assert pair.evaluate("""f=>{const [b,a]=f.querySelectorAll('svg');
          return a.getBoundingClientRect().right <= b.getBoundingClientRect().left}""")
        slider.fill("36")
        slider.press("ArrowRight")
        expect(slider).to_have_value("37")
        size = p.viewport_size
        for viewport in ({"width": size["height"], "height": size["width"]}, size):
            p.set_viewport_size(viewport)
            assert pair.evaluate("""f=>{
              const [b,a]=f.querySelectorAll('svg'), r=f.getBoundingClientRect();
              return Math.abs(f.querySelector('.cut').getBoundingClientRect().x-r.x-r.width*.37)<1 &&
                [a,b].every(svg=>Math.abs(svg.getBoundingClientRect().width-r.width)<1 &&
                  svg.getScreenCTM().a===svg.querySelector('.marks').getScreenCTM().a)
            }"""), href
        buttons.first.tap()
        guide.uncheck()
        expect(pair).to_have_css("filter", "grayscale(1)")
        gray.uncheck()
        expect(pair).to_have_css("filter", "none")
        expect(lines.first).to_have_css("display", "none")
        assert pair.inner_html() == original, href
        fit(p)
    assert len(seen) == 15
    print("composition 15 / 3 choices", flush=True)


def styles(p):
    loc = p.locator
    p.goto(args.base + "/styles/")
    expect(loc(".edition")).to_have_count(24)
    links = loc(".ticket-links a").evaluate_all(
        "els=>els.map(e=>[e.href,e.dataset.first,e.dataset.second])"
    )
    assert [(a, b) for _, a, b in links] == PAIRS
    menu = loc(".ticket-links")
    menu.locator("summary").click()
    loc("#unlabel").click()
    expect(menu).to_be_hidden()
    loc("#unlabel").click()
    first = menu.locator("a").first
    first.press("Enter")
    p.wait_for_url("**/styles/compare/**")
    p.go_back()
    expect(first).to_be_visible()
    expect(first).to_be_focused()
    for url, a, b in links:
        p.goto(url)
        buttons = loc("[data-medium]")
        expect(buttons.first).to_be_visible()
        expect(loc(".pair-side img")).to_have_count(2)
        assert not p.evaluate(
            "performance.getEntriesByType('resource').some(r=>r.name.includes('/tickets/'))"
        )
        buttons.last.tap()
        tickets = loc(".pair-side .ticket")
        expect(tickets).to_have_count(2)
        p.evaluate("document.fonts.ready")
        assert p.evaluate(
            """first=>performance.getEntriesByType('resource')
          .filter(r=>r.name.includes('/tickets/')).every(r=>r.name.endsWith('/'+first+'.mjs'))""",
            a,
        )
        for item in tickets.all():
            words = item.locator("text").all_text_contents()
            assert all(x in [word.upper() for word in words] for x in ("B", "NORTH QUAY", "19:40"))
        arts = [item.inner_html() for item in tickets.all()]
        assert arts[0] != arts[1]
        loc("[name=gray]").check()
        expect(loc(".pair-image").first).to_have_css("filter", "grayscale(1)")
        loc("#alternate").tap()
        p.keyboard.press("ArrowRight")
        expect(loc(".pair-choices button").last).to_have_attribute("aria-pressed", "true")
        fit(p)
        p.keyboard.press("Escape")
        expect(loc("#alternate")).to_be_focused()
        loc("#swap").tap()
        expect(tickets).to_have_count(2)
        assert [item.inner_html() for item in tickets.all()] == arts[::-1]
        p.reload()
        expect(tickets).to_have_count(2)
        expect(loc("[name=gray]")).to_be_checked()
        expect(loc("#direction")).to_contain_text("乗船券")
        buttons.first.tap()
        expect(loc(".pair-side img")).to_have_count(2)
        loc(".pair-side select").first.select_option("pixel-art")
        expect(buttons.first).to_be_hidden()
        expect(loc(".pair-image").first).to_have_css("filter", "none")
        expect(tickets).to_have_count(0)
        fit(p)
    print("styles 6 pairs / 12 passes", flush=True)


def ui(p):
    p.goto(args.base + "/ui/")
    expect(p.locator(".ui-tile")).to_have_count(30)
    links = p.locator("#practice-list a").evaluate_all("els=>els.map(el=>el.getAttribute('href'))")
    assert links == [f"/entry/{name}/#practice" for name in TASKS]
    for slug, link in zip(TASKS, links):
        p.goto(args.base + link)
        task = p.locator("#practice")
        find = task.locator
        expect(find(".voyage")).not_to_have_attribute("inert", "")
        expect(p.locator("[data-practice-jump]")).to_be_visible()
        watch = find("[data-watch]")
        expect(watch).not_to_be_checked()
        expect(find(".measure")).to_be_hidden()
        watch.check()
        expect(find(".measure")).to_be_visible()
        toggle = find("[data-choice]")
        restart = find("[data-restart]")
        out = find(".outcome")
        good, other = toggle.first, toggle.last
        if slug == "inline-validation":
            name, email, count = [find("#trial-" + s) for s in ("name", "email", "count")]
            name.fill("入力保持を検査")
            submit = find("[type=submit]")
            other.tap()
            submit.focus()
            submit.press("Enter")
            expect(submit).to_be_focused()
            good.tap()
            submit.tap()
            expect(email).to_be_focused()
            expect(find("[aria-invalid=true]")).to_have_count(2)
            expect(name).to_have_value("入力保持を検査")
            evidence(task, slug + "-error")
            email.fill("sora@example.com")
            submit.tap()
            expect(count).to_be_focused()
            count.fill("2")
            submit.tap()
            expect(out).to_contain_text("入力を確認")
            expect(name).to_have_value("入力保持を検査")
            assert not p.evaluate(
                "JSON.stringify([history.state,localStorage]).includes('入力保持を検査')"
            )
        if slug == "empty-state":
            expect(out).to_contain_text("0便")
            other.tap()
            find(".all-criteria button").tap()
            expect(out).to_contain_text("2便")
            restart.tap()
            good.tap()
            expect(out).to_contain_text("0便")
            find("[data-condition=pier]").tap()
            expect(find(".criteria [aria-pressed=true]")).to_have_count(2)
            expect(find(".trial input")).to_have_value("灯島")
            expect(find(".trial-sailings li:visible")).to_have_count(1)
            expect(find(".trial-sailings li:visible")).to_contain_text("F-07")
            expect(find(".measure")).to_contain_text("px")
        if slug == "responsive-data-table":
            box = find(".wide")
            th = find("tbody th").last
            start = th.bounding_box()["x"]
            find("[data-scroll-end]").tap()
            expect(find("[data-scroll-end]")).to_contain_text("戻る")
            pos = box.evaluate("el=>el.scrollLeft")
            assert pos > 100 and abs(th.bounding_box()["x"] - start) < 1
            expect(find("tbody td").last).to_have_text("8席")
            # At the end of the scroll, the pier heading must clear the pinned cell.
            assert box.evaluate("""el=>{
              const cells=el.querySelectorAll('thead th');
              return cells[3].getBoundingClientRect().left + 1 >= cells[0].getBoundingClientRect().right;
            }""")
            other.tap()
            assert th.bounding_box()["x"] < start - 100 and box.evaluate("el=>el.scrollLeft") == pos
            evidence(task, slug + "-lost")
            good.tap()
            assert abs(th.bounding_box()["x"] - start) < 1
        if slug == "modal-dialog-drawer":
            for btn in find("[data-open]").all():
                for esc in (True, False):
                    btn.tap()
                    find('[value="2B"]').check()
                    if esc:
                        p.keyboard.press("Escape")
                    else:
                        find("[data-cancel]").tap()
                    expect(btn).to_be_focused()
                    expect(find(".seat-read strong")).to_have_text("2A")
                    expect(find("dialog")).to_be_hidden()
            evidence(task, slug + "-cancel")
            other.tap()
            btn.tap()
            find('[value="2C"]').check()
            find("[data-accept]").tap()
            expect(find(".seat-read")).to_be_focused()
            expect(find(".seat-read strong")).to_have_text("2C")
        if slug == "toast-notifications":
            notice = find(".alert-strip")
            revoke, restore = find("[data-revoke]"), find("[data-restore]")
            other.tap()
            revoke.tap()
            find("[data-hide]").tap()
            restore.tap()
            find("[data-undo-notice]").tap()
            expect(revoke).to_be_visible()
            good.tap()
            revoke.tap()
            expect(notice).to_be_visible()
            expect(notice).to_be_hidden(timeout=8000)
            expect(restore).to_be_visible()
            evidence(task, slug + "-timeout")
            restore.tap()
            expect(find(".booking strong")).to_have_text("受付済み")
        if slug == "smart-skeleton":
            select = find("select")
            select.select_option("am")
            find("[data-fail]").tap()
            expect(find(".skeleton")).to_be_visible()
            other.tap()
            expect(find(".trial-sailings")).to_be_hidden()
            good.tap()
            retry = find("[data-retry]")
            expect(retry).to_be_visible()
            expect(select).to_have_value("am")
            evidence(task, slug + "-error")
            retry.tap()
            expect(out).to_contain_text("4便")
            expect(find(".trial-sailings li:visible")).to_have_count(4)
            expect(select).to_have_value("am")
            find("[data-fail]").tap()
            find("[data-slow]").tap()
            expect(out).to_contain_text("4便")
            expect(retry).to_be_hidden()
        fit(p)
        evidence(task, slug)
        find("summary").tap()
        steps = find("[data-steps]")
        assert "入力保持を検査" not in steps.input_value()
        assert "通信・予約なし" in steps.input_value()
        find("[data-copy-steps]").tap()
        status = find(".task-check [role=status]")
        expect(status).not_to_be_empty()
        if "選択" in status.inner_text():
            assert steps.evaluate("el=>el.selectionStart===0 && el.selectionEnd===el.value.length")
        assert find("[aria-pressed=true][data-choice]").inner_text() in steps.input_value()
        restart.tap()
        print("UI", slug, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base", nargs="?", default="http://127.0.0.1:3100")
    parser.add_argument("--engine", choices=["chromium", "webkit", "firefox"], default="chromium")
    parser.add_argument("--width", type=int, default=390)
    parser.add_argument("--shots", type=Path)
    parser.add_argument("--only", choices=["exhibition", "composition", "styles", "ui"])
    args = parser.parse_args()
    args.base = args.base.rstrip("/")
    with sync_playwright() as pw:
        engine = getattr(pw, args.engine)
        browser = engine.launch(
            executable_path=os.getenv("CHROME_BIN")
            if args.engine == "chromium"
            else engine.executable_path
        )
        page = browser.new_page(
            viewport={"width": args.width, "height": 844},
            has_touch=True,
            reduced_motion="reduce",
            locale="ja-JP",
        )
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
        page.on(
            "request",
            lambda r: (
                errors.append(r.method + " " + r.url)
                if r.method != "GET" or r.url.startswith("http") and not r.url.startswith(args.base + "/")
                else None
            ),
        )
        page.set_default_timeout(9000)
        for check in (exhibition, composition, styles, ui):
            if args.only in (None, check.__name__):
                check(page)
                assert not errors, errors[:4]
        browser.close()
