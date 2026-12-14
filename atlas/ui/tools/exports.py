"""Download real files through the UI and verify them in independent pages."""

import json
import re

from playwright.sync_api import expect

SUFFIX = {
    "full": ".standalone.html",
    "html": ".html",
    "css": ".css",
    "js": ".js",
    "json": ".json",
    "ai": "-instructions.txt",
    "notes": "-notes.txt",
}
SENTINEL = "private-7B9-sample"


def get(p, key):
    return p.locator(f":light(.ui [data-{key}])")


def text(p, kind):
    area = get(p, "code")
    get(p, "format").select_option(kind)
    expect(area).to_have_attribute("aria-busy", "false")
    content = area.input_value()
    assert content and SENTINEL not in content
    assert "undefined" not in content if kind in ("ai", "notes", "json") else True
    return content


def save(p, directory, slug, kind):
    content = text(p, kind)
    with p.expect_download() as d:
        get(p, "download").click()
    path = directory / (slug + SUFFIX[kind])
    assert d.value.suggested_filename == path.name
    d.value.save_as(path)
    assert path.read_text() == content
    return content


def privacy(p, slug):
    a = p.locator("ui-work").locator
    if slug == "inline-validation":
        a("#email").fill(SENTINEL + "@example.com")
        a(".check").click()
    elif slug == "ai-chat-interface":
        a("textarea").fill(SENTINEL)
        a(".send").click()
        a(".stop").click()
        expect(a(".person .words").last).to_have_text(SENTINEL)
    elif slug == "file-upload-dropzone":
        a("input[type=file]").set_input_files(
            {
                "name": SENTINEL + ".png",
                "mimeType": "image/png",
                "buffer": a(".slot").screenshot(),
            }
        )
        expect(a(".saved")).to_contain_text(SENTINEL)


def copied(p):
    # An explicit denial and a successful stub make the two branches
    # reproducible without overwriting the developer's system clipboard.
    p.evaluate("""() => {
        Object.defineProperty(navigator, 'clipboard',{
            configurable:true,
            value:{writeText:async text=>{
                if (!window.allow) throw new DOMException('denied','NotAllowedError');
                window.pasted=text;
            }}
        })
    }""")
    get(p, "copy").click()
    expect(get(p, "result")).to_contain_text("許可されません")

    def selected_all():
        return get(p, "code").evaluate(
            "e=>e.value.length>0&&e.selectionStart===0&&e.selectionEnd===e.value.length"
        )

    assert selected_all()
    get(p, "select").click()
    assert selected_all()
    p.evaluate("window.allow=true")
    get(p, "copy").click()
    expect(get(p, "result")).to_contain_text("コピーしました")
    assert p.evaluate("window.pasted") == get(p, "code").input_value()


def export(p, item, directory):
    slug = item["id"]
    directory.mkdir(exist_ok=True, parents=True)
    privacy(p, slug)
    get(p, "take").click()
    content = {key: save(p, directory, slug, key) for key in SUFFIX}
    expect(get(p, "font-warning")).to_be_empty()
    for part in ("full", "html"):
        data = content[part]
        assert "data:font/woff2;base64" in data
        assert "SIL OPEN FONT LICENSE Version 1.1" in data
        assert "/styles/fonts/" not in data
    for part in ("full", "html", "css", "js", "notes", "json"):
        assert "Copyright (c) 2026 Josh Temple" in content[part]
        assert "旧版" in content[part]
    assert "connect-src 'none'" in content["full"]
    assert 'src="./' + slug + '.js"' in content["html"]
    assert 'href="./' + slug + '.css"' in content["html"]
    for s in item["states"]:
        assert s["label"] in content["ai"]
    cfg = json.loads(content["json"])
    assert cfg["id"] == slug and not cfg["changes"]
    assert (
        cfg["states"] == item["states"] and cfg["rights"]["catalog"] == item["rights"]
    )
    assert cfg["settings"]["values"] == {
        c["key"]: c["default"] for c in cfg["controls"]
    }
    assert item["checks"] in content["ai"] and item["checks"] in content["notes"]
    assert item["comparison"]["goodReason"] in content["ai"]
    if slug == "elastic-button":
        copied(p)
    # Change every parameter by one step from the default via the keyboard.
    settings = p.locator("details.ui-settings")
    settings.locator("summary").click()
    for c in cfg["controls"]:
        field = p.locator(f'input[data-param="{c["key"]}"]')
        field.press("ArrowRight")
        assert abs(float(field.input_value()) - c["default"] - c["step"]) < 1e-6
    expect(get(p, "stale")).to_be_visible()
    expect(get(p, "result")).to_contain_text("設定が変わり")
    if slug == "elastic-button":
        expect(get(p, "diff")).to_contain_text("4px → 5px")
        assert "4px → 5px" in text(p, "ai")
    get(p, "dark").check()
    get(p, "reduce").check()
    get(p, "width").select_option("360")
    p.locator('[data-bad="true"]').click()
    changed = json.loads(text(p, "json"))
    assert all(changed["settings"][k] for k in ("dark", "reduce", "bad"))
    assert changed["settings"]["width"] == 360
    expected = {c["key"] for c in cfg["controls"]} | {"dark", "reduce", "bad", "width"}
    assert set(changed["changes"]) == expected, changed["changes"]
    ai = text(p, "ai")
    for c in changed["controls"]:
        k = c["key"]
        assert changed["changes"][k] == {"from": c["default"], "to": c["value"]}
        assert c["value"] == changed["settings"]["values"][k]
        assert f'（{k}） {c["value"]}{c["unit"]}' in ai
    assert "比較用の問題例" in ai
    variant = directory / "changed"
    variant.mkdir(exist_ok=True)
    html = save(p, variant, slug, "full")
    js = save(p, variant, slug, "js")
    assert "data-bad data-reduced" in html
    for data in (html, js):
        actual = json.loads(re.search(r"const settings = (\{.*?\n\});", data, re.S)[1])
        assert actual == changed["settings"]
    (variant / (slug + ".json")).write_text(
        json.dumps(changed, ensure_ascii=False, indent=2)
    )
    get(p, "reset").click()
    reset = json.loads(text(p, "json"))
    assert reset == cfg
    if slug == "elastic-button":
        assert reset["settings"]["values"]["lift"] == 4
        expect(p.locator('[data-param="lift"]')).to_have_value("4")


