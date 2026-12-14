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
    drag(p, key, 68, start=0.22, cancel=True)
    expect(key).to_have_attribute("aria-checked", "false")
    drag(p, key, 68, start=0.22)
    expect(key).to_have_attribute("aria-checked", "true")
    drag(p, key, -18, start=0.72)
    expect(key).to_have_attribute("aria-checked", "true")
    drag(p, key, -63, start=0.76)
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
    assert float(a(".watch").inner_text().split()[0]) >= 0.50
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
    expect(second).to_have_attribute("aria-current", "location")
    h = a("#leg-1")
    active(h)
    assert 0 <= h.bounding_box()["y"] - reader.bounding_box()["y"] < 18
    assert reader.evaluate("e=>e.scrollTop>200")
    reader.press("End")
    expect(a(".toc a").last).to_have_attribute("aria-current", "location")
    reader.press("Home")
    expect(a(".toc a").first).to_have_attribute("aria-current", "location")


def readable_article(p):
    a = p.locator("ui-work").locator
    story = a(".story")
    base = story.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")
    a("button[data-mode=large-text]").click()
    size, line = story.evaluate(
        "e=>['fontSize','lineHeight'].map(k=>parseFloat(getComputedStyle(e)[k]))"
    )
    assert size > base and abs(line / size - 1.8) < 0.01
    a("button[data-mode=quote]").click()
    expect(a("blockquote")).to_be_in_viewport()
    a("button[data-mode=focus-reading]").click()
    expect(a(".running")).to_be_hidden()
    a("button[data-mode=default]").click()
    expect(a(".running")).to_be_visible()


def pricing_comparison(p):
    a = p.locator("ui-work").locator
    cards = a(".card")
    assert [x.inner_text() for x in a(".sum b").all()] == ["¥980", "¥2,480"]
    a("[value=year]").check()
    state(p, "annual")
    assert [x.inner_text() for x in a(".sum b").all()] == ["¥9,800", "¥24,800"]
    expect(cards.last).to_contain_text("4,960")
    cards.last.locator("button").click()
    expect(a(".chosen")).to_contain_text("24,800")
    a("[value=month]").check()
    expect(a(".chosen")).to_contain_text("2,480")
    expect(a(".chosen")).to_contain_text("月払い")
    left, right = [card.bounding_box() for card in cards.all()]
    assert (
        abs(left["y"] - right["y"]) < 1 and abs(left["height"] - right["height"]) < 1
    ) or left["y"] + left["height"] <= right["y"]


def release_timeline(p):
    a = p.locator("ui-work").locator
    times = a("time").evaluate_all("all=>all.map(t=>[t.dateTime,t.innerText])")
    assert times == sorted(times, reverse=True) and len(times) == 5
    assert all(i == j for i, j in times)
    a("input").check()
    state(p, "filtered")
    visible = a("li:visible")
    assert visible.count() == 2
    for row in visible.all():
        expect(row.locator("em")).to_have_text("破壊的変更")
    visible.first.locator("summary").press("Enter")
    expect(visible.first.locator("p")).to_be_visible()
    expect(visible.first.locator("p")).to_contain_text("更新前")
    a("input").uncheck()
    assert visible.count() == 5
    a("select").select_option("2.8")
    expect(visible).to_have_count(2)
    expect(a(".advice")).to_contain_text("1 件")
    a("input").check()
    expect(visible).to_have_count(1)
    expect(visible).to_contain_text("v3.0")
    a("select").select_option("3.1")
    expect(visible).to_have_count(0)
    expect(a(".none")).to_contain_text("新しい更新はありません")
    a("select").select_option("all")
    expect(visible).to_have_count(2)


def metric_summary(p):
    a = p.locator("ui-work").locator

    def check():
        numbers = [float(x.inner_text().replace(",", "")) for x in a("dd b").all()]
        days = a(".chart rect").evaluate_all(
            "bars=>bars.map(e=>Math.round(e.height.baseVal.value*800/180))"
        )
        assert numbers == [sum(days), round(sum(days) / len(days)), max(days)]
        return numbers[0]

    nov = check()
    a("input[type=range]").press("Home")
    expect(a(".daily span")).to_contain_text("710人")
    a(".compare").click()
    state(p, "positive")
    expect(a("#formula")).to_contain_text("10月は31日間")
    expected = a(".diff").first.inner_text()
    a(".stale").check()
    state(p, "stale")
    oct_count = check()
    assert f"{(nov/oct_count-1)*100:.1f}%" in expected
    a(".load").click()
    state(p, "loading")
    expect(a("dd b").first).to_have_text("—")
    state(p, "default")
    assert check() == nov


