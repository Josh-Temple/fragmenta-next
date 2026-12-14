import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

os.chdir(Path(__file__).parent)
root = Path("../../../docs/phase-07g")
server = ThreadingHTTPServer(
    ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory="/tmp/fragmenta-wave")
)
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
results = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--enable-unsafe-swiftshader"])
    for mode in ("http", "file", "failure"):
        page = b.new_page(viewport={"width": 1240, "height": 1450})
        page.on("pageerror", lambda e: print(str(e), flush=True))
        if mode == "failure":
            page.route("**/wave.wasm", lambda r: r.abort())
        if mode == "file":
            page.context.set_offline(True)
        page.goto("file:///tmp/lab.html" if mode == "file" else url)
        page.wait_for_function("window.stats", timeout=20000)
        stats = page.evaluate("window.stats")
        print(mode, stats, flush=True)
        if mode == "failure":
            assert "WasmError" in stats
        else:
            assert stats["different"] == 0
        stats["maxChannelErrorVsJS"] = page.evaluate(
            """()=>{const frames=[...document.querySelectorAll("canvas")].map(c=>c.getContext("2d").getImageData(0,0,600,400).data);return frames.map(f=>f.reduce((m,v,j)=>Math.max(m,Math.abs(v-frames[1][j])),0))}"""
        )
        if mode == "http":
            page.locator("main").screenshot(path=str(root / "lab.png"))
        if page.evaluate("!!window.lose"):
            page.evaluate("lose()")
            page.wait_for_timeout(100)
            page.locator("input").fill("77")
            stats["lossFallback"] = page.evaluate(
                '()=>{const c=[...document.querySelectorAll("canvas")];return c[1].toDataURL()===c[4].toDataURL()}'
            )
            assert stats["lossFallback"]
        results[mode] = stats
        page.close()
    b.close()
from PIL import Image

im = Image.open(root / "lab.png")
im.save(root / "lab.webp", quality=91)
(root / "lab.png").unlink()
(root / "lab.json").write_text(json.dumps(results, indent=2) + "\n")
