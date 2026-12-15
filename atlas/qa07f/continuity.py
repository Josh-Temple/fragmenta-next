"""Data continuity, explicit permissions and 07E regressions (R11–R14)."""
import base64
import copy
import json
from playwright.sync_api import expect
from .lab import SUBJECT, MARKER, field, fit, private, selected, settle, show, stored

OLD = "fragmenta.atlas.v1"
BOOK = "fragmenta.atlas.v2"
CURRENT = "fragmenta.studio.current.v1"
RECENT = "fragmenta.atlas.recent.v1"


def plan(p, name):
    return p.locator(f"[data-plan-{name}]")


def key(p, ident):
    return p.evaluate("k => JSON.parse(localStorage.getItem(k))", ident)


def save(room, p, name):
    show(plan(p, "name")).fill(name)
    room.press(plan(p, "save"))
    expect(plan(p, "list")).to_contain_text(name)
    saved = key(p, BOOK)
    row, = [r for r in saved["plans"] if r["name"] == name]
    return row


def decode(token):
    data = token.split("#f07=")[1]
    return json.loads(base64.urlsafe_b64decode(data + "=" * (-len(data) % 4)))


def packet(room, p):
    room.press(plan(p, "share"))
    expect(plan(p, "packet")).to_be_visible()
    url = plan(p, "url").input_value()
    raw = plan(p, "raw").input_value()
    assert url and len(url) <= 4096
    assert decode(url) == json.loads(raw)
    assert MARKER not in raw
    assert "data:image" not in raw and "blob:" not in raw
    if room.file:
        assert url.startswith("#/make/#f07=")
        url = room.doc + url
    return raw, url


def share(room):
    p = room.new()
    room.make(p)
    field(p, "subject", SUBJECT)
    field(p, "setting", MARKER)
    field(p, "finish", "bauhaus")
    field(p, "mode", "tokens")
    private(p, SUBJECT)
    assert not plan(p, "subject").is_checked() and not plan(p, "text").is_checked()
    redacted, demo = packet(room, p)
    assert SUBJECT not in redacted
    assert "personal" not in decode(demo)["settings"]["studio"]
    show(plan(p, "subject")).check()
    expect(plan(p, "packet")).to_be_hidden()
    shared, url = packet(room, p)
    assert decode(url)["settings"]["studio"]["personal"] == {"subject": SUBJECT}
    expect(plan(p, "includes")).to_contain_text(SUBJECT)
    room.capture(p, "permission")
    private(p, SUBJECT)

    receiver = room.new()
    room.make(receiver)
    field(receiver, "finish", "retro-futurism")
    local = save(room, receiver, "受取側の作業")
    before = stored(receiver)
    room.load_plan(receiver, demo)
    assert not receiver.input_value("#subject")
    assert stored(receiver) == before
    room.load_plan(receiver, url)
    expect(receiver.locator("#subject")).to_have_value(SUBJECT)
    assert receiver.input_value("#subject") == SUBJECT and receiver.input_value("#setting") == ""
    assert receiver.input_value("#finish") == "bauhaus" and receiver.input_value("#mode") == "tokens"
    assert SUBJECT in receiver.input_value("#prompt")
    assert stored(receiver) == before
    room.capture(receiver, "recipient")
    field(receiver, "c", "C-014")
    assert stored(receiver) == before, "Editing a received preview must not overwrite local work"
    room.press(plan(receiver, "adopt"))
    assert key(receiver, CURRENT) and "C-014" in json.dumps(key(receiver, CURRENT))
    assert SUBJECT not in stored(receiver)
    assert key(receiver, BOOK)["plans"] == [local]
    return {"urlLength": len(url.split(room.doc)[-1]), "defaultExcludesPrivate": True,
            "restored": ["bauhaus", "tokens", SUBJECT], "protectedUntilAdopt": True}


def archive(room, p):
    room.press(plan(p, "export"))
    expect(plan(p, "backup")).to_be_visible()
    return json.loads(plan(p, "backup").input_value())


def stage_file(p, packet):
    show(plan(p, "import")).set_input_files({
        "name": "fragmenta-library.json", "mimeType": "application/json",
        "buffer": json.dumps(packet, ensure_ascii=False).encode(),
    })
    expect(plan(p, "stage")).to_be_visible()


def paste(room, p, raw):
    show(plan(p, "paste")).fill(raw)
    room.press(plan(p, "preview"))