def breadcrumb_trail(p):
    a = p.locator("ui-work").locator
    expect(a("[aria-current]")).to_have_text("二枚貝")
    a(".deep").click()
    expect(a("[aria-current]")).to_have_text("赤いひだの標本")
    if a(".ellipsis").count():
        a(".ellipsis").click()
        active(a("ol a").nth(1))
        state(p, "focus")
        a(".descend").focus()
        state(p, "deep")
        expect(a(".ellipsis")).to_have_count(0)
    expect(a("li")).to_have_count(5)
    assert min(a("ol a").evaluate_all("els=>els.map(e=>e.offsetHeight)")) >= 44
    a("ol a").last.press("Enter")
    expect(a("h2")).to_have_text("北の砂浜で見つけた扇形の殻")
    expect(a("[aria-current=page]")).to_have_text(a("h2").inner_text())
    a("ol a").first.click()
    expect(a("li")).to_have_count(1)
    a(".descend").click()
    expect(a("li")).to_have_count(2)


def empty_state(p):
    a = p.locator("ui-work").locator
    expect(a(".zero")).to_be_visible()
    a("summary").press("Enter")
    state(p, "tips-open")
    a(".any").click()
    assert a("input").input_value() == "雨"
    expect(a("li")).to_have_count(1)
    a(".test").click()
    state(p, "取得中")
    state(p, "取得失敗")
    a(".retry").click()
    expect(a("li")).to_be_visible()
    assert a("input").input_value() == "雨"
    a("select").select_option("海上")
    a(".all").click()
    expect(a("li")).to_have_count(3)
    expect(a(".base span")).to_contain_text("3 件")
    a(".listen").first.click()
    expect(a(".listen").first).to_have_text("停止")
    a(".listen").first.click()
    expect(a(".listen").first).to_have_text("試聴")


def modal_dialog_drawer(p):
    a = p.locator("ui-work").locator
    edit = a(".edit")
    dialog = a("dialog")
    edit.press("Enter")
    expect(dialog).to_be_visible()
    assert dialog.evaluate("d=>d.matches(':modal')")
    expected = (
        "mobile-sheet"
        if p.viewport_size["width"] <= 480
        or p.locator("ui-work").bounding_box()["width"] <= 480
        else "modal"
    )
    state(p, expected)
    active(a("input").first)
    p.keyboard.press("ArrowDown")
    expect(a("input").last).to_be_checked()
    a(".apply").press("Tab")
    active(a(".dismiss"))
    p.keyboard.press("Shift+Tab")
    active(a(".apply"))
    p.keyboard.press("Escape")
    state(p, "closed")
    active(edit)
    expect(a(".room")).to_have_text("窓側個室")
    a(".drawer").click()
    state(p, "drawer")
    a("input").last.check()
    a(".apply").click()
    active(a(".drawer"))
    expect(a(".cost")).to_have_text("¥7,600")
    expect(a(".room")).to_have_text("内側個室")
    edit.press("Enter")
    a(".dismiss").click()
    active(edit)


def toast_notifications(p):
    a = p.locator("ui-work").locator
    a("select").select_option("warning")
    a(".mix").click()
    expect(a("[role=status]")).to_contain_text("空き容量")
    a(".close").focus()
    state(p, "paused")

    def progress():
        return a(".remaining i").evaluate("n=>n.style.transform")

    start = progress()
    p.wait_for_timeout(260)
    assert start == progress()
    a(".close").press("Enter")
    expect(a(".toast")).to_be_hidden()
    active(a(".resend"))
    a(".resend").click()
    a(".pause").click()
    state(p, "paused")
    a(".pause").click()
    state(p, "warning")
    a(".toast").hover()
    state(p, "paused")
    a("select").select_option("error")
    a(".mix").click()
    expect(a("[role=alert]")).to_contain_text("失敗")
    expect(a(".remaining")).to_be_hidden()
    a(".close").click()
    expect(a(".toast")).to_be_hidden()
    a("select").select_option("success")
    a(".mix").click()
    expect(a("[role=status]")).to_contain_text("完了")


