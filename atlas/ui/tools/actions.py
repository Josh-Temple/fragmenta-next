"""User-facing acceptance paths for the same studies in three delivery formats.

Only DOM, screen geometry, focus, CSS, native keyboard and pointer actions are
used here. The exported document does not need a test API or the gallery shell.
"""
from playwright.sync_api import expect


def state(page, value):
    expect(page.locator("ui-work")).to_have_attribute("data-state", value)


def active(element):
    assert element.evaluate("node=>node.getRootNode().activeElement===node")


def drag(p, element, dx, dy=0, start=0.5, cancel=False):
    element.scroll_into_view_if_needed()
    rect = element.bounding_box()
    x, y = rect["x"] + rect["width"] * start, rect["y"] + rect["height"] / 2
    p.mouse.move(x, y)
    p.mouse.down()
    p.mouse.move(x + dx, y + dy, steps=6)
    if cancel:
        p.keyboard.press("Escape")
    p.mouse.up()


def fluid_toggle(p):
    a = p.locator("ui-work").locator
    key = a(".switch")
    expect(key).to_have_attribute("aria-checked", "false")
    key.press("Space")
    expect(key).to_have_attribute("aria-checked", "true")
    expect(a(".readout")).to_contain_text("点灯")
    key.press("Enter")
    expect(key).to_have_attribute("aria-checked", "false")
    drag(p, key, 68, start=.22, cancel=True)
    expect(key).to_have_attribute("aria-checked", "false")
    drag(p, key, 68, start=.22)
    expect(key).to_have_attribute("aria-checked", "true")
    drag(p, key, -18, start=.72)
    expect(key).to_have_attribute("aria-checked", "true")
    drag(p, key, -63, start=.76)
    expect(key).to_have_attribute("aria-checked", "false")
    key.click()
    expect(key).to_have_attribute("aria-checked", "true")
    expect(a(".readout")).to_contain_text("点灯")


def aurora_gradient(p):
    a = p.locator("ui-work").locator
    if not a(".pause").is_disabled():
        a(".pause").check()
        state(p, "paused")
    def picture():
        return a("canvas").evaluate("e=>e.toDataURL()")
    saved = picture()
    ratio = float(a(".ratio b").inner_text().split()[0])
    assert ratio >= 4.5, ratio
    p.wait_for_timeout(170)
    assert picture() == saved
    a(".contrast").check()
    assert picture() != saved
    assert float(a(".ratio b").inner_text().split()[0]) > ratio
    a(".contrast").uncheck()
    assert picture() == saved
    if not a(".pause").is_disabled():
        a(".pause").uncheck()
        state(p, "active")
        p.wait_for_timeout(300)
        assert picture() != saved


def morph_fab(p):
    a = p.locator("ui-work").locator
    key = a(".add")
    options = a(".tray button")
    x = key.bounding_box()["x"]
    key.press("Enter")
    active(options.first)
    expect(key).to_have_attribute("aria-expanded", "true")
    p.keyboard.press("ArrowDown")
    active(options.nth(1))
    p.keyboard.press("Escape")
    active(key)
    expect(key).to_have_attribute("aria-expanded", "false")
    assert a(".tray").evaluate("e=>e.inert")
    key.click()
    key.click()
    expect(key).to_have_attribute("aria-expanded", "false")
    key.press("Space")
    p.keyboard.press("End")
    active(options.last)
    p.keyboard.press("Enter")
    active(key)
    expect(a(".explain")).to_contain_text("甲板の写真")
    assert abs(key.bounding_box()["x"] - x) < 1


def ai_chat_interface(p):
    a = p.locator("ui-work").locator
    log, field = a(".messages"), a("textarea")
    a(".clear").click()
    state(p, "empty")
    field.fill("遠浅島")
    field.dispatch_event("compositionstart")
    field.press("Enter")
    state(p, "empty")
    field.dispatch_event("compositionend")
    p.wait_for_timeout(80)
    field.press("Enter")
    state(p, "streaming")
    expect(a(".writing .words")).to_contain_text("遠浅島")
    a(".stop").click()
    expect(a(".status")).to_contain_text("停止")
    amount = a(".words").last.inner_text()
    p.wait_for_timeout(170)
    assert a(".words").last.inner_text() == amount
    a(".retry").click()
    state(p, "streaming")
    state(p, "idle")
    expect(a(".words").last).to_contain_text("09:55")
    assert a(".person").count() == 1
    a(".copy").last.click()
    expect(a(".status")).to_contain_text("コピー")
    a(".fail").check()
    field.fill("朝 <i>test</i>")
    a(".send").click()
    state(p, "error")
    expect(a(".person .words").last).to_have_text("朝 <i>test</i>")
    assert a(".person i").count() == 0
    a(".retry").click()
    state(p, "streaming")
    state(p, "idle")
    expect(a(".words").last).to_contain_text("07:15")
    a(".long").click()
    expect(a(".writing .words")).to_contain_text("灯島")
    assert log.evaluate("e=>e.scrollTop>30")
    log.evaluate("e=>e.scrollTop=0")
    expect(a(".jump")).to_be_visible()
    p.wait_for_timeout(360)
    assert log.evaluate("e=>e.scrollTop<2")
    a(".jump").click()
    assert log.evaluate("e=>e.scrollTop>30")
    a(".stop").click()
    a(".clear").click()
    state(p, "empty")
    assert a(".words").count() == 0

