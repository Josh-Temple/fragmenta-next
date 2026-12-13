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



def smart_skeleton(p):
    a = p.locator("ui-work").locator
    a(".delay").press("Home")
    pause = a(".pause")
    pause.click()
    state(p, "paused")
    before = a(".watch").inner_text()
    p.wait_for_timeout(550)
    assert a(".watch").inner_text() == before
    pause.click()
    state(p, "loaded")
    expect(a(".watch")).to_contain_text("移動 0 px")
    assert float(a(".watch").inner_text().split()[0]) >= .50
    a(".style").select_option("spin")
    expect(a(".spinner")).to_be_visible()
    state(p, "loaded")
    expect(a(".watch")).to_contain_text("移動 0 px")
    a(".result").select_option("fail")
    state(p, "取得失敗")
    expect(a(".problem")).to_contain_text("届きません")
    a(".again").click()
    state(p, "loaded")
    a(".result").select_option("none")
    state(p, "0 件")
    a(".result").select_option("ok")
    state(p, "loaded")
    expect(a(".photo img")).to_be_visible()



def native_faq(p):
    a = p.locator("ui-work").locator
    rows, questions = a("details"), a("summary")
    assert rows.count() == 4
    assert min(questions.evaluate_all("els=>els.map(e=>e.offsetHeight)")) >= 44
    questions.nth(1).press("Enter")
    expect(a("details[open]")).to_have_count(2)
    expect(rows.nth(1)).to_contain_text("1,580")
    questions.first.press("Space")
    expect(a("details[open]")).to_have_count(1)
    expect(rows.first.locator("p")).not_to_be_visible()
    expect(rows.nth(1).locator("p")).to_be_visible()


def article_table_of_contents(p):
    a = p.locator("ui-work").locator
    reader = a(".reader")
    second = a(".toc a").nth(1)
    second.press("Enter")
    expect(second).to_have_attribute("aria-current","location")
    h = a("#leg-1")
    active(h)
    assert 0 <= h.bounding_box()["y"] - reader.bounding_box()["y"] < 18
    assert reader.evaluate("e=>e.scrollTop>200")
    reader.press("End")
    expect(a(".toc a").last).to_have_attribute("aria-current","location")
    reader.press("Home")
    expect(a(".toc a").first).to_have_attribute("aria-current","location")


def readable_article(p):
    a = p.locator("ui-work").locator
    story = a(".story")
    base = story.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")
    a("button[data-mode=large-text]").click()
    size, line = story.evaluate("e=>['fontSize','lineHeight'].map(k=>parseFloat(getComputedStyle(e)[k]))")
    assert size > base and abs(line/size-1.8)<.01
    a("button[data-mode=quote]").click()
    expect(a("blockquote")).to_be_in_viewport()
    a("button[data-mode=focus-reading]").click()
    expect(a(".running")).to_be_hidden()
    a("button[data-mode=default]").click()
    expect(a(".running")).to_be_visible()



def pricing_comparison(p):
    a = p.locator("ui-work").locator
    cards = a(".card")
    assert [x.inner_text() for x in a(".sum b").all()] == ["¥980","¥2,480"]
    a("[value=year]").check()
    state(p,"annual")
    assert [x.inner_text() for x in a(".sum b").all()] == ["¥9,800","¥24,800"]
    expect(cards.last).to_contain_text("4,960")
    cards.last.locator("button").click()
    expect(a(".chosen")).to_contain_text("24,800")
    a("[value=month]").check()
    expect(a(".chosen")).to_contain_text("2,480")
    expect(a(".chosen")).to_contain_text("月払い")
    left,right=[card.bounding_box() for card in cards.all()]
    assert (abs(left["y"]-right["y"])<1 and abs(left["height"]-right["height"])<1) or left["y"]+left["height"]<=right["y"]


def release_timeline(p):
    a = p.locator("ui-work").locator
    times = a("time").evaluate_all("all=>all.map(t=>[t.dateTime,t.innerText])")
    assert times == sorted(times, reverse=True) and len(times)==5
    assert all(i==j for i,j in times)
    a("input").check()
    state(p,"filtered")
    visible = a("li:visible")
    assert visible.count()==2
    for row in visible.all():
        expect(row.locator("em")).to_have_text("破壊的変更")
    visible.first.locator("summary").press("Enter")
    expect(visible.first.locator("p")).to_be_visible()
    expect(visible.first.locator("p")).to_contain_text("更新前")
    a("input").uncheck()
    assert visible.count()==5


def metric_summary(p):
    a = p.locator("ui-work").locator
    def check():
        numbers=[float(x.inner_text().replace(",","")) for x in a("dd b").all()]
        days=a(".chart rect").evaluate_all("bars=>bars.map(e=>Math.round(e.height.baseVal.value*800/180))")
        assert numbers==[sum(days),round(sum(days)/len(days)),max(days)]
        return numbers[0]
    nov=check()
    a("input[type=range]").press("Home")
    expect(a(".daily span")).to_contain_text("710人")
    a(".compare").click()
    state(p,"positive")
    expect(a("#formula")).to_contain_text("10月は31日間")
    expected=a(".diff").first.inner_text()
    a(".stale").check()
    state(p,"stale")
    oct_count=check()
    assert f"{(nov/oct_count-1)*100:.1f}%" in expected
    a(".load").click()
    state(p,"loading")
    expect(a("dd b").first).to_have_text("—")
    state(p,"default")
    assert check()==nov



def breadcrumb_trail(p):
    a=p.locator("ui-work").locator
    expect(a("[aria-current]")).to_have_text("二枚貝")
    a(".deep").click()
    expect(a("[aria-current]")).to_have_text("赤いひだの標本")
    if a(".ellipsis").count():
        a(".ellipsis").click()
        active(a("ol a").nth(1))
    expect(a("li")).to_have_count(5)
    assert min(a("ol a").evaluate_all("els=>els.map(e=>e.offsetHeight)"))>=44
    a("ol a").last.press("Enter")
    expect(a("h2")).to_have_text("北の砂浜で見つけた扇形の殻")
    expect(a("[aria-current=page]")).to_have_text(a("h2").inner_text())
    a("ol a").first.click()
    expect(a("li")).to_have_count(1)
    a(".descend").click()
    expect(a("li")).to_have_count(2)


def empty_state(p):
    a=p.locator("ui-work").locator
    expect(a(".zero")).to_be_visible()
    a("summary").press("Enter")
    state(p,"tips-open")
    a(".any").click()
    assert a("input").input_value()=="雨"
    expect(a("li")).to_have_count(1)
    a(".test").click()
    state(p,"取得中")
    state(p,"取得失敗")
    a(".retry").click()
    expect(a("li")).to_be_visible()
    assert a("input").input_value()=="雨"
    a("select").select_option("海上")
    a(".all").click()
    expect(a("li")).to_have_count(3)
    expect(a(".base span")).to_contain_text("3 件")
    a(".listen").first.click()
    expect(a(".listen").first).to_have_text("停止")
    a(".listen").first.click()
    expect(a(".listen").first).to_have_text("試聴")

