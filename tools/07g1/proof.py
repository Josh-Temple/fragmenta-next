"""Sample the encoded H.264 films, compare prints and prepare light covers."""

from pathlib import Path
from PIL import Image, ImageOps
import subprocess, io

art = Path("docs/phase-07g1")


def grid(rows, filename, size):
    w, h = size
    board = Image.new(
        "RGB", ((w + 4) * len(rows[0]) - 4, (h + 4) * len(rows) - 4), "#f6f3ec"
    )
    for j, row in enumerate(rows):
        for i, img in enumerate(row):
            board.paste(
                ImageOps.contain(img, size),
                (
                    (w + 4) * i + (w - min(w, int(img.width * h / img.height))) // 2,
                    (h + 4) * j + (h - min(h, int(img.height * w / img.width))) // 2,
                ),
            )
    board.save(art / filename, quality=92)


old = Image.open(art.parent / "phase-07g/works.webp")
new = Image.open(art / "modes.webp")
rows = []
for i, name in enumerate(["city", "landscape", "runner"]):
    x, y = [(0, 0), (728, 0), (728, 488)][i]
    if i < 2:
        im = Image.open(art / (name + ".webp"))
        im.thumbnail((1280, 720))
        im.save("atlas/07g1/" + name + ".webp", quality=87)
    else:
        im = new.crop((543, 0, 1083, 670))
    rows.append([old.crop((x, y, x + 720, y + 480)), im])
grid(rows, "before-after.webp", (720, 460))


def frames(name):
    film = str(art / (name + ".mp4"))
    duration = float(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "csv=p=0",
                film,
            ]
        )
    )
    assert duration > 1
    for i in range(5):
        t = duration * (i + 0.25) / 5
        data = subprocess.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-threads",
                "1",
                "-ss",
                str(t),
                "-i",
                film,
                "-frames:v",
                "1",
                "-f",
                "image2pipe",
                "-vcodec",
                "png",
                "-",
            ]
        )
        yield Image.open(io.BytesIO(data))


grid(
    [list(frames(n)) for n in ["start", "walk", "run", "jump", "turn"]],
    "film.webp",
    (270, 270),
)
grid(
    [list(frames(n)) for n in ["city", "landscape", "controls"]],
    "film-wide.webp",
    (384, 240),
)
