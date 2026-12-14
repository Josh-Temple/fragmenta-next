"""Create the 30 stills using the real site, one visible study at a time."""

import argparse
import json
from base64 import b64decode, b64encode
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
# The right-hand setting is the vertical focal point in the full size print.
CROPS = {
    "before-after-slider": (".work", 0.0),
    "aurora-gradient": (".sky", 0.5),
    "kinetic-typography": (".print", 0.23),
    "smart-skeleton": (".roll", 0.52),
    "glass-tilt": (".tank", 0.46),
    "glitch-text": (".tube", 0.44),
    "warm-neo-brutalist-editorial": (".extra", 0.06),
    "editorial-split-layout": (".journal", 0.04),
    "elastic-button": (".work", 1.0),
    "ai-chat-interface": (".chat", 0.4),
}
VIEWPORTS = {"modal-dialog-drawer": 674, "smart-skeleton": 521}
STATES = {
    "smart-skeleton": "loaded",
    "glass-tilt": "tilted",
    "fluid-toggle": "on",
    "morph-fab": "open",
}
ENCODE = """async ([src,focus])=>{
   const image=new Image();
   image.src="data:image/png;base64,"+src;
   await image.decode();
   const canvas=document.createElement('canvas');
   canvas.width=720;
   canvas.height=504;
   const ctx=canvas.getContext('2d');
   ctx.imageSmoothingQuality="high";
   const scale=Math.max(canvas.width/image.width,canvas.height/image.height);
   const w=image.width*scale, h=image.height*scale;
   ctx.drawImage(image, (720-w)/2, (504-h)*focus, w, h);
   return canvas.toDataURL('image/webp',.9).split(',')[1];
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ids", nargs="*")
    parser.add_argument("--base", default="http://127.0.0.1:3100")
    config = parser.parse_args()
    items = json.loads((ROOT / "docs/requirements/CONTENT_CATALOG.json").read_text())
    folder = ROOT / "atlas/ui/thumbs"
    folder.mkdir(exist_ok=True)
    with sync_playwright() as w:
        browser = w.chromium.launch()
        p = browser.new_page(
            viewport={"width": 1440, "height": 1240},
            locale="ja-JP",
            device_scale_factor=1.5,
        )
        p.set_default_timeout(6000)
        for item in items:
            slug = item["id"]
            if item["section"] != "browse" or (config.ids and slug not in config.ids):
                continue
            p.set_viewport_size({"width": VIEWPORTS.get(slug, 1440), "height": 1240})
            p.goto(config.base + "/entry/" + slug + "/")
            p.wait_for_selector("[data-ready]")
            p.evaluate("document.fonts.ready")
            if slug in STATES:
                p.locator(f'[data-pick="{STATES[slug]}"]').click()
            if slug in ("kinetic-typography", "glitch-text"):
                p.locator("ui-work .phase").press("Home")
            p.mouse.move(1, 1)
            p.wait_for_timeout(550 if slug in STATES else 95)
            element, focus = CROPS.get(slug, (".work", 0.15))
            capture = p.locator("ui-work " + element).screenshot()
            image = b64decode(p.evaluate(ENCODE, [b64encode(capture).decode(), focus]))
            assert image[8:12] == b"WEBP"
            (folder / (slug + ".webp")).write_bytes(image)
            print(slug, len(image), flush=True)
        browser.close()


if __name__ == "__main__":
    main()
