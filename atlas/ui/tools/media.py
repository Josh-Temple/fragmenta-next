"""Capture final work, comparisons and contact sheets using the built site.

Start a server from dist/ first. No capture is part of a normal site build.
See docs/phase-07e for the optional 38979bf baseline used for rework plates.
"""

import argparse
import json
from base64 import b64decode, b64encode
from html import escape
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[3]
ITEMS = [
    x
    for x in json.loads((ROOT / "docs/requirements/CONTENT_CATALOG.json").read_text())
    if x["section"] == "browse"
]
PILOTS = (1, 10, 11, 20, 23, 25)
# Only the condition changes between sides of a comparison. No illustrative
# app interface is constructed here. A None entry uses the initial interface.
PICKS = [
    "error",
    "active",
    "large-text",
    None,
    "annual",
    "expanded",
    "positive",
    "compact",
    None,
    None,
    "filtered",
    "mobile-sheet",
    "error",
    "error",
    "segmented",
    "multi",
    "before",
    "end",
    "paused",
    "long-text",
    "long-copy",
    "idle",
    "active",
    "paused",
    "tilted",
    "on",
    "paused",
    "open",
    None,
    "long-text",
]
REVISIONS = {
    5: "月額と年額、支払いの単位、選択を一つの視野に収める",
    6: "手元の版から影響のある変更までを絞り込む",
    14: "乗り継ぎの回答と時刻表を一緒に読み、例文から相談を続ける",
    16: "条件を増やす前に候補数を見て、三つの絵柄を比べる",
    22: "冊子の表紙を選ぶ目的を示し、手元の画像なしでも試せるようにする",
    24: "写真の枠と次の行を手掛かりに、時間と位置の変化を分けて読む",
}
HEADER = """<!doctype html><html lang="ja"><meta charset="utf-8">
<style>
* {box-sizing:border-box}
body{margin:0;background:#f5f2e9;color:#122921;font-family:'Noto Sans CJK JP',sans-serif}
header{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid;padding-bottom:17px;margin-bottom:15px;gap:16px}
h1{font:800 30px/1.4 'Noto Serif CJK JP',serif;letter-spacing:.012em;margin:0}
h2{font:700 20px/1.6 'Noto Sans CJK JP',sans-serif;margin:0}
b{font:700 16px/1.4 monospace;color:#a33018;letter-spacing:.035em}
img{display:block;width:100%;outline:1px solid #10272128;outline-offset:-1px}
.summary{width:2260px;padding:52px}
.summary header{padding-bottom:25px;margin-bottom:36px}
.summary h1{font-size:54px}
.summary header b{font-size:26px;letter-spacing:.05em}
.wall{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:32px 22px}
.wall h2{display:grid;grid-template-columns:45px 1fr;margin-top:13px;font-size:21px}
.wall b{font-size:21px}
.pair{width:840px;padding:30px}
.sides{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;}
.sides b{margin-left:.7em;font-size:14px}
.sides h2{margin-bottom:11px}
.note{margin-top:22px;padding-top:14px;border-top:1px solid #8c9b91;font-weight:550;font-size:17px;letter-spacing:.012em;line-height:1.7}
.meta{margin-bottom:12px;font-size:15px;font-weight:650;color:#a33018}
</style>"""
WEBP = """async ([data,quality])=>{
  const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
  const out=document.createElement('canvas');
  out.width=img.naturalWidth;out.height=img.naturalHeight;
  out.getContext('2d').drawImage(img,0,0);
  return out.toDataURL('image/webp',quality).split(',')[1];
}"""


def image(src, typ="png"):
    return (
        '<img alt="" src="data:image/'
        + typ
        + ";base64,"
        + b64encode(src).decode()
        + '">'
    )


def save(path, content):
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_bytes(content)


def webp(page, path, data, quality=0.91):
    content = b64decode(page.evaluate(WEBP, [b64encode(data).decode(), quality]))
    assert content[8:12] == b"WEBP"
    save(path, content)


