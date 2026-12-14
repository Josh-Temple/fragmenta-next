"""Run after build.mjs --offline. Pass the local dist server URL and output directory."""

import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

url, directory = sys.argv[1:]
out = Path(directory)
out.mkdir(exist_ok=True, parents=True)
names = ["city", "sea", "camera", "pose"]
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    t = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
    errors = []
    t.on("pageerror", lambda e: errors.append(str(e)))
    for i, id in enumerate(names):
        t.goto(url + "/exhibition/" + id + "/")
        assert t.locator("nav button").nth(i).get_attribute("aria-pressed") == "true"
        t.screenshot(path=out / (id + "-390.png"), full_page=True)
        with t.expect_download() as download:
            t.click("#png")
        download.value.save_as(out / (id + ".png"))
        assert Image.open(out / (id + ".png")).size == (3000, 2000)
        assert not errors, errors
        print(id, flush=True)
        cmd = [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-framerate",
            "12",
            "-i",
            "-",
            "-pix_fmt",
            "yuv420p",
            "-c:v",
            "libx264",
            "-crf",
            "17",
            "-movflags",
            "+faststart",
            str(out / (id + ".mp4")),
        ]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as film:

            def shot(count=1):
                film.stdin.write(t.screenshot() * count)

            shot(8)
            t.tap("#guide")
            t.mouse.move(190, 215)
            t.mouse.down()
            for x in [*range(190, 340, 10), *range(340, 49, -10), *range(50, 191, 10)]:
                t.mouse.move(x, 215)
                shot()
            t.mouse.up()
            t.tap("#guide")
            if i == 3:
                for k in range(6):
                    t.select_option("select", str(k))
                    t.wait_for_timeout(180)
                    shot(7)
            else:
                for k in [1, 2]:
                    for v in [0, 100, 50]:
                        t.locator("input").nth(k).fill(str(v))
                        t.wait_for_timeout(180)
                        shot(6)
            film.stdin.close()
            assert film.wait() == 0
    browser.close()
for id in names:
    shutil.copyfile("dist/exhibition/" + id + "/index.html", out / (id + ".html"))
shutil.copyfile("dist/exhibition/index.html", out / "Fragmenta.html")