def tabs_segmented_control(p):
    a = p.locator("ui-work").locator
    tabs = a("[role=tab]")
    tabs.first.press("ArrowRight")
    active(tabs.last)
    state(p, "tab-2")
    expect(tabs.last).to_have_attribute("aria-selected", "true")
    expect(a("#pool-1")).to_be_visible()
    expect(a("#pool-0")).to_be_hidden()
    a("input").first.press("ArrowRight")
    expect(a("input").nth(1)).to_be_checked()
    expect(a("#pool-1 strong")).to_have_text("27")
    tabs.last.press("ArrowRight")
    active(tabs.first)
    expect(a("#pool-0 strong")).to_have_text("33")
    expect(a("input").nth(1)).to_be_checked()


def filter_chips(p):
    a = p.locator("ui-work").locator
    cards = a(".list button:visible")
    terms = a(".tools button")
    assert cards.count() == 3
    terms.nth(2).press("Space")
    assert cards.count() == 1
    expect(cards.first).to_contain_text("波止場ライブ")
    terms.last.press("Space")
    expect(a(".none")).to_be_visible()
    assert cards.count() == 0
    a(".back").click()
    assert cards.count() == 1
    a(".clear").click()
    assert cards.count() == 6
    cards.last.press("Enter")
    assert cards.count() == 1
    expect(cards.first).to_contain_text("金管の昼")
    p.keyboard.press("Escape")
    assert cards.count() == 6


def before_after_slider(p):
    a = p.locator("ui-work").locator
    screen = a(".image")
    slider = a(".slider")
    slider.press("ArrowLeft")
    expect(slider).to_have_attribute("aria-valuetext", "補正前 45%、補正後 55%")
    slider.press("ArrowRight")
    width = screen.bounding_box()["width"]
    drag(p, screen, 0.3 * width)
    state(p, "before")
    assert slider.input_value() == "80"
    assert (
        abs(
            a(".bar").bounding_box()["x"]
            + a(".bar").bounding_box()["width"] / 2
            - screen.bounding_box()["x"]
            - 0.8 * width
        )
        <= 1
    )
    a(".narrow").click()
    state(p, "after")
    assert slider.input_value() == "20"
    for _ in range(6):
        slider.press("ArrowRight")
    state(p, "split")


def scroll_progress_reveal(p):
    a = p.locator("ui-work").locator
    box = a(".viewport")
    bar = a("[role=progressbar]")
    expect(bar).to_have_attribute("aria-valuenow", "0")
    a(".advance").click()
    assert box.evaluate("e=>e.scrollTop>40")
    box.evaluate("e=>e.scrollTop=(e.scrollHeight-e.clientHeight)*.55")
    expect(bar).to_have_attribute("aria-valuenow", "55")
    box.press("End")
    expect(bar).to_have_attribute("aria-valuenow", "100")
    assert box.evaluate("e=>Math.abs(e.scrollHeight-e.clientHeight-e.scrollTop)<2")
    expect(a(".end")).to_be_in_viewport()
    a(".up").click()
    expect(bar).to_have_attribute("aria-valuenow", "0")


def responsive_bento_grid(p):
    a = p.locator("ui-work").locator
    labels = a("summary")
    for i in range(labels.count()):
        labels.nth(i).press("Enter")
        expect(a("details p").nth(i)).to_be_visible()
        if i < 3:
            p.keyboard.press("Tab")
            active(labels.nth(i + 1))
    a("input").check()
    state(p, "long-copy")
    card = a("details").last
    expect(card).to_contain_text("MorningSurvey")
    assert card.evaluate(
        "n=>n.scrollWidth<=n.clientWidth+1 && n.scrollHeight<=n.clientHeight+1"
    )
    cells = labels.evaluate_all(
        "ns=>ns.map(e=>{const r=e.getBoundingClientRect();return [r.y,r.x]})"
    )
    assert cells == sorted(cells)


def file_upload_dropzone(p):
    a = p.locator("ui-work").locator
    field = a("input[type=file]")
    png = a(".slot").screenshot()
    with p.expect_file_chooser() as event:
        field.press("Enter")
    event.value.set_files(
        {"name": "カバー.png", "mimeType": "image/png", "buffer": png}
    )
    state(p, "selected")
    url = a("img").get_attribute("src")
    assert url.startswith("blob:")
    expect(a(".message")).to_contain_text("未送信")
    field.set_input_files(
        {"name": "broken.png", "mimeType": "image/png", "buffer": png[:26]}
    )
    state(p, "error")
    expect(a(".error")).to_contain_text("読めません")
    assert a("img").get_attribute("src") == url
    field.set_input_files(
        {"name": "draft.txt", "mimeType": "text/plain", "buffer": b"draft"}
    )
    expect(a(".error")).to_contain_text("形式")
    a(".large").click()
    expect(a(".error")).to_contain_text("容量超過")
    assert a("img").get_attribute("src") == url
    drop = p.evaluate_handle("""async()=>{
        const c=document.createElement('canvas');
        const file=await new Promise(r=>c.toBlob(r,'image/jpeg'));
        const dt=new DataTransfer();
        dt.items.add(new File([file],"別の表紙.jpg",{type:'image/jpeg'}));
        return dt;
    }""")
    a(".slot").dispatch_event("dragover", {"dataTransfer": drop})
    state(p, "dragover")
    a(".slot").dispatch_event("drop", {"dataTransfer": drop})
    state(p, "selected")
    expect(a(".saved")).to_contain_text("別の表紙")
    assert a("img").get_attribute("src") != url
    a(".remove").click()
    state(p, "idle")
    assert a("img").get_attribute("src") is None
    a(".sample").click()
    state(p, "selected")
    expect(a(".saved")).to_contain_text("Folio-07.png")


