"""Make short, silent inspection clips of the live study pages.

Playwright records normal-speed browser sessions. The only overlay is a
non-interactive pointer ring. No study state is set by private script.
"""

from argparse import ArgumentParser
from pathlib import Path
import json
import subprocess
import tempfile
import time

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[3]
SHAPE = {"width": 486, "height": 864}
CLIPS = {
    "elastic-button": (
        "キーの高さと反発",
        "長押し、連打、浮き上がる距離の変更。押した長さは波形に残ります。",
    ),
    "fluid-toggle": (
        "灯台の光を切り替える",
        "つまみを指で追うように右へ引き、途中から左へ戻します。点灯の言葉と光の変化を見比べます。",
    ),
    "glass-tilt": (
        "ガラスと反射の関係",
        "カードを斜めに傾けて止め、背景と光が文字を横切る様子を見ます。",
    ),
    "aurora-gradient": (
        "光の強さと読みやすさ",
        "強さを上げ、同じ位置で一時停止。暗い層を外すと、白文字との最小比が下がります。",
    ),
    "kinetic-typography": (
        "文字の時間差",
        "見出しの動きを止め、位相を送ってから、長い見出しで再生します。",
    ),
    "morph-fab": (
        "地図上で操作を展開",
        "開閉を途中で反転し、記録の種類を選択。もう一度開いて Esc で戻ります。",
    ),
    "smart-skeleton": (
        "写真が届くまで",
        "読み込みを一度止め、再開後、同じ待ち時間で回転表示を試します。",
    ),
    "ai-chat-interface": (
        "架空の島への行き方",
        "地名を入力して送信し、端末内で作った応答を途中で止めて再試行します。",
    ),
    "before-after-slider": (
        "境界をなぞる",
        "港の同じ位置を往復し、帆船、橋、海の色の違いを見比べます。",
    ),
    "command-palette": (
        "文字から作品を探す",
        "候補を絞って矢印で選択し、Enter で表示。次に開くと最近の作品が先頭に並びます。",
    ),
}
POINTER = """()=>{
  const dot=document.createElement('div');
  dot.ariaHidden='true';
  dot.style.cssText='position:fixed;top:0;left:0;z-index:10000;width:21px;height:21px;border:2px solid white;outline:2px solid #0d2929;border-radius:50%;pointer-events:none;opacity:0;box-shadow:0 2px 8px #06171088;transition:opacity .13s,background-color .10s';
  document.body.append(dot);
  let timer;
  for(const type of ['pointermove','pointerdown','pointerup']) document.addEventListener(type,e=>{
    dot.style.transform='translate('+(e.clientX-10)+'px,'+(e.clientY-10)+'px)';
    dot.style.background=e.buttons?'#ee532e':'#ffffff42';
    dot.style.opacity='1';
    clearTimeout(timer);
    if(!e.buttons)timer=setTimeout(()=>dot.style.opacity='0',525)
  },{capture:true});
}"""


