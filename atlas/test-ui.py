"""Playwright regression tests for the interactive collections.

Example after node atlas/build.mjs --offline
  python3 atlas/test-ui.py --suite export,standalone,changed,split --widths 390
Tests consume the public browser UI and saved documents, never the setup API.
"""

import argparse
import json
import sys
import time
import traceback
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect
from ui.tools import access, actions, comparisons, exports, gallery, states, touch

ROOT = Path(__file__).resolve().parents[1]
ITEMS = {
    x["id"]: x
    for x in json.loads((ROOT / "docs/requirements/CONTENT_CATALOG.json").read_text())
    if x["section"] == "browse"
}


def split(items):
    return items.split(",")


def args():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:3100")
    parser.add_argument(
        "--offline", type=Path, default=ROOT / "preview/Fragmenta-07E-UI.html"
    )
    parser.add_argument("--exports", type=Path, default=ROOT / "preview/examples")
    parser.add_argument("--report", type=Path)
    parser.add_argument("--browsers", type=split, default=["chromium"])
    parser.add_argument("--widths", type=split, default=["390"])
    parser.add_argument("--suite", type=split, default=["actions"])
    parser.add_argument("--ids", type=split, default=list(ITEMS))
    parser.add_argument("--stop", action="store_true")
    return parser.parse_args()


def entry(cfg, slug, suite):
    if suite in ("standalone", "split", "changed"):
        directory = cfg.exports / "changed" if suite == "changed" else cfg.exports
        suffix = exports.SUFFIX["html" if suite == "split" else "full"]
        return (directory / (slug + suffix)).resolve().as_uri()
    return (
        (cfg.offline.resolve().as_uri() + "#" if suite == "offline" else cfg.base)
        + "/entry/"
        + slug
        + "/"
    )


def screen(p):
    return p.evaluate("""() => {
       const host=document.querySelector("ui-work");
       const stage=host.shadowRoot.querySelector(".work");
       const doc=document.documentElement;
       return {page:doc.clientWidth,document:doc.scrollWidth,work:stage.clientWidth,content:stage.scrollWidth,height:stage.clientHeight}
    }""")


def bounds(p):
    size = screen(p)
    assert size["document"] <= size["page"] + 1, size
    assert size["work"] >= 200 and size["height"] > 120, size
    assert size["content"] <= size["work"] + 1, size
    return size


def run(p, cfg, suite, slug):
    if suite == "canvas-fallback":
        return access.canvas_fallback(p, cfg)
    if suite == "touch":
        return touch.exercise(p, cfg)
    if suite == "journey":
        return exports.journey(p, cfg)
    if suite in gallery.INDEX:
        return gallery.visit(p, cfg, suite, ITEMS)
    url = entry(cfg, slug, suite)
    if suite == "activation":
        return gallery.activation(p, url, slug)
    p.goto(url)
    if suite in ("standalone", "split", "changed"):
        p.wait_for_selector("ui-work[data-state]")
    else:
        p.wait_for_selector(f'.ui[data-ui="{slug}"][data-ready]')
        expect(p.locator("h1")).to_have_text(ITEMS[slug]["titleJa"])
    p.evaluate("document.fonts.ready")
    if suite == "changed":
        exports.changed(p, slug, cfg.exports)
        return screen(p)
    size = bounds(p)
    if suite in ("axe", "axe-dark"):
        size["axe"] = access.axe(p, suite == "axe-dark")
        return size
    if suite in ("preferences", "forced", "settings", "keyboard", "enlarged"):
        if suite in ("keyboard", "enlarged"):
            size[suite] = getattr(access, suite)(p)
        else:
            size[suite] = getattr(access, suite)(p, ITEMS[slug])
        bounds(p)
        return size
    if suite == "comparisons":
        size["changes"] = comparisons.verify(p, ITEMS[slug])
        bounds(p)
        return size
    if suite == "states":
        size["states"] = states.verify(p, ITEMS[slug])
        return size
    if suite == "export":
        exports.export(p, ITEMS[slug], cfg.exports)
    elif suite in ("actions", "offline", "standalone", "split"):
        getattr(actions, slug.replace("-", "_"))(p)
        bounds(p)
    else:
        raise ValueError(f"Unknown test suite {suite}")
    return size


def check(browser, cfg, suite, width, rows):
    dimensions = list(map(int, width.split("x")))
    w = dimensions[0]
    h = dimensions[1] if len(dimensions) > 1 else (844 if w < 768 else 960)
    p = browser.new_page(
        viewport={"width": w, "height": h},
        has_touch=suite == "touch" or w <= 768,
        is_mobile=True if suite == "touch" else None,
        device_scale_factor=2 if suite == "touch" else 1,
        java_script_enabled=suite not in ("faq-static", "table-static"),
        locale="ja-JP",
        color_scheme="dark" if suite in ("axe-dark", "preferences") else "light",
        reduced_motion=(
            "reduce" if suite in ("preferences", "activation") else "no-preference"
        ),
        forced_colors="active" if suite == "forced" else "none",
    )
    if suite == "activation":
        p.route("**/ui/client.mjs", gallery.delay_activation)
    p.set_default_timeout(6500)
    issue = []

    def network(req):
        dest = urlsplit(req.url)
        if dest.scheme in ("http", "https", "ws", "wss") and (
            dest.netloc != urlsplit(cfg.base).netloc
            or suite in ("standalone", "split", "changed", "offline", "gallery-offline")
            or req.method != "GET"
        ):
            issue.append(f"network {req.method} {req.url[:128]}")

    p.on("request", network)
    p.on("pageerror", lambda err: issue.append(str(err)))
    if suite == "canvas-fallback":
        selected = ["aurora-gradient"]
    elif suite == "journey":
        selected = ["elastic-button"]
    elif suite in (*gallery.INDEX, "touch"):
        selected = ["ui"]
    else:
        selected = cfg.ids
    for slug in selected:
        if suite == "preferences":
            p.emulate_media(reduced_motion="reduce")
        start = time.monotonic()
        row = {
            "engine": browser.browser_type.name,
            "version": browser.version,
            "width": w,
            "height": h,
            "id": slug,
            "suite": suite,
        }
        label = f"{suite} {browser.browser_type.name} {width} {slug}"
        issue.clear()
        try:
            row["result"] = run(p, cfg, suite, slug)
            assert not issue, issue
            print("PASS", label, flush=True)
        except Exception:
            row["error"] = traceback.format_exc()
            print("FAIL", label, row["error"][-1700:], issue, flush=True)
            if cfg.report:
                try:
                    p.screenshot(
                        path=cfg.report.parent / (label.replace(" ", "-") + ".png"),
                        timeout=3200,
                    )
                except Exception:
                    pass
            if cfg.stop:
                raise
        row["seconds"] = round(time.monotonic() - start, 3)
        rows.append(row)
        if cfg.report:
            cfg.report.write_text(json.dumps(rows, indent=2, ensure_ascii=False))
    p.close()


def main():
    cfg = args()
    assert len(ITEMS) == 30 and sum(len(x["states"]) for x in ITEMS.values()) == 120
    assert all(x in ITEMS for x in cfg.ids)
    if cfg.report:
        cfg.report.parent.mkdir(parents=True, exist_ok=True)
    rows = []
    with sync_playwright() as w:
        for name in cfg.browsers:
            browser = getattr(w, name).launch()
            try:
                for suite in cfg.suite:
                    for width in cfg.widths:
                        check(browser, cfg, suite, width, rows)
            finally:
                browser.close()
    errors = [x for x in rows if "error" in x]
    print(len(rows), "tests,", len(errors), "failures")
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(main())