def transfer(room):
    p = room.new()
    room.open(p, "/entry/C-001/", "#pin")
    room.press(p.locator("#pin"))
    expect(p.locator("#pin")).to_have_attribute("aria-pressed", "true")
    room.make(p)
    field(p, "c", "C-005")
    field(p, "subject", SUBJECT)
    field(p, "setting", MARKER)
    show(plan(p, "subject")).check()
    saved = save(room, p, "海の倉庫")
    assert saved["settings"]["studio"]["personal"] == {"subject": SUBJECT}
    private(p)
    default = archive(room, p)
    safe = json.dumps(default, ensure_ascii=False)
    assert not any(t in safe for t in [MARKER, SUBJECT, "海の倉庫"])
    show(plan(p, "subjects")).check()
    show(plan(p, "names")).check()
    full = archive(room, p)
    assert full == key(p, BOOK)
    assert full["pins"] == ["C-001"] and full["plans"] == [saved]
    assert MARKER not in json.dumps(full)
    q = room.new()
    room.open(q, "/saved/", "#planLibrary")
    assert key(q, BOOK) is None
    stage_file(q, full)
    assert not key(q, BOOK), "File selection must not commit data"
    expect(plan(q, "detail")).to_contain_text(SUBJECT)
    room.capture(q, "preview")
    room.press(plan(q, "apply"))
    expect(plan(q, "list")).to_contain_text("海の倉庫")
    assert key(q, BOOK) == full
    stage_file(q, full)
    expect(plan(q, "apply")).to_be_hidden()
    expect(plan(q, "pending")).to_contain_text("重複 2")
    assert key(q, BOOK) == full
    room.press(plan(q, "open"))
    expect(q.locator("#subject")).to_have_value(SUBJECT)
    expect(q.locator("#setting")).to_have_value("")
    expect(q.locator("#c")).to_have_value("C-005")
    return {"format": [full["type"], full["version"]], "pins": full["pins"],
            "plans": len(full["plans"]), "duplicates": 2, "explicitSubject": True}


def protect(room):
    p = room.new()
    room.open(p, "/saved/", "#planLibrary")
    p.evaluate("key=>localStorage.setItem(key,JSON.stringify(['C-001','A-008']))", OLD)
    p.reload()
    expect(p.locator(".savedRow")).to_have_count(2)
    room.open(p, "/entry/P-001/", "#pin")
    room.press(p.locator("#pin"))
    expect(p.locator("#pin")).to_have_attribute("aria-pressed", "true")
    legacy = key(p, OLD)
    assert legacy == ["C-001", "A-008", "P-001"] and key(p, BOOK) is None
    room.open(p, "/saved/", "#planLibrary")
    starter = {"id": "8ad63364caea4610c2df5ada", "name": "端末にある案",
               "settings": {"studio": {"public": {"c": "C-001", "mode": "ja"}}}}
    stage_file(p, {"type": "fragmenta.library", "version": 1, "pins": legacy, "plans": [starter]})
    room.press(plan(p, "apply"))
    expect(plan(p, "list")).to_contain_text(starter["name"])
    original = key(p, BOOK)
    assert key(p, OLD) == legacy and original["plans"] == [starter] and original["pins"] == legacy
    before = stored(p)
    broken = copy.deepcopy(original)
    broken["plans"][0]["settings"]["studio"]["public"]["c"] = "C-999"
    tests = [
        [], ["A-008", ["C-001"]], ["C-999"], {"bad": 42}, {**original, "version": 99},
        {**original, "pins": [1]}, {**original, "pins": [None]}, {**original, "pins": {}},
        {**original, "plans": [starter, starter]}, broken,
        {**original, "pins": ["A-002", "P-002"], "plans": [starter, None]},
    ]
    for bad in tests:
        paste(room, p, json.dumps(bad))
        expect(plan(p, "apply")).to_be_hidden()
        if bad != []:
            assert plan(p, "feedback").inner_text()
        assert stored(p) == before, bad
    # Preview a valid addition, then break it before confirming.
    paste(room, p, '["A-002"]')
    expect(plan(p, "apply")).to_be_visible()
    paste(room, p, '{"pins":[')
    expect(plan(p, "apply")).to_be_hidden()
    assert stored(p) == before
    conflict = copy.deepcopy(original)
    conflict["plans"][0]["settings"]["studio"]["public"]["c"] = "C-002"
    stage_file(p, conflict)
    expect(plan(p, "apply")).to_be_hidden()
    expect(plan(p, "pending")).to_contain_text("同じIDに違う内容 1")
    assert stored(p) == before
    room.capture(p, "conflict")
    return {"preserved": original["pins"], "badInputs": len(tests) + 1, "sameIdConflict": 1}


def ui_state(p):
    return p.evaluate("""() => {
      const q = sel => document.querySelector(sel);
      return {lift:q('[data-param=lift]').value, bad:q('[data-bad=true]').ariaPressed,
        width:q('[data-width]').value, dark:q('[data-dark]').checked,
        reduced:q('[data-reduce]').checked, bounds:q('[data-bounds]').checked};
    }""")


