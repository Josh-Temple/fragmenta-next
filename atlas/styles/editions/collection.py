"""Capture the built book, its press sheet and real phone-sized viewports.

The sheet uses the site's actual images, captions and ordering, with print
margins and a running head instead of the web navigation. Phone and desktop
examples are unmodified screens. No network access is needed.
"""

import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright


def ready(page):
    page.evaluate("""async () => {
        const images = [...document.images];
        for (const image of images) image.loading="eager";
        await Promise.all(images.map(image=>image.decode()));
        await document.fonts.ready;
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    }""")


def sheet(browser, doc, out):
    page = browser.new_page(
        viewport={"width": 1600, "height": 1000}, device_scale_factor=2, offline=True
    )
    page.goto(doc)
    page.wait_for_selector("#families")
    page.evaluate("""() => {
        const book=document.querySelector('.ferry-index');
        const art=book.querySelector('.exhibition');
        document.body.replaceChildren(book);
        book.replaceChildren();
        book.innerHTML=`
         <div class="imprint"><strong>Fragmenta</strong><span>デザインスタイル図鑑</span><b>07D &nbsp; / &nbsp; 24 WORKS</b></div>
         <div class="headline"><div><em>Last Ferry</em>最終便のための24のデザイン</div>
         <div class="departure">19:40 &nbsp;→&nbsp; B</div></div>`;
        book.append(art);
    }""")
    page.add_style_tag(content="""
        body{background:#f6f4ee;width:100%;max-width:none;padding:0;margin:0}
        .ferry-index{padding:48px 64px 58px;max-width:none;
          background:#f6f4ee;color:#172c28;letter-spacing:.01em}
        .imprint,.headline,.headline>div{display:flex;align-items:center}
        .imprint{gap:26px;border-bottom:2px solid;padding-bottom:14px;font-weight:700;font-size:19px}
        .imprint strong{font:760 42px/1.1 FFraunces;letter-spacing:-.06em}
        .imprint b{margin-left:auto;font:570 19px FInter;letter-spacing:.065em}
        .headline{justify-content:space-between;margin:25px 0 31px;
          font:650 30px/1.2 var(--serif);font-feature-settings:"palt"}
        .headline em{font:italic 590 65px/1.2 FBodoni;margin-right:34px;letter-spacing:-.06em}
        .departure{font:680 36px/1 FInter;color:#aa361e;letter-spacing:-.035em}
        .exhibition{gap:32px 20px}
        .edition-caption{margin-top:11px;gap:12px}
        .edition-caption b{font-size:18px;line-height:1.3}
        .edition-caption span{font-size:15px}
        .edition-caption small{font-size:14px;color:#354741}
        .edition{color:inherit!important}
        .edition-art img{transform:none!important;transition:none}
        .blank .imprint,.blank .headline,.blank .edition-caption{display:none}
        .blank .exhibition{gap:12px}
        .blank{padding:18px}
    """)
    ready(page)
    assert page.locator(".edition").count() == 24
    page.screenshot(path=out / "Last-Ferry-24.png", full_page=True)
    page.locator(".ferry-index").evaluate("el=>el.classList.add('blank')")
    page.screenshot(path=out / "Last-Ferry-24-blind.jpg", full_page=True, quality=94)
    page.close()


def screens(browser, doc, out):
    for width, height, slug in [
        (360, 800, "art-deco"),
        (390, 844, "pixel-art"),
        (430, 932, "y2k"),
        (768, 1024, "glass"),
        (1440, 940, "swiss"),
    ]:
        page = browser.new_page(
            viewport={"width": width, "height": height},
            is_mobile=width < 800,
            has_touch=True,
            offline=True,
            reduced_motion="reduce",
            device_scale_factor=2 if width < 768 else 1,
        )
        page.goto(doc)
        page.wait_for_selector("#unlabel")

        def save(name):
            ready(page)
            assert page.evaluate("innerWidth >= document.documentElement.scrollWidth")
            page.screenshot(path=out / f"{width}-{name}.png")

        if width in [390, 768, 1440]:
            save("gallery")
        page.locator(f'.edition[data-key="{slug}"]').click()
        page.wait_for_selector("#proof-value")
        save(slug)
        if slug == "pixel-art":
            page.locator(".layer").click()
            page.wait_for_selector(".layer[aria-pressed=true]")
            save("pixel-art-lens")
        if slug == "art-deco":
            page.locator(".magnify").click()
            page.locator(".zoom-tools button").nth(1).click()
            save("art-deco-2x")
        if width in [390, 1440]:
            page.goto(doc + "#/styles/compare/?a=swiss&b=neo-brutalism&view=2")
            page.wait_for_selector(".pair-side svg")
            save("timetable")
        page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--file", type=Path, default=Path("preview/Fragmenta-07D-Styles.html"))
    parser.add_argument("--dest", type=Path, default=Path("preview/screens"))
    args = parser.parse_args()
    args.dest.mkdir(parents=True, exist_ok=True)
    doc = args.file.resolve().as_uri()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--disable-webgl"])
        sheet(browser, doc, args.dest)
        screens(browser, doc, args.dest)
        browser.close()