def sheet(p, html, name):
    p.set_content(HEADER + html)
    p.evaluate(
        "Promise.all([document.fonts.ready,...Array.from(document.images,img=>img.decode())])"
    )
    shot = p.locator("main").screenshot()
    webp(p, name, shot, 0.91)


def overview(p, out):
    tiles = []
    for i, x in enumerate(ITEMS, 1):
        thumb = ROOT / "atlas/ui/thumbs" / (x["id"] + ".webp")
        tiles.append(
            f'<div>{image(thumb.read_bytes(),"webp")}<h2><b>{i:02}</b>{escape(x["titleJa"])}</h2></div>'
        )
    sheet(
        p,
        f"""<main class="summary">
        <header><h1>UIパターン図鑑</h1><b>FRAGMENTA　/　30 INTERACTIVE STUDIES　　07E</b></header>
        <div class="wall">{''.join(tiles)}</div></main>""",
        out / "overview.webp",
    )


def pair(p, i, images, note, path, rework=False):
    labels = ("初稿", "改稿") if rework else ("改善例", "問題例")
    group = "REVISION" if rework else "COMPARISON"
    columns = "".join(
        f"<div><h2>{s}</h2>{image(shot)}</div>" for s, shot in zip(labels, images)
    )
    sheet(
        p,
        f"""<main class="pair">
        <div class="meta">FRAGMENTA　／　07E　　{group}　　 {i:02} / 30</div>
        <header><h1>{escape(ITEMS[i-1]["titleJa"])}</h1><b>390 px</b></header>
        <div class="sides">{columns}</div>
        <div class="note">{escape(note)}</div></main>""",
        path,
    )


def open_entry(page, base, id):
    page.goto(base + "/entry/" + id + "/")
    page.wait_for_selector(".ui-detail[data-ready]")
    page.evaluate("document.fonts.ready")
    page.mouse.move(1, 1)
    page.wait_for_timeout(140)
    return page.locator("ui-work")


def choose(page, state):
    page.locator(f'[data-pick="{state}"]').click()
    page.mouse.move(1, 1)


def shoot(p, i, host):
    if i == 12:
        host.evaluate("e=>e.scrollIntoView({block:'start'})")
        host.locator(".edit").click()
        expect(host.locator("dialog")).to_have_attribute("data-format", "mobile-sheet")
        p.wait_for_timeout(330)
        data = p.screenshot()
        p.keyboard.press("Escape")
        expect(host.locator("dialog")).to_be_hidden()
        return data
    if i == 13:
        choose(p, "error")
    p.wait_for_timeout(520 if i in (23, 25, 26, 28) else 105)
    return host.screenshot()


def comparison(p, base, i, item, board, out):
    slug = item["id"]
    host = open_entry(p, base, slug)
    state = PICKS[i - 1]
    if state and i not in (12, 13):
        choose(p, state)
    if i == 20:
        host.locator(".phase").press("Home")
    if i == 19:
        # Change only the contrast treatment at exactly the same phase.
        p.locator("[data-param=intensity]").press("End")
    if i == 30:
        expect(host.locator(".columns")).to_contain_text("1段")
    images = []
    rows = []
    for variant in ("false", "true"):
        if variant == "true":
            p.locator('[data-bad="true"]').click()
            p.mouse.move(1, 1)
        expect(p.locator(f'[data-bad="{variant}"]')).to_have_attribute(
            "aria-pressed", "true"
        )
        snap = shoot(p, i, host)
        bbox = host.bounding_box()
        rows.append(
            {
                "mode": "problem" if variant == "true" else "good",
                "width": round(bbox["width"]),
                "height": round(bbox["height"]),
                "state": (
                    host.get_attribute("data-state") if i != 12 else "mobile-sheet"
                ),
                "values": p.locator("[data-param]").evaluate_all(
                    "nodes=>nodes.map(e=>e.value)"
                ),
            }
        )
        images.append(snap)
    assert (
        rows[0]["width"] == rows[1]["width"] == 359
        and rows[0]["values"] == rows[1]["values"]
    ), rows
    assert images[0] != images[1], slug
    pair(
        board,
        i,
        images,
        p.locator("[data-why]").inner_text(),
        out / "compare" / (slug + ".webp"),
    )
    return rows