def glitch_text(p):
    a = p.locator("ui-work").locator
    expect(a(".type h2")).to_have_text("NOISE")
    assert a('.type [aria-hidden="true"]').count() == 2
    pause = a(".pause")
    pause.press("Space")
    state(p, "paused")
    line = a(".type span").first
    old = line.evaluate("e=>getComputedStyle(e).clipPath")
    p.wait_for_timeout(165)
    assert line.evaluate("e=>getComputedStyle(e).clipPath") == old
    a(".phase").press("Home")
    state(p, "paused")
    assert line.evaluate("e=>getComputedStyle(e).clipPath") != old
    pause.press("Space")
    state(p, "active")
    expect(a(".phase")).not_to_have_value("0")


def warm_neo_brutalist_editorial(p):
    a = p.locator("ui-work").locator
    sheet = a(".sheet")
    summary = a("summary")
    summary.focus()
    active(summary)
    state(p, "focus")
    summary.press("Enter")
    expect(a("details ul")).to_be_visible()
    expect(a("details ul")).to_contain_text("14:00")
    a("input").check()
    expect(a("h2")).to_contain_text("展覧会")
    assert sheet.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    assert sheet.evaluate("""e=>{
      const css=getComputedStyle(e),x=parseFloat(css.boxShadow.match(/[.0-9]+px/)[0]);
      const w=e.getRootNode().host.clientWidth;
      return x+e.getBoundingClientRect().right<=e.parentNode.getBoundingClientRect().right &&
       x===(w<=480?.55:1)*parseFloat(css.getPropertyValue('--shadow'));
    }""")
    summary.press("Space")
    expect(a("details ul")).not_to_be_visible()


def editorial_split_layout(p):
    a = p.locator("ui-work").locator
    note = a(".rail")
    body = a(".body")
    long = a("input")
    long.check()
    state(p, "long-text")
    expect(note).to_contain_text("DrifterPosition")
    for el in [note, body]:
        assert el.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    left = note.bounding_box()
    right = body.bounding_box()
    stacked = a(".work").evaluate("e=>e.clientWidth<=640")
    if stacked:
        assert right["y"] >= left["y"] + left["height"] and left["x"] == right["x"]
    else:
        assert right["x"] >= left["x"] + left["width"] and left["y"] == right["y"]
    long.uncheck()
    state(p, "stacked" if stacked else "desktop")
    a("summary").press("Enter")
    expect(a("details p")).to_be_visible()
    expect(a("details p")).to_contain_text("観測位置")


def inline_validation(p):
    a = p.locator("ui-work").locator
    field = a("#email")
    field.click()
    state(p, "focus")
    field.fill("umi")
    field.dispatch_event("compositionstart")
    field.press("Enter")
    state(p, "focus")
    field.dispatch_event("compositionend")
    field.press("Tab")
    state(p, "error")
    expect(a("#response")).to_contain_text("@")
    expect(field).to_have_attribute("aria-invalid", "true")
    expect(field).to_have_value("umi")
    field.fill("umi＠example.com")
    field.press("Enter")
    expect(a("#response")).to_contain_text("半角")
    field.fill("umi@example.com")
    a(".check").press("Enter")
    state(p, "valid")
    expect(field).to_have_attribute("aria-invalid", "false")
    expect(a("#response")).to_contain_text("送信はしていません")


