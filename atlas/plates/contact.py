"""Build contact sheets after proof.py. The second URL serves the untouched 07F.1 dist."""

import base64
import sys
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

out = Path("docs/phase-07g")
proof = Path(sys.argv[1])
names = ["city", "sea", "camera", "pose"]


def sheet(name, images, cols, w, h, gap=4):
    board = Image.new(
        "RGB", ((w + gap) * cols, (h + gap) * (len(images) // cols)), "#f4f2eb"
    )
    for i, im in enumerate(images):
        board.paste(
            im.resize((w, h), Image.Resampling.LANCZOS),
            ((i % cols) * (w + gap) + gap // 2, (i // cols) * (h + gap) + gap // 2),
        )
    board.save(out / (name + ".webp"), quality=92)


with sync_playwright() as pw:
    t = pw.chromium.launch().new_page()
    t.add_script_tag(path="atlas/plates/pose.js")
    poses = []
    for x, y in [(50, 50), (0, 50), (100, 50), (50, 100), (50, 0)]:
        for i in range(6):
            poses.append(
                Image.open(
                    BytesIO(
                        base64.b64decode(
                            t.evaluate(
                                """a=>{
                let c=document.createElement("canvas");c.width=1200;c.height=800
                pose(c.getContext("2d"),...a);return c.toDataURL().split(",")[1]
            }""",
                                [x, y, i, False],
                            )
                        )
                    )
                )
            )
    sheet("poses", poses, 6, 240, 160, 0)
    t.goto(sys.argv[2] + "/make/")
    t.wait_for_timeout(500)
    comparison = []
    for scene, name in zip(["city", "cape", "camera", "harbor"], names):
        t.select_option("#scene", scene)
        if scene == "harbor":
            t.select_option("#p", "P-014")
        t.wait_for_timeout(350)
        old = t.locator("#pressCanvas").evaluate("c=>c.toDataURL().split(',')[1]")
        comparison.extend(
            [
                Image.open(BytesIO(base64.b64decode(old))),
                Image.open(proof / (name + ".png")),
            ]
        )
    sheet("before-after", comparison, 2, 540, 360)
    sheet("works", comparison[1::2], 2, 720, 480)
    phones = [Image.open(proof / (n + "-390.png")) for n in names]
    h = max(im.height for im in phones)
    padded = []
    for im in phones:
        canvas = Image.new("RGB", (390, h), "#f4f2eb")
        canvas.paste(im)
        padded.append(canvas)
    sheet("mobile", padded, 4, 390, h)