def play(p, slug):
    a = p.locator("ui-work").locator
    wait = p.wait_for_timeout

    def loc(target):
        return a(target) if isinstance(target, str) else target

    def point(target, fx=0.5, fy=0.5):
        el = loc(target)
        box = el.bounding_box()
        if box["y"] + box["height"] > SHAPE["height"] or box["y"] < 0:
            el.scroll_into_view_if_needed()
            box = el.bounding_box()
        x = box["x"] + box["width"] * fx
        y = box["y"] + box["height"] * fy
        assert 0 <= x < SHAPE["width"] and 0 <= y < SHAPE["height"], box
        return (x, y)

    last = None

    def to(target, fx=0.5, fy=0.5, ms=340):
        nonlocal last
        end = point(target, fx, fy)
        if last and ms > 0:
            start = time.monotonic()
            while True:
                t = (time.monotonic() - start) * 1000 / ms
                if t >= 1:
                    break
                progress = t * t * (3 - 2 * t)
                p.mouse.move(*(u + (v - u) * progress for u, v in zip(last, end)))
                wait(14)
        p.mouse.move(*end)
        last = end

    def click(target, hold=110, after=420):
        to(target)
        wait(100)
        p.mouse.down()
        wait(hold)
        p.mouse.up()
        wait(after)

    def drag(target, path):
        to(target, *path[0])
        p.mouse.down()
        for x, y, ms in path[1:]:
            to(target, x, y, ms)
        p.mouse.up()
        wait(540)

    def pick_bad(on):
        click(p.locator(f'[data-bad="{str(on).lower()}"]'), after=1000)

    def state(name):
        expect(p.locator("ui-work")).to_have_attribute("data-state", name)

    def tune(amount):
        click(p.locator("[data-tune]"))
        slider = p.locator("[data-tune-range]")
        at = slider.evaluate("e=>(e.valueAsNumber-e.min)/(e.max-e.min)")
        drag(slider, [(at, 0.5), (amount, 0.5, 850)])

    def type_word(word):
        for char in word:
            p.keyboard.insert_text(char)
            wait(185)

    wait(700)
    if slug == "elastic-button":
        click(".key", 540, 600)
        for t in [90, 310, 125]:
            p.mouse.down()
            wait(t)
            p.mouse.up()
            wait(124)
        expect(a(".count b")).to_have_text("004")
        wait(530)
        tune(0.8)
        click(".key", 340, 760)
        to(".scope", 0.87, 0.6)
        expect(a(".count b")).to_have_text("005")
    elif slug == "fluid-toggle":
        switch = a(".switch")
        click(switch, 100, 850)
        drag(switch, [(0.76, 0.5), (0.35, 0.5, 520), (0.64, 0.5, 230), (0.2, 0.5, 475)])
        expect(switch).to_have_attribute("aria-checked", "false")
        drag(switch, [(0.22, 0.5), (0.79, 0.5, 235)])
        expect(switch).to_have_attribute("aria-checked", "true")
        click(switch, 80, 630)
        click(switch)
    elif slug == "glass-tilt":
        to(".tank", 0.22, 0.62)
        for x, y in [
            (0.33, 0.13),
            (0.84, 0.32),
            (0.7, 0.84),
            (0.27, 0.7),
            (0.92, 0.25),
        ]:
            to(".tank", x, y, 785)
        wait(290)
        drag(".angle", [(0.41, 0.5), (0.84, 0.5, 560), (0.19, 0.5, 740)])
        click(".freeze")
        state("paused")
    elif slug == "aurora-gradient":
        tune(0.99)
        wait(1050)
        click(".pause")
        state("paused")
        pick_bad(True)
        pick_bad(False)
        click(".contrast")
        state("contrast")
    elif slug == "kinetic-typography":
        wait(1325)
        click(".play")
        state("paused")
        drag(".phase", [(0.18, 0.5), (0.82, 0.5, 1460)])
        click(".long")
        click(".play")
        state("long-text")
        wait(1440)
    elif slug == "morph-fab":
        key = a(".add")
        to(key)
        for _ in range(2):
            p.mouse.down()
            wait(72)
            p.mouse.up()
            wait(94)
        expect(key).to_have_attribute("aria-expanded", "false")
        wait(470)
        click(key, 105, 730)
        click(a(".tray button").last, 115, 920)
        expect(a(".explain")).to_contain_text("甲板の写真")
        click(key)
        p.keyboard.press("ArrowDown")
        wait(670)
        p.keyboard.press("Escape")
        expect(key).to_have_attribute("aria-expanded", "false")
    elif slug == "smart-skeleton":
        drag(".delay", [(0.36, 0.5), (0.21, 0.5, 430)])
        click(".pause", 100, 730)
        state("paused")
        click(".pause")
        state("loaded")
        wait(635)
        to(".style")
        a(".style").select_option("spin")
        state("loaded")
        expect(a(".spinTime")).to_contain_text("px")
    elif slug == "ai-chat-interface":
        click(".clear")
        click("textarea")
        type_word("遠浅島への便は？")
        click(".send", 80, 475)
        click(".stop", 85, 550)
        expect(a(".status")).to_contain_text("停止")
        click(".retry")
        state("idle")
        expect(a(".words").last).to_contain_text("09:55")
    elif slug == "before-after-slider":
        drag(
            ".image",
            [(0.5, 0.5), (0.18, 0.5, 870), (0.82, 0.45, 1680), (0.55, 0.39, 820)],
        )
        click(".narrow")
        click(".widen")
        state("before")
    elif slug == "command-palette":
        click(".query input")
        type_word("文字")
        state("filtered")
        wait(530)
        p.keyboard.press("ArrowDown")
        wait(720)
        chosen = a("li[aria-selected=true] b").inner_text()
        p.keyboard.press("Enter")
        state("executed")
        wait(1100)
        click(".invoke")
        expect(a("#choices li").first.locator("b")).to_have_text(chosen)
    else:
        raise ValueError(slug)
    wait(950)


