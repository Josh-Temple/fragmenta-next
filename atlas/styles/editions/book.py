"""Print one A4 reference sheet per plate from the offline browser edition.

Use --native to retain the browser's SVG print output, which can be large
with textured or filtered illustrations. In compact mode only the artwork
is flattened, at a whole multiple of the pixel grid and over 300 ppi.
"""

import argparse
from base64 import b64encode
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter


def capture(page, name):
    art = page.locator(".artboard")
    art.evaluate("""el=>{
        el.style.position="fixed";
        el.style.inset="0 auto auto 0";
        el.style.width="1500px";
        el.style.zIndex=100;
    }""")
    blob = art.screenshot()
    picture = Image.open(BytesIO(blob))
    assert picture.size == (1500, 1200)
    mime = "png"
    if name != "pixel-art":
        image = BytesIO()
        picture.convert("RGB").save(image, format="JPEG", quality=93, subsampling=0)
        blob = image.getvalue()
        mime = "jpeg"
    art.evaluate(
        """async (el,src)=>{
        const pic=new Image();
        pic.src=src;
        pic.alt=el.firstElementChild.getAttribute("aria-label");
        pic.style.cssText="display:block;width:100%;height:auto";
        await pic.decode();
        el.removeAttribute("style");
        el.replaceChildren(pic);
    }""",
        f"data:image/{mime};base64," + b64encode(blob).decode(),
    )


def book(browser, doc, output, native):
    page = browser.new_page(
        viewport={"width": 1600, "height": 1250}, offline=True, reduced_motion="reduce"
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(doc)
    page.wait_for_selector("#families")
    order = page.locator(".edition").evaluate_all("links=>links.map(a=>a.dataset.key)")
    assert len(set(order)) == len(order) == 24
    writer = PdfWriter()
    writer.add_metadata(
        {
            "/Title": "Last Ferry  最終便のための24のデザイン",
            "/Author": "Fragmenta",
            "/Subject": "デザインスタイル図鑑 07D",
        }
    )
    for index, name in enumerate(order):
        page.goto(doc + "#/entry/" + name + "/")
        page.wait_for_selector(f'[data-ferry="{name}"] #proof-value')
        title = page.locator("h1").text_content()
        page.evaluate("document.fonts.ready")
        if not native:
            capture(page, name)
        page.emulate_media(media="print")
        page.evaluate("document.fonts.ready")
        sheet = PdfReader(
            BytesIO(page.pdf(format="A4", prefer_css_page_size=True, print_background=True))
        )
        assert len(sheet.pages) == 1, (name, len(sheet.pages))
        assert not errors, errors
        writer.add_page(sheet.pages[0])
        caption = f"{index+1:02d}   {title}"
        writer.add_outline_item(caption, index)
        print(caption, flush=True)
        page.emulate_media(media="screen")
    writer.compress_identical_objects()
    output.parent.mkdir(exist_ok=True, parents=True)
    writer.write(output)
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file", type=Path, default=Path("preview/Fragmenta-07D-Styles.html"))
    parser.add_argument("--output", type=Path, default=Path("preview/Last-Ferry.pdf"))
    parser.add_argument("--native", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--disable-webgl"])
        book(browser, args.file.resolve().as_uri(), args.output, args.native)
        browser.close()
