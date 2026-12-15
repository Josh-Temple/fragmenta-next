"""Phase 07F / R09 comparison controls, byte and pixel limits, privacy, release.

Use python3 atlas/test-image.py after node atlas/build.mjs. Optional:
  --browser firefox|webkit|chromium
  --file preview/Fragmenta-07F.html    (opens #/compare/)
  --evidence <directory>             (only uses locally generated test fixtures)
CHROME_BIN can select an installed Chromium. Playwright Python and Pillow required.
"""
import argparse
import io
import json
import os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import struct
from tempfile import TemporaryDirectory
from threading import Thread
import zlib

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

WIDTHS = (320, 360, 390, 430, 768, 1440)
LIMIT = 20_000_000


class Local(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory="dist", **kwargs)

    def log_message(self, *args):
        pass


def chunk(tag, data):
    raw = tag + data
    return struct.pack(">I", len(data)) + raw + struct.pack(">I", zlib.crc32(raw))


def fixtures(directory):
    """PNG at the exact limit: a *valid* ancillary chunk, not trailing garbage."""
    paths = {}

    def write(name, data):
        path = Path(directory) / ("private-test-name-" + name)
        path.write_bytes(data)
        paths[name] = str(path)

    def image(name, picture, fmt="PNG", **options):
        f = io.BytesIO()
        picture.save(f, fmt, **options)
        write(name, f.getvalue())
        return f.getvalue()

    red = Image.new("RGB", (240, 160), "#f02008")
    png = image("a.png", red)
    webp = image("b.webp", Image.new("RGB", (240, 160), "#1070d0"), "WEBP", lossless=True)
    image("v.webp", Image.new("RGB", (120, 400), "#259573"), "WEBP", quality=75)
    rgba = Image.new("RGBA", (250, 250), (0, 240, 60, 0))
    ImageDraw.Draw(rgba).rectangle((0, 0, 124, 249), fill=(255, 0, 0, 255))
    image("alpha.png", rgba)
    image("alpha.webp", rgba, "WEBP")
    image("empty.png", Image.new("RGBA", (100, 60)))
    original = Image.new("RGB", (80, 40), "red")
    ImageDraw.Draw(original).rectangle((40, 0, 79, 39), fill="blue")
    orientation = Image.Exif()
    orientation[274] = 6  # clockwise 90°
    jpg = image("turn.jpg", original, "JPEG", exif=orientation, quality=95, progressive=True)
    image("other.gif", red, "GIF")
    image("motion.webp", red, "WEBP", save_all=True, append_images=[original.resize(red.size)], duration=250)
    image("motion.png", red, save_all=True, append_images=[original.resize(red.size)], duration=250)
    write("wrong.jpg", png)
    write("broken.png", png[:23])
    write("short.jpg", jpg[:-2])
    # Valid signature, dimensions, chunk CRCs, and IEND, but invalid DEFLATE.
    write("undecodable.png", png[:33]+chunk(b"IDAT",b"no pixels here")+chunk(b"IEND",b""))
    bad_jpeg=bytearray(jpg)
    sof=bad_jpeg.index(b"\xff\xc2")
    bad_jpeg[sof+5:sof+9]=struct.pack(">HH",6000,4001)
    write("oversize.jpg",bytes(bad_jpeg))
    bad_webp=bytearray(webp)
    frame=bad_webp.index(b"VP8L")
    bad_webp[frame+9:frame+13]=struct.pack("<I",12000|(4<<14))
    write("oversize.webp",bytes(bad_webp))
    write("short.webp", webp[:-1])
    write("bad-crc.png", png[:-16] + bytes([png[-16] ^ 1]) + png[-15:])
    write("too-wide.png", png[:8] + chunk(b"IHDR", struct.pack(">II", 12001, 4) + png[24:29]) + png[33:])
    write("too-many.png", png[:8] + chunk(b"IHDR", struct.pack(">II", 6000, 4001) + png[24:29]) + png[33:])
    write("hidden.svg", b'<svg xmlns="http://www.w3.org/2000/svg"><path/></svg>')
    for length in (LIMIT, LIMIT + 1):
        padding = length - len(png) - 12
        body = png[:-12] + chunk(b"teSt", bytes(padding)) + png[-12:]
        assert len(body) == length
        write(str(length) + ".png", body)
    return paths


