"""Entrypoint, recovery and navigation exercises for both versions of the atlas."""

from playwright.sync_api import expect
from . import actions, access

INDEX = ("gallery", "gallery-offline", "axe-gallery", "faq-static", "table-static")


def visit(p, cfg, suite, items):
    if suite == "table-static":
        # No deferred module required for reading rows on first paint.
        p.goto(cfg.base + "/entry/responsive-data-table/")
        assert not p.locator("[data-ready]").count()
        rows = p.locator("ui-work tbody tr")
        expect(rows).to_have_count(7)
        expect(rows.first).to_be_visible()
        expect(rows.last).to_contain_text("19:40")
        expect(rows.nth(1)).to_contain_text("遠浅島・海洋自然観察センター前")
        expect(rows.nth(1)).to_contain_text("¥2,460")
        expect(rows.nth(1)).to_contain_text("09:55")
        return {"withoutScript": True, "departures": rows.count()}
    if suite == "faq-static":
        p.goto(cfg.base + "/entry/native-faq/")
        assert not p.locator("[data-ready]").count()
        actions.native_faq(p)
        return {"withoutScript": True}
    offline = suite == "gallery-offline"
    p.goto(cfg.offline.resolve().as_uri() if offline else cfg.base + "/ui/")
    p.wait_for_selector(".ui-index[data-ready]")
    expect(p.locator("h1")).to_have_text("UIパターン図鑑")
    p.evaluate("document.fonts.ready")
    if suite == "axe-gallery":
        return {"light": access.axe(p), "dark": access.axe(p, True)}
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    expect(p.locator("ui-work")).to_have_count(1)
    loaded = p.evaluate("""()=>performance.getEntriesByType('resource').map(e=>e.name)
                              .filter(h=>h.includes('/ui/works/'))""")
    if offline:
        assert not loaded
    else:
        assert loaded == [cfg.base + "/ui/works/elastic-button.mjs"], loaded
    p.locator("ui-work .key").press("Space")
    expect(p.locator("[data-invite]")).to_contain_text("続けて")
    expect(p.locator("ui-work .count b")).to_have_text("001")
    p.locator("[data-shelf]").press("Enter")
    expect(p.locator(".ui-shelf h2")).to_be_focused()
    assert p.locator(".ui-shelf h2").bounding_box()["y"] < 45
    tiles = p.locator(".ui-tile:visible")
    expect(tiles).to_have_count(30)
    assert tiles.evaluate_all("items=>items.map(t=>t.dataset.key)") == list(items)
    assert p.locator(".ui-tile img").evaluate_all("""async imgs=>{
      await Promise.all(imgs.map(i=>{i.loading='eager';return i.decode()}));
      return imgs.every(i=>i.naturalWidth===720&&i.naturalHeight===504)
    }""")
    seen = set()
    counts = {}
    for route in ["input", "find", "read", "wait", "move"]:
        p.locator(f'[data-route="{route}"]').click()
        expect(p.locator(f'[data-route="{route}"]')).to_have_attribute(
            "aria-pressed", "true"
        )
        keys = tiles.evaluate_all("els=>els.map(t=>t.dataset.key)")
        assert keys and not set(keys) & seen
        seen.update(keys)
        counts[route] = len(keys)
        expect(p.locator("[data-count]")).to_have_text(str(len(keys)) + "作")
    assert seen == set(items)
    field = p.locator(".ui-search input")
    field.fill("qz4629")
    expect(tiles).to_have_count(0)
    expect(p.locator("[data-none]")).to_be_visible()
    p.locator("[data-undo]").press("Enter")
    expect(field).to_be_focused()
    expect(tiles).to_have_count(30)
    # A composing input event must not prematurely remove matches.
    field.evaluate("""e=>{
       e.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
       e.value='ゆらすqz4629';
       e.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));
    }""")
    expect(tiles).to_have_count(30)
    field.evaluate("""e=>{
       e.value='入力欄';
       e.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}));
    }""")
    expect(p.locator('.ui-tile[data-key="inline-validation"]')).to_be_visible()
    assert 1 <= tiles.count() < 30
    field.fill("ＥＬＡＳＴＩＣ　コード")
    expect(tiles).to_have_count(1)
    expect(tiles.first).to_have_attribute("data-key", "elastic-button")
    field.fill("")
    p.locator('[data-route="move"]').click()
    field.fill("ガラス")
    card = p.locator('.ui-tile[data-key="glass-tilt"]')
    expect(card).to_be_visible()
    card.focus()
    card.press("Enter")
    p.wait_for_selector('.ui-detail[data-ui="glass-tilt"][data-ready]')
    p.locator("#pin").click()
    if p.locator("#pin").get_attribute("aria-pressed") == "true":
        expect(p.locator("#notice")).to_contain_text("保存しました")
        p.locator("#pin").click()
        expect(p.locator("#pin")).to_have_attribute("aria-pressed", "false")
    else:
        assert offline
        expect(p.locator("#notice")).to_contain_text("保存できません")
    p.go_back()
    p.wait_for_selector(".ui-index[data-ready]")
    expect(field).to_have_value("ガラス")
    expect(p.locator('[data-route="move"]')).to_have_attribute("aria-pressed", "true")
    expect(card).to_be_focused()
    expect(card).to_be_in_viewport()
    p.locator(".ui-go").click()
    p.wait_for_selector('.ui-detail[data-ui="elastic-button"][data-ready]')
    expect(p.locator("ui-work .count b")).to_have_text("000")
    p.locator(".ui-folio div a").last.click()
    p.wait_for_selector('.ui-detail[data-ui="smart-skeleton"][data-ready]')
    p.locator(".ui-folio div a").first.click()
    p.wait_for_selector('.ui-detail[data-ui="elastic-button"][data-ready]')
    p.locator("ui-work .key").press("Enter")
    expect(p.locator("ui-work .count b")).to_have_text("001")
    return {"routes": counts, "modules": loaded}


def delay_activation(route):
    """Hold only the local UI module. Fonts and static HTML can paint normally."""
    module = route.fetch()
    gate = "await new Promise(resolve => { window.startUI = resolve; });\n"
    route.fulfill(response=module, body=gate + module.text())


def activation(p, url, slug):
    """Compare the same work before and after JS, without relying on network speed."""
    p.goto(url)
    p.wait_for_function("typeof window.startUI === 'function'")
    p.evaluate("document.fonts.ready")
    host = p.locator("ui-work")
    expect(host).to_be_visible()
    assert not p.locator(".ui[data-ready]").count()
    if slug == "metric-summary":
        expect(host.locator("dd b").first).to_have_text("16,353")
        expect(host.locator(".chart rect")).to_have_count(30)
    if slug == "breadcrumb-trail":
        expect(host.locator("ol [aria-current]")).to_have_text("二枚貝")
        expect(host.locator(".card p")).not_to_be_empty()
    if slug == "responsive-data-table":
        expect(host.locator("tbody tr")).to_have_count(7)
    if slug == "filter-chips":
        expect(host.locator(".list button:visible")).to_have_count(3)
        expect(host.locator(".info span")).to_contain_text("3 / 6")
    before = host.bounding_box()
    p.evaluate("window.startUI()")
    p.wait_for_selector(".ui-detail[data-ready]")
    p.evaluate("""async()=>{
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    }""")
    after = host.bounding_box()
    changes = {k: after[k] - v for k, v in before.items()}
    assert abs(changes["height"]) <= 1, (slug, before, after)
    return {
        "startHeight": before["height"],
        "endHeight": after["height"],
        "change": changes,
    }
