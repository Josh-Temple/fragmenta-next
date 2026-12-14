"""Independent, local, browser-level acceptance gate for Fragmenta 07F.

Build first with node atlas/build.mjs --offline. Then for a full pass run:
  python3 atlas/test-studio.py --browsers chromium,firefox,webkit
Only Playwright Python and Pillow are required. An optional --axe path loads
a test-only copy of axe-core. No cloud services or personal files are used.
"""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import hashlib
import json
import os
import sys
import time
import traceback
from playwright.sync_api import sync_playwright
from qa07f.lab import Room
from qa07f import journeys, media, continuity, access

CASES = {
    "01-direction": journeys.direction,
    "02-prompts": journeys.outputs,
    "03-warning": journeys.warning,
    "04-reset": journeys.reset,
    "05-pair": media.pair,
    "06-reject": media.reject,
    "07-palette": media.palette,
    "08-type": media.typeproof,
    "09-share": continuity.share,
    "10-transfer": continuity.transfer,
    "11-protect": continuity.protect,
    "12-ui": continuity.ui,
    "13-contrast": media.contrast,
    "14-atlases": journeys.atlases,
    "15-history": continuity.history,
    "16-disabled": access.denied,
    "17-display": access.display,
    "18-keyboard": access.keyboard,
    "19-preview": journeys.preview,
    "20-settings": continuity.settings,
    "21-gestures": media.gestures,
}
HEIGHTS = {320: 740, 360: 740, 390: 844, 430: 932, 768: 1024, 844: 390, 1440: 960}


class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def verify(root):
    req = root / "docs" / "requirements"
    expected = {
        "CONTENT_CATALOG.json": "d04cb1e52be4d75e7621a8d2daa353821ba12a441d232993696fc17fdf2a4027",
        "DISCOVERY.json": "1f7637b6fec46f701ef29b946310ee14b46fecba8a9c18980d7a1d5fa455fffe",
    }
    for name, checksum in expected.items():
        assert digest(req / name) == checksum, f"07E inventory changed: {name}"
    atlas = json.loads((req / "CONTENT_CATALOG.json").read_text())
    actual = {p.name for p in (root / "dist" / "entry").iterdir() if p.is_dir()}
    assert len(atlas) == 334 and actual == set(item["id"] for item in atlas)
    assert sum(len(x["related"]) for x in atlas) == 1148
    assert sum(x["publication"] == "draft" for x in atlas) == 264
    return atlas


def split(s):
    return s.split(",")


def options():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--repo", type=Path, default=Path(__file__).resolve().parents[1])
    ap.add_argument("--out", type=Path)
    ap.add_argument("--browsers", type=split, default=["chromium"])
    ap.add_argument("--editions", type=split, default=["site", "file"])
    ap.add_argument("--widths", type=split, default=split("360,390,430,768,1440"))
    ap.add_argument("--cases", type=split, default=list(CASES))
    ap.add_argument("--axe", type=Path)
    ap.add_argument("--captures", action="store_true")
    ap.add_argument("--stop", action="store_true")
    cfg = ap.parse_args()
    cfg.repo = cfg.repo.resolve()
    cfg.out = (cfg.out or cfg.repo / "preview" / "qa-07f").resolve()
    cfg.out.mkdir(parents=True, exist_ok=True)
    cfg.widths = [int(n) for n in cfg.widths]
    if any(k not in CASES for k in cfg.cases):
        ap.error("Valid --cases: " + ",".join(CASES))
    if any(edition not in {"site", "file", "tools"} for edition in cfg.editions):
        ap.error("Valid --editions: site,file,tools")
    return cfg


def run(cfg, browser, origin, rows):
    for edition in cfg.editions:
        for width in cfg.widths:
            for case in cfg.cases:
                room = Room(cfg, browser, origin, edition, width, HEIGHTS[width], case)
                start = time.monotonic()
                label = f"{room.engine}-{edition}-{width}-{case}"
                row = dict(case=case, edition=edition, width=width, height=room.height,
                           engine=room.engine, version=browser.version)
                try:
                    row["observed"] = CASES[case](room)
                    room.finish()
                except Exception as exc:
                    row["failure"] = (str(exc) or type(exc).__name__)[:1000]
                    path = cfg.out / (label + ".txt")
                    path.write_text(traceback.format_exc())
                    room.error_shot()
                finally:
                    row["problems"] = room.issues
                    row["requests"] = room.count
                    row["pass"] = not row.get("failure") and not room.issues
                    row["seconds"] = round(time.monotonic() - start, 2)
                    room.close()
                print("PASS" if row["pass"] else "FAIL", label,
                      row.get("failure", "")[:180], room.issues[:2], flush=True)
                rows.append(row)
                report = cfg.out / "cases.json"
                report.write_text(json.dumps(rows, ensure_ascii=False, indent=2))
                if cfg.stop and not row["pass"]:
                    raise RuntimeError(label)


def main():
    cfg = options()
    cfg.atlas = verify(cfg.repo)
    rows = []
    handler = partial(Local, directory=str(cfg.repo / "dist"))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{server.server_port}"
        for name in cfg.browsers:
            engine = getattr(pw, name)
            key = {"chromium": "CHROME_BIN", "firefox": "FIREFOX_BIN", "webkit": "WEBKIT_BIN"}[name]
            browser = engine.launch(executable_path=os.getenv(key))
            try:
                run(cfg, browser, origin, rows)
            finally:
                browser.close()
        server.shutdown()
    failed = sum(not r["pass"] for r in rows)
    print(f"{len(rows)} checks, {failed} failures")
    return int(bool(failed))


if __name__ == "__main__":
    sys.exit(main())
