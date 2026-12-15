"""Capture the actual skinned WebGL scene. Serve repo root on port 8041."""

import base64, io, subprocess, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

out = Path("docs/phase-07g1")
url = "http://127.0.0.1:8041/atlas/07g1/"


def scene(page, w, h):
    page.set_viewport_size(dict(width=w, height=h))
    page.goto(url + "body.html?capture")
    page.wait_for_function('typeof window.show==="function"')


def frame(i, v, m, t=0):
    data = page.evaluate(
        """args=>{
        window.show(...args);
        return document.querySelector('#stage').toDataURL('image/jpeg',.96).split(',')[1]
    }""",
        [i, v, m, t],
    )
    return Image.open(io.BytesIO(base64.b64decode(data))).convert("RGB")


def sheet(name, columns, images):
    w, h = images[0].size
    canvas = Image.new(
        "RGB",
        ((w + 3) * columns - 3, (h + 3) * (len(images) // columns) - 3),
        "#faf7ef",
    )
    for k, img in enumerate(images):
        canvas.paste(img, ((k % columns) * (w + 3), (k // columns) * (h + 3)))
    canvas.save(out / (name + ".webp"), quality=92)


def stills():
    scene(page, 320, 388)
    poses = [frame(i, v, 1) for i in range(12) for v in range(5)]
    sheet("directions", 5, poses)
    sheet("poses", 4, poses[2::5])
    scene(page, 540, 670)
    sheet("model", 3, [frame(0, v, 0) for v in [0, 1, 5]])
    sheet("modes", 4, [frame(3, 2, m) for m in range(4)])
    sheet(
        "motion",
        6,
        [frame(i, 1, 1, t * durations[i] / 6) for i in range(12, 17) for t in range(6)],
    )


def videos():
    scene(page, 640, 640)
    for i, name in enumerate(["start", "walk", "run", "jump", "turn"], 12):
        if "start-only" in sys.argv and i != 12:
            continue
        count = round(durations[i] * 24)
        print(name, count, flush=True)
        cmd = [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-s",
            "640x640",
            "-pix_fmt",
            "rgb24",
            "-r",
            "24",
            "-i",
            "-",
            "-threads",
            "1",
            "-c:v",
            "libx264",
            "-crf",
            "17",
            "-movflags",
            "+faststart",
            "-pix_fmt",
            "yuv420p",
            str(out / (name + ".mp4")),
        ]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        frames = [
            frame(i, 1 if i in [13, 14] else 2, 1, j / 24).tobytes()
            for j in range(count)
        ]
        for data in frames * (6 if i == 14 else 4 if i == 13 else 1):
            proc.stdin.write(data)
        proc.stdin.close()
        assert not proc.wait()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"]
        )
        page = browser.new_page()
        page.on("pageerror", lambda error: print(error, flush=True))
        scene(page, 320, 388)
        durations = page.evaluate("durations")
        print(durations, flush=True)
        if "stills" in sys.argv:
            stills()
        elif "start-only" in sys.argv:
            scene(page, 540, 670)
            sheet(
                "motion",
                6,
                [
                    frame(i, 1, 1, t * durations[i] / 6)
                    for i in range(12, 17)
                    for t in range(6)
                ],
            )
        if "videos" in sys.argv:
            videos()
        browser.close()
