"""Make a picture, a briefing, and a reusable draft (R05–R08 and R13)."""
import json
import re
from PIL import Image
from playwright.sync_api import expect
from .lab import MARKER, field, fit, private, selected, settle, show
from .continuity import plan, save

RUN = {"c": "C-005", "a": "A-015", "p": "P-014", "finish": "retro-futurism"}
AXES = {"c": "C-001", "a": "A-008", "p": "P-001"}


def expect_axes(p, expected):
    for key, value in expected.items():
        expect(p.locator("#" + key)).to_have_value(value)
    fit(p)


def artwork(p):
    # Compare the canvas, not labels, captions, controls or timestamps.
    settle(p)
    return p.locator("#pressCanvas").evaluate("""el => {
      const s = document.createElement('canvas');
      s.width=160;s.height=106;
      const ctx=s.getContext('2d');ctx.drawImage(el,0,0,s.width,s.height);
      const bytes=ctx.getImageData(0,0,s.width,s.height).data;
      let seed=2166136261;
      for(const x of bytes)seed=Math.imul(seed^x,16777619);
      return (seed>>>0).toString(16);
    }""")


def direction(room):
    p = room.new()
    room.open(p, "/find/", "input[name=q]")
    p.locator("input[name=q]").fill("疾走感")
    expect(p.locator("#suggest a")).to_have_count(5)
    reason = p.inner_text("#suggest p").strip()
    assert reason
    room.press(p.locator("#suggest a").last)
    expect_axes(p, RUN)
    expect(p.locator("#pressReason")).to_contain_text(reason)
    expect(p.locator("#pressReason")).to_contain_text("調整")
    expect(p.locator("#pressOmit")).to_contain_text("C-005")
    initial = artwork(p)
    room.capture(p, "suggestion")
    field(p, "c", "C-002")
    changed = artwork(p)
    assert initial != changed
    chosen = {**RUN, "c": "C-002"}
    save(room, p, "街を駆ける")
    field(p, "finish", "bauhaus")
    p.reload()
    expect(p.locator("#finish")).to_have_value("bauhaus")
    room.press(plan(p, "open"))
    expect_axes(p, chosen)
    assert artwork(p) == changed, "Restored settings should restore the picture too"
    room.capture(p, "restored")
    return {"fromSearch": RUN, "reason": reason, "restored": chosen,
            "pixelFingerprintBeforeAfter": [initial, changed]}


def outputs(room):
    p = room.new()
    room.make(p)
    for key, value in AXES.items():
        field(p, key, value)
    field(p, "subject", "旅人")
    field(p, "setting", "港")
    out = {}
    for purpose in ["stillEn", "videoEn", "tokens", "ja"]:
        field(p, "mode", purpose)
        text = p.input_value("#prompt")
        assert len(text) > 30 and not any(x in text for x in ["undefined", "[object Object]", "{subject}"])
        if purpose in ("tokens", "ja"):
            assert all(v not in text and v in p.text_content("#pressOmit") for v in AXES.values()), (purpose, text)
        else:
            assert "rule of thirds" in text.lower()
        if purpose == "videoEn":
            assert "shot" in text.lower()
        out[purpose] = text
    assert len(set(out.values())) == 4
    field(p, "avoid", MARKER)
    field(p, "mode", "negative")
    assert MARKER in p.input_value("#prompt")
    field(p, "mode", "story")
    field(p, "action", "岸壁で振り向く")
    field(p, "movement", "left")
    field(p, "duration", "7")
    field(p, "end", "C-002")
    field(p, "continuity", "船の進行方向を維持")
    field(p, "lock", "左からの光")
    field(p, "change", "手の位置")
    shot = p.input_value("#prompt")
    for part in ["7", "岸壁で振り向く", "進行方向", "左からの光", "手の位置"]:
        assert part in shot, (part, shot)
    field(p, "mode", "json")
    data = json.loads(p.input_value("#prompt"))
    assert list(AXES.values()) == data["source"]
    private(p, "岸壁で振り向く", "船の進行方向を維持")
    if room.cfg.captures:
        (room.cfg.out / (room.prefix + "-prompts.json")).write_text(
            json.dumps({**out, "story": shot}, ensure_ascii=False, indent=2))
    return {"formats": {k: len(v) for k, v in out.items()}, "source": data["source"],
            "shot": shot, "avoidSeparate": True}


def warning(room):
    p = room.new()
    room.make(p)
    field(p, "a", "A-005")
    field(p, "p", "P-001")
    expect(p.locator("#advice")).to_contain_text("足元")
    expect_axes(p, {"a": "A-005", "p": "P-001"})
    advice = p.inner_text("#advice")
    field(p, "mode", "ja")
    assert "顔と肩" in p.input_value("#prompt")
    resolution = p.locator("#pressResolve button").first
    show(resolution).scroll_into_view_if_needed()
    room.capture(p, "warning")
    room.press(resolution)
    expect_axes(p, {"a": "A-002", "p": "P-001"})
    return {"warning": advice, "retainedUntilAccepted": True}