def prints(p, width, base, i, item, board, out):
    slug = item["id"]
    host = open_entry(p, base, slug)
    if i == 25:
        choose(p, "tilted")
        p.wait_for_timeout(360)
    if i == 20:
        host.locator(".phase").press("Home")
    if i == 23:
        host.locator(".key").focus()
        p.keyboard.down("Space")
        p.wait_for_timeout(275)
        p.keyboard.up("Space")
        p.wait_for_timeout(940)
        p.mouse.move(4, 4)
    p.evaluate("document.activeElement.blur()")
    p.evaluate("scrollTo(0,0)")
    page_shot = p.screenshot()
    save(out / "originals" / f"{slug}-{width}.png", page_shot)
    webp(board, out / "screens" / f"{slug}-{width}.webp", page_shot, 0.93)
    if width == 1440:
        work = host.screenshot()
        save(out / "originals" / (slug + ".png"), work)
        webp(board, out / "large" / (slug + ".webp"), work, 0.96)


def new_page(b, w, h, dpr):
    p = b.new_page(
        locale="ja-JP",
        viewport={"width": w, "height": h},
        has_touch=w < 750,
        device_scale_factor=dpr,
        color_scheme="light",
    )
    p.set_default_timeout(9300)
    return p


def cli():
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("--base", default="http://127.0.0.1:3100")
    a.add_argument(
        "--before", type=Path, help="Directory of 390px initial captures, <NN>-390.png"
    )
    a.add_argument("--out", type=Path, default=ROOT / "preview/review/media")
    a.add_argument("--tasks", default="overview,comparison,prints")
    a.add_argument("--only", type=int, nargs="+", default=range(1, 31))
    cfg = a.parse_args()
    tasks = cfg.tasks.split(",")
    out = cfg.out
    with sync_playwright() as w:
        b = w.chromium.launch()
        board = new_page(b, 920, 1260, 1.5)
        if "overview" in tasks:
            large = new_page(b, 2340, 1100, 1)
            overview(large, out)
            large.close()
        if "comparison" in tasks:
            p = new_page(b, 390, 844, 2)
            report = {}
            manifest = out / "captures.json"
            if manifest.exists():
                report = json.loads(manifest.read_text())
            for i in cfg.only:
                slug = ITEMS[i - 1]["id"]
                print("comparison", slug, flush=True)
                result = comparison(p, cfg.base, i, ITEMS[i - 1], board, out)
                report[slug] = result
                (out / "captures.json").write_text(
                    json.dumps(report, ensure_ascii=False, indent=2)
                )
            p.close()
        if "prints" in tasks:
            for width, height in [(1440, 1040), (390, 844)]:
                p = new_page(b, width, height, 2)
                p.goto(cfg.base + "/ui/")
                p.wait_for_selector(".ui-index[data-ready]")
                p.evaluate("document.fonts.ready")
                webp(board, out / "screens" / f"index-{width}.webp", p.screenshot())
                for i in PILOTS:
                    if i in cfg.only:
                        print("print", width, i, flush=True)
                        prints(p, width, cfg.base, i, ITEMS[i - 1], board, out)
                p.close()
        if "revisions" in tasks or cfg.before:
            assert cfg.before
            p = new_page(b, 390, 960, 1)
            for i, reason in REVISIONS.items():
                if i not in cfg.only:
                    continue
                print("revision", i, flush=True)
                slug = ITEMS[i - 1]["id"]
                old = (cfg.before / f"{i:02}-390.png").read_bytes()
                host = open_entry(p, cfg.base, slug)
                current = host.screenshot()
                save(out / "revised" / f"{i:02}-390.png", current)
                pair(
                    board,
                    i,
                    [old, current],
                    reason,
                    out / "changes" / (slug + ".webp"),
                    True,
                )
            p.close()
        b.close()


if __name__ == "__main__":
    cli()
