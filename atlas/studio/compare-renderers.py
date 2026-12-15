"""After node atlas/build.mjs, run this script with Playwright installed.

Example: CHROME_BIN=/path/to/chromium python atlas/studio/compare-renderers.py /tmp/fragmenta-proofs
The static build, original experiments and local studio modules are the only inputs.
"""
import json
import os
import statistics
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
site = here.parent.parent / "dist"
out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("proof-tech")
out.mkdir(exist_ok=True, parents=True)


class Proof(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def translate_path(self, url):
        if url in ("/studio/render.mjs", "/studio/schema.mjs"):
            return str(here / Path(url).name)
        return super().translate_path(url)


measure = """async () => {
 const {paintStudio}=await import("/studio/render.mjs");
 const {STUDIO_DEFAULT,STUDIO_OPTIONS}=await import("/studio/schema.mjs");
 const rows={};
 for(const scene of Object.keys(STUDIO_OPTIONS.scene)){
  const tile=document.createElement("canvas");tile.width=600;tile.height=400;
  const pen=tile.getContext("2d");
  const s={...STUDIO_DEFAULT,scene,movement:"right"};
  const row=rows[scene]={};
  for(const fast of [false,true]){
   const samples=[];
   for(let i=0;i<=15;i++){
    const t=performance.now();
    paintStudio(tile,s,{fast,t:i/15});pen.getImageData(0,0,1,1);
    samples.push(+(performance.now()-t).toFixed(2));
   }
   row[fast?"drag":"rest"]={cold:samples[0],warm:samples.slice(1)};
  }
  tile.width=tile.height=0;
 }
 return rows;
}"""

with ThreadingHTTPServer(("127.0.0.1", 0), partial(Proof, directory=str(site))) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as w:
        browser = w.chromium.launch(executable_path=os.environ.get("CHROME_BIN"))
        page = browser.new_page(viewport={"width":1202,"height":802})
        page.goto(f"http://127.0.0.1:{server.server_port}/make/")
        page.wait_for_selector("#maker[data-ready]")
        data = page.evaluate((here / "compare-renderers.mjs").read_text() + "\ntestTech()")
        page.screenshot(path=out / "tech.png")
        data["studio"] = page.evaluate(measure)
        for scene, views in data["studio"].items():
            print(scene, {k:statistics.median(v["warm"]) for k,v in views.items()})
        (out / "tech.json").write_text(json.dumps(data,indent=2))
        browser.close()
    server.shutdown()