def reset(room):
    p = room.new()
    room.make(p, "?c=C-005&a=A-015&p=P-014&finish=retro-futurism")
    expect_axes(p, RUN)
    field(p, "subject", MARKER)
    room.press(p.locator("#resetAll"))
    empty = {key: "" for key in [*RUN, "subject", "setting", "prompt"]}
    expect_axes(p, empty)
    assert "C-005" not in p.url and "P-014" not in p.url, p.url
    private(p)
    p.reload()
    expect_axes(p, empty)
    room.open(p, "/saved/", "#planLibrary")
    room.make(p)
    expect_axes(p, empty)
    room.capture(p, "empty")
    return {"reload": selected(p), "revisitPromptLength": len(p.input_value("#prompt"))}


def atlases(room):
    p = room.new()
    room.make(p)
    room.press(p.locator("#resetAll"))
    chosen = {}
    for key, value in [("c", "C-001"), ("a", "A-008"), ("p", "P-014"), ("finish", "retro-futurism")]:
        room.press(p.locator(f"[data-lookup='{key}']"))
        room.press(p.locator(f"a[href='/entry/{value}/']").first)
        link = p.locator(f"a[href='/make/?{key}={value}']").first
        room.press(link)
        chosen[key] = value
        expect_axes(p, chosen)
    room.press(p.locator("#maker a[href='/entry/tool-color-contrast/']").first)
    field(p, "ft-value", "#314085")
    room.press(p.locator("#ft-send"))
    expect_axes(p, chosen)
    room.press(p.locator("#pressImport"))
    expect(p.locator("#palette")).to_have_value("custom")
    for mode in ["stillEn", "videoEn"]:
        field(p, "mode", mode)
        assert len(p.input_value("#prompt")) > 100
    item = save(room, p, "図鑑からの制作案")
    pub = item["settings"]["studio"]["public"]
    assert all(pub[k] == value for k, value in chosen.items())
    assert pub["customInk"].lower() == "#314085"
    assert item["settings"]["tools"]["color"]["ink"].lower() == "#314085"
    room.capture(p, "four-axes")
    return {"axes": chosen, "color": pub["customInk"], "draftContainsMode": pub["mode"]}


def preview(room):
    p = room.new()
    if room.edition == "file":
        room.open(p, "", "#pressCanvas")
    else:
        room.make(p)
    canvas = p.locator("#pressCanvas")
    expect(canvas).to_be_visible()
    initial = canvas.bounding_box()
    assert initial["height"] > 60 and initial["y"] < room.height
    expect(p.locator("#pressFeedback")).to_contain_text("模式")
    room.capture(p, "open")
    scenes = {}
    for scene in ["harbor", "city", "camera", "cape"]:
        field(p, "scene", scene)
        field(p, "c", "C-001")
        first = artwork(p)
        field(p, "c", "C-002")
        second = artwork(p)
        assert first != second, scene
        scenes[scene] = [first, second]
        if scene in ("camera", "cape"):
            expect(p.locator("#pressTrace")).to_contain_text("適用外")
            field(p, "mode", "tokens")
            assert "P-001" not in p.input_value("#prompt")
        room.capture(p, scene)
    assert len({pair[0] for pair in scenes.values()}) == len(scenes)
    field(p, "scene", "harbor")
    before = artwork(p)
    room.press(p.locator("#pressFreeze"))
    expect(p.locator("#pressComparison")).to_be_visible()
    changed = []
    for key, value in [("a","A-009"), ("p","P-014"), ("finish","retro-futurism"),
                       ("light","back"), ("art","dots"), ("space","67")]:
        field(p, key, value)
        changed.append(artwork(p))
    assert len(set([before, *changed])) == len(changed) + 1, changed
    field(p, "pressWipe", "31")
    field(p, "mode", "changes")
    assert "→" in p.input_value("#prompt")
    room.capture(p, "compare")
    room.press(p.locator("#pressReturn"))
    assert artwork(p) == before
    field(p, "end", "C-005")
    field(p, "movement", "push")
    field(p, "duration", "1")
    field(p, "pressTime", "0")
    first = artwork(p)
    room.press(p.locator("#pressPlay"))
    expect(p.locator("#pressTime")).to_have_value("100", timeout=5500)
    assert artwork(p) != first
    room.press(p.locator("#pressFull"))
    expect(p.locator("#pressDialog")).to_be_visible()
    room.press(p.locator("#pressClose"))
    expect(p.locator("#pressDialog")).to_be_hidden()
    if room.width == 390:
        with p.expect_download() as dl:
            room.press(p.locator("#pressPNG"))
        with Image.open(dl.value.path()) as exported:
            assert max(exported.size) == 2880 and exported.format == "PNG"
    room.press(p.locator(".press-library details.press-more > summary"))
    expect(p.locator("#pressMatrix a")).to_have_count(108)
    assert len(set(p.locator("#pressMatrix a").all_text_contents())) == 108
    return {"sceneFingerprints": scenes, "combinedChanges": changed, "start": initial,
            "renderedFrames": ["0%", "100%"], "coverageRows": 108}