def changed(p, slug, directory):
    work = p.locator("ui-work .work")
    settings = json.loads((directory / "changed" / (slug + ".json")).read_text())[
        "settings"
    ]
    expect(work).to_have_attribute("data-theme", "dark")
    for attr in ("data-bad", "data-reduced"):
        expect(work).to_have_attribute(attr, "")
    assert work.evaluate("e=>e.clientWidth<=360")
    properties = work.evaluate(
        """(e,names)=>Object.fromEntries(names.map(name=>[name,e.style.getPropertyValue("--"+name)]))""",
        list(settings["values"]),
    )
    for k, v in settings["values"].items():
        assert properties[k] == str(v) + settings["units"][k], (k, properties[k], v)


def journey(p, cfg):
    """R06 and R07 in a single session, including a real lost dependency."""
    slug = "elastic-button"
    root = (
        cfg.exports
        / "journey"
        / (p.context.browser.browser_type.name + "-" + str(p.viewport_size["width"]))
    )
    root.mkdir(parents=True, exist_ok=True)
    p.goto(cfg.base + "/entry/" + slug + "/")
    p.wait_for_selector(".ui-detail[data-ready]")
    p.evaluate("document.fonts.ready")
    host = p.locator("ui-work")
    key = host.locator(".key")
    tally = host.locator(".count b")
    lift = get(p, "param=lift")
    expect(lift).to_have_value("4")
    lift.press("ArrowRight")
    expect(lift).to_have_value("5")
    expect(host.locator(".lift")).to_have_text("5 px")
    get(p, "take").click()
    info = json.loads(text(p, "json"))
    assert info["changes"] == {"lift": {"from": 4, "to": 5}}
    copied(p)
    for kind in ("ai", "notes", "json", "full"):
        value = save(p, root, slug, kind)
        if kind != "json":
            assert "4px → 5px" in value
    expect(get(p, "stale")).to_be_hidden()
    key.hover()
    p.wait_for_function("""()=>{
        const r=document.querySelector("ui-work").shadowRoot;
        return Math.abs(new DOMMatrix(getComputedStyle(r.querySelector(".cap")).transform).m42+5)<0.2
    }""")
    p.mouse.down()
    expect(host).to_have_attribute("data-state", "active")
    p.wait_for_function(
        """()=>parseFloat(document.querySelector("ui-work").shadowRoot.querySelector(".display strong").textContent)>2"""
    )
    p.mouse.up()
    expect(tally).to_have_text("001")
    host.locator(".lock").check()
    expect(key).to_be_disabled()
    expect(host).to_have_attribute("data-state", "disabled")
    # Same disabled control and count. The problem design has a smaller target.
    height = key.bounding_box()["height"]
    p.locator('[data-bad="true"]').click()
    expect(key).to_be_disabled()
    expect(get(p, "stale")).to_be_visible()
    expect(tally).to_have_text("001")
    small = key.bounding_box()["height"]
    assert small < 44 <= height
    assert "比較用の問題例" in text(p, "ai")
    host.locator(".lock").uncheck()
    key.press("Space")
    expect(tally).to_have_text("002")
    expect(lift).to_have_value("5")
    get(p, "reset").click()
    expect(lift).to_have_value("4")
    expect(tally).to_have_text("000")
    reset = json.loads(text(p, "json"))
    assert reset["settings"]["values"]["lift"] == 4 and not reset["changes"]
    expect(get(p, "stale")).to_be_visible()
    key.press("Enter")
    expect(tally).to_have_text("001")
    # This is a new document opened from disk. No package server is available.
    network = []

    def capture(req):
        if req.url.startswith(("http:", "https:")):
            network.append(req.url)

    p.on("request", capture)
    p.goto((root / (slug + SUFFIX["full"])).resolve().as_uri())
    expect(host.locator(".lift")).to_have_text("5 px")
    expect(tally).to_have_text("000")
    key.press("Space")
    expect(tally).to_have_text("001")
    assert not network, network
    p.remove_listener("request", capture)
    # Never embed a font if its required notice could not be downloaded.
    pattern = "**/styles/fonts/*-LICENSE.txt"
    p.route(pattern, lambda r: r.abort("failed"))
    p.goto(cfg.base + "/entry/" + slug + "/")
    p.wait_for_selector(".ui-detail[data-ready]")
    get(p, "take").click()
    expect(get(p, "font-warning")).to_contain_text("端末の書体")
    fallback = text(p, "full")
    assert "data:font/woff2;base64" not in fallback
    p.unroute(pattern)
    text(p, "ai")
    recovered = text(p, "full")
    expect(get(p, "font-warning")).to_be_empty()
    assert "data:font/woff2;base64" in recovered and "OPEN FONT LICENSE" in recovered
    return {
        "start": 4,
        "export": 5,
        "normalHeight": height,
        "problemHeight": small,
        "afterReset": 4,
        "recovered": True,
        "connectionsFromFile": network,
    }
