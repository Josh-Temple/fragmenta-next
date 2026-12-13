"""Recreate the original procedural plates. Not used by the site build."""

from base64 import b64decode
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

here = Path(__file__).parent
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.add_script_tag(content=(here / "plates.js").read_text())
    for name in sys.argv[1:] or page.evaluate("Object.keys(plates)"):
        url = page.evaluate("name => drawPlate(name)", name)
        assert url.startswith("data:image/webp;")
        data = b64decode(url.split(",")[1])
        path = here.parent / "images" / (name + ".webp")
        path.write_bytes(data)
        print(path.name, len(data))
    browser.close()