def run(browser, url, cases, evidence):
    page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True, locale="ja-JP")
    page.set_default_timeout(10_000)
    errors, requests, logs = [], [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda msg: logs.append(msg.text))
    page.goto(url)
    root = page.locator(".fi")
    root.wait_for()
    page.wait_for_load_state("networkidle")
    page.on("request", lambda req: requests.append(req.url))
    # Playwright WebKit 26.5's protocol-level offline emulation also blocks
    # local Blob reads, even createImageBitmap(canvas.toBlob(...)). Deny HTTP
    # instead. All engines additionally fail this suite on any network request.
    webkit = browser.browser_type.name == "webkit"
    if webkit:
        page.route("http*://**", lambda route: route.abort())
    else:
        page.context.set_offline(True)
    page.evaluate("""() => {
        window.testState = {opened:0, closed:0, urls:0, revoked:0, writes:0};
        if (typeof createImageBitmap === 'function') {
          const decode = window.createImageBitmap.bind(window);
          window.createImageBitmap = async (...args) => {
            const bmp = await decode(...args);
            testState.opened++;
            if (window.waitForTest) await new Promise(r=>{window.continueTest=r;});
            return bmp;
          };
          const close = ImageBitmap.prototype.close;
          ImageBitmap.prototype.close = function() {testState.closed++;return close.call(this);};
        }
        for (const [key,counter] of [['createObjectURL','urls'],['revokeObjectURL','revoked']]) {
          const fn=URL[key]; URL[key]=(...args)=>{testState[counter]++;return fn.apply(URL,args);};
        }
        const setter = Storage.prototype.setItem;
        Storage.prototype.setItem=function(...a){testState.writes++;return setter.apply(this,a);};
        window.before = JSON.stringify([location.href,history.length,history.state]);
    }""")

    def settle():
        page.evaluate("() => new Promise(done => requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))")

    def action(name):
        return root.locator(f'[data-fi-act="{name}"]')

    def tap(name):
        action(name).tap()
        settle()

    def photo(key):
        return root.locator(f'[data-fi-read="{key}"]')

    def title(key):
        return photo(key).locator("h3").text_content()

    def check_count(n):
        assert root.get_attribute("data-count") == str(n), root.inner_text()[:500]

    def choose(key, name, error=None):
        field = root.locator(f'[data-fi-file="{key}"]')
        field.set_input_files(cases[name])
        root.locator(f'[data-fi-act="pick{key}"][aria-busy="false"]').wait_for()
        settle()
        msg = root.locator(".fi-alert").text_content()
        assert field.evaluate("e=>e.files.length") == 0, "Retained a file in DOM"
        if error:
            assert error in msg, (name, msg)
        else:
            assert not msg, (name, msg)

    def pixel(x=.5, y=.5):
        return root.locator(".fi-view").evaluate(
            "(e,p) => [...e.getContext('2d').getImageData(e.width*p[0],e.height*p[1],1,1).data]", [x, y]
        )[:3]

    def expect(actual, rgb, tolerance=2):
        assert max(abs(x-y) for x,y in zip(actual,rgb)) <= tolerance, (actual, rgb)

    def html_state():
        assert "private-test-name" not in page.content()
        assert not any("private-test-name" in s for s in logs)
        assert page.evaluate("before===JSON.stringify([location.href,history.length,history.state])")
        assert page.evaluate("testState.writes===0")
        assert not [u for u in requests if not u.startswith("blob:")], requests
        assert not errors, errors

    def screenshot(tag):
        if evidence:
            path = Path(evidence)
            path.mkdir(exist_ok=True,parents=True)
            page.screenshot(path=str(path/(tag+".png")))

    def responsive():
        for width in WIDTHS:
            page.set_viewport_size(dict(width=width,height=844))
            settle()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), width
            assert root.evaluate("e=>e.scrollWidth<=e.clientWidth+1"), width
        page.set_viewport_size(dict(width=390,height=844))

    check_count(0)
    responsive()
    screenshot("empty-390")
    tap("try")
    check_count(2)
    responsive()
    page.evaluate("window.scrollTo(0,0)")
    settle()
    screenshot("wipe-390")
    view=root.locator(".fi-view")
    start_box=view.bounding_box()
    center=start_box["x"]+start_box["width"]/2
    yc=start_box["y"]+start_box["height"]/2
    page.mouse.move(center,yc)
    page.mouse.down()
    page.mouse.move(center+start_box["width"]*.18, yc, steps=8)
    page.mouse.up()
    settle()
    boundary = root.locator('[data-fi-range="wipe"]')
    assert 66 <= int(boundary.input_value()) <= 70
    boundary.press("Home")
    settle()
    assert boundary.input_value()=="0"
    view.press("ArrowRight")
    assert boundary.input_value()=="1"
    boundary.evaluate("el=>{el.value=50;el.dispatchEvent(new Event('input',{bubbles:true}))}")
    settle()
    stages = set()

    def digest():
        return root.locator(".fi-view").evaluate("""e=>{
           const p=e.getContext('2d').getImageData(0,0,e.width,e.height).data;
           let h=0;for(let i=0;i<p.length;i+=44) h=(h*31+p[i]*7+p[i+1]*3+p[i+2])>>>0;
           return h;
        }""")

    for mode in ("wipe", "row", "column", "flip", "blend", "difference"):
        tap(mode)
        stages.add(digest())
        assert action(mode).get_attribute("aria-pressed") == "true"
    assert len(stages)==6, stages
    tap("flip")
    tap("showB")
    assert action("showB").get_attribute("aria-pressed")=="true"
    root.locator(".fi-view").press("Enter")
    assert action("showA").get_attribute("aria-pressed")=="true"
    tap("row")
    screenshot("pair-390")
    start = digest()
    for name in ("thirds","center","diagonal","golden","x","y","margin"):
        root.locator(f'[data-fi-guide="{name}"]').check()
        settle()
        assert start != digest(), name
        tap("clear")
        assert start == digest()
    filters = set()
    for name in ("gray","edge","steps","blur","shape","original"):
        root.locator(".fi-effect select").select_option(name)
        settle()
        filters.add(digest())
        if name in ("steps","blur","shape"):
            root.locator(f'[data-fi-range="{name}"]').press("ArrowRight")
            settle()
    assert len(filters) == 6
    tap("plus")
    assert root.locator(".fi-scale").text_content()=="125%"
    page.evaluate("window.scrollTo(0,0)")
    settle()
    pos=view.bounding_box()
    x=pos["x"]+pos["width"]*.25
    y=pos["y"]+pos["height"]*.5
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+15,y+8,steps=5)
    page.mouse.up()
    settle()
    assert all("右" in photo(k).locator(".fi-crop").inner_text() for k in ("A","B"))
    tap("move0")
    assert "枠外" in photo("A").locator(".fi-crop").inner_text()
    assert "枠外" in photo("B").locator(".fi-crop").inner_text()
    root.locator(".fi-view").press("0")
    settle()
    assert digest()==start
    tap("thumbnail")
    assert digest()!=start
    tap("reset")
    assert digest()==start
    tap("eraseA")
    check_count(1)
    assert "夜の便" in title("B")
    tap("eraseB")
    check_count(0)
    assert all(not photo(key).locator("li").count() for key in ("A","B"))
    assert not root.locator(".fi-histogram path[d]").count()

    choose("A","a.png")
    choose("B","b.webp")
    check_count(2)
    assert "PNG" in title("A") and "WebP" in title("B")
    red,blue=[240,32,8],[16,112,208]
    expect(pixel(.25),red)
    expect(pixel(.75),blue)
    tap("difference")
    expect(pixel(),[224,80,200])
    tap("row")
    expect(pixel(.25),red)
    expect(pixel(.75),blue)
    tap("column")
    expect(pixel(.5,.25),red)
    expect(pixel(.5,.75),blue)
    tap("blend")
    expect(pixel(),[128,72,108])
    root.locator('[data-fi-range="blend"]').press("Home")
    settle()
    expect(pixel(),red)
    tap("swap")
    expect(pixel(),blue)
    tap("flip")
    tap("showB")
    expect(pixel(),red)
    choose("A","a.png")
    tap("difference")
    expect(pixel(),[0,0,0])
    choose("A","v.webp")
    assert "120×400" in title("A") and "240×160" in title("B")
    assert "中央" in root.locator(".fi-fit").inner_text()
    tap("flip")
    tap("showA")
    choose("A","turn.jpg")
    assert "40×80" in title("A"), title("A")
    expect(pixel(.5,.25),[255,0,0],10)
    expect(pixel(.5,.75),[0,0,255],10)
    choose("A","alpha.png")
    assert "50.0%" in photo("A").inner_text()
    assert "#ff0000" in photo("A").inner_text()
    choose("A","alpha.webp")
    assert "50.0%" in photo("A").inner_text()
    choose("A","empty.png")
    assert "全て透明" in photo("A").inner_text()
    assert action("paletteA").is_hidden()
    choose("A","20000000.png")
    assert "240×160" in title("A")
    rejects={
        "20000001.png":"20,000,000", "other.gif":"静止画", "hidden.svg":"静止画",
        "motion.png":"静止画", "motion.webp":"静止画", "wrong.jpg":"種類と内容",
        "bad-crc.png":"破損", "short.jpg":"破損", "short.webp":"破損", "broken.png":"破損",
        "too-many.png":"大きすぎ", "too-wide.png":"大きすぎ",
        "undecodable.png":"破損", "oversize.jpg":"大きすぎ", "oversize.webp":"大きすぎ",
    }
    for test,error in rejects.items():
        a,b = title("A"),title("B")
        choose("A",test,error)
        assert title("A")==a and title("B")==b, test
        expect(pixel(),red)
    choose("A","b.webp")
    expect(pixel(),blue)
    tap("eraseB")
    check_count(1)
    expect(pixel(),blue)
    html_state()
    if page.evaluate("typeof createImageBitmap==='function'"):
        page.evaluate("window.waitForTest=true")
        root.locator('[data-fi-file="A"]').set_input_files(cases["a.png"])
        page.wait_for_function("typeof window.continueTest==='function'")
        tap("eraseA")  # cancels just this in-flight replacement
        page.evaluate("window.waitForTest=false;window.continueTest()")
        page.wait_for_function("testState.opened===testState.closed")
        expect(pixel(),blue)
        page.evaluate("window.createImageBitmap=undefined")
    choose("A","turn.jpg")
    expect(pixel(.5,.25),[255,0,0],10)
    choose("A","undecodable.png","破損")
    expect(pixel(.5,.25),[255,0,0],10)
    tap("eraseA")
    check_count(0)
    assert page.evaluate("testState.opened===testState.closed && testState.urls===testState.revoked && testState.urls>0")
    html_state()
    # Clearing on pagehide matters even when the page enters BFCache.
    choose("A","a.png")
    assert root.locator(".fi-histogram path[d]").count()==1
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    assert not root.locator(".fi-histogram path[d]").count()
    assert not root.locator(".fi-reading li").count()
    assert not title("A") and not title("B")
    assert page.locator(".fi-view").evaluate("el=>el.width===1&&el.height===1")
    html_state()
    report = dict(transport="block-http" if webkit else "offline",widths=WIDTHS,modes=len(stages),filters=len(filters),guides=7,
                  rejects=len(rejects),requests=len([x for x in requests if not x.startswith('blob:')]),
                  resources=page.evaluate("window.testState"),errors=errors)
    page.context.close()
    return report


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--browser", choices=["chromium", "firefox", "webkit"], default="chromium")
    args.add_argument("--file")
    args.add_argument("--evidence")
    opt = args.parse_args()
    srv = None
    if opt.file:
        url=Path(opt.file).resolve().as_uri()+"#/compare/"
    else:
        srv=ThreadingHTTPServer(("127.0.0.1",0),Local)
        Thread(target=srv.serve_forever, daemon=True).start()
        url=f"http://127.0.0.1:{srv.server_port}/compare/"
    try:
        with TemporaryDirectory() as tmp, sync_playwright() as p:
            runtime=getattr(p,opt.browser)
            binary=os.environ.get("CHROME_BIN") if opt.browser=="chromium" else runtime.executable_path
            browser=runtime.launch(executable_path=binary) if binary else runtime.launch()
            try:
                report=run(browser,url,fixtures(tmp),opt.evidence)
                print(json.dumps(dict(browser=opt.browser,version=browser.version,**report),ensure_ascii=False))
            finally:
                browser.close()
    finally:
        if srv:
            srv.shutdown()
            srv.server_close()


if __name__ == "__main__":
    main()
