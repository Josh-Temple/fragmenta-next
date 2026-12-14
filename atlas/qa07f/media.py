"""Independent synthetic raster fixtures and rendering/export tests (R09, R10)."""
import binascii
import hashlib
import json
import struct
import zlib
from io import BytesIO

from PIL import Image, ImageDraw
from playwright.sync_api import expect
from .lab import MARKER, fit, private, settle, show, field, stored


def fixture(kind, width=192, height=112, rotate=False, alpha=False):
    data = BytesIO()
    pic = Image.new("RGBA" if alpha else "RGB", (width, height), "#f6e9cf")
    pen = ImageDraw.Draw(pic)
    pen.rectangle((0, height // 2, width, height), fill="#1c2439")
    pen.polygon([(0, height), (2 * width // 3, 0), (width, height)], fill="#d74321")
    if alpha:
        pen.rectangle((0, 0, width // 4, height), fill=(0, 0, 0, 0))
    opts = {}
    if rotate:
        exif = Image.Exif()
        exif[274] = 6
        opts["exif"] = exif
    if kind == "WEBP":
        opts["lossless"] = True
    pic.save(data, format=kind, **opts)
    return data.getvalue()


def chunk(name, body):
    crc = binascii.crc32(body, binascii.crc32(name))
    return struct.pack("!I", len(body)) + name + body + struct.pack("!I", crc)


def bounded_png(size):
    raw = fixture("PNG", 61, 43)
    # A legal private ancillary chunk, with valid CRC, before IEND.
    pad = chunk(b"qaTa", bytes(size - len(raw) - 12))
    data = raw[:-12] + pad + raw[-12:]
    assert len(data) == size
    with Image.open(BytesIO(data)) as im:
        im.load()
        assert im.size == (61, 43)
    return data


def monochrome_png(width, height):
    # 1-bit grayscale image, no need to allocate a full expanded bitmap.
    ihdr = struct.pack("!IIBBBBB", width, height, 1, 0, 0, 0, 0)
    rows = bytes((1 + (width + 7) // 8) * height)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr)
            + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b""))


def upload(ctl, mime, data):
    ctl.set_input_files({"name": MARKER + "." + mime.split("/")[1], "mimeType": mime, "buffer": data})


def load(p, letter, mime, data):
    upload(p.locator(f"[data-fi-file={letter}]"), mime, data)
    expect(p.locator(f"[data-fi-act=pick{letter}]")).to_have_attribute("aria-busy", "false", timeout=12000)
    settle(p)
    fit(p)
    private(p)
    assert MARKER not in p.inner_text("body")
    return p.locator(f"[data-fi-read={letter}] h3").text_content()


def pair_room(room):
    p = room.new()
    room.open(p, "/compare/", "[data-fi-file=A]")
    expect(p.locator(".fi")).to_have_attribute("data-count", "0")
    return p


def pixels(ctl):
    return hashlib.sha256(ctl.screenshot()).hexdigest()


def pair(room):
    p = pair_room(room)
    before = stored(p)
    a = load(p, "A", "image/png", fixture("PNG", alpha=True))
    b = load(p, "B", "image/jpeg", fixture("JPEG", 90, 130, rotate=True))
    assert "192×112" in a and "130×90" in b, (a, b)
    assert "100.0%" not in p.inner_text("[data-fi-read=A] .fi-raster")
    expect(p.locator(".fi")).to_have_attribute("data-count", "2")
    shot = p.locator(".fi-view")
    room.capture(p, "two")
    controls = lambda key: p.locator(f"[data-fi-act={key}]")
    views = set()
    for mode in ("row", "column", "blend", "wipe", "flip", "difference"):
        room.press(controls(mode))
        expect(p.locator(".fi")).to_have_attribute("data-mode", mode)
        if mode == "wipe":
            p.locator("[data-fi-range=wipe]").fill("28")
        if mode == "blend":
            p.locator("[data-fi-range=blend]").fill("62")
        if mode == "flip":
            room.press(controls("showB"))
        settle(p)
        views.add(pixels(shot))
        fit(p)
    assert len(views) == 6, len(views)
    room.press(controls("plus"))
    room.press(controls("move2"))
    expect(p.locator(".fi")).to_have_attribute("data-zoomed", "true")
    room.press(controls("reset"))
    expect(p.locator(".fi")).to_have_attribute("data-zoomed", "false")
    room.press(controls("swap"))
    assert "130×90" in p.text_content("[data-fi-read=A] h3")
    room.press(controls("eraseA"))
    expect(p.locator(".fi")).to_have_attribute("data-count", "1")
    retained = p.text_content("[data-fi-read=B] h3")
    assert "192×112" in retained and not p.text_content("[data-fi-read=A] h3")
    assert "WebP" in load(p, "A", "image/webp", fixture("WEBP", 91, 63, alpha=True))
    room.press(controls("eraseA"))
    room.press(controls("eraseB"))
    expect(p.locator(".fi")).to_have_attribute("data-count", "0")
    assert not p.locator(".fi-reading ol li").count()
    assert all(not v for v in p.locator(".fi-reading h3").all_text_contents())
    assert before == stored(p), "Unexpected persistent/session writes from image comparison"
    private(p)
    p.reload()
    expect(p.locator(".fi")).to_have_attribute("data-count", "0")
    return {"images": [a, b], "distinctModes": len(views), "afterDeletingA": retained}


def reject(room):
    p = pair_room(room)
    a = load(p, "A", "image/png", fixture("PNG"))
    b = load(p, "B", "image/webp", fixture("WEBP", 129, 123))
    assert a and b
    messages = {}
    tests = [
        ("truncated", "image/png", fixture("PNG")[:-12]),
        ("wrong-format", "image/gif", fixture("GIF")),
        ("mime-mismatch", "image/jpeg", fixture("PNG")),
        ("12001px", "image/png", monochrome_png(12001, 2)),
        ("24MP+1row", "image/png", monochrome_png(6000, 4001)),
    ]
    if room.width == 390:
        a = load(p, "A", "image/png", bounded_png(20_000_000))
        assert "61×43" in a and not p.text_content(".fi-alert")
        tests.append(("20000001B", "image/png", bounded_png(20_000_001)))
    for label, mime, body in tests:
        actual = load(p, "A", mime, body)
        assert actual == a, (label, actual)
        assert p.text_content("[data-fi-read=B] h3") == b
        messages[label] = p.inner_text(".fi-alert")
        assert messages[label], label
        if label == "20000001B":
            assert "20,000,000" in messages[label]
        expect(p.locator(".fi")).to_have_attribute("data-count", "2")
    room.capture(p, "retained")
    assert "143×79" in load(p, "A", "image/png", fixture("PNG", 143, 79))
    expect(p.locator(".fi-alert")).to_be_empty()
    return {"accepted": a, "preserved": b, "rejections": messages}


def palette(room):
    p = room.new()
    room.open(p, "/entry/tool-color-contrast/", "#ft-image")
    old = [p.input_value(x) for x in ("#fg", "#bg", "#ft-accent")]
    upload(show(p.locator("#ft-image")), "image/png", fixture("PNG", alpha=True))
    expect(p.locator("#ft-apply-image")).to_be_enabled()
    assert p.locator("#ft-colors button").count() >= 3
    room.press(p.locator("#ft-apply-image"))
    colors = [p.input_value(x) for x in ("#fg", "#bg", "#ft-accent")]
    assert old != colors, colors
    private(p)
    room.press(p.locator("#ft-apply-ui"))
    pulse = p.locator("#sample [data-demo=pulse]")
    before = p.inner_text("#sample")
    room.press(pulse)
    expect(p.locator("#sample")).not_to_have_text(before)
    actual = p.locator("#sample").evaluate("""e => ['ink','paper','accent'].map(k=>
       getComputedStyle(e).getPropertyValue('--fp-'+k).trim().toLowerCase())""")
    assert colors == actual, (colors, actual)
    room.capture(p, "ui")
    room.press(p.locator("#ft-apply-type"))
    show(p.locator("#galley .fp-article"))
    values = p.locator("#galley .fp-article").evaluate("""e => ['ink','paper','accent'].map(k=>
       getComputedStyle(e).getPropertyValue('--fp-'+k).trim().toLowerCase())""")
    assert colors == values, (colors, values)
    room.capture(p, "palette-type")
    private(p)
    return {"fromImage": colors, "inUi": actual, "inType": values}


def contrast(room):
    p = room.new()
    room.open(p, "/entry/tool-color-contrast/", "#ft-value")
    readings = {}
    # Independent sRGB computation per WCAG 2.2. Last 3 cases round UP to
    # 3.00, 4.50, 7.00 but must NOT pass those thresholds.
    for fg in ("#000000", "#ffffff", "#919695", "#77767c", "#5e575e"):
        p.locator("[data-slot='1']").click()
        field(p, "ft-value", "#ffffff")
        p.locator("[data-slot='0']").click()
        field(p, "ft-value", fg)
        srgb = (int(fg[k:k+2], 16) / 255 for k in (1, 3, 5))
        linear = (c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in srgb)
        lum = sum(a*b for a,b in zip(linear, (.2126,.7152,.0722)))
        ratio = 1.05 / (.05 + lum)
        assert f"{ratio:.2f}" in p.inner_text("#ratio")
        expected = ["合格" if ratio >= k else "未達" for k in (4.5,7,3,4.5,3)]
        actual = p.locator("#ft-results .ft-score b").all_text_contents()
        assert expected == actual, (fg, ratio, expected, actual)
        readings[fg] = [round(ratio, 6), actual]
    field(p, "ft-value", "#ZZZZZZ")
    assert "判定なし" in p.inner_text("#ratio") and not p.locator(".ft-score").count()
    room.press(p.locator("#ft-revert"))
    field(p, "ft-value", "#aaaaaa")
    show(p.locator(".ft-candidate").first).click()
    assert p.text_content("#ft-results .ft-score:first-child b") == "合格"
    return readings


def typeproof(room):
    p = room.new()
    room.open(p, "/entry/tool-japanese-typography/", "#copyText")
    copy = MARKER + ("港の明かりは、行き先を伝える。『切符はどこ？』"
                     " 19:40 Gate-B、船名はA" + "12345XYZ" * 12 + "。") * 18
    field(p, "copyText", copy)
    field(p, "size", "22")
    field(p, "line", "1.95")
    field(p, "space", "0.08")
    field(p, "width", "28")
    article = p.locator("#galley .fp-article")
    assert p.text_content("#galley p") == copy
    styles = """el=>['fontSize','lineHeight','letterSpacing','writingMode','fontWeight',
             'fontFamily','color','backgroundColor'].map(k=>getComputedStyle(el)[k])"""
    original = article.evaluate(styles)
    assert original[0] == "22px"
    actual = []
    for opt in p.locator("#ft-preset option").evaluate_all("a=>a.map(o=>o.value)"):
        field(p, "ft-preset", opt)
        assert p.text_content("#galley p") == copy
        fit(p)
        actual.append(opt)
    assert len(actual) >= 8, actual
    field(p, "writing", "vertical-rl")
    assert article.evaluate(styles)[3] == "vertical-rl"
    field(p, "writing", "horizontal-tb")
    field(p, "size", "22")
    field(p, "line", "1.95")
    field(p, "space", "0.08")
    field(p, "width", "28")
    room.capture(p, "long")
    field(p, "ft-output-format", "json")
    cfg = json.loads(p.input_value("#typeCSS"))
    assert "text" not in cfg and MARKER not in str(cfg)
    field(p, "ft-output-format", "html")
    html = p.input_value("#typeCSS")
    assert MARKER not in html
    show(p.locator("#ft-text-optin")).check()
    assert MARKER in p.input_value("#typeCSS")
    p.locator("#ft-text-optin").uncheck()
    field(p, "ft-output-format", "css")
    css = p.input_value("#typeCSS")
    assert MARKER not in css and "22px" in css
    private(p)
    computed = article.evaluate(styles)
    # Apply the exported CSS alone in a clean page, independent of atlas styles.
    q = p.context.new_page()
    q.set_content('<!doctype html><html lang="ja"><body><article class="fp-article"><p></p></article></body></html>')
    q.locator("p").evaluate("(e,s)=>e.textContent=s", copy)
    q.add_style_tag(content=css)
    reproduced = q.locator("article").evaluate(styles)
    assert computed == reproduced, (computed, reproduced)
    q.close()
    return {"letters": len(copy), "presets": actual, "reapplied": reproduced}


def gestures(room):
    """Do not confuse the browser's pinch-to-zoom with the shared image zoom."""
    p = pair_room(room)
    load(p, "A", "image/png", fixture("PNG"))
    load(p, "B", "image/jpeg", fixture("JPEG", 234, 180, rotate=True))
    ctl = p.locator(".fi-view")
    wipe = p.locator("[data-fi-range=wipe]")
    b = ctl.bounding_box()
    x, y = b["x"] + b["width"]/2, b["y"] + b["height"]/2

    def drag(f, dx, dy=0):
        p.mouse.move(f, y)
        p.mouse.down()
        p.mouse.move(f + dx, y + dy, steps=7)
        p.mouse.up()
        settle(p)

    assert int(wipe.input_value()) == 50
    drag(x, b["width"] * 0.18)
    pct = int(wipe.input_value())
    assert abs(pct - 68) <= 1, pct
    ctl.press("ArrowLeft")
    assert int(wipe.input_value()) == pct - 1
    ctl.press("=")
    expect(p.locator(".fi-scale")).to_have_text("125%")
    drag(x - 55, 32, 18)
    crops = p.locator(".fi-crop").all_text_contents()
    assert len(crops) == 2 and all("枠の中心から" in text for text in crops), crops
    ctl.press("0")
    expect(p.locator(".fi-scale")).to_have_text("100%")
    room.capture(p, "drag")
    room.press(p.locator("[data-fi-act=paletteA]"))
    expect(p.locator(".palette-offer button")).to_be_visible()
    private(p)
    from urllib.parse import unquote
    palette = unquote(p.url.split("palette=",1)[1]).split(",")
    assert 1 <= len(palette) <= 5 and all(len(c)==7 and c[0]=="#" for c in palette), palette
    room.press(p.locator(".palette-offer button"))
    expect(p.locator(".palette-offer button")).to_have_count(0)
    assert p.input_value("#fg").lower() in [s.lower() for s in palette]
    p.go_back()
    expect(p.locator(".fi")).to_have_attribute("data-count","0")
    assert all(not value for value in p.locator(".fi-reading h3").all_text_contents())
    private(p)
    result = {"wipe": pct, "pan": crops, "paletteOnly": palette, "imagesAfterBack": 0}

    if room.engine == "chromium" and room.mobile:
        room.press(p.locator("[data-fi-act=try]"))
        expect(p.locator(".fi")).to_have_attribute("data-count", "2")
        ctl.evaluate("e=>e.scrollIntoView({block:'center'})")
        settle(p)
        b = ctl.bounding_box()
        x, y = b["x"] + b["width"]/2, b["y"] + b["height"]/2
        assert "pinch-zoom" in ctl.evaluate("e=>getComputedStyle(e).touchAction")
        cdp = p.context.new_cdp_session(p)

        def dispatch(kind, points):
            cdp.send("Input.dispatchTouchEvent", {"type": "touch" + kind, "touchPoints": [
                {"x": px, "y": py, "id": i, "radiusX": 4, "radiusY": 4, "force": .6}
                for i, (px, py) in enumerate(points)
            ]})

        start = p.evaluate("scrollY")
        dispatch("Start", [(x, y)])
        for i in range(1,9):
            dispatch("Move", [(x + 7*i, y)])
        dispatch("End", [])
        settle(p)
        assert int(wipe.input_value()) >= 54 and abs(start - p.evaluate("scrollY")) < 3
        result["touchWipe"] = int(wipe.input_value())
        dispatch("Start", [(x-42,y),(x+42,y)])
        for i in range(1,9):
            dispatch("Move", [(x-42-i*5,y),(x+42+i*5,y)])
        dispatch("End", [])
        settle(p)
        result["browserScaleAfterPinch"] = p.evaluate("visualViewport.scale")
        assert result["browserScaleAfterPinch"] > 1.01
    return result
