"""Capture the actual SVG plates in Chromium. Optional, outside the site build."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import argparse
import json
import os
import subprocess

from PIL import Image
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("--thumbs", action="store_true", help="write the WebP previews used by the site")
parser.add_argument("--dest", type=Path, default=Path("proofs"))
parser.add_argument("--width", type=int, default=1000)
parser.add_argument("--variants", action="store_true")
parser.add_argument("ids", nargs="*")
args = parser.parse_args()


class Silent(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


small = here.parent / "thumbs"
if args.thumbs:
    small.mkdir(exist_ok=True)

with TemporaryDirectory() as tmp, sync_playwright() as pw:
    subprocess.run(["node", str(here / "proof.mjs"), tmp], check=True)
    ids = args.ids or json.loads((Path(tmp) / "order.json").read_text())
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Silent, directory=tmp))
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"), args=["--disable-webgl"])
    width = 1000 if args.thumbs else args.width
    assert width % 5 == 0
    page = browser.new_page(viewport={"width": width, "height": width * 4 // 5})
    errors = []
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
    dest = here.parent / "images" if args.thumbs else args.dest
    dest.mkdir(parents=True, exist_ok=True)
    for name in ids:
        for i in range(4 if args.variants and not args.thumbs else 1):
            page.goto(f"http://127.0.0.1:{server.server_port}/{name}{i}.html")
            page.evaluate("document.fonts.ready")
            png = page.screenshot()
            assert not errors, errors
            if args.thumbs:
                # Keep pixel clusters at a whole multiple of the 250 px grid.
                im = Image.open(BytesIO(png))
                im.save(dest / (name + ".webp"), quality=88, method=6, lossless=name == "pixel-art")
                # Render at the target size to retain small type and hairlines.
                compact = 500 if name == "pixel-art" else 600
                page.set_viewport_size({"width": compact, "height": compact * 4 // 5})
                thumb = Image.open(BytesIO(page.screenshot()))
                thumb.save(small / (name + ".webp"), quality=84, method=6, lossless=name == "pixel-art")
                page.set_viewport_size({"width": width, "height": width * 4 // 5})
            else:
                (dest / (name + ("" if not i else "-" + str(i)) + ".png")).write_bytes(png)
        print(name, flush=True)
    browser.close()
    server.shutdown()