def record(browser, base, out, slug):
    with tempfile.TemporaryDirectory() as temp:
        ctx = browser.new_context(
            viewport=SHAPE,
            locale="ja-JP",
            record_video_dir=temp,
            record_video_size=SHAPE,
            color_scheme="light",
            reduced_motion="no-preference",
        )
        try:
            p = ctx.new_page()
            p.set_default_timeout(6000)
            p.goto(f"{base}/entry/{slug}/")
            p.wait_for_selector(".ui-detail[data-ready]")
            p.evaluate("document.fonts.ready")
            p.locator(".ui-title").evaluate(
                "n=>scrollTo(0,n.getBoundingClientRect().top+scrollY-12)"
            )
            p.evaluate(POINTER)
            p.wait_for_timeout(370)
            p.screenshot(path=out / (slug + ".png"))
            start = time.monotonic()
            play(p, slug)
            session = time.monotonic() - start
            video = p.video
        finally:
            ctx.close()
        raw_length = float(
            subprocess.check_output(
                [
                    "ffprobe",
                    "-v",
                    "error",
                    "-show_entries",
                    "format=duration",
                    "-of",
                    "csv=p=0",
                    str(video.path()),
                ]
            )
        )
        trim = max(0, raw_length - session - 0.14)
        dest = out / (slug + ".mp4")
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-ss",
                str(round(trim, 3)),
                "-i",
                str(video.path()),
                "-an",
                "-c:v",
                "libx264",
                "-preset",
                "fast",
                "-threads",
                "2",
                "-crf",
                "18",
                "-pix_fmt",
                "yuv420p",
                "-movflags",
                "+faststart",
                str(dest),
            ],
            check=True,
        )
        detail = json.loads(
            subprocess.check_output(
                [
                    "ffprobe",
                    "-v",
                    "error",
                    "-show_entries",
                    "stream=width,height,codec_name,duration,nb_frames",
                    "-of",
                    "json",
                    str(dest),
                ]
            )
        )["streams"][0]
        assert (
            detail["codec_name"] == "h264" and 4 < float(detail["duration"]) < 27
        ), detail
        subprocess.run(
            ["ffmpeg", "-v", "error", "-xerror", "-i", str(dest), "-f", "null", "-"],
            check=True,
        )
        print(slug, detail, dest.stat().st_size, flush=True)


def cli():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:3100")
    parser.add_argument("--out", type=Path, default=ROOT / "preview/review/motion")
    parser.add_argument("ids", nargs="*")
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as w:
        browser = w.chromium.launch()
        for id in args.ids or CLIPS:
            record(browser, args.base, args.out, id)
        browser.close()


if __name__ == "__main__":
    cli()