def command_palette(p):
    a = p.locator("ui-work").locator
    field = a(".query input")
    field.click()
    field.fill("文字")
    state(p, "filtered")
    field.dispatch_event("compositionstart")
    field.press("Enter")
    state(p, "filtered")
    field.dispatch_event("compositionend")
    p.wait_for_timeout(78)
    first = a("li[aria-selected=true] b").inner_text()
    field.press("ArrowDown")
    selected = a("li[aria-selected=true] b").inner_text()
    assert selected != first
    field.press("Enter")
    state(p, "executed")
    expect(a(".paper h2")).to_have_text(selected)
    active(a(".invoke"))
    a(".invoke").press("Enter")
    state(p, "open")
    expect(a("#choices li").first.locator("b")).to_have_text(selected)
    field.fill("ZQX0")
    state(p, "empty")
    field.press("Escape")
    active(a(".invoke"))


def responsive_data_table(p):
    a = p.locator("ui-work").locator
    a(".sort").select_option("fare")
    expect(a("tbody .code").first).to_have_text("F-03")
    expect(a("thead th:has([data-sort=fare])")).to_have_attribute(
        "aria-sort", "ascending"
    )
    a(".vacant input").check()
    expect(a("tbody .code").first).to_have_text("F-05")
    r = a(".scroll")
    r.press("ArrowRight")
    state(p, "scrolled")
    for _ in range(8):
        r.press("ArrowRight")
    header = a("thead th").first
    bb = header.bounding_box()
    r.evaluate("e=>e.scrollTop=124")
    p.wait_for_timeout(100)
    assert r.evaluate("e=>e.scrollTop>0")
    assert abs(bb["y"] - header.bounding_box()["y"]) < 1
    assert abs(header.bounding_box()["x"] - r.bounding_box()["x"]) < 1
    assert r.evaluate("e=>e.scrollLeft+e.clientWidth>=e.scrollWidth-1")
    tall = a("tbody tr").first.bounding_box()["height"]
    a(".compact").click()
    assert tall > a("tbody tr").first.bounding_box()["height"]
    a(".switch").click()
    assert a(".cards li").count() == 5
    expect(a(".cards li").first).to_contain_text("白帆島")
    a(".search input").fill("遠浅")
    expect(a(".cards li")).to_contain_text("¥2,460")
    a(".switch").click()
    expect(a("tbody tr")).to_contain_text("¥2,460")
    a(".search input").fill("砂漠")
    expect(a(".none")).to_be_visible()
    a(".none button").click()
    expect(a("tbody tr")).to_have_count(7)


def kinetic_typography(p):
    a = p.locator("ui-work").locator
    h = a("h2")
    init = h.get_attribute("aria-label")
    a(".play").click()
    state(p, "paused")
    f = a(".phase").input_value()
    p.wait_for_timeout(130)
    assert f == a(".phase").input_value()
    a(".long").check()
    state(p, "long-text")
    assert len(h.get_attribute("aria-label")) > len(init) * 3
    assert a(".print").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    a(".long").uncheck()
    a(".play").press("Space")
    state(p, "playing")
    expect(a(".phase")).not_to_have_value(f)


def glass_tilt(p):
    a = p.locator("ui-work").locator
    a(".angle").press("End")
    state(p, "tilted")
    expect(a(".deg")).to_have_text("20.0°")
    a(".freeze").check()
    state(p, "paused")
    a(".home").click()
    expect(a(".deg")).to_have_text("0.0°")
    if a(".freeze").is_checked():
        a(".freeze").uncheck()
    drag(p, a(".tank"), 55, start=0.28)
    expect(a(".deg")).not_to_have_text("0.0°")


def elastic_button(p):
    a = p.locator("ui-work").locator
    key = a(".key")
    count = a(".count b")
    expect(count).to_have_text("000")
    sample = a(".signal").get_attribute("d")
    key.hover()
    p.mouse.down()
    state(p, "active")
    expect(key).to_have_attribute("data-down", "")
    p.wait_for_function("""()=>{
        const root=document.querySelector('ui-work').shadowRoot;
        return parseFloat(root.querySelector('.display strong').textContent)>1 &&
         new DOMMatrix(getComputedStyle(root.querySelector('.cap')).transform).m42>1;
    }""")
    p.mouse.up()
    expect(count).to_have_text("001")
    assert a(".signal").get_attribute("d") != sample
    for k in ["Space", "Enter", "Space"]:
        key.press(k)
    expect(count).to_have_text("004")
    p.keyboard.down("Space")
    p.keyboard.press("Escape")
    p.keyboard.up("Space")
    expect(count).to_have_text("004")
    a(".lock").check()
    state(p, "disabled")
    expect(key).to_be_disabled()
    a(".lock").uncheck()
    key.press("Enter")
    expect(count).to_have_text("005")
