"""Run after node atlas/release.mjs. Use the exhibition's untouched PNG export."""

import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright

atlas = Path(__file__).resolve().parents[1]
dist = atlas.parent / "dist"
covers = atlas / "covers"


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=dist)) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
        page = browser.new_page()
        response = page.goto(f"http://127.0.0.1:{server.server_port}/exhibition/pose/")
        assert response.ok and page.locator("h1").inner_text() == "風を切る"
        with page.expect_download() as export:
            page.locator("#png").click()
        assert export.value.suggested_filename == "pose.png"
        with Image.open(export.value.path()) as original:
            assert original.size == (3000, 2000)
            for name, width in (("4.webp", 1280), ("4-720.webp", 720)):
                target = covers / name
                size = (width, width * 9 // 16)
                cover = ImageOps.fit(original.convert("RGB"), size, Image.Resampling.LANCZOS)
                cover.save(target, quality=80, method=6)
                print(target.name, cover.size, target.stat().st_size, "bytes")
        browser.close()
    server.shutdown()
