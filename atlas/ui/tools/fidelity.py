"""Compare the rendered geometry of the live study with its downloaded HTML.

Run --suite export first. The two pages use the same viewport, fonts and reduced
motion setting. Measure every visible HTML box relative to the study, ignoring
the enclosing document. A pixel diagnostic is also available using --captures.
"""

import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[3]
ITEMS = [
    x["id"]
    for x in json.loads((ROOT / "docs/requirements/CONTENT_CATALOG.json").read_text())
    if x["section"] == "browse"
]
MEASURE = """host=>{
   const root=host.shadowRoot;
   const wrap=root.querySelector('.work').getBoundingClientRect();
   const boxes=[];
   for(const el of root.querySelectorAll('.work, .work *')){
     if(!(el instanceof HTMLElement)||el.hidden)continue;
     const r=el.getBoundingClientRect();
     if(!r.width||!r.height)continue;
     const s=getComputedStyle(el);
     boxes.push({
       tag:el.localName,style:[s.color,s.fontFamily,s.fontWeight,s.fontSize,s.lineHeight],
       location:[r.left-wrap.left,r.top-wrap.top,r.width,r.height]
     });
   }
   return {boxes,state:host.dataset.state,width:wrap.width,height:wrap.height};
}"""


def observe(p, url, slug, shot):
    p.goto(url)
    host = p.locator("ui-work[data-state]")
    expect(host).to_be_visible()
    if slug == "file-upload-dropzone":
        # Decode an actual local image, not an empty slot waiting for a URL.
        host.locator(".sample").click()
        expect(host).to_have_attribute("data-state", "selected")
        expect(host.locator("img")).to_be_visible()
        p.mouse.move(0, 0)
    if slug == "smart-skeleton":
        # Wait for the same real completion. The elapsed time is not fixed.
        host.locator(".delay").press("Home")
        expect(host).to_have_attribute("data-state", "loaded")
        p.evaluate("document.activeElement.shadowRoot.activeElement?.blur()")
    p.evaluate("document.fonts.ready")
    host.evaluate("""async el=>{
        await Promise.all(Array.from(el.shadowRoot.querySelectorAll('img'), i=>i.decode()));
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    }""")
    host.scroll_into_view_if_needed()
    if shot:
        host.screenshot(path=shot)
    return host.evaluate(MEASURE)


def compare(site, file):
    assert site["state"] == file["state"], (site["state"], file["state"])
    a, b = site["boxes"], file["boxes"]
    assert len(a) == len(b) > 2, (len(a), len(b))
    greatest = 0
    for left, right in zip(a, b):
        assert (left["tag"], left["style"]) == (right["tag"], right["style"]), (
            left,
            right,
        )
        diff = max(abs(x - y) for x, y in zip(left["location"], right["location"]))
        greatest = max(diff, greatest)
        assert diff <= 1, (left, right)
    return {
        "width": site["width"],
        "height": site["height"],
        "boxes": len(a),
        "maxDifference": greatest,
    }


def diagnostic(first, second):
    # Diagnostic only. Sub-pixel document offsets can change antialiasing
    # and the elapsed time may differ between the two smart-skeleton runs.
    from PIL import Image, ImageStat, ImageChops

    with Image.open(first) as a, Image.open(second) as b:
        return [round(v, 2) for v in ImageStat.Stat(ImageChops.difference(a, b)).mean]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:3100")
    parser.add_argument("--exports", type=Path, default=ROOT / "preview/examples")
    parser.add_argument("--captures", type=Path)
    parser.add_argument("--report", type=Path, required=True)
    parser.add_argument("--engine", default="chromium")
    parser.add_argument("ids", nargs="*")
    cfg = parser.parse_args()
    if cfg.captures:
        cfg.captures.mkdir(parents=True, exist_ok=True)
    results = {}
    issues = []
    with sync_playwright() as w:
        browser = getattr(w, cfg.engine).launch()
        pages = [
            browser.new_page(
                viewport={"width": 390, "height": 844},
                locale="ja-JP",
                color_scheme="light",
                reduced_motion="reduce",
                has_touch=True,
            )
            for _ in range(2)
        ]
        pages[1].on(
            "request",
            lambda req: (
                issues.append(req.url)
                if req.url.startswith(("http:", "https:"))
                else None
            ),
        )
        for p in pages:
            p.on("pageerror", lambda error: issues.append(str(error)))
            p.set_default_timeout(8500)
        for slug in cfg.ids or ITEMS:
            targets = [
                cfg.base + "/entry/" + slug + "/",
                (cfg.exports / (slug + ".standalone.html")).resolve().as_uri(),
            ]
            images = [
                cfg.captures / (slug + f"-{n}.png") if cfg.captures else None
                for n in (0, 1)
            ]
            try:
                pair = [observe(pages[i], targets[i], slug, images[i]) for i in (0, 1)]
                result = compare(*pair)
                if cfg.captures:
                    result["meanAbsRGB"] = diagnostic(*images)
                assert not issues, issues
            except Exception as exc:
                result = {"failed": str(exc)}
            issues.clear()
            print(slug, result, flush=True)
            results[slug] = result
            cfg.report.write_text(
                json.dumps(results, indent=2, ensure_ascii=False) + "\n"
            )
        browser.close()
    assert all("failed" not in x for x in results.values())


if __name__ == "__main__":
    main()
