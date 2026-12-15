"""Chromium touch input on a mobile viewport. No physical device is attached."""

from playwright.sync_api import expect

from .actions import state


def exercise(p, cfg):
    cdp = p.context.new_cdp_session(p)
    assert p.evaluate("navigator.maxTouchPoints>0")

    def open_work(slug):
        p.goto(cfg.base + "/entry/" + slug + "/")
        p.wait_for_selector(".ui-detail[data-ready]")
        p.evaluate("document.fonts.ready")
        return p.locator("ui-work").locator

    def dispatch(kind, x=None, y=None):
        pts = (
            []
            if x is None
            else [{"x": x, "y": y, "id": 0, "radiusX": 4, "radiusY": 4, "force": 0.65}]
        )
        cdp.send(
            "Input.dispatchTouchEvent", {"type": "touch" + kind, "touchPoints": pts}
        )

    def centre(el, fraction=0.5):
        el.evaluate("e=>e.scrollIntoView({block:'center'})")
        p.wait_for_timeout(90)
        r = el.bounding_box()
        return r["x"] + r["width"] * fraction, r["y"] + r["height"] / 2

    def drag(el, dx, dy=0, fraction=0.5, cancel=False):
        x, y = centre(el, fraction)
        start = p.evaluate("scrollY")
        dispatch("Start", x, y)
        for i in range(1, 9):
            dispatch("Move", x + dx * i / 8, y + dy * i / 8)
        dispatch("Cancel" if cancel else "End")
        if dy and abs(dy) > abs(dx):
            p.wait_for_function("s=>scrollY>s+18", arg=start)
        else:
            assert abs(start - p.evaluate("scrollY")) < 4
        p.wait_for_timeout(150)

    a = open_work("elastic-button")
    key = a(".key")
    x, y = centre(key)
    dispatch("Start", x, y)
    state(p, "active")
    expect(key).to_have_attribute("data-down", "")
    p.wait_for_timeout(180)
    assert float(a(".display strong").inner_text().split()[0]) > 1
    dispatch("End")
    expect(a(".count b")).to_have_text("001")
    for _ in range(3):
        key.tap()
    expect(a(".count b")).to_have_text("004")
    drag(key, 0, -94)
    expect(a(".count b")).to_have_text("004")
    p.locator("[data-tune]").tap()
    slider = p.locator("[data-tune-range]")
    drag(slider, 49, fraction=0.34)
    assert float(slider.input_value()) > 4
    p.locator("[data-reset]").tap()
    expect(slider).to_have_value("4")

    a = open_work("fluid-toggle")
    switch = a(".switch")
    drag(switch, 60, fraction=0.23, cancel=True)
    expect(switch).to_have_attribute("aria-checked", "false")
    drag(switch, 68, fraction=0.19)
    expect(switch).to_have_attribute("aria-checked", "true")
    drag(switch, 0, -105)
    expect(switch).to_have_attribute("aria-checked", "true")
    switch.tap()
    expect(switch).to_have_attribute("aria-checked", "false")
    expect(a(".readout")).to_contain_text("消灯")

    a = open_work("before-after-slider")
    frame = a(".image")
    drag(frame, 70, cancel=True)
    expect(a(".slider")).to_have_value("50")
    drag(frame, 70)
    result = float(a(".slider").input_value())
    assert result > 50
    drag(frame, 2, -103)
    assert result == float(a(".slider").input_value())

    a = open_work("glass-tilt")
    tank = a(".tank")
    tank.tap()
    state(p, "idle")
    drag(tank, 0, -90)
    state(p, "idle")
    drag(tank, 91, 16, 0.31)
    state(p, "tilted")
    earlier = a(".deg").inner_text()
    assert earlier != "0.0°"
    drag(tank, -61, fraction=0.6, cancel=True)
    expect(a(".deg")).to_have_text(earlier)
    a(".home").tap()
    expect(a(".deg")).to_have_text("0.0°")

    a = open_work("responsive-data-table")
    table = a(".scroll")
    drag(table, -135, 0, 0.7)
    assert table.evaluate("e=>e.scrollLeft>40")
    assert abs(a("thead th").first.bounding_box()["x"] - table.bounding_box()["x"]) < 2
    a(".switch").tap()
    expect(a(".cards li").first).to_be_visible()

    a = open_work("morph-fab")
    key = a(".add")
    key.tap()
    expect(key).to_have_attribute("aria-expanded", "true")
    key.tap()
    expect(key).to_have_attribute("aria-expanded", "false")
    expect(a(".tray button").first).not_to_be_focused()
    key.tap()
    a(".tray button").last.tap()
    expect(a(".explain")).to_contain_text("甲板の写真")

    a = open_work("command-palette")
    field = a(".query input")
    field.tap()
    # Drive the browser's composition pipeline. A desktop/mobile Japanese
    # keyboard's suggestion strip and the physical confirm key are not tested.
    cdp.send(
        "Input.imeSetComposition",
        {"text": "もじ", "selectionStart": 2, "selectionEnd": 2},
    )
    expect(field).to_have_value("もじ")
    field.press("Enter")
    state(p, "open")
    cdp.send("Input.insertText", {"text": "文字"})
    expect(field).to_have_value("文字")
    state(p, "filtered")
    p.wait_for_timeout(85)
    selected = a("li[aria-selected=true]")
    title = selected.locator("b").inner_text()
    selected.tap()
    expect(a(".paper h2")).to_have_text(title)
    state(p, "executed")
    cdp.detach()
    return {"horizontal": 4, "vertical": 4, "cancel": 3, "ime": "Chromium composition"}