def ui(room):
    p = room.new()
    entry = ".ui[data-ui=elastic-button][data-ready]"
    next_work = ".ui[data-ui=smart-skeleton][data-ready]"
    room.open(p, "/entry/elastic-button/", entry)
    cue = p.locator("[data-tune-access]" if room.width <= 925 or room.height <= 760 else "[data-tune]")
    expect(cue).to_be_visible()
    rect = cue.bounding_box()
    if room.width <= 925 and room.height >= 740:
        assert 0 <= rect["y"] and rect["y"] + rect["height"] <= room.height, rect
    room.capture(p, "discover")
    assert ui_state(p)["lift"] == "4"
    p.locator("[data-param=lift]").press("ArrowRight")
    room.press(p.locator("[data-bad=true]"))
    show(p.locator("[data-width]")).select_option("600")
    show(p.locator("[data-dark]")).check()
    show(p.locator("[data-reduce]")).check()
    if not p.locator("[data-bounds]").is_visible():
        room.press(p.locator("[data-inspect]"))
    show(p.locator("[data-bounds]")).check()
    altered = ui_state(p)
    assert altered == {"lift": "5", "width": "600", "dark": True,
                       "bad": "true", "reduced": True, "bounds": True}, altered
    room.press(p.locator(".ui-follow > a"))
    p.wait_for_selector(next_work)
    p.go_back()
    p.wait_for_selector(entry)
    assert ui_state(p) == altered, (ui_state(p), altered)
    room.capture(p, "back")
    p.go_forward()
    p.wait_for_selector(next_work)
    p.go_back()
    p.wait_for_selector(entry)
    p.reload()
    p.wait_for_selector(entry)
    assert ui_state(p) == altered
    room.press(p.locator("#pin"))
    expect(p.locator("#pin")).to_have_attribute("aria-pressed", "true")
    assert key(p, OLD) == ["elastic-button"] and key(p, BOOK) is None
    assert "項目" in p.inner_text("#notice") or "調整" in p.inner_text("#notice")
    room.open(p, "/entry/command-palette/", ".ui[data-ui=command-palette][data-ready]")
    query = p.locator("ui-work .query input")
    query.fill("文字")
    settle(p)
    for shortcut in ["Control+k", "Meta+k"]:
        query.press(shortcut)
        expect(query).to_have_value("文字")
    query.dispatch_event("compositionstart")
    query.press("Control+k")
    query.press("Enter")
    expect(query).to_have_value("文字")
    expect(query).to_be_focused()
    query.dispatch_event("compositionend")
    room.capture(p, "ime")
    query.fill(MARKER)
    private(p)
    return {"cueBottom": round(rect["y"] + rect["height"]), "backForwardReload": altered,
            "query": "文字", "ime": "composition events (not a physical IME)"}


def history(room):
    p = room.new()
    room.open(p, "/entry/C-001/", "#pin")
    assert key(p, RECENT) is None
    room.press(p.locator("#pin"))
    expect(p.locator("#pin")).to_have_attribute("aria-pressed", "true")
    before = key(p, OLD)
    assert before == ["C-001"]
    room.open(p, "/saved/", "#planLibrary")
    show(plan(p, "history")).check()
    assert key(p, RECENT) == []
    for entry in ["P-014", "C-005", "P-014"]:
        room.open(p, f"/entry/{entry}/", "#pin")
    assert key(p, RECENT) == ["P-014", "C-005"]
    room.open(p, "/saved/", "#planLibrary")
    show(plan(p, "history")).uncheck()
    assert key(p, RECENT) is None and key(p, OLD) == before
    return {"offByDefault": True, "deduplicated": ["P-014", "C-005"], "afterOff": None}


def settings(room):
    p = room.new()
    room.open(p, "/entry/elastic-button/", ".ui[data-ready]")
    p.locator("[data-param=lift]").press("ArrowRight")
    room.press(p.locator("[data-bad=true]"))
    room.press(p.locator("[data-send-ui]"))
    expect(p.locator("#studioPlans")).to_be_attached()
    field(p, "scene", "harbor")
    field(p, "mode", "tokens")
    field(p, "c", "C-002")
    original = save(room, p, "岸壁")
    attached = original["settings"]["ui"]
    assert attached["id"] == "elastic-button" and attached["values"]["lift"] == 5 and attached["bad"]
    room.press(plan(p, "clone"))
    expect(plan(p, "open")).to_have_count(2)
    room.press(plan(p, "open").first)
    field(p, "c", "C-001")
    show(plan(p, "name")).fill("三分割")
    p.once("dialog", lambda dialog: dialog.accept())
    room.press(plan(p, "update"))
    expect(plan(p, "list")).to_contain_text("三分割")
    rows = key(p, BOOK)["plans"]
    assert len(rows) == 2 and rows[0] == original and rows[1]["name"] == "三分割", rows
    for i in range(2):
        room.press(plan(p, "compare").nth(i))
    expect(plan(p, "pair").locator("table")).to_be_visible()
    room.capture(p, "two-drafts")
    fit(p)
    p.once("dialog", lambda dialog: dialog.accept())
    room.press(plan(p, "delete").first)
    expect(plan(p, "open")).to_have_count(1)
    assert key(p, BOOK)["plans"] == [original]
    room.press(plan(p, "open"))
    assert selected(p)["c"] == "C-002"
    room.press(plan(p, "context").locator("a[href*='elastic-button']"))
    expect(p.locator("[data-param=lift]")).to_have_value("5")
    expect(p.locator("[data-bad=true]")).to_have_attribute("aria-pressed", "true")
    return {"clonedEditedComparedDeleted": True, "restoredUI": attached}
