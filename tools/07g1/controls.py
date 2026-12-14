"""Render a short interaction demo. Serve repository root on port 8041."""

import io
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
from PIL import Image

out = Path("docs/phase-07g1")
with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"]
    )
    page = browser.new_page(
        viewport={"width": 390, "height": 890}, device_scale_factor=2
    )
    page.goto("http://127.0.0.1:8041/atlas/07g1/body.html")
    page.wait_for_function("!!window.show", timeout=90000)
    Image.open(io.BytesIO(page.screenshot())).save(out / "body-mobile.webp", quality=94)
    page.set_viewport_size({"width": 1100, "height": 760})
    proc = subprocess.Popen(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-r",
            "8",
            "-i",
            "-",
            "-threads",
            "1",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-crf",
            "18",
            str(out / "controls.mp4"),
        ],
        stdin=subprocess.PIPE,
    )

    def snap(n):
        image = page.screenshot(scale="css")
        proc.stdin.write(image * n)

    def select(key, value):
        page.select_option("#" + key, str(value))
        snap(7)

    snap(6)
    select("pose", 5)
    select("view", 1)
    select("style", 3)
    select("pose", 3)
    select("view", 2)
    # Drag through an arc from the three-quarter view towards the front.
    page.mouse.move(300, 410)
    page.mouse.down()
    for i in range(1, 10):
        page.mouse.move(300 + 10 * i, 410 + 3 * i)
        snap(1)
    page.mouse.up()
    select("style", 2)
    select("pose", 10)
    proc.stdin.close()
    assert proc.wait() == 0
    browser.close()
