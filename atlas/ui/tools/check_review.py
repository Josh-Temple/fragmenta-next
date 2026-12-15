"""Check the phone review package against the files a browser actually saved.

Serve dist/ with the generated review folder mounted at /review/ (see docs).
Use --ranges when the local server supports HTTP partial responses.
"""

from argparse import ArgumentParser
from hashlib import sha256
from html.parser import HTMLParser
import json
import os
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[3]
WIDTHS = [320, 360, 390, 430, 768, 1440]


def verify_archives(out):
    examples = ROOT / "preview/examples"
    with ZipFile(out / "Fragmenta-07E-UI.zip") as z:
        name = "Fragmenta-07E-UI.html"
        assert z.namelist() == [name]
        assert z.read(name) == (ROOT / "preview" / name).read_bytes()
    with ZipFile(out / "lift-5.zip") as z:
        assert len(z.namelist()) == 4
        for name in z.namelist():
            assert (
                z.read(name) == (examples / "journey/chromium-390" / name).read_bytes()
            )
        data = json.loads(z.read("elastic-button.json"))
        assert data["changes"] == {"lift": {"from": 4, "to": 5}}
    packs = sorted((out / "examples").glob("*.zip"))
    assert len(packs) == 30
    with ZipFile(out / "Fragmenta-30.zip") as large:
        assert len(set(large.namelist())) == 211
        for file in packs:
            with ZipFile(file) as small:
                assert len(set(small.namelist())) == 8
                assert small.read("README.txt") == large.read("README.txt")
                for name in set(small.namelist()) - {"README.txt"}:
                    assert name.startswith(file.stem)
                    assert small.read(name) == large.read(file.stem + "/" + name)
                    assert small.read(name) == (examples / name).read_bytes()


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()

    def handle_starttag(self, tag, attrs):
        for attr, path in attrs:
            if attr in ("href", "src") and not path.startswith(("#", "data:")):
                self.paths.add(path)


def verify_links(base, ranges):
    links = Links()
    with urlopen(base, timeout=15) as response:
        links.feed(response.read().decode())
    for path in sorted(links.paths):
        url = urljoin(base, path)
        assert urlsplit(url)[:2] == urlsplit(base)[:2], path
        with urlopen(Request(url, method="HEAD"), timeout=15) as response:
            assert (
                response.status == 200 and int(response.headers["Content-Length"]) > 0
            ), path
        if ranges and path.endswith(".mp4"):
            req = Request(url, headers={"Range": "bytes=0-127"})
            with urlopen(req, timeout=15) as response:
                assert response.status == 206 and len(response.read()) == 128
    return len(links.paths)


def retrieve(p, out):
    files = [
        "Fragmenta-07E-UI.html",
        "Fragmenta-30.zip",
        "lift-5.zip",
        "examples/inline-validation.standalone.html",
        "motion/elastic-button.mp4",
    ]
    for file in files:
        with p.expect_download() as started:
            p.locator(f'a[href="{file}"][download]').first.click()
        data = started.value
        assert not data.failure() and data.suggested_filename == Path(file).name
        assert (
            sha256(data.path().read_bytes()).digest()
            == sha256((out / file).read_bytes()).digest()
        )
    return len(files)


def open_examples(p, base):
    p.locator(
        'a[href="examples/inline-validation.standalone.html"]:not([download])'
    ).click()
    email = p.locator("ui-work #email")
    email.fill("umi")
    email.press("Enter")
    expect(p.locator("ui-work #response")).to_contain_text("@")
    p.go_back()
    p.locator('a[href="Fragmenta-07E-UI.html"]:not([download])').click()
    p.wait_for_selector(".ui-index[data-ready]")
    p.locator("ui-work .key").tap()
    expect(p.locator("ui-work .count b")).to_have_text("001")
    p.goto(base)
    p.locator('a[href="lift-5/elastic-button.standalone.html"]').click()
    expect(p.locator("ui-work .lift")).to_have_text("5 px")
    p.locator("ui-work .key").tap()
    expect(p.locator("ui-work .count b")).to_have_text("001")
    p.goto(base)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:3200/review/")
    parser.add_argument("--out", type=Path, default=ROOT / "preview/review")
    parser.add_argument("--ranges", action="store_true")
    parser.add_argument("--report", type=Path)
    cfg = parser.parse_args()
    base = cfg.base.rstrip("/") + "/"
    verify_archives(cfg.out)
    result = {
        "archiveCount": 33,
        "links": verify_links(base, cfg.ranges),
        "ranges": cfg.ranges,
        "widths": [],
        "movies": {},
    }
    print(result["links"], "local destinations", flush=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in WIDTHS:
            p = browser.new_page(
                viewport={"width": width, "height": 844},
                is_mobile=width < 720,
                has_touch=width < 720,
                locale="ja-JP",
            )
            errors = []
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.set_default_timeout(11000)
            p.goto(base)
            p.evaluate("document.fonts.ready")
            expect(p.locator(".browse summary")).to_have_count(30)
            expect(p.locator(".play")).to_have_count(10)
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            p.locator('a[href="#take"]').click()
            p.locator(".browse summary").first.press("Enter")
            expect(p.locator(".browse details[open] img")).to_be_visible()
            if width == 390:
                p.add_script_tag(path=str(Path(os.environ["AXE"]).resolve()))
                issues = p.evaluate(
                    """async()=> (await axe.run(document,{runOnly:{type:'tag',
                    values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}))
                    .violations.map(e=>[e.id,e.nodes[0].target])"""
                )
                assert not issues, issues
                result["axeViolations"] = len(issues)
                result["downloads"] = retrieve(p, cfg.out)
                open_examples(p, base)
                for i in range(10):
                    video = p.locator(".play").nth(i)
                    name = video.get_attribute("href")
                    video.click()
                    p.wait_for_function("""()=>{
                      const v=document.querySelector('video');
                      return v && !v.error && Number.isFinite(v.duration) && v.currentTime>0.15;
                    }""")
                    result["movies"][name] = p.locator("video").evaluate(
                        "v=>v.duration"
                    )
                    p.goto(base)
            p.locator(".cta").click()
            p.wait_for_selector(".ui-index[data-ready]")
            assert not errors, errors
            print("PASS", width, flush=True)
            p.close()
            result["widths"].append(width)
        browser.close()
    assert len(result["movies"]) == 10
    if cfg.report:
        cfg.report.parent.mkdir(parents=True, exist_ok=True)
        cfg.report.write_text(json.dumps(result, indent=2) + "\n")


if __name__ == "__main__":
    main()
